use axum::{
    extract::State,
    http::StatusCode,
    response::IntoResponse,
    Json,
};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    fs,
    path::{Path, PathBuf},
    sync::Arc,
};
use tokio::sync::RwLock;

const MAX_FAILED_ATTEMPTS: u32 = 5;
const LOCKOUT_SECS: i64 = 60;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegisteredDevice {
    pub hwid: String,
    pub label: String,
    pub added_at: String,
    pub last_seen_at: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StoredAccount {
    pub id: String,
    pub name: String,
    pub email: String,
    pub initial: String,
    pub salt: String,
    pub password_hash: String,
    pub plan: String,
    pub license_key: String,
    pub renewal_date: String,
    pub bandwidth_used_gb: f64,
    pub registered_devices: Vec<RegisteredDevice>,
    pub created_at: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PublicUser {
    pub id: String,
    pub name: String,
    pub email: String,
    pub initial: String,
    pub plan: String,
    pub license_key: String,
    pub renewal_date: String,
    pub bandwidth_used_gb: f64,
    pub registered_devices: Vec<RegisteredDevice>,
    pub current_hwid: String,
    pub playlist_token: String,
}

#[derive(Debug, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AuthStoreData {
    pub accounts: Vec<StoredAccount>,
    pub used_keys: Vec<String>,
    #[serde(default)]
    pub failed_attempts: HashMap<String, (u32, i64)>,
    #[serde(default)]
    pub billing_orders: Vec<crate::billing::BillingOrder>,
}

#[derive(Clone)]
pub struct SupabaseConfig {
    pub url: String,
    pub service_key: String,
    pub client: reqwest::Client,
}

impl SupabaseConfig {
    pub fn from_env() -> Option<Self> {
        let url = std::env::var("SUPABASE_URL").ok()?.trim().trim_end_matches('/').to_string();
        let service_key = std::env::var("SUPABASE_SERVICE_ROLE_KEY")
            .or_else(|_| std::env::var("SUPABASE_SERVICE_KEY"))
            .ok()?
            .trim()
            .to_string();
        if url.is_empty() || service_key.is_empty() {
            return None;
        }
        let client = reqwest::Client::builder()
            .timeout(std::time::Duration::from_secs(10))
            .build()
            .ok()?;
        Some(Self { url, service_key, client })
    }
}

#[derive(Clone)]
pub struct AuthState {
    pub db_path: PathBuf,
    pub data: Arc<RwLock<AuthStoreData>>,
    pub supabase: Option<SupabaseConfig>,
}

impl AuthState {
    pub fn load(data_dir: &Path) -> Self {
        let db_path = data_dir.join("accounts.json");
        let data = fs::read_to_string(&db_path)
            .ok()
            .and_then(|raw| serde_json::from_str::<AuthStoreData>(&raw).ok())
            .unwrap_or_default();
        Self {
            db_path,
            data: Arc::new(RwLock::new(data)),
            supabase: None,
        }
    }

    pub async fn load_with_cloud(data_dir: &Path) -> Self {
        let mut state = Self::load(data_dir);
        let Some(sb) = SupabaseConfig::from_env() else {
            return state;
        };

        let endpoint = format!("{}/rest/v1/lumiflix_store?id=eq.main&select=data", sb.url);
        if let Ok(resp) = sb
            .client
            .get(&endpoint)
            .header("apikey", &sb.service_key)
            .header("Authorization", format!("Bearer {}", sb.service_key))
            .send()
            .await
        {
            if let Ok(rows) = resp.json::<Vec<serde_json::Value>>().await {
                if let Some(first_data) = rows.first().and_then(|r| r.get("data")) {
                    if let Ok(parsed) = serde_json::from_value::<AuthStoreData>(first_data.clone()) {
                        println!("Loaded {} accounts & {} orders from Supabase.", parsed.accounts.len(), parsed.billing_orders.len());
                        *state.data.write().await = parsed;
                    }
                }
            }
        }
        state.supabase = Some(sb);
        state
    }

    pub fn persist(&self, store: &AuthStoreData) -> Result<(), String> {
        let tmp_path = self.db_path.with_extension("json.tmp");
        let json = serde_json::to_string_pretty(store).map_err(|e| e.to_string())?;
        fs::write(&tmp_path, json).map_err(|e| e.to_string())?;
        fs::rename(&tmp_path, &self.db_path).map_err(|e| e.to_string())?;

        if let Some(sb) = self.supabase.clone() {
            if let Ok(val) = serde_json::to_value(store) {
                tokio::spawn(async move {
                    let body = serde_json::json!({
                        "id": "main",
                        "data": val,
                        "updated_at": chrono::Utc::now().to_rfc3339(),
                    });
                    let _ = sb
                        .client
                        .post(format!("{}/rest/v1/lumiflix_store", sb.url))
                        .header("apikey", &sb.service_key)
                        .header("Authorization", format!("Bearer {}", sb.service_key))
                        .header("Prefer", "resolution=merge-duplicates")
                        .json(&body)
                        .send()
                        .await;
                });
            }
        }

        Ok(())
    }
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RegisterPayload {
    pub name: String,
    pub email: String,
    pub password: String,
    pub hwid: Option<String>,
    pub device_label: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LoginPayload {
    pub email: String,
    pub password: String,
    pub hwid: Option<String>,
    pub device_label: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SyncAccountPayload {
    pub name: String,
    pub email: String,
    pub password: String,
    pub plan: Option<String>,
    pub license_key: Option<String>,
    pub renewal_date: Option<String>,
    pub bandwidth_used_gb: Option<f64>,
    pub hwid: Option<String>,
    pub device_label: Option<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ActivateKeyPayload {
    pub email: String,
    pub key: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RemoveDevicePayload {
    pub email: String,
    pub hwid: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BandwidthPayload {
    pub email: String,
    pub add_gb: f64,
}

fn plan_limits(plan: &str) -> (usize, Option<f64>) {
    match plan {
        "Pro" | "VIP" => (4, Some(100.0)),
        "Studio" => (6, None),
        _ => (1, Some(40.0)),
    }
}

fn hash_password(salt: &str, password: &str) -> String {
    // Iterative SHA-256 key stretching (10,000 rounds)
    let mut current = format!("{}:{}", salt, password).into_bytes();
    for _ in 0..10_000 {
        let mut hasher = Sha256::new();
        hasher.update(&current);
        current = hasher.finalize().to_vec();
    }
    hex::encode(current)
}

fn sanitize_name(name: &str) -> String {
    name.trim()
        .chars()
        .filter(|c| !matches!(c, '<' | '>' | '"' | '\''))
        .take(40)
        .collect()
}

fn initial_from_name(name: &str) -> String {
    name.trim()
        .chars()
        .next()
        .map(|c| c.to_uppercase().to_string())
        .unwrap_or_else(|| "L".to_string())
}

fn to_public(acc: &StoredAccount, current_hwid: String) -> PublicUser {
    let playlist_token = crate::playlist::compute_playlist_token(&acc.email, &acc.salt);
    PublicUser {
        id: acc.id.clone(),
        name: acc.name.clone(),
        email: acc.email.clone(),
        initial: acc.initial.clone(),
        plan: acc.plan.clone(),
        license_key: acc.license_key.clone(),
        renewal_date: acc.renewal_date.clone(),
        bandwidth_used_gb: acc.bandwidth_used_gb,
        registered_devices: acc.registered_devices.clone(),
        current_hwid,
        playlist_token,
    }
}

pub async fn register(
    State(auth): State<AuthState>,
    Json(payload): Json<RegisterPayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let clean_name = sanitize_name(&payload.name);
    if clean_name.len() < 2 {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Tên hiển thị phải có ít nhất 2 ký tự." })),
        );
    }
    if !clean_email.contains('@') || !clean_email.contains('.') {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Email không hợp lệ." })),
        );
    }
    if payload.password.len() < 8 {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Mật khẩu phải có ít nhất 8 ký tự." })),
        );
    }

    let mut store = auth.data.write().await;
    if store.accounts.iter().any(|a| a.email == clean_email) {
        return (
            StatusCode::CONFLICT,
            Json(serde_json::json!({
                "ok": false,
                "error": "Email này đã được đăng ký trước đó trên hệ thống. Vui lòng đăng nhập."
            })),
        );
    }
    let clean_name_lower = clean_name.to_lowercase();
    if store.accounts.iter().any(|a| a.name.trim().to_lowercase() == clean_name_lower) {
        return (
            StatusCode::CONFLICT,
            Json(serde_json::json!({
                "ok": false,
                "error": "Tên đăng nhập này đã được sử dụng trên hệ thống. Vui lòng chọn tên khác."
            })),
        );
    }

    let now = chrono::Utc::now().to_rfc3339();
    let salt = hex::encode(Sha256::digest(format!("{}-{}", clean_email, now).as_bytes()))[..16].to_string();
    let password_hash = hash_password(&salt, &payload.password);
    let hwid = payload
        .hwid
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "HW-DEFAULT-DEVICE".to_string());
    let label = payload
        .device_label
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "Thiết bị đăng ký".to_string());

    let account = StoredAccount {
        id: format!("usr_{}", &hex::encode(Sha256::digest(clean_email.as_bytes()))[..12]),
        name: clean_name.clone(),
        email: clean_email,
        initial: initial_from_name(&clean_name),
        salt,
        password_hash,
        plan: "Free".to_string(),
        license_key: String::new(),
        renewal_date: String::new(),
        bandwidth_used_gb: 0.0,
        registered_devices: vec![RegisteredDevice {
            hwid: hwid.clone(),
            label,
            added_at: now.clone(),
            last_seen_at: now.clone(),
        }],
        created_at: now,
    };

    let public_user = to_public(&account, hwid);
    store.accounts.push(account);
    if let Err(err) = auth.persist(&store) {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "error": err })),
        );
    }

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "user": public_user })),
    )
}

