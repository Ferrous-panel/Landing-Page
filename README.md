# FerrousPanel & FerrousX — Trang Giới Thiệu & Tài Liệu Toàn Tập (`ferrous-ecosystem-docs`)

Trang giới thiệu hệ sinh thái kèm **12 chương tài liệu kỹ thuật đầy đủ** cho hai dự án mã nguồn mở thuần Rust:
- **[FerrousPanel v2.5.0](https://github.com/Ferrous-panel/Ferrous-Panel)** — Bảng điều khiển quản trị máy chủ Ubuntu 22.04 / 24.04 LTS 100% Pure-Rust (`ferrous-panel` + CLI `fp`), Zero Node.js trên VPS.
- **[FerrousX](https://github.com/Ferrous-panel/FerrousX)** — Máy chủ Web & Reverse Proxy HTTP/1.1 · HTTP/2 · TLS · FastCGI · WebSocket thuần Rust (`ferrousx-bin` + UDS Admin IPC `/run/ferrousx/panel-admin.sock` + CLI `ferrousx-ctl` / `fx`).

---

## Kiến trúc Công nghệ (Chuẩn Git-Deploy trên FerrousPanel)

- **Backend (`backend/src/`, `Cargo.toml`)**: Viết bằng **Rust (`Actix-Web 4.9`, `#![forbid(unsafe_code)]`)**:
  - Tự động nhận biến môi trường `HOST` (mặc định `127.0.0.1`), `PORT` (mặc định `8080`) và `RUST_LOG` do systemd unit của FerrousPanel cấp phát.
  - Cung cấp endpoint kiểm tra sức khỏe `GET /api/health` (tương thích `POST /api/apps/{id}/test-http` của FerrousPanel) và nhóm REST API `/api/v1/{health,projects,docs,search,tools/install-command,tools/vhost-preview}`.
  - Nhúng trực tiếp toàn bộ thư mục `dist/` vào 1 binary duy nhất thông qua `rust-embed` kèm cơ chế fallback SPA History Routing.
- **Frontend (`src/`, `package.json`, `vite.config.ts`)**: Viết bằng **Vite 6 + React 19 + TypeScript + Tailwind CSS v4** — framework JS tiêu chuẩn Zero-Node.js (biên dịch qua `bun --bun run build`) được FerrousPanel hỗ trợ nguyên bản.
- **Bản dựng sẵn (`dist/`) & `build.rs` thông minh**:
  - Khi triển khai Git với runtime `Actix-Web (Rust)`, `build.rs` tự động chạy `bun install --no-progress && bun --bun run build` nếu máy chủ có cài `bun`; nếu máy chủ dùng cờ `--no-js-toolchain` (không có `bun`), `rust-embed` sử dụng ngay gói `dist/` dựng sẵn trong kho Git mà không bao giờ lỗi biên dịch.

---

## Cách Install Git trực tiếp trên FerrousPanel

### Cách A — Qua giao diện Web của FerrousPanel (Khuyên dùng)

1. Đẩy thư mục dự án này lên kho Git của bạn (GitHub / GitLab / Gitea):
   ```bash
   git init -b main
   git add .
   git commit -m "feat: initial FerrousPanel & FerrousX showcase + docs"
   git remote add origin https://github.com/<tai-khoan>/ferrous-ecosystem-docs.git
   git push -u origin main
   ```
2. Mở **FerrousPanel** → **Websites** → **Thêm Website Mới**:
   - **Web Server Engine**: `FerrousX (Rust Web Server)` (hoặc `Nginx 1.26`)
   - **Tên miền chính**: `docs.yourdomain.com`
   - **Framework / Ngôn ngữ**:
     - Chọn **`Actix-Web (Rust)`** (Cổng Upstream `8080`) để chạy Full-Stack Rust Backend + Embedded SPA.
     - Hoặc chọn **`Vite + React 19 / Vue 3 SPA`** để biên dịch qua Bun và phục vụ tĩnh trực tiếp từ `FerrousX static_spa`.
   - **Khởi tạo Database SQL**: Bỏ chọn (không cần CSDL ngoài).
   - **Git Repository**: Dán `https://github.com/<tai-khoan>/ferrous-ecosystem-docs.git` (nhánh `main`).
3. Nhấn **Khởi tạo Website Ngay** — FerrousPanel sẽ tự động cài `git` (nếu thiếu), clone mã nguồn vào `/www/wwwroot/docs.yourdomain.com`, biên dịch release binary, khởi tạo `ferrous-app-docs-yourdomain-com.service` (`User=www-data`) và cấp chứng chỉ HTTPS!

### Cách B — Qua Script tự động hóa REST API đi kèm

```bash
export PANEL_URL="http://127.0.0.1:8443"
export PANEL_USER="admin_ferrous"
export PANEL_PASS="<MAT_KHAU_ADMIN>"

bash scripts/deploy-on-ferrous.sh \
  --domain docs.yourdomain.com \
  --repo https://github.com/<tai-khoan>/ferrous-ecosystem-docs.git \
  --branch main \
  --engine ferrousx \
  --mode rust
```

---

## Phát triển & Chạy thử Cục bộ

```bash
# 1. Chạy Full-Stack bằng Cargo (Rust 1.89+):
cargo run --release
# -> Mở http://127.0.0.1:8080

# 2. Hoặc chạy môi trường phát triển Frontend với Bun / Vite:
bun install
bun --bun run dev
# -> Mở http://127.0.0.1:3000
```

## Giấy phép

MIT License.
