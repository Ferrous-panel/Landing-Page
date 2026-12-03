# FerrousPanel & FerrousX — Official Showcase & Documentation Portal

Trang giới thiệu chính thức song ngữ (**Tiếng Việt / English**) kèm **12 chương tài liệu kỹ thuật đầy đủ** và hệ thống **tự động cập nhật dữ liệu mới nhất** từ hai dự án mã nguồn mở thuần Rust:

- **[FerrousPanel](https://github.com/Ferrous-panel/Ferrous-Panel)** — Bảng điều khiển quản trị máy chủ Ubuntu 22.04 / 24.04 LTS 100% Pure-Rust (`ferrous-panel` + CLI `fp`), giao diện song ngữ VI/EN nhúng sẵn, bộ 3 quản trị SQL (**FPSql**, **Myphpadmin 5.2.3**, **pgAdmin 4** SSO) & Zero Node.js trên VPS.
- **[FerrousX](https://github.com/Ferrous-panel/FerrousX)** — Máy chủ Web, Reverse Proxy & 64-Shard GCRA L7 WAF 100% Safe Rust (`ferrousx-bin` + console tương tác `sudo fx` / `ferrousx-admin` + HTTP/1.1 · H2 · H3 QUIC + ArcSwap RCU < 50 µs).

---

## Tính năng nổi bật của Cổng Thông Tin

1. **Tự động cập nhật từ 2 dự án gốc (3 tầng đồng bộ)**:
   - **Runtime Live Sync (Frontend & Backend)**: Tự động kiểm tra phiên bản `Cargo.toml`, số sao, nhánh mặc định và danh sách commit mới nhất từ `Ferrous-panel/Ferrous-Panel` và `Ferrous-panel/FerrousX` qua `/api/v1/upstream-sync` (bộ đệm RwLock 5 phút trên Rust Actix-Web kèm fallback Atom XML miễn nhiễm giới hạn tốc độ) hoặc trực tiếp từ trình duyệt ở chế độ Static SPA.
   - **CLI Sync 1 Lệnh (`npm run sync`)**: Chạy `node scripts/sync-projects.mjs` để cập nhật tức thì `public/data/ecosystem-snapshot.json` và `src/data/snapshotFallback.json`.
   - **GitHub Actions định kỳ (`.github/workflows/auto-sync-upstream.yml`)**: Tự động đồng bộ mỗi 6 giờ (`cron`) hoặc nhận tín hiệu `repository_dispatch` khi 2 repo gốc có bản đẩy mới.
2. **Song ngữ Tiếng Việt & Tiếng Anh (`VI | EN`)**:
   - Chuyển đổi tức thì trên thanh điều hướng, ghi nhớ trong `localStorage` (`fp_lang`) hoặc truyền qua URL (`?lang=en` / `?lang=vi`).
   - Toàn bộ giao diện trang chủ, công cụ tạo lệnh cài đặt, trình mô phỏng cấu hình FerrousX/Nginx/Systemd, tìm kiếm nhanh (`Ctrl + K`) và cả **12 chương tài liệu** đều hỗ trợ đầy đủ 2 ngôn ngữ.
3. **Khả năng cập nhật nóng không cần biên dịch lại Rust**:
   - Backend Actix-Web ưu tiên đọc `dist/data/ecosystem-snapshot.json` và tài sản tĩnh trên đĩa trước khi dùng bản nhúng `rust-embed`, cho phép cập nhật dữ liệu dự án bằng script/cron ngay lập tức.

---

## Phát triển, Đồng bộ & Kiểm thử Cục bộ

```bash
# 1. Đồng bộ thông tin mới nhất từ GitHub (Ferrous-Panel & FerrousX):
npm run sync

# 2. Kiểm tra kiểu TypeScript & biên dịch gói sản xuất Frontend vào dist/:
bun install
bun --bun run lint
bun --bun run build

# 3. Kiểm tra & chạy Full-Stack Rust Actix-Web Server (mặc định 127.0.0.1:8080):
cargo clippy --all-targets -- -D warnings
cargo run --release
```

## Giấy phép

MIT License.