pub async fn login(
    State(auth): State<AuthState>,
    Json(payload): Json<LoginPayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let now_ts = chrono::Utc::now().timestamp();

    let mut store = auth.data.write().await;

    if let Some((count, until)) = store.failed_attempts.get(&clean_email).copied() {
        if until > now_ts && count >= MAX_FAILED_ATTEMPTS {
            let wait = until - now_ts;
            return (
                StatusCode::TOO_MANY_REQUESTS,
                Json(serde_json::json!({
                    "ok": false,
                    "error": format!("Tài khoản tạm khóa {} giây do nhập sai mật khẩu nhiều lần.", wait)
                })),
            );
        }
    }

    let Some(idx) = store.accounts.iter().position(|a| a.email == clean_email) else {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({
                "ok": false,
                "error": "Email hoặc mật khẩu không chính xác."
            })),
        );
    };

    let expected_hash = hash_password(&store.accounts[idx].salt, &payload.password);
    if store.accounts[idx].password_hash != expected_hash {
        let entry = store.failed_attempts.entry(clean_email).or_insert((0, 0));
        entry.0 += 1;
        if entry.0 >= MAX_FAILED_ATTEMPTS {
            entry.1 = now_ts + LOCKOUT_SECS;
        }
        let _ = auth.persist(&store);
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({
                "ok": false,
                "error": "Email hoặc mật khẩu không chính xác."
            })),
        );
    }

    store.failed_attempts.remove(&clean_email);

    let hwid = payload
        .hwid
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "HW-DEFAULT-DEVICE".to_string());
    let label = payload
        .device_label
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "Thiết bị mới".to_string());

    let (max_devices, _) = plan_limits(&store.accounts[idx].plan);
    let now = chrono::Utc::now().to_rfc3339();
    let acc = &mut store.accounts[idx];

    if let Some(dev) = acc.registered_devices.iter_mut().find(|d| d.hwid == hwid) {
        dev.last_seen_at = now;
    } else if acc.registered_devices.len() >= max_devices {
        return (
            StatusCode::FORBIDDEN,
            Json(serde_json::json!({
                "ok": false,
                "error": format!(
                    "Gói {} chỉ cho phép tối đa {} thiết bị (HWID). Vui lòng xóa bớt thiết bị cũ hoặc nâng cấp gói.",
                    acc.plan, max_devices
                )
            })),
        );
    } else {
        acc.registered_devices.push(RegisteredDevice {
            hwid: hwid.clone(),
            label,
            added_at: now.clone(),
            last_seen_at: now,
        });
    }

    let public_user = to_public(acc, hwid);
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "user": public_user })),
    )
}

