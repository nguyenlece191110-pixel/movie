mod auth;
mod billing;

use auth::AuthState;
use axum::{
    extract::{Path, Query, State},
    http::{HeaderMap, StatusCode},
    response::{IntoResponse, Json},
    routing::{get, post},
    Router,
};
use semver::Version;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::HashMap,
    fs,
    io::Read,
    net::SocketAddr,
    path::{Path as StdPath, PathBuf},
    sync::Arc,
};
use tokio::sync::RwLock;
use tower_http::cors::{Any, CorsLayer};
use zip::ZipArchive;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OtaManifest {
    pub version: String,
    pub released_at: String,
    pub mandatory: bool,
    pub changelog: Vec<String>,
    pub bundle_file: String,
    pub sha256: String,
    pub bundle_size_bytes: u64,
}

#[derive(Debug, Deserialize)]
pub struct CheckQuery {
    pub version: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CheckResponse {
    pub update_available: bool,
    pub current_version: String,
    pub latest_version: String,
    pub mandatory: bool,
    pub released_at: String,
    pub changelog: Vec<String>,
    pub bundle_url: Option<String>,
    pub sha256: Option<String>,
    pub bundle_size_bytes: u64,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PublishRequest {
    pub version: String,
    pub changelog: Vec<String>,
    pub mandatory: Option<bool>,
}

#[derive(Clone)]
pub struct AppState {
    pub data_dir: PathBuf,
    pub bundles_dir: PathBuf,
    pub public_base_url: String,
    pub admin_token: String,
    pub manifest: Arc<RwLock<Option<OtaManifest>>>,
    pub pwa_assets: Arc<RwLock<HashMap<String, Vec<u8>>>>,
    pub auth: AuthState,
}

fn load_pwa_assets_from_bundle(bundles_dir: &StdPath, manifest: Option<&OtaManifest>) -> HashMap<String, Vec<u8>> {
    let mut map = HashMap::new();
    let Some(m) = manifest else {
        return map;
    };
    let zip_path = bundles_dir.join(&m.bundle_file);
    let Ok(bytes) = fs::read(zip_path) else {
        return map;
    };
    let Ok(mut archive) = ZipArchive::new(std::io::Cursor::new(bytes)) else {
        return map;
    };
    for i in 0..archive.len() {
        if let Ok(mut file) = archive.by_index(i) {
            if file.is_dir() {
                continue;
            }
            let name = file.name().trim_start_matches('/').to_string();
            let mut buf = Vec::new();
            if file.read_to_end(&mut buf).is_ok() {
                map.insert(name, buf);
            }
        }
    }
    map
}

fn guess_mime(path: &str) -> &'static str {
    if path.ends_with(".html") {
        "text/html; charset=utf-8"
    } else if path.ends_with(".js") || path.ends_with(".mjs") {
        "application/javascript; charset=utf-8"
    } else if path.ends_with(".css") {
        "text/css; charset=utf-8"
    } else if path.ends_with(".json") || path.ends_with(".webmanifest") {
        "application/json; charset=utf-8"
    } else if path.ends_with(".png") {
        "image/png"
    } else if path.ends_with(".jpg") || path.ends_with(".jpeg") {
        "image/jpeg"
    } else if path.ends_with(".svg") {
        "image/svg+xml"
    } else if path.ends_with(".ico") {
        "image/x-icon"
    } else {
        "application/octet-stream"
    }
}

async fn serve_pwa_asset(
    State(state): State<AppState>,
    uri: axum::http::Uri,
) -> impl IntoResponse {
    let raw_path = uri.path().trim_start_matches('/');
    let rel = if raw_path.is_empty() { "index.html" } else { raw_path };

    let assets = state.pwa_assets.read().await;
    let (key, bytes) = if let Some(b) = assets.get(rel) {
        (rel, b.clone())
    } else if !rel.contains('.') {
        let Some(index_bytes) = assets.get("index.html") else {
            return (StatusCode::NOT_FOUND, "LUMIFLIX PWA bundle not loaded").into_response();
        };
        ("index.html", index_bytes.clone())
    } else {
        return (StatusCode::NOT_FOUND, "Asset not found").into_response();
    };

    let cache = if key == "index.html" {
        "no-store"
    } else {
        "public, max-age=86400"
    };

    (
        StatusCode::OK,
        [
            ("content-type", guess_mime(key)),
            ("cache-control", cache),
            ("x-robots-tag", "noindex, nofollow"),
        ],
        bytes,
    )
        .into_response()
}

pub fn is_newer_version(current: &str, latest: &str) -> bool {
    let cur = Version::parse(current.trim_start_matches('v'));
    let lat = Version::parse(latest.trim_start_matches('v'));
    match (cur, lat) {
        (Ok(c), Ok(l)) => l > c,
        _ => latest.trim() != current.trim(),
    }
}

pub fn sha256_file(path: &StdPath) -> Result<(String, u64), std::io::Error> {
    let bytes = fs::read(path)?;
    let size = bytes.len() as u64;
    let mut hasher = Sha256::new();
    hasher.update(&bytes);
    Ok((hex::encode(hasher.finalize()), size))
}

fn load_manifest(data_dir: &StdPath) -> Option<OtaManifest> {
    let manifest_path = data_dir.join("manifest.json");
    let raw = fs::read_to_string(manifest_path).ok()?;
    serde_json::from_str(&raw).ok()
}

async fn health() -> Json<serde_json::Value> {
    Json(serde_json::json!({
        "ok": true,
        "service": "lumiflix-ota-server",
        "status": "healthy"
    }))
}

async fn check_update(
    State(state): State<AppState>,
    Query(query): Query<CheckQuery>,
) -> impl IntoResponse {
    let current = query.version.unwrap_or_else(|| "1.0.0".to_string());
    let guard = state.manifest.read().await;

    let Some(manifest) = guard.as_ref() else {
        return (
            StatusCode::OK,
            Json(CheckResponse {
                update_available: false,
                current_version: current.clone(),
                latest_version: current,
                mandatory: false,
                released_at: String::new(),
                changelog: vec![],
                bundle_url: None,
                sha256: None,
                bundle_size_bytes: 0,
            }),
        );
    };

    let available = is_newer_version(&current, &manifest.version);
    let base = state.public_base_url.trim_end_matches('/');
    let bundle_url = if available {
        Some(format!("{}/api/v1/updates/bundle/{}", base, manifest.bundle_file))
    } else {
        None
    };

    (
        StatusCode::OK,
        Json(CheckResponse {
            update_available: available,
            current_version: current,
            latest_version: manifest.version.clone(),
            mandatory: manifest.mandatory,
            released_at: manifest.released_at.clone(),
            changelog: manifest.changelog.clone(),
            bundle_url,
            sha256: if available {
                Some(manifest.sha256.clone())
            } else {
                None
            },
            bundle_size_bytes: manifest.bundle_size_bytes,
        }),
    )
}

async fn download_bundle(
    State(state): State<AppState>,
    Path(filename): Path<String>,
) -> impl IntoResponse {
    // Reject path traversal
    if filename.contains("..") || filename.contains('/') || filename.contains('\\') || !filename.ends_with(".zip") {
        return (StatusCode::BAD_REQUEST, "Invalid bundle filename").into_response();
    }

    let file_path = state.bundles_dir.join(&filename);
    match fs::read(&file_path) {
        Ok(bytes) => (
            StatusCode::OK,
            [
                ("content-type", "application/zip"),
                ("cache-control", "no-store"),
            ],
            bytes,
        )
            .into_response(),
        Err(_) => (StatusCode::NOT_FOUND, "Bundle not found").into_response(),
    }
}

async fn publish_manifest(
    State(state): State<AppState>,
    headers: HeaderMap,
    Json(payload): Json<PublishRequest>,
) -> impl IntoResponse {
    let auth = headers
        .get("authorization")
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let expected = format!("Bearer {}", state.admin_token);
    if state.admin_token.is_empty() || auth != expected {
        return (
            StatusCode::UNAUTHORIZED,
            Json(serde_json::json!({ "ok": false, "error": "Unauthorized" })),
        );
    }

    let bundle_file = format!("lumiflix-web-v{}.zip", payload.version.trim_start_matches('v'));
    let bundle_path = state.bundles_dir.join(&bundle_file);
    let Ok((sha256, size)) = sha256_file(&bundle_path) else {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({
                "ok": false,
                "error": format!("Bundle file not found: {}", bundle_file)
            })),
        );
    };

    let manifest = OtaManifest {
        version: payload.version.trim_start_matches('v').to_string(),
        released_at: chrono::Utc::now().to_rfc3339(),
        mandatory: payload.mandatory.unwrap_or(false),
        changelog: payload.changelog,
        bundle_file,
        sha256,
        bundle_size_bytes: size,
    };

    let manifest_path = state.data_dir.join("manifest.json");
    if let Ok(json_str) = serde_json::to_string_pretty(&manifest) {
        let _ = fs::write(manifest_path, json_str);
    }
    *state.manifest.write().await = Some(manifest.clone());
    *state.pwa_assets.write().await =
        load_pwa_assets_from_bundle(&state.bundles_dir, Some(&manifest));

    (
        StatusCode::OK,
        Json(serde_json::json!({ "ok": true, "manifest": manifest })),
    )
}

