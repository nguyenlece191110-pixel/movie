use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{self, Cursor},
    path::{Path, PathBuf},
    sync::Mutex,
};
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};
use zip::ZipArchive;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PersistedOtaState {
    pub active_version: String,
    pub endpoint: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OtaStatus {
    pub is_tauri: bool,
    pub current_version: String,
    pub app_version: String,
    pub ota_endpoint: String,
    pub has_active_ota: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UpdateCheckResult {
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

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OtaProgressEvent {
    pub stage: String,
    pub message: String,
    pub percent: u8,
}

pub struct OtaManager {
    pub base_dir: PathBuf,
    pub active_dir: PathBuf,
    pub staging_dir: PathBuf,
    pub state_file: PathBuf,
    pub app_version: String,
    pub state: Mutex<PersistedOtaState>,
}

impl OtaManager {
    pub fn new(app: &AppHandle) -> Result<Self, String> {
        let base_dir = app
            .path()
            .app_local_data_dir()
            .map_err(|e| format!("Failed to resolve app_local_data_dir: {}", e))?;
        let active_dir = base_dir.join("ota-active");
        let staging_dir = base_dir.join("ota-staging");
        let state_file = base_dir.join("ota-state.json");
        let _ = fs::create_dir_all(&base_dir);

        let app_version = app.package_info().version.to_string();
        let default_endpoint = option_env!("LUMIFLIX_OTA_URL")
            .unwrap_or("https://lumiflix-rust-api.onrender.com")
            .to_string();

        let persisted = fs::read_to_string(&state_file)
            .ok()
            .and_then(|s| serde_json::from_str::<PersistedOtaState>(&s).ok())
            .unwrap_or(PersistedOtaState {
                active_version: app_version.clone(),
                endpoint: default_endpoint,
            });

        Ok(Self {
            base_dir,
            active_dir,
            staging_dir,
            state_file,
            app_version,
            state: Mutex::new(persisted),
        })
    }

    pub fn save_state(&self, st: &PersistedOtaState) -> Result<(), String> {
        let json = serde_json::to_string_pretty(st).map_err(|e| e.to_string())?;
        fs::write(&self.state_file, json).map_err(|e| e.to_string())
    }

    pub fn resolve_active_asset(&self, req_path: &str) -> Option<Vec<u8>> {
        if !self.active_dir.join("index.html").exists() {
            return None;
        }
        let clean = req_path.trim_start_matches('/');
        let rel = if clean.is_empty() { "index.html" } else { clean };
        let candidate = self.active_dir.join(rel);

        // Guard against path traversal
        if let (Ok(base), Ok(canon)) = (
            fs::canonicalize(&self.active_dir),
            fs::canonicalize(&candidate),
        ) {
            if canon.starts_with(&base) && canon.is_file() {
                return fs::read(canon).ok();
            }
        }

        // SPA fallback to index.html if route has no file extension
        if !rel.contains('.') {
            return fs::read(self.active_dir.join("index.html")).ok();
        }
        None
    }
}

#[tauri::command]
pub fn get_ota_status(mgr: tauri::State<'_, OtaManager>) -> OtaStatus {
    let st = mgr.state.lock().unwrap().clone();
    OtaStatus {
        is_tauri: true,
        current_version: st.active_version,
        app_version: mgr.app_version.clone(),
        ota_endpoint: st.endpoint,
        has_active_ota: mgr.active_dir.join("index.html").exists(),
    }
}

#[tauri::command]
pub fn set_ota_endpoint(endpoint: String, mgr: tauri::State<'_, OtaManager>) -> Result<OtaStatus, String> {
    let trimmed = endpoint.trim().trim_end_matches('/').to_string();
    if !trimmed.starts_with("http://") && !trimmed.starts_with("https://") {
        return Err("Endpoint phải bắt đầu bằng http:// hoặc https://".to_string());
    }
    let mut guard = mgr.state.lock().unwrap();
    guard.endpoint = trimmed;
    mgr.save_state(&guard)?;
    drop(guard);
    Ok(get_ota_status(mgr))
}

#[tauri::command]
pub async fn check_for_update(
    endpoint: Option<String>,
    mgr: tauri::State<'_, OtaManager>,
) -> Result<UpdateCheckResult, String> {
    let (current_version, saved_endpoint) = {
        let st = mgr.state.lock().unwrap();
        (st.active_version.clone(), st.endpoint.clone())
    };
    let base = endpoint
        .map(|s| s.trim().trim_end_matches('/').to_string())
        .filter(|s| !s.is_empty())
        .unwrap_or(saved_endpoint);

    let url = format!("{}/api/v1/updates/check?version={}", base, current_version);
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .map_err(|e| e.to_string())?;

    let resp = client
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("Không kết nối được OTA API ({}): {}", base, e))?;

    if !resp.status().is_success() {
        return Err(format!("OTA API trả về lỗi HTTP {}", resp.status()));
    }

    resp.json::<UpdateCheckResult>()
        .await
        .map_err(|e| format!("Dữ liệu OTA manifest không hợp lệ: {}", e))
}

#[tauri::command]
pub async fn apply_ota_update(
    bundle_url: String,
    latest_version: String,
    expected_sha256: Option<String>,
    window: WebviewWindow,
    mgr: tauri::State<'_, OtaManager>,
) -> Result<String, String> {
    let _ = window.emit(
        "ota-progress",
        OtaProgressEvent {
            stage: "downloading".into(),
            message: format!("Đang tải gói cập nhật v{}...", latest_version),
            percent: 20,
        },
    );

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(120))
        .build()
        .map_err(|e| e.to_string())?;

    let bytes = client
        .get(&bundle_url)
        .send()
        .await
        .map_err(|e| format!("Lỗi tải gói cập nhật: {}", e))?
        .error_for_status()
        .map_err(|e| format!("Server từ chối tải gói: {}", e))?
        .bytes()
        .await
        .map_err(|e| format!("Lỗi đọc dữ liệu gói: {}", e))?;

    let _ = window.emit(
        "ota-progress",
        OtaProgressEvent {
            stage: "verifying".into(),
            message: "Đang kiểm tra chữ ký SHA-256...".into(),
            percent: 55,
        },
    );

    if let Some(expected) = expected_sha256.as_ref().filter(|s| !s.is_empty()) {
        let mut hasher = Sha256::new();
        hasher.update(&bytes);
        let actual = hex::encode(hasher.finalize());
        if !actual.eq_ignore_ascii_case(expected) {
            return Err("Lỗi bảo mật: SHA-256 của gói cập nhật không khớp!".to_string());
        }
    }

    let _ = window.emit(
        "ota-progress",
        OtaProgressEvent {
            stage: "extracting".into(),
            message: "Đang giải nén & áp dụng bản cập nhật...".into(),
            percent: 80,
        },
    );

    if mgr.staging_dir.exists() {
        let _ = fs::remove_dir_all(&mgr.staging_dir);
    }
    fs::create_dir_all(&mgr.staging_dir).map_err(|e| e.to_string())?;

    extract_zip_safely(&bytes, &mgr.staging_dir)?;

    if !mgr.staging_dir.join("index.html").exists() {
        return Err("Gói cập nhật không hợp lệ (thiếu index.html)".to_string());
    }

    let backup_dir = mgr.base_dir.join("ota-backup");
    if backup_dir.exists() {
        let _ = fs::remove_dir_all(&backup_dir);
    }
    if mgr.active_dir.exists() {
        fs::rename(&mgr.active_dir, &backup_dir).map_err(|e| e.to_string())?;
    }
    if let Err(err) = fs::rename(&mgr.staging_dir, &mgr.active_dir) {
        if backup_dir.exists() {
            let _ = fs::rename(&backup_dir, &mgr.active_dir);
        }
        return Err(format!("Không thể kích hoạt bản cập nhật: {}", err));
    }
    let _ = fs::remove_dir_all(&backup_dir);

    {
        let mut st = mgr.state.lock().unwrap();
        st.active_version = latest_version.clone();
        mgr.save_state(&st)?;
    }

    let _ = window.emit(
        "ota-progress",
        OtaProgressEvent {
            stage: "reloading".into(),
            message: format!("Đã cập nhật lên v{}! Đang tải lại...", latest_version),
            percent: 100,
        },
    );

    let _ = window.eval("window.location.reload()");
    Ok(latest_version)
}

#[tauri::command]
pub fn rollback_ota_update(window: WebviewWindow, mgr: tauri::State<'_, OtaManager>) -> Result<(), String> {
    if mgr.active_dir.exists() {
        fs::remove_dir_all(&mgr.active_dir).map_err(|e| e.to_string())?;
    }
    {
        let mut st = mgr.state.lock().unwrap();
        st.active_version = mgr.app_version.clone();
        mgr.save_state(&st)?;
    }
    let _ = window.eval("window.location.reload()");
    Ok(())
}

fn extract_zip_safely(bytes: &[u8], dest: &Path) -> Result<(), String> {
    let reader = Cursor::new(bytes);
    let mut archive = ZipArchive::new(reader).map_err(|e| format!("File ZIP lỗi: {}", e))?;

    for i in 0..archive.len() {
        let mut file = archive.by_index(i).map_err(|e| e.to_string())?;
        let Some(rel_path) = file.enclosed_name().map(|p| p.to_path_buf()) else {
            continue;
        };
        let out_path = dest.join(rel_path);
        if file.is_dir() {
            fs::create_dir_all(&out_path).map_err(|e| e.to_string())?;
        } else {
            if let Some(parent) = out_path.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            let mut out_file = fs::File::create(&out_path).map_err(|e| e.to_string())?;
            io::copy(&mut file, &mut out_file).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}