pub async fn activate_key(
    State(auth): State<AuthState>,
    Json(payload): Json<ActivateKeyPayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let clean_key = payload.key.trim().to_uppercase();

    let parts: Vec<&str> = clean_key.split('-').collect();
    let valid_format = parts.len() == 3
        && parts[0] == "LUMI"
        && matches!(parts[1], "PRO" | "VIP" | "STUDIO")
        && (4..=8).contains(&parts[2].len())
        && parts[2].chars().all(|c| c.is_ascii_alphanumeric());

    if !valid_format {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Mã Key không hợp lệ." })),
        );
    }

    let mut store = auth.data.write().await;
    if store.used_keys.contains(&clean_key) {
        return (
            StatusCode::CONFLICT,
            Json(serde_json::json!({ "ok": false, "error": "Mã Key này đã được sử dụng trước đó." })),
        );
    }

    let plan = match parts[1] {
        "STUDIO" => "Studio",
        "VIP" => "VIP",
        _ => "Pro",
    }
    .to_string();

    if let Some(acc) = store.accounts.iter_mut().find(|a| a.email == clean_email) {
        acc.plan = plan.clone();
        acc.license_key = clean_key.clone();
        acc.renewal_date = "15/12/2027".to_string();
    }
    store.used_keys.push(clean_key.clone());
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({
            "ok": true,
            "plan": plan,
            "licenseKey": clean_key,
            "renewalDate": "15/12/2027"
        })),
    )
}