pub fn build_router(state: AppState) -> Router {
    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let admin_token_export = state.admin_token.clone();
    let admin_token_import = state.admin_token.clone();
    let admin_token_approve = state.admin_token.clone();
    let admin_token_list = state.admin_token.clone();

    let auth_router = Router::new()
        .route("/admin", get(billing::admin_page))
        .route("/api/v1/auth/register", post(auth::register))
        .route("/api/v1/auth/login", post(auth::login))
        .route("/api/v1/auth/sync", post(auth::sync_account))
        .route("/api/v1/auth/activate-key", post(auth::activate_key))
        .route("/api/v1/auth/devices/remove", post(auth::remove_device))
        .route("/api/v1/auth/bandwidth", post(auth::record_bandwidth))
        .route("/api/v1/billing/orders", post(billing::create_order))
        .route("/api/v1/billing/status", get(billing::get_order_status))
        .route("/api/v1/billing/webhook", post(billing::bank_webhook))
        .route(
            "/api/v1/admin/billing/orders",
            get(move |st, headers| billing::admin_list_orders(st, headers, admin_token_list.clone())),
        )
        .route(
            "/api/v1/admin/billing/approve",
            post(move |st, headers, body| billing::admin_approve_order(st, headers, admin_token_approve.clone(), body)),
        )
        .route(
            "/api/v1/admin/accounts/export",
            get(move |st, headers| auth::export_accounts(st, headers, admin_token_export.clone())),
        )
        .route(
            "/api/v1/admin/accounts/import",
            post(move |st, headers, body| auth::import_accounts(st, headers, admin_token_import.clone(), body)),
        )
        .with_state(state.auth.clone());

    Router::new()
        .route("/api/v1/health", get(health))
        .route("/api/v1/updates/check", get(check_update))
        .route("/api/v1/updates/bundle/{filename}", get(download_bundle))
        .route("/api/v1/admin/publish", post(publish_manifest))
        .fallback(serve_pwa_asset)
        .with_state(state)
        .merge(auth_router)
        .layer(cors)
}

