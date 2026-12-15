mod ota;

use ota::OtaManager;
use tauri::{http::Response, Manager, WebviewUrl, WebviewWindowBuilder};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .register_uri_scheme_protocol("lumiflix", |ctx, request| {
            let app = ctx.app_handle();
            let path = request.uri().path();
            let mgr = app.state::<OtaManager>();

            // 1. Prefer OTA hot-updated bundle if present in %LOCALAPPDATA%\LUMIFLIX\ota-active
            if let Some(bytes) = mgr.resolve_active_asset(path) {
                let mime = mime_guess::from_path(if path == "/" { "index.html" } else { path })
                    .first_or_octet_stream()
                    .to_string();
                return Response::builder()
                    .status(200)
                    .header("Content-Type", mime)
                    .body(bytes)
                    .unwrap();
            }

            // 2. Fallback to baked-in dist/ assets
            let clean = path.trim_start_matches('/');
            let rel = if clean.is_empty() { "index.html" } else { clean };
            let asset = app
                .asset_resolver()
                .get(rel.to_string())
                .or_else(|| app.asset_resolver().get("index.html".to_string()));

            if let Some(asset) = asset {
                return Response::builder()
                    .status(200)
                    .header("Content-Type", asset.mime_type)
                    .body(asset.bytes)
                    .unwrap();
            }

            Response::builder()
                .status(404)
                .body(b"Not found".to_vec())
                .unwrap()
        })
        .setup(|app| {
            let mgr = OtaManager::new(app.handle())?;
            app.manage(mgr);

            let url = if cfg!(debug_assertions) {
                WebviewUrl::External("http://localhost:5173".parse().unwrap())
            } else {
                WebviewUrl::CustomProtocol("lumiflix://localhost/index.html".parse().unwrap())
            };

            let mut builder = WebviewWindowBuilder::new(app, "main", url)
                .background_color(tauri::window::Color(6, 6, 8, 255));

            #[cfg(desktop)]
            {
                builder = builder
                    .title("LUMIFLIX")
                    .inner_size(1320.0, 820.0)
                    .min_inner_size(960.0, 620.0);
            }

            builder.build()?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            ota::get_ota_status,
            ota::set_ota_endpoint,
            ota::check_for_update,
            ota::apply_ota_update,
            ota::rollback_ota_update,
        ])
        .run(tauri::generate_context!())
        .expect("error while running LUMIFLIX desktop application");
}