pub async fn remove_device(
    State(auth): State<AuthState>,
    Json(payload): Json<RemoveDevicePayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let mut store = auth.data.write().await;

    let Some(acc) = store.accounts.iter_mut().find(|a| a.email == clean_email) else {
        return (
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({ "ok": false, "error": "Không tìm thấy tài khoản." })),
        );
    };

    acc.registered_devices.retain(|d| d.hwid != payload.hwid);
    let devices = acc.registered_devices.clone();
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "registeredDevices": devices })),
    )
}

pub async fn record_bandwidth(
    State(auth): State<AuthState>,
    Json(payload): Json<BandwidthPayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let mut store = auth.data.write().await;

    let Some(acc) = store.accounts.iter_mut().find(|a| a.email == clean_email) else {
        return (
            StatusCode::NOT_FOUND,
            Json(serde_json::json!({ "ok": false, "error": "Không tìm thấy tài khoản." })),
        );
    };

    let (_, limit_gb) = plan_limits(&acc.plan);
    let next = ((acc.bandwidth_used_gb + payload.add_gb.max(0.0)) * 100.0).round() / 100.0;
    if let Some(limit) = limit_gb {
        if next > limit {
            return (
                StatusCode::FORBIDDEN,
                Json(serde_json::json!({
                    "ok": false,
                    "error": format!("Đã hết lưu lượng {}/{} GB của gói {}.", limit, limit, acc.plan)
                })),
            );
        }
    }

    acc.bandwidth_used_gb = next;
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "bandwidthUsedGb": next })),
    )
}

pub async fn export_accounts(
    State(auth): State<AuthState>,
    headers: axum::http::HeaderMap,
    admin_token: String,
) -> impl IntoResponse {
    let provided = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if admin_token.is_empty() || provided != format!("Bearer {}", admin_token) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "Unauthorized" })),
        );
    }
    let store = auth.data.read().await;
    (
        StatusCode::OK,
        Json(serde_json::json!({
            "ok": true,
            "accountsCount": store.accounts.len(),
            "data": &*store
        })),
    )
}

pub async fn import_accounts(
    State(auth): State<AuthState>,
    headers: axum::http::HeaderMap,
    admin_token: String,
    Json(payload): Json<AuthStoreData>,
) -> impl IntoResponse {
    let provided = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    if admin_token.is_empty() || provided != format!("Bearer {}", admin_token) {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "Unauthorized" })),
        );
    }
    let mut store = auth.data.write().await;
    let count = payload.accounts.len();
    *store = payload;
    let _ = auth.persist(&store);
    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "restoredAccounts": count })),
    )
}