#[tokio::main]
async fn main() {
    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(8787);
    let data_dir = PathBuf::from(
        std::env::var("OTA_DATA_DIR").unwrap_or_else(|_| "./data".to_string()),
    );
    let bundles_dir = data_dir.join("bundles");
    let _ = fs::create_dir_all(&bundles_dir);

    let public_base_url = std::env::var("OTA_PUBLIC_URL")
        .or_else(|_| std::env::var("RENDER_EXTERNAL_URL"))
        .unwrap_or_else(|_| format!("http://127.0.0.1:{}", port));
    let admin_token = std::env::var("LUMIFLIX_ADMIN_TOKEN")
        .unwrap_or_else(|_| "lumiflix-dev-admin".to_string());

    let initial_manifest = load_manifest(&data_dir);
    let initial_pwa_assets = load_pwa_assets_from_bundle(&bundles_dir, initial_manifest.as_ref());
    let auth = AuthState::load(&data_dir);
    let state = AppState {
        data_dir,
        bundles_dir,
        public_base_url,
        admin_token,
        manifest: Arc::new(RwLock::new(initial_manifest)),
        pwa_assets: Arc::new(RwLock::new(initial_pwa_assets)),
        auth,
    };

    let app = build_router(state);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    println!("LUMIFLIX Rust OTA Server listening on http://{}", addr);
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn compares_semver_versions_accurately() {
        assert!(is_newer_version("1.0.0", "1.0.1"));
        assert!(is_newer_version("1.0.9", "1.1.0"));
        assert!(!is_newer_version("1.1.0", "1.1.0"));
        assert!(!is_newer_version("1.2.0", "1.1.9"));
    }
}
