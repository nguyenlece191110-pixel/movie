use sha2::{Digest, Sha256};
use std::{
    env,
    fs::{self, File},
    io::{Read, Write},
    path::{Path, PathBuf},
};
use walkdir::WalkDir;
use zip::{write::SimpleFileOptions, CompressionMethod, ZipWriter};

fn main() {
    let args: Vec<String> = env::args().collect();
    let version = args
        .get(1)
        .map(|s| s.trim_start_matches('v').to_string())
        .unwrap_or_else(|| "1.0.0".to_string());
    let changelog: Vec<String> = if args.len() > 2 {
        args[2..].to_vec()
    } else {
        vec!["Cập nhật giao diện & kho phim mới nhất LUMIFLIX".to_string()]
    };

    let dist_dir = PathBuf::from("../dist");
    if !dist_dir.exists() {
        eprintln!("Error: ../dist directory not found. Run `npm run build` first.");
        std::process::exit(1);
    }

    let data_dir = PathBuf::from("./data");
    let bundles_dir = data_dir.join("bundles");
    fs::create_dir_all(&bundles_dir).expect("create bundles dir");

    let catalog_src = PathBuf::from("../src/data/kfilmsCatalog.json");
    if catalog_src.exists() {
        let _ = fs::copy(&catalog_src, data_dir.join("catalog.json"));
    }

    let bundle_file = format!("lumiflix-web-v{}.zip", version);
    let bundle_path = bundles_dir.join(&bundle_file);

    let file = File::create(&bundle_path).expect("create zip");
    let mut zip = ZipWriter::new(file);
    let options = SimpleFileOptions::default().compression_method(CompressionMethod::Deflated);

    let mut buf = Vec::new();
    for entry in WalkDir::new(&dist_dir).into_iter().filter_map(|e| e.ok()) {
        let path = entry.path();
        let rel = path.strip_prefix(&dist_dir).unwrap();
        if rel.as_os_str().is_empty() {
            continue;
        }
        let name = rel.to_string_lossy().replace('\\', "/");
        if path.is_dir() {
            zip.add_directory(name, options).expect("add dir");
        } else {
            zip.start_file(name, options).expect("start file");
            buf.clear();
            File::open(path).unwrap().read_to_end(&mut buf).unwrap();
            zip.write_all(&buf).expect("write zip");
        }
    }
    zip.finish().expect("finish zip");

    let bytes = fs::read(&bundle_path).expect("read zip for sha256");
    let size = bytes.len() as u64;
    let mut hasher = Sha256::new();
    hasher.update(&bytes);
    let sha256 = hex::encode(hasher.finalize());

    let manifest = serde_json::json!({
        "version": version,
        "releasedAt": chrono::Utc::now().to_rfc3339(),
        "mandatory": false,
        "changelog": changelog,
        "bundleFile": bundle_file,
        "sha256": sha256,
        "bundleSizeBytes": size
    });

    write_manifest(&data_dir, &manifest);
    println!("Packed {} ({} bytes, sha256: {})", bundle_file, size, sha256);
}

fn write_manifest(data_dir: &Path, manifest: &serde_json::Value) {
    let path = data_dir.join("manifest.json");
    fs::write(path, serde_json::to_string_pretty(manifest).unwrap()).expect("write manifest.json");
}