pub async fn sync_account(
    State(auth): State<AuthState>,
    Json(payload): Json<SyncAccountPayload>,
) -> impl IntoResponse {
    let clean_email = payload.email.trim().to_lowercase();
    let existing = {
        let store = auth.data.read().await;
        store.accounts.iter().any(|a| a.email == clean_email)
    };

    if existing {
        return login(
            State(auth),
            Json(LoginPayload {
                email: clean_email,
                password: payload.password,
                hwid: payload.hwid,
                device_label: payload.device_label,
            }),
        )
        .await
        .into_response();
    }

    let clean_name = sanitize_name(&payload.name);
    if clean_name.len() < 2 || !clean_email.contains('@') || payload.password.len() < 8 {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "error": "Dữ liệu đồng bộ không hợp lệ." })),
        )
            .into_response();
    }

    let now = chrono::Utc::now().to_rfc3339();
    let salt = hex::encode(Sha256::digest(format!("{}-{}", clean_email, now).as_bytes()))[..16].to_string();
    let password_hash = hash_password(&salt, &payload.password);
    let hwid = payload
        .hwid
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "HW-DEFAULT-DEVICE".to_string());
    let label = payload
        .device_label
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "Thiết bị khôi phục".to_string());

    let account = StoredAccount {
        id: format!("usr_{}", &hex::encode(Sha256::digest(clean_email.as_bytes()))[..12]),
        name: clean_name.clone(),
        email: clean_email,
        initial: initial_from_name(&clean_name),
        salt,
        password_hash,
        plan: payload.plan.filter(|p| !p.is_empty()).unwrap_or_else(|| "Free".to_string()),
        license_key: payload.license_key.unwrap_or_default(),
        renewal_date: payload.renewal_date.unwrap_or_default(),
        bandwidth_used_gb: payload.bandwidth_used_gb.unwrap_or(0.0),
        registered_devices: vec![RegisteredDevice {
            hwid: hwid.clone(),
            label,
            added_at: now.clone(),
            last_seen_at: now.clone(),
        }],
        created_at: now,
    };

    let public_user = to_public(&account, hwid);
    let mut store = auth.data.write().await;
    store.accounts.push(account);
    let _ = auth.persist(&store);

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "user": public_user })),
    )
        .into_response()
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::Request;
    use axum::routing::post;
    use axum::Router;
    use tower::ServiceExt;

    #[tokio::test]
    async fn blocks_duplicate_email_across_devices_and_allows_cross_device_login_within_hwid_limit() {
        let tmp = std::env::temp_dir().join(format!("lumiflix_auth_test_{}", chrono::Utc::now().timestamp_nanos_opt().unwrap_or(1)));
        let _ = fs::create_dir_all(&tmp);
        let state = AuthState::load(&tmp);
        let app = Router::new()
            .route("/api/v1/auth/register", post(register))
            .route("/api/v1/auth/login", post(login))
            .route("/api/v1/auth/activate-key", post(activate_key))
            .with_state(state);

        // 1. Register on PC
        let reg_req = Request::builder()
            .method("POST")
            .uri("/api/v1/auth/register")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"Minh Anh","email":"cross@lumiflix.vn","password":"Password123","hwid":"HW-PC-01","deviceLabel":"Windows PC"}"#))
            .unwrap();
        let reg_res = app.clone().oneshot(reg_req).await.unwrap();
        assert_eq!(reg_res.status(), StatusCode::OK);

        // 2. Same email trying to register again on Phone MUST fail (409 Conflict)
        let dup_req = Request::builder()
            .method("POST")
            .uri("/api/v1/auth/register")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"name":"Phone User","email":"cross@lumiflix.vn","password":"Password123","hwid":"HW-PHONE-01","deviceLabel":"iPhone"}"#))
            .unwrap();
        let dup_res = app.clone().oneshot(dup_req).await.unwrap();
        assert_eq!(dup_res.status(), StatusCode::CONFLICT);

        // 3. Upgrade to Pro (allows 4 devices)
        let key_req = Request::builder()
            .method("POST")
            .uri("/api/v1/auth/activate-key")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"email":"cross@lumiflix.vn","key":"LUMI-PRO-2026"}"#))
            .unwrap();
        let key_res = app.clone().oneshot(key_req).await.unwrap();
        assert_eq!(key_res.status(), StatusCode::OK);

        // 4. Phone logs in with same PC account -> succeeds!
        let login_req = Request::builder()
            .method("POST")
            .uri("/api/v1/auth/login")
            .header("content-type", "application/json")
            .body(Body::from(r#"{"email":"cross@lumiflix.vn","password":"Password123","hwid":"HW-PHONE-01","deviceLabel":"iPhone"}"#))
            .unwrap();
        let login_res = app.oneshot(login_req).await.unwrap();
        assert_eq!(login_res.status(), StatusCode::OK);

        let _ = fs::remove_dir_all(&tmp);
    }
}
