# LUMIFLIX — Quy trình sửa lỗi, nâng cấp & phát hành OTA

Mọi máy tính / AI Agent làm việc trên repo `https://github.com/nguyenlece191110-pixel/movie` **bắt buộc** tuân thủ quy trình sau:

## 1. Đồng bộ code mới nhất trước khi sửa
```powershell
git fetch origin
git pull --rebase origin main
```

## 2. Chỉnh sửa, nâng cấp & kiểm thử
- Frontend (React + Vite + Tailwind) & Tauri Windows (`src-tauri/`) + Rust API (`ota-server/`).
- API Production mặc định: `https://lumiflix-rust-api.onrender.com`
- Chạy kiểm thử đầy đủ sau khi sửa:
```powershell
npm test
npm run build
cd ota-server; cargo test; cd ..
```

## 3. Đóng gói bản cập nhật OTA (để app Windows tự cập nhật không cần cài lại `.exe`)
Mỗi lần sửa lỗi hoặc thêm tính năng/phim mới, tăng số phiên bản SemVer (ví dụ `1.0.0` → `1.0.1`) và đóng gói bundle mới:
```powershell
npm run build
cd ota-server
cargo run --bin pack_ota -- 1.0.1 "Mo ta thay doi ngan gon"
cd ..
```
Lệnh trên tự tạo `ota-server/data/bundles/lumiflix-web-v1.0.1.zip` kèm SHA-256 và cập nhật `ota-server/data/manifest.json`.
*(Xóa file `.zip` phiên bản cũ trong `ota-server/data/bundles/` nếu không cần giữ lại để repo nhẹ.)*

## 4. Push lên GitHub để Render tự cập nhật OTA API
```powershell
git fetch origin
git pull --rebase origin main
git add -A
git commit -m "feat: release OTA v1.0.1"
git push origin main
```
Sau khi push lên `origin/main`, Render (`https://lumiflix-rust-api.onrender.com`) sẽ tự build & phát hành `manifest.json` + bundle mới cho toàn bộ app Windows đang chạy.

## 5. Khi nào mới cần build lại file `.exe`?
Chỉ cần chạy `npm run tauri:build` khi sửa code Rust trong `src-tauri/`. Nếu chỉ sửa React, CSS, hoặc danh sách phim trong `src/`, chỉ cần làm **Bước 3 + Bước 4** là app của người dùng tự hiện **"Cần cập nhật"** và cập nhật nóng.
