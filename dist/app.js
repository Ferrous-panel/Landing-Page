// Prebuilt Zero-Dependency SPA Bundle for FerrousPanel & FerrousX Docs
const DOCS_CHAPTERS_PART_1 = [
  {
    slug: 'overview',
    chapterNumber: 1,
    category: 'Bắt đầu',
    title: 'Tổng quan Hệ sinh thái FerrousPanel & FerrousX',
    summary:
      'Kiến trúc 100% Pure-Rust cho máy chủ Ubuntu 22.04 / 24.04 LTS: loại bỏ hoàn toàn Node.js trên VPS, nghiêm cấm dữ liệu giả lập và biên dịch an toàn bộ nhớ với #![forbid(unsafe_code)].',
    readTime: '6 phút đọc',
    keywords: ['overview', 'kiến trúc', 'rust 1.89', 'ubuntu 24.04', 'zero nodejs', 'rust-embed'],
    sections: [
      {
        id: 'vision',
        heading: '1.1 Triết lý thiết kế cốt lõi',
        blocks: [
          {
            type: 'paragraph',
            text: 'Hệ sinh thái Ferrous bao gồm hai dự án mã nguồn mở viết 100% bằng Rust (yêu cầu Rust stable >= 1.89, giấy phép MIT): FerrousPanel (Control Plane quản trị máy chủ VPS toàn diện) và FerrousX (Web Server & Reverse Proxy hiệu năng cao kiêm xử lý HTTP/1.1, HTTP/2, TLS SNI, FastCGI và WebSocket).',
          },
          {
            type: 'list',
            items: [
              '100% Pure-Rust Binary (Zero Node.js trên VPS): Giao diện quản trị Native UI được nhúng trực tiếp vào tệp thực thi `ferrous-panel` thông qua `rust-embed` — không cần cài đặt Node.js hay npm trên máy chủ sản xuất.',
              'Zero Fabricated Data (Không giả lập số liệu): Mọi thông số CPU, RAM, tiến trình, mạng và đĩa được đọc trực tiếp từ `/proc` và `sysinfo`. Khi máy chủ thiếu gói phần mềm hệ thống, API trả về trạng thái thực `unavailable` kèm lệnh cài đặt gợi ý (`fixHint`) và mã `HTTP 409 Conflict` thay vì báo thành công giả.',
              'An toàn bộ nhớ & Chống leo thang đặc quyền: Toàn bộ workspace cấu hình `unsafe_code = "forbid"`, `unwrap_used = "deny"`, `expect_used = "deny"`. Mọi lệnh hệ thống chạy qua danh sách trắng `AllowedBinary` (`execve` trực tiếp, tuyệt đối không gọi `sh -c`), giới hạn bộ đệm `64 KiB` stdout/stderr và tự động rollback khi kiểm chứng sau ghi thất bại.',
              'Linh hoạt động cơ Web kép (`nginx` ⇄ `ferrousx`): Có thể vận hành với Nginx 1.24/1.26 truyền thống hoặc chuyển sang FerrousX (~11.8 MB RAM) chỉ bằng một lệnh `fp webserver ferrousx` mà không trùng cổng và tự động khôi phục nếu kiểm tra HTTP thất bại.',
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Tương thích Hệ điều hành & Kiến trúc CPU',
            text: 'FerrousPanel v2.5.0 và FerrousX được kiểm thử đầu-cuối tự động trên Ubuntu 22.04 LTS (Jammy) và Ubuntu 24.04 LTS (Noble) cho cả hai kiến trúc x86_64 (amd64) và aarch64 (arm64).',
          },
        ],
      },
      {
        id: 'workspace-layout',
        heading: '1.2 Cấu trúc Workspace & Thành phần hệ thống',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Thành phần / Binary', key: 'bin', mono: true },
              { header: 'Đường dẫn hệ thống', key: 'path', mono: true },
              { header: 'Vai trò kỹ thuật', key: 'role' },
            ],
            rows: [
              {
                bin: 'ferrous-panel',
                path: '/usr/local/bin/ferrous-panel',
                role: 'Daemon Control Plane (Actix-Web 4.9 + SQLite WAL + Embedded UI + Quản trị dịch vụ).',
              },
              {
                bin: 'fp / ferrous',
                path: '/usr/local/bin/fp',
                role: 'Symlink CLI quản trị nhanh trên terminal với 19 tác vụ vận hành cốt lõi.',
              },
              {
                bin: 'ferrousx-bin',
                path: '/usr/local/bin/ferrousx-bin',
                role: 'Pure-Rust HTTP/HTTPS/FastCGI/WebSocket Web Server & Reverse Proxy daemon.',
              },
              {
                bin: 'ferrousx-ctl (fx)',
                path: '/usr/local/bin/ferrousx-ctl',
                role: 'Công cụ CLI điều khiển FerrousX qua Unix Domain Socket `/run/ferrousx/panel-admin.sock`.',
              },
            ],
          },
          {
            type: 'code',
            language: 'text',
            filename: 'Sơ đồ luồng kết nối kiến trúc',
            code: `Internet (HTTP :80 / HTTPS :443)
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│  FerrousX (Pure-Rust ~11.8MB)   HOẶC   Nginx 1.26            │
│  • Static SPA (Clean URLs)  • Reverse Proxy (WS)  • PHP-FPM  │
│  • Token-Bucket Rate Limit  • ACME /www/acme      • TLS SNI  │
└───────────────┬──────────────────────────────┬───────────────┘
                │ UDS IPC (SO_PEERCRED+Token)  │ Upstream Proxy
                ▼                              ▼
┌───────────────────────────────┐   ┌──────────────────────────┐
│ FerrousPanel (:8443 Loopback) │   │ Systemd Sandbox Apps     │
│ • Actix-Web 4.9 + Argon2id    │──▶│ • Rust (Actix/Axum)      │
│ • SQLite WAL + SafePath       │   │ • Bun/Deno Zero-Node SSR │
│ • FerrousAdmin (/phpadmin/)   │   │ • PHP 8.4–7.4 / Python   │
└───────────────────────────────┘   └──────────────────────────┘`,
          },
        ],
      },
    ],
  },
  {
    slug: 'installation',
    chapterNumber: 2,
    category: 'Bắt đầu',
    title: 'Cài đặt 1 Lệnh, Cập nhật & Gỡ bỏ',
    summary:
      'Hướng dẫn toàn diện trình cài đặt bảo mật mặc định install.sh, truy cập qua SSH Tunnel, các cờ tùy chỉnh, nâng cấp tại chỗ update.sh và cấu hình panel.env.',
    readTime: '8 phút đọc',
    keywords: ['install.sh', 'update.sh', 'uninstall.sh', 'panel.env', 'ssh tunnel', 'sha256sums', 'swap'],
    sections: [
      {
        id: 'quick-install',
        heading: '2.1 Cài đặt 1 lệnh trên Ubuntu 22.04 / 24.04 LTS',
        blocks: [
          {
            type: 'paragraph',
            text: 'Trình cài đặt `install.sh` tự động cấp phát 2GB `/swapfile` nếu VPS có RAM dưới 4GB (chống OOM khi biên dịch), cài đặt Rust `stable (>= 1.89)`, xác thực chữ ký băm `SHA256SUMS.txt` bắt buộc, thiết lập tài khoản quản trị băm Argon2id (`0600`) và khởi chạy systemd service.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Tùy chọn A — Khuyên dùng: Pure-Rust Stack (FerrousPanel + FerrousX)',
            code: `# Cài đặt FerrousPanel kèm động cơ Web Server thuần Rust FerrousX:
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx

# Mở SSH Tunnel an toàn từ máy cá nhân vào Loopback 127.0.0.1:8443 của VPS:
ssh -N -L 8443:127.0.0.1:8443 root@<IP_VPS_CUA_BAN>
# Sau đó mở trình duyệt tại: http://127.0.0.1:8443/panel`,
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Tùy chọn B — Cài đặt mặc định với Nginx hoặc dùng Binary dựng sẵn (~5 giây)',
            code: `# Mặc định (Nginx engine, chỉ lắng nghe 127.0.0.1:8443 bảo mật tối đa):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash

# Tải trực tiếp Prebuilt Release Binary (xác thực SHA256SUMS.txt nghiêm ngặt):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx --prebuilt-binary`,
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Chính sách không truyền mật khẩu qua CLI Flag',
            text: '`install.sh` chủ động từ chối các cờ `--admin-pass` hoặc `--password` để ngăn lộ mật khẩu trên danh sách tiến trình (`ps aux`). Mật khẩu đầu tiên luôn được sinh ngẫu nhiên từ nhân hệ điều hành (`OsRng`) và băm Argon2id vào tệp quyền `0600`. Dùng `sudo fp passwd` để đổi mật khẩu tương tác sau khi cài.',
          },
        ],
      },
      {
        id: 'installer-flags',
        heading: '2.2 Bảng tham số đầy đủ của install.sh',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Tham số CLI', key: 'flag', mono: true },
              { header: 'Mặc định', key: 'def', mono: true },
              { header: 'Ý nghĩa chi tiết', key: 'desc' },
            ],
            rows: [
              { flag: '--engine <nginx|ferrousx>', def: 'nginx', desc: 'Chọn Web Server xử lý cổng 80/443 ngay khi cài đặt.' },
              { flag: '--bind <IP>', def: '127.0.0.1', desc: 'Địa chỉ lắng nghe của Panel. Truyền `--bind 0.0.0.0` nếu muốn mở công khai (nên bật kèm HTTPS).' },
              { flag: '--local-only', def: 'true', desc: 'Ép buộc chỉ lắng nghe trên loopback `127.0.0.1`.' },
              { flag: '--port <PORT>', def: '8443', desc: 'Cổng TCP của Panel (1..65535, cấm dùng cổng 80 và 443 vì dành riêng cho Website).' },
              { flag: '--entrance <PATH>', def: '/panel', desc: 'Đường dẫn bí mật bảo vệ trang đăng nhập (Security Entrance).' },
              { flag: '--admin-user <USER>', def: 'admin_ferrous', desc: 'Tên tài khoản quản trị viên khởi tạo.' },
              { flag: '--domain <DOMAIN>', def: '(trống)', desc: 'Gắn tên miền riêng cho Panel và tự động bật `FERROUS_SECURE_COOKIE=true` khi có TLS.' },
              { flag: '--prebuilt-binary', def: 'false', desc: 'Tải binary biên dịch sẵn từ GitHub Releases và kiểm tra `SHA256SUMS.txt`.' },
              { flag: '--no-js-toolchain', def: 'false', desc: 'Bỏ qua cài đặt bộ công cụ build JS/CSS Zero-Node.js (`bun` + `tailwindcss` standalone CLI).' },
              { flag: '--no-swap', def: 'false', desc: 'Không tự động tạo 2GB `/swapfile` trên VPS ít RAM.' },
              { flag: '--interactive / -y', def: 'auto', desc: 'Chế độ hỏi đáp tương tác hoặc tự động hoàn toàn không hỏi.' },
            ],
          },
        ],
      },
      {
        id: 'update-uninstall-env',
        heading: '2.3 Cập nhật, Gỡ cài đặt & Tệp cấu hình /etc/ferrous-panel/panel.env',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            filename: 'Cập nhật không gián đoạn & Gỡ bỏ an toàn',
            code: `# Cập nhật FerrousPanel tại chỗ (profile VPS Thin-LTO nhanh gấp 3-5 lần, giảm 60% RAM):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash

# Đồng bộ và cập nhật đồng thời cả FerrousPanel + FerrousX (ferrousx-bin & ferrousx-ctl):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash -s -- --ferrousx

# Gỡ cài đặt dịch vụ Panel nhưng BẢO TOÀN nguyên vẹn dữ liệu /www/wwwroot và Databases:
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/uninstall.sh | sudo bash`,
          },
          {
            type: 'code',
            language: 'ini',
            filename: '/etc/ferrous-panel/panel.env',
            code: `FERROUS_MODE=production
FERROUS_BIND=127.0.0.1
FERROUS_PORT=8443
FERROUS_DATA_DIR=/var/lib/ferrous-panel
FERROUS_WWWROOT=/www/wwwroot
FERROUS_BACKUPS_DIR=/var/backups/ferrous-panel
FERROUS_SYSTEMD_DIR=/etc/systemd/system
FERROUS_ADMIN_USER=admin_ferrous
FERROUS_SECURITY_ENTRANCE=/panel
FERROUS_CUSTOM_DOMAIN=
FERROUS_SECURE_COOKIE=true
RUST_LOG=info,actix_web=info`,
          },
        ],
      },
    ],
  },
  {
    slug: 'ferrousx-server',
    chapterNumber: 3,
    category: 'FerrousX Engine',
    title: 'FerrousX — Pure-Rust Web Server & Cấu hình TOML',
    summary:
      'Đặc tả chi tiết máy chủ web thuần Rust FerrousX: kiến trúc Hyper + Tokio + Rustls, thứ tự nạp cấu hình, định dạng ferrousx.toml và cấu hình từng site trong /etc/ferrousx/sites/*.toml.',
    readTime: '9 phút đọc',
    keywords: ['ferrousx', 'ferrousx.toml', 'ferrousx.env', 'static_spa', 'reverse_proxy', 'php_fpm', 'rate_limit_rps'],
    sections: [
      {
        id: 'ferrousx-arch',
        heading: '3.1 Kiến trúc FerrousX & Thứ tự ưu tiên cấu hình',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousX (`crates/ferrousx`, kho mã nguồn `github.com/Ferrous-panel/FerrousX`) là máy chủ HTTP/1.1, HTTP/2, TLS 1.2/1.3 (Rustls `ring`), FastCGI và WebSocket Reverse Proxy viết 100% bằng Rust an toàn bộ nhớ (`#![forbid(unsafe_code)]`), tiêu thụ vỏn vẹn ~11.8 MB RAM khi vận hành.',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Thứ tự ưu tiên biến môi trường (Precedence)',
            text: 'FerrousX hợp nhất cấu hình theo đúng thứ tự từ cao xuống thấp: `Process ENV > $FERROUSX_ENV_FILE > ./.env > /etc/ferrousx/ferrousx.env > /etc/ferrousx/ferrousx.toml` — không bao giờ gọi shell `eval` khi đọc file `.env`.',
          },
          {
            type: 'code',
            language: 'toml',
            filename: '/etc/ferrousx/ferrousx.toml (Master Config)',
            code: `worker_threads = 0                  # 0 = tự động theo số nhân vật lý CPU
bind_http = "0.0.0.0:80"
bind_https = "0.0.0.0:443"
sites_dir = "/etc/ferrousx/sites"
acme_webroot = "/www/acme"
acme_challenge_prefix = "/.well-known/acme-challenge/"
server_tokens = false               # Ẩn banner phiên bản máy chủ
header_read_timeout_ms = 10000
request_timeout_ms = 30000
upstream_connect_timeout_ms = 5000
max_header_bytes = 16384            # 16 KiB
max_body_bytes = 134217728          # 128 MiB
control_socket = "/run/ferrousx/panel-admin.sock"
admin_token_file = "/etc/ferrousx/admin.token"
require_peer_uid_auth = true
max_failed_attempts = 5
brute_force_lockout_secs = 60
waf_mode = "block"
enable_phpmyadmin_route = true      # Tự động định tuyến /phpadmin/ & /phpmyadmin/
phpmyadmin_upstream = "127.0.0.1:888"`,
          },
        ],
      },
      {
        id: 'site-handlers',
        heading: '3.2 Bốn chế độ Handler trong /etc/ferrousx/sites/<domain>.toml',
        blocks: [
          {
            type: 'paragraph',
            text: 'Mỗi website được lưu thành một tệp TOML độc lập trong `/etc/ferrousx/sites/`. Trước khi áp dụng, bạn luôn có thể kiểm tra cú pháp toàn bộ site và chứng chỉ TLS SNI bằng lệnh `ferrousx-bin -t` (hoặc `ferrousx-bin --check-config`).',
          },
          {
            type: 'code',
            language: 'toml',
            filename: '/etc/ferrousx/sites/app.example.com.toml',
            code: `domain = "app.example.com"
server_names = ["www.app.example.com"]
root = "/www/wwwroot/app.example.com"
rate_limit_rps = 120                # Token-bucket theo từng IP (vượt ngưỡng -> HTTP 429)
waf_mode = "block"

[acme]
prefix = "/.well-known/acme-challenge/"
webroot = "/www/acme"
serve_before_redirect = true        # Phục vụ xác thực Let's Encrypt trước khi redirect 301 HTTPS

[ssl]
enabled = true
redirect_https = true
cert_path = "/etc/letsencrypt/live/app.example.com/fullchain.pem"
key_path = "/etc/letsencrypt/live/app.example.com/privkey.pem"

# Chọn 1 trong 4 loại [handler]:
# (A) Reverse Proxy cho Rust Actix-Web / Axum / Bun SSR (hỗ trợ nâng cấp WebSocket):
[handler]
kind = "reverse_proxy"
upstream = "127.0.0.1:8080"
pass_host_header = true
forwarded_headers = true

# (B) Hoặc Static SPA cho Vite + React 19 / Vue 3 / Tailwind:
# [handler]
# kind = "static_spa"
# index_file = "index.html"
# spa_fallback = true
# clean_urls = true
# precompressed = true
# immutable_assets = true

# (C) Hoặc PHP-FPM qua Unix Socket:
# [handler]
# kind = "php_fpm"
# php_version = "8.3"
# fastcgi_socket = "/run/php/php8.3-fpm.sock"
# index_file = "index.php"

[[redirects]]
source_path = "/old-docs"
target_url = "https://app.example.com/docs"
status_code = 301
keep_query = true
enabled = true

[hotlink]
enabled = true
protected_extensions = ["png", "jpg", "webp", "mp4"]
allowed_domains = ["app.example.com"]
block_empty_referer = false

[[directory_auth]]
path = "/staging"
label = "Staging Area"
htpasswd_file = "/etc/ferrousx/htpasswd/app.example.com.htpasswd"
enabled = true`,
          },
        ],
      },
    ],
  },
  {
    slug: 'ferrousx-ipc',
    chapterNumber: 4,
    category: 'FerrousX Engine',
    title: 'FerrousX UDS Admin IPC & CLI ferrousx-ctl (fx)',
    summary:
      'Giao thức điều khiển nội bộ độ trễ micro-giây qua /run/ferrousx/panel-admin.sock: xác thực hạt nhân SO_PEERCRED + khóa 256-bit admin.token, RCU hot-reload và bảng lệnh fx.',
    readTime: '7 phút đọc',
    keywords: ['ipc', 'panel-admin.sock', 'admin.token', 'so_peercred', 'ferrousx-ctl', 'fx', 'rcu reload'],
    sections: [
      {
        id: 'uds-security',
        heading: '4.1 Bảo mật Control Plane qua Unix Domain Socket',
        blocks: [
          {
            type: 'list',
            items: [
              'Chống tấn công Symlink & Staging nguyên tử: Thư mục cha được kiểm tra không phải symlink (`0o750`), socket được khởi tạo trong thư mục tạm `0o700`, đặt quyền `0o600`/`0o660` rồi `rename` nguyên tử sang `/run/ferrousx/panel-admin.sock`.',
              'Xác thực kép SO_PEERCRED + 256-bit Token: Kiểm tra trực tiếp `uid`/`gid` của tiến trình gọi từ nhân Linux kết hợp so sánh hằng thời gian (`subtle::ConstantTimeEq`) với khóa 256-bit trong `/etc/ferrousx/admin.token` (`0600`).',
              'Phân quyền RBAC & Chống vét cạn: Hỗ trợ vai trò `FullAdmin` và `ReadOnly` (chỉ được phép gọi `status`); `BruteForceGuard` tự động khóa theo từng `uid` khi sai khóa liên tiếp.',
              'Zero-Downtime RCU Hot-Reload: Khi nhận lệnh `reload`, `panel_sync`, `vhost_add` hoặc `vhost_del`, FerrousX nạp và kiểm tra toàn bộ bundle mới rồi hoán đổi con trỏ `Arc<RwLock<Arc<LoadedBundle>>>` nguyên tử, tăng `epoch` mà không ngắt bất kỳ kết nối HTTP/WebSocket nào đang mở. Nếu socket không khả dụng, FerrousPanel tự động chuyển dự phòng sang tín hiệu `SIGHUP`.',
            ],
          },
        ],
      },
      {
        id: 'fx-cli',
        heading: '4.2 Toàn bộ lệnh CLI ferrousx-ctl (bí danh: fx)',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            filename: 'Sử dụng công cụ điều khiển FerrousX (fx / ferrousx-ctl)',
            code: `sudo fx status                      # Truy vấn số liệu thời gian thực (epoch, reqs, 429, WAF, PHP-FPM)
sudo fx test                        # Kiểm tra cú pháp ferrousx.toml + sites/*.toml + chứng chỉ TLS
sudo fx reload                      # Kích hoạt Zero-Downtime RCU hot-reload ngay lập tức
sudo fx sync                        # Đồng bộ toàn bộ cấu hình từ FerrousPanel (panel_sync)
sudo fx vhost-add docs.example.com  # Thông báo thêm/cập nhật tên miền VHost
sudo fx vhost-del docs.example.com  # Thông báo gỡ bỏ tên miền VHost
sudo fx cache                       # Xem thống kê bộ nhớ đệm FastCGI / pass-through
sudo fx token                       # Kiểm tra trạng thái tệp khóa /etc/ferrousx/admin.token
sudo fx token --rotate              # Sinh mới khóa 256-bit ngẫu nhiên (0600, nạp nóng tức thì)`,
          },
          {
            type: 'code',
            language: 'json',
            filename: 'Định dạng khung bản tin JSON qua UDS (giới hạn tối đa 64 KiB)',
            code: `// Request (kết thúc bằng ký tự xuống dòng \\n):
{
  "action": "status",
  "payload": {},
  "auth_token": "<64_hex_chars_from_etc_ferrousx_admin_token>"
}

// Response:
{
  "success": true,
  "message": "ok",
  "latency_us": 42,
  "data": {
    "epoch": 3,
    "uptime_secs": 86420,
    "total_requests": 158492,
    "active_connections": 14,
    "rate_limited": 27,
    "waf_blocked": 9
  }
}`,
          },
        ],
      },
    ],
  },
  {
    slug: 'git-deploy',
    chapterNumber: 5,
    category: 'Triển khai & Git',
    title: 'Triển khai Website & Cài đặt Git trên FerrousPanel',
    summary:
      'Hướng dẫn chi tiết tính năng Git Auto-Deploy của FerrousPanel: từ giao diện Thêm Website Mới, tự động cài đặt git, chống tiêm cờ dòng lệnh đến quy trình build tự động Full-Stack Rust + JS.',
    readTime: '10 phút đọc',
    keywords: ['git', 'git-deploy', 'clone', 'auto-deploy', 'cargo build', 'bun build', 'ferrous-deploy.toml'],
    sections: [
      {
        id: 'how-git-deploy-works',
        heading: '5.1 Cơ chế hoạt động của trình cài đặt Git trong FerrousPanel',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousPanel tích hợp sẵn bộ máy triển khai Git thực thụ trong `crates/ferrous-panel/src/modules/apps.rs` (`clone_or_sync_git_repository` và `git_deploy_app`), cho phép kéo mã nguồn trực tiếp từ GitHub, GitLab, Gitea hoặc Bitbucket về `/www/wwwroot/<domain>`, biên dịch tự động và khởi chạy dịch vụ systemd.',
          },
          {
            type: 'list',
            items: [
              'Tự động cài đặt `git` trên VPS mới: Nếu phát hiện máy chủ chưa có `git`, FerrousPanel tự động chạy `apt-get update -qq && apt-get install -y -qq git ca-certificates` ở chế độ `DEBIAN_FRONTEND=noninteractive`.',
              'Chuẩn hóa thông minh mọi dạng URL Git: Tự động chuyển đổi địa chỉ SSH (`git@github.com:org/repo.git` hoặc `ssh://git@...`) sang HTTPS, đồng thời tự tách nhánh (`branch`) nếu người dùng dán nhầm đường dẫn trình duyệt dạng `https://github.com/org/repo/tree/develop`.',
              'Chống Flag Injection tuyệt đối: Mọi URL và tên nhánh đều đi qua `validate_no_flag_injection` và luôn đặt dấu phân cách `--` trước đối số vị trí trong `git clone --depth 1 --branch <branch> -- <repo> <dir>` cùng `GIT_TERMINAL_PROMPT=0`.',
              'Tự phục hồi nhánh mặc định & Thư mục có sẵn: Nếu người dùng để mặc định nhánh `main` nhưng kho mã nguồn dùng `master`, hệ thống tự động thử lại không kèm `--branch`. Nếu thư mục đích đã có tệp giữ chỗ, Panel tự chạy `git init` + `remote add origin` + `fetch --depth 1` + `reset --hard FETCH_HEAD`.',
            ],
          },
        ],
      },
      {
        id: 'build-pipelines',
        heading: '5.2 Quy trình Build tự động theo từng nhóm Framework sau khi Git Clone',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Nhóm Runtime chọn trên Panel', key: 'runtime' },
              { header: ' Tệp nhận diện gốc', key: 'detect', mono: true },
              { header: 'Chuỗi lệnh Build & Khởi chạy tự động', key: 'pipeline' },
            ],
            rows: [
              {
                runtime: 'Actix-Web / Axum / Rocket (Rust)',
                detect: 'Cargo.toml',
                pipeline: 'Chạy `cargo build --release`, tự quét `[package]`/`[[bin]]` để lấy binary trong `target/release/<name>`, tạo systemd unit chạy dưới quyền `www-data` với `HOST=127.0.0.1` và `PORT=<port>`.',
              },
              {
                runtime: 'Vite + React 19 / Vue 3 SPA',
                detect: 'package.json',
                pipeline: 'Chạy `bun install --no-progress` và `bun --bun run build` (Zero-Node.js), tự động trỏ Document Root của FerrousX/Nginx vào thư mục đầu ra `dist/`.',
              },
              {
                runtime: 'Next.js 15 / Nuxt 3 / SvelteKit 2 / Astro 5',
                detect: 'package.json',
                pipeline: 'Biên dịch bằng `bun --bun run build`, tự chuyển đổi mọi lệnh `node`/`npm`/`npx` sang `bun --bun` và tạo dịch vụ systemd reverse proxy.',
              },
              {
                runtime: 'Deno 2 / Tailwind CSS v4 Standalone',
                detect: 'deno.json / src/input.css',
                pipeline: 'Chạy `deno task build` hoặc binary thuần `tailwindcss -i ... -o ... --minify` không cần Node.js.',
              },
              {
                runtime: 'PHP 8.4 / 8.3 (Laravel / Symfony)',
                detect: 'composer.json',
                pipeline: 'Nếu chưa có `vendor/autoload.php`, tự chạy `composer install --no-dev --optimize-autoloader` và cấu hình socket PHP-FPM.',
              },
            ],
          },
        ],
      },
      {
        id: 'deploy-this-portal',
        heading: '5.3 Hướng dẫn cài đặt Git mẫu (Full-Stack Rust + Vite React 19)',
        blocks: [
          {
            type: 'callout',
            variant: 'tip',
            title: 'Mẹo kiến trúc Full-Stack Rust + JS khi triển khai bằng Git trên FerrousPanel',
            text: 'Khi chọn Framework là `Actix-Web (Rust)`, FerrousPanel gọi `cargo build --release` ở thư mục gốc. Đặt một tệp `build.rs` tự gọi `bun --bun run build` (nếu có Bun) kết hợp nhúng thư mục `dist/` qua `rust-embed` giúp toàn bộ cả Frontend JS lẫn Backend Rust được đóng gói thành 1 binary duy nhất chỉ sau 1 cú nhấp Git Deploy!',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Triển khai hoặc cập nhật Git qua REST API / Webhook',
            code: `# 1. Đồng bộ mã nguồn mới nhất (git fetch/pull + rebuild + systemctl restart) đồng bộ:
curl -X POST "http://127.0.0.1:8443/api/apps/app-docs-example-com/git-deploy" \\
  -H "Cookie: ferrous_session=<SESSION_TOKEN>"

# 2. Hoặc chạy dưới dạng Background Job bất đồng bộ (tránh timeout Cloudflare 524 khi Cargo đang biên dịch):
curl -X POST "http://127.0.0.1:8443/api/jobs/apps/app-docs-example-com/git-deploy" \\
  -H "Cookie: ferrous_session=<SESSION_TOKEN>"
# Sau đó theo dõi tiến độ qua: GET /api/jobs/<JOB_ID>/poll`,
          },
        ],
      },
    ],
  },
  {
    slug: 'frameworks',
    chapterNumber: 6,
    category: 'Triển khai & Git',
    title: 'Danh mục 23+ Framework JS/TS, Rust & Đa Ngôn Ngữ',
    summary:
      'Bảng tra cứu toàn bộ các framework được FerrousPanel hỗ trợ nguyên bản, cơ chế dịch lệnh Zero-Node.js và cấu hình cô lập systemd cho từng ứng dụng.',
    readTime: '7 phút đọc',
    keywords: ['framework', 'vite', 'react 19', 'nextjs', 'nuxt', 'sveltekit', 'astro', 'actix-web', 'axum', 'bun'],
    sections: [
      {
        id: 'supported-matrix',
        heading: '6.1 Ma trận 23+ Runtime & Framework được hỗ trợ trực tiếp',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Phân nhóm', key: 'group' },
              { header: 'Framework trong DeployModal', key: 'fw', mono: true },
              { header: 'Cơ chế phục vụ & Thực thi mặc định', key: 'exec' },
            ],
            rows: [
              {
                group: '1. Rust Native',
                fw: 'Actix-Web (Rust) · Axum (Rust) · Rocket (Rust)',
                exec: 'Biên dịch `cargo build --release`, chạy binary gốc `target/release/<app>` qua systemd + Reverse Proxy.',
              },
              {
                group: '2. JS/CSS Static SPA',
                fw: 'Static HTML / SPA · Vite + React 19 / Vue 3 SPA',
                exec: 'Build bằng Bun / Tailwind CLI (Zero-Node.js), phục vụ trực tiếp từ FerrousX `static_spa` hoặc Nginx `try_files`.',
              },
              {
                group: '2. JS/TS SSR & API',
                fw: 'Next.js 15 · Nuxt 3 · SvelteKit 2 · Astro 5 · Remix v7 · NestJS 10 · Bun / ElysiaJS · Deno 2',
                exec: 'Thực thi trực tiếp bằng `/usr/local/bin/bun` hoặc `/usr/local/bin/deno` không cần cài đặt Node.js.',
              },
              {
                group: '3. PHP Enterprise',
                fw: 'PHP 8.3-FPM (8.4/8.3/8.2/8.1/7.4) · PHP / Symfony 7',
                exec: 'Giao tiếp FastCGI qua Unix socket `/run/php/php8.x-fpm.sock` (hỗ trợ Laravel 11, WordPress, Symfony 7).',
              },
              {
                group: '3. Polyglot & WASI',
                fw: 'FastAPI · Django 5 · Flask 3 · Go Fiber/Gin · Spring Boot 3 · .NET 8 · Rails 3.3 · C++20/Zig · WASI Wasmtime',
                exec: 'Quản lý vòng đời qua systemd unit riêng với giới hạn `MemoryMax` và kiểm tra `systemctl is-active` thật.',
              },
            ],
          },
        ],
      },
      {
        id: 'systemd-sandbox',
        heading: '6.2 Cơ chế chuẩn hóa Zero-Node.js & Systemd Sandbox',
        blocks: [
          {
            type: 'paragraph',
            text: 'Hàm `normalize_zero_node_exec_command` tự động chuyển đổi các lệnh truyền thống như `node server.js`, `npm start`, `pnpm run start`, `npx ...` sang `/usr/local/bin/bun --bun ...`, đồng thời tự động tiêm các biến môi trường `PORT`, `HOST=127.0.0.1`, `HOSTNAME=127.0.0.1`, `NITRO_PORT`, `NODE_ENV=production` (hoặc `ROCKET_PORT`, `RUST_LOG=info` đối với Rust).',
          },
          {
            type: 'code',
            language: 'ini',
            filename: '/etc/systemd/system/ferrous-app-docs-example-com.service',
            code: `[Unit]
Description=FerrousPanel App docs-example-com (docs.example.com)
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/www/wwwroot/docs.example.com
ExecStart=/www/wwwroot/docs.example.com/target/release/ferrous-ecosystem-docs
Restart=on-failure
RestartSec=3
MemoryMax=256M
NoNewPrivileges=true
PrivateTmp=true
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
Environment="HOME=/tmp"
Environment="HOST=127.0.0.1"
Environment="PORT=8080"
Environment="RUST_LOG=info"

[Install]
WantedBy=multi-user.target`,
          },
        ],
      },
    ],
  },
];

const DOCS_CHAPTERS_PART_2 = [
  {
    slug: 'ssl-webserver',
    chapterNumber: 7,
    category: 'Hạ tầng Web',
    title: 'Chứng chỉ SSL/TLS & Chuyển đổi Kép Nginx ⇄ FerrousX',
    summary:
      'Quy trình cấp chứng chỉ Let’s Encrypt tự động kiểm tra DNS trước, cơ chế dự phòng OpenSSL X.509 self-signed và chuyển đổi nóng giữa Nginx và FerrousX có rollback.',
    readTime: '7 phút đọc',
    keywords: ['ssl', 'letsencrypt', 'certbot', 'https', 'nginx', 'switch engine', 'acme'],
    sections: [
      {
        id: 'ssl-lifecycle',
        heading: '7.1 Quản lý vòng đời chứng chỉ SSL/TLS thực tế',
        blocks: [
          {
            type: 'list',
            items: [
              'Kiểm tra DNS Preflight trước khi gọi Certbot: Trước khi chạy `certbot certonly --webroot -w /www/acme`, FerrousPanel phân giải DNS thật của tên miền để đảm bảo bản ghi A/AAAA đã trỏ về VPS, tránh làm tiêu tốn hạn ngạch rate-limit của Let’s Encrypt.',
              'Không bao giờ ghi cấu hình chứng chỉ ảo: Panel chỉ bật chỉ thị TLS trên Nginx/FerrousX sau khi cặp tệp `fullchain.pem` và `privkey.pem` thực sự tồn tại và hợp lệ trên đĩa — ngăn chặn triệt để lỗi sập `nginx -t`.',
              'Tự động dự phòng Self-Signed HTTPS (cổng 443 chạy ngay): Khi triển khai tên miền mới chưa kịp trỏ DNS hoặc dùng sau Cloudflare Full SSL, Panel tự động sinh chứng chỉ RSA-2048 X.509 v3 kèm SAN qua OpenSSL để cổng 443 hoạt động tức thì, và nâng cấp lên Let’s Encrypt bất cứ lúc nào.',
              'Đọc hạn chứng chỉ thật & Gia hạn tự động: Đọc trực tiếp ngày hết hạn từ chứng chỉ X.509 trên đĩa và quản lý `systemd` timer tự động gia hạn kèm `--deploy-hook` nạp lại Web Server.',
            ],
          },
        ],
      },
      {
        id: 'dual-engine-switch',
        heading: '7.2 Chuyển đổi không chồng chéo cổng giữa Nginx và FerrousX',
        blocks: [
          {
            type: 'paragraph',
            text: 'Mọi thiết lập nâng cao của từng site (`rateLimitRps`, `redirects`, `hotlinkProtection`, `directoryAuth` dùng chung định dạng `$apr1$` htpasswd, `websocketEnabled`) đều được biên dịch đồng nhất cho cả Nginx lẫn FerrousX. Nếu bật cờ mà engine hiện tại không hỗ trợ (ví dụ `http3Quic: true` trên bản Nginx 1.24 mặc định của Ubuntu 24.04), API trả về `HTTP 409 Conflict` kèm lời giải thích rõ ràng thay vì âm thầm bỏ qua.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Chuyển đổi Web Engine an toàn qua CLI hoặc API',
            code: `# Kiểm tra engine đang hoạt động:
sudo fp webserver

# Chuyển từ Nginx sang FerrousX (kèm kiểm tra cú pháp, probe HTTP & tự động rollback nếu lỗi):
sudo fp webserver ferrousx

# Hoặc chuyển ngược về Nginx bất kỳ lúc nào:
sudo fp webserver nginx`,
          },
        ],
      },
    ],
  },
  {
    slug: 'databases',
    chapterNumber: 8,
    category: 'Dữ liệu & Dịch vụ',
    title: 'Cơ sở dữ liệu & Quản trị Kép FerrousAdmin + Myphpadmin',
    summary:
      'Quản trị MariaDB 11.4, PostgreSQL 17 và SQLite 3 WAL với cơ chế bảo mật mật khẩu qua stdin và kiến trúc Dual-Mode SQL Studio đồng bộ 2 chiều kèm Single Sign-On.',
    readTime: '6 phút đọc',
    keywords: ['database', 'mariadb', 'postgresql', 'sqlite', 'phpmyadmin', 'ferrousadmin', 'sso'],
    sections: [
      {
        id: 'db-engines-security',
        heading: '8.1 Hỗ trợ đa hệ quản trị SQL & Bảo mật thông tin xác thực',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousPanel hỗ trợ khởi tạo database, phân quyền người dùng, duyệt bảng, thực thi truy vấn SQL, import/export tệp `.sql` (lên tới 64 MiB) cho cả MariaDB, PostgreSQL và SQLite 3 (chế độ WAL nhúng thuần Rust).',
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Truyền thông tin xác thực qua đường ống stdin (Zero-Argv Leak)',
            text: 'Mọi thao tác gọi `mysql`, `mysqldump`, `psql` hoặc `pg_dump` đều truyền mật khẩu qua đường ống `stdin` (`run_with_stdin`), tuyệt đối không bao giờ truyền mật khẩu trên tham số dòng lệnh `-p...` hay ghi vào tệp nhật ký.',
          },
        ],
      },
      {
        id: 'dual-mode-studio',
        heading: '8.2 Kiến trúc Quản trị CSDL Kép (FerrousAdmin + Myphpadmin SSO)',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Giao diện quản trị', key: 'ui', mono: true },
              { header: 'Đường dẫn', key: 'route', mono: true },
              { header: 'Đặc điểm nổi bật', key: 'feature' },
            ],
            rows: [
              {
                ui: 'FerrousAdmin (Pure-Rust)',
                route: '/phpadmin/',
                feature: 'Trình quản trị SQL siêu nhẹ viết bằng Rust nhúng sẵn trong Panel, duyệt bảng, chạy query, xuất/nhập SQL tức thì không cần PHP.',
              },
              {
                ui: 'Myphpadmin 5.2.3',
                route: '/phpmyadmin/',
                feature: 'Chạy song song với FerrousAdmin, tự động khám phá đồng bộ schema MariaDB hai chiều và hỗ trợ tự động đăng nhập SSO khi quản trị viên đã xác thực vào Panel.',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'ops-suite',
    chapterNumber: 9,
    category: 'Dữ liệu & Dịch vụ',
    title: 'SafePath File Manager, Multi-PHP, Mail DKIM & Zstd Backup',
    summary:
      'Chi tiết bộ công cụ vận hành máy chủ hàng ngày: quản lý tệp chống SSRF/Zip-Slip, đa phiên bản PHP-FPM, máy chủ thư Postfix/Dovecot, Crontab, SFTP Chroot và sao lưu Zstd.',
    readTime: '8 phút đọc',
    keywords: ['safepath', 'ssrf', 'zip-slip', 'php-fpm', 'postfix', 'dkim', 'backup', 'zstd', 'cron'],
    sections: [
      {
        id: 'safepath-files',
        heading: '9.1 SafePath File Manager: Cô lập đường dẫn, chống SSRF & Zip-Slip',
        blocks: [
          {
            type: 'list',
            items: [
              'Cô lập tuyệt đối trong `/www/wwwroot`: Mọi thao tác đọc, sửa, đổi tên, nén, giải nén và phân quyền (`batch-chmod`) đều đi qua kiểu dữ liệu `SafePath` đã `canonicalize`, khóa chặt mọi nỗ lực leo thang `../` hoặc thoát qua symlink.',
              'Phòng thủ SSRF đa tầng trên `remote-download`: Tải tệp từ xa ép buộc `--max-redirs 0`, `--proto-redir =http,https`, phân giải DNS trước và ghim cứng IP qua `--resolve`, đồng thời chặn toàn bộ dải nội bộ RFC1918, loopback, CGNAT `100.64.0.0/10`, AWS/Cloud metadata `169.254.169.254`, IPv6-mapped IPv4 `::ffff:a.b.c.d` và các dạng biểu diễn IP thập phân/bát phân/thập lục phân.',
              'Giải nén chống Zip-Slip & Symlink Attack: Kiểm tra danh sách mục tệp trước khi bung nén đối với cả `.tar`/`.tar.gz` (`tar -tf` + `tar -tvf` an toàn với tên tệp chứa khoảng trắng) lẫn `.zip` (`unzip -Z` kèm kiểm tra thư mục tạm staging).',
            ],
          },
        ],
      },
      {
        id: 'php-mail-backup',
        heading: '9.2 Multi-PHP FPM, Mail Server DKIM & Sao lưu nén Zstd',
        blocks: [
          {
            type: 'list',
            items: [
              'Multi-PHP (`8.4 / 8.3 / 8.2 / 8.1 / 7.4`): Bật/tắt extension và tinh chỉnh `php.ini` luôn đi kèm kiểm tra cú pháp `php-fpm -t` và tự động khôi phục bản chụp cũ nếu cấu hình gây lỗi; hỗ trợ đổi phiên bản socket PHP riêng cho từng website.',
              'Mail Server (Postfix / Dovecot): Sinh khóa DKIM RSA-2048 thật qua `openssl` (quyền `0600`), xác minh bản ghi DNS thật bằng `dig +short TXT` cho SPF/DKIM/DMARC, cập nhật bản đồ hộp thư ảo nguyên tử kèm `postmap` + reload có rollback.',
              'cPanel Suite (Crontab, SFTP Chroot & Zstd Backups): Quản lý `crontab -u` thực tế, tạo tài khoản SFTP giới hạn thư mục, nén bản sao lưu bằng thuật toán tốc độ cao `tar --zstd` và bắt buộc đối chiếu mã băm `SHA-256` trước khi khôi phục (`restore`).',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'security',
    chapterNumber: 10,
    category: 'Bảo mật & Vận hành',
    title: 'Bảo mật Hệ thống, UFW Anti-Lockout, Fail2ban & SSH',
    summary:
      'Kiến trúc phòng thủ chiều sâu của FerrousPanel: xác thực Argon2id, chống tự khóa cổng quản trị, kiểm tra sshd -t tự rollback, WebSSH chỉ đọc và tối ưu hóa nhân Linux.',
    readTime: '8 phút đọc',
    keywords: ['security', 'argon2id', 'ufw', 'fail2ban', 'ssh', 'webssh', 'sysctl', 'fim', 'audit'],
    sections: [
      {
        id: 'auth-hardening',
        heading: '10.1 Xác thực phiên, Giới hạn tốc độ & Nhật ký Kiểm toán',
        blocks: [
          {
            type: 'list',
            items: [
              'Mật khẩu & Phiên đăng nhập chuẩn mật mã học: Mật khẩu quản trị băm bằng Argon2id lưu trong tệp quyền `0600`. Token phiên dài 32 byte sinh từ `OsRng`, chỉ lưu bản băm `SHA-256` trong SQLite và so sánh hằng thời gian (`subtle`).',
              'Bảo vệ Cookie & Chống Brute-Force: Cookie thiết lập `HttpOnly; SameSite=Strict` (tự động gắn `Secure` khi chạy trên HTTPS). Giới hạn đăng nhập sai tối đa `5 lần / 15 phút / IP` (vượt ngưỡng trả `HTTP 429 Too Many Requests`).',
              'Audit Log toàn diện: Mọi hành động thay đổi cấu hình đều ghi nhận người thực hiện (`actor`), địa chỉ IP thực và chi tiết tác vụ vào kho kiểm toán.',
            ],
          },
        ],
      },
      {
        id: 'ufw-ssh-sysctl',
        heading: '10.2 UFW Anti-Lockout, Fail2ban, SSH Hardening & System Optimizer',
        blocks: [
          {
            type: 'list',
            items: [
              'UFW Anti-Lockout Guard: Đọc trạng thái thực qua `ufw status numbered` và tự động chặn thao tác xóa hoặc đóng cổng SSH hiện hành cũng như cổng FerrousPanel trừ khi quản trị viên xác nhận hai bước tường minh (`?force=true`).',
              'Fail2ban & FIM Scan: Cấm/gỡ cấm IP trực tiếp qua `fail2ban-client` và quét toàn vẹn tệp tin bằng chữ ký băm `SHA-256` (File Integrity Monitoring).',
              'Quản trị OpenSSH an toàn: Đổi cổng SSH bắt buộc cờ `confirmPortChange: true`, kiểm chứng tệp cấu hình bằng `sshd -t` trước khi nạp lại và tự động hoàn tác nếu lỗi; sinh cặp khóa Ed25519/RSA thật qua `ssh-keygen`.',
              'WebSSH Allowlist thu hẹp: Giao diện dòng lệnh nhanh trên web chỉ cho phép các lệnh chẩn đoán chỉ đọc an toàn (`sysctl`/`ip` chỉ đọc, chặn `ss -K`, chặn `journalctl --vacuum*`, giới hạn `ls` bên trong `wwwroot`/`data_dir` sau khi `canonicalize`).',
              'System Optimizer (`/etc/sysctl.d/99-ferrous-optimizer.conf`): Chỉ áp dụng danh sách tham số nhân `sysctl` an toàn, xác nhận bằng `sysctl -p` kết hợp đọc ngược `/proc/sys` và tự động rollback khi xảy ra lỗi.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'cli-reference',
    chapterNumber: 11,
    category: 'Tham chiếu',
    title: 'Tham chiếu Toàn bộ Lệnh CLI fp / ferrous (1–19)',
    summary:
      'Bảng tra cứu đầy đủ 19 lệnh quản trị trên thiết bị đầu cuối của FerrousPanel — hỗ trợ gọi theo tên lệnh tường minh hoặc theo số thứ tự tắt fp 1..19.',
    readTime: '6 phút đọc',
    keywords: ['cli', 'fp', 'ferrous', 'fp status', 'fp passwd', 'fp ssl', 'fp update', 'fp webserver'],
    sections: [
      {
        id: 'fp-commands-table',
        heading: '11.1 Danh sách 19 lệnh quản trị của công cụ fp',
        blocks: [
          {
            type: 'paragraph',
            text: 'Gõ `sudo fp` không kèm đối số để mở bảng điều khiển tương tác trên terminal, hoặc gọi trực tiếp từng lệnh theo bảng dưới đây:',
          },
          {
            type: 'table',
            columns: [
              { header: 'Mã số', key: 'num', mono: true },
              { header: 'Cú pháp lệnh', key: 'cmd', mono: true },
              { header: 'Chức năng thực hiện', key: 'desc' },
            ],
            rows: [
              { num: 'fp 1', cmd: 'sudo fp restart', desc: 'Khởi động lại dịch vụ `ferrous-panel.service`.' },
              { num: 'fp 2', cmd: 'sudo fp stop', desc: 'Dừng dịch vụ `ferrous-panel.service`.' },
              { num: 'fp 3', cmd: 'sudo fp start', desc: 'Bật dịch vụ `ferrous-panel.service`.' },
              { num: 'fp 4', cmd: 'sudo fp reload', desc: 'Nạp lại cả Web Server Engine đang chạy (Nginx/FerrousX) và Panel.' },
              { num: 'fp 5', cmd: 'sudo fp passwd [--generate]', desc: 'Đổi mật khẩu Admin (nhập ẩn hoặc tự sinh chuỗi 24 ký tự từ `OsRng`, lưu Argon2id).' },
              { num: 'fp 6', cmd: 'sudo fp username [USER]', desc: 'Đổi tên đăng nhập của quản trị viên.' },
              { num: 'fp 7', cmd: 'sudo fp port [PORT]', desc: 'Đổi cổng lắng nghe trong `panel.env` (không nhận 80/443) và tự mở quy tắc UFW.' },
              { num: 'fp 8', cmd: 'sudo fp entrance [PATH]', desc: 'Đổi đường dẫn Security Entrance (ví dụ `/admin-secret`).' },
              { num: 'fp 9', cmd: 'sudo fp clear-entrance', desc: 'Đặt lại đường dẫn Security Entrance về gốc `/`.' },
              { num: 'fp 10', cmd: 'sudo fp domain [DOMAIN]', desc: 'Gắn tên miền riêng cho trang quản trị Panel.' },
              { num: 'fp 11', cmd: 'sudo fp repair', desc: 'Kiểm tra cú pháp Web Server, sửa quyền `/www/acme` và nạp lại dịch vụ.' },
              { num: 'fp 12', cmd: 'sudo fp clear-domain', desc: 'Gỡ bỏ cấu hình tên miền riêng của Panel.' },
              { num: 'fp 13', cmd: 'sudo fp bind [127.0.0.1|0.0.0.0]', desc: 'Chuyển chế độ lắng nghe nội bộ (loopback) hoặc công khai.' },
              { num: 'fp 14', cmd: 'sudo fp status', desc: 'Hiển thị URL truy cập, Web Engine hiện tại, đường dẫn tệp xác thực và tài khoản Admin.' },
              { num: 'fp 15', cmd: 'sudo fp check', desc: 'Kiểm tra trạng thái thực tế của `ferrous-panel`, `nginx`/`ferrousx`, `mariadb`, `postgresql`, `php8.3-fpm`.' },
              { num: 'fp 16', cmd: 'sudo fp logs [-n 40]', desc: 'Xem nhật ký `journalctl` gần nhất của `ferrous-panel.service`.' },
              { num: 'fp 17', cmd: 'sudo fp update [--check|--prebuilt|--ferrousx|--rollback]', desc: 'Kiểm tra bản mới, nâng cấp nhanh bằng binary dựng sẵn, cập nhật kèm FerrousX hoặc quay lui (`--rollback`) về bản chạy tốt trước đó.' },
              { num: 'fp 18', cmd: 'sudo fp ssl [DOMAIN] [--self-signed|--disable]', desc: 'Cấp/gia hạn chứng chỉ HTTPS trực tiếp cho cổng Panel (Let’s Encrypt hoặc OpenSSL self-signed).' },
              { num: 'fp 19', cmd: 'sudo fp webserver [nginx|ferrousx]', desc: 'Xem hoặc chuyển đổi nóng động cơ Web Server phía trước.' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'api-experimental',
    chapterNumber: 12,
    category: 'Tham chiếu',
    title: 'Tham chiếu REST API, Capabilities & Phân hệ Thực nghiệm',
    summary:
      'Tổng hợp các nhóm REST API của FerrousPanel, cơ chế báo cáo năng lực máy chủ GET /api/capabilities, các phân hệ experimental và bộ kiểm thử khói 14 điểm.',
    readTime: '8 phút đọc',
    keywords: ['api', 'capabilities', '409 conflict', 'wasi', 'wireguard', 'polyglot ffi', 'ebpf', 'smoke-test'],
    sections: [
      {
        id: 'rest-api-map',
        heading: '12.1 Bản đồ các Endpoint REST API chính (/api/*)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Tất cả các đường dẫn dưới `/api` (ngoại trừ `/api/health` và `/api/auth/login`) đều được bảo vệ bởi middleware xác thực phiên `require_auth`. Đối với các tác vụ tốn thời gian (biên dịch Cargo/Bun, cấp SSL, sao lưu nén Zstd), hệ thống cung cấp hàng đợi `/api/jobs/*` để tránh lỗi cắt kết nối HTTP 522/524.',
          },
          {
            type: 'table',
            columns: [
              { header: 'Phân hệ', key: 'mod' },
              { header: 'Endpoint tiêu biểu', key: 'ep', mono: true },
              { header: 'Mô tả nghiệp vụ', key: 'desc' },
            ],
            rows: [
              { mod: 'Auth & Health', ep: 'GET /api/health · POST /api/auth/login · GET /api/capabilities', desc: 'Kiểm tra sức khỏe dịch vụ, đăng nhập phiên và thăm dò gói phần mềm thực tế trên máy chủ.' },
              { mod: 'Web Engine & IPC', ep: 'GET|PUT /api/webserver · POST /api/webserver/switch · GET|POST /api/ferrousx/ipc/*', desc: 'Quản lý cấu hình Web Server chung, chuyển đổi Nginx ⇄ FerrousX và gửi lệnh UDS IPC.' },
              { mod: 'Websites & Git', ep: 'GET|POST /api/apps · POST /api/apps/{id}/git-deploy · POST /api/apps/{id}/rebuild · PUT /api/apps/{id}/site-settings', desc: 'Triển khai ứng dụng, kéo mã Git mới, biên dịch lại và cấu hình SSL / Rate Limit / Redirect / Auth.' },
              { mod: 'Background Jobs', ep: 'POST /api/jobs/apps/{id}/git-deploy · GET /api/jobs/{id}/poll', desc: 'Thực thi bất đồng bộ cho Git Deploy, Rebuild, Renew SSL và tạo bản sao lưu.' },
              { mod: 'Databases & PMA', ep: 'GET|POST /api/databases · POST /api/databases/{id}/query · /phpadmin/api/* · /phpmyadmin/api/*', desc: 'Khởi tạo DB, thực thi SQL, xuất/nhập dữ liệu và phục vụ giao diện quản trị CSDL kép.' },
              { mod: 'Files & SysOps', ep: 'GET|POST /api/files/{app_id} · POST /api/files/{app_id}/remote-download · GET /api/sysops/overview', desc: 'Quản lý tệp SafePath chống SSRF và giám sát tiến trình `/proc`, cổng mạng `ss`, dung lượng đĩa `df`.' },
              { mod: 'Security & Ops', ep: 'GET /api/security · POST /api/security/ufw · GET|POST /api/mail · GET|POST /api/cpanel/backups', desc: 'Quản lý tường lửa UFW, Fail2ban, FIM scan, máy chủ thư DKIM, Crontab và sao lưu Zstd.' },
            ],
          },
        ],
      },
      {
        id: 'capabilities-experimental',
        heading: '12.2 Cơ chế Live Capabilities & Ba phân hệ Thực nghiệm (Experimental)',
        blocks: [
          {
            type: 'callout',
            variant: 'warning',
            title: 'Minh bạch trạng thái với GET /api/capabilities',
            text: 'Mỗi tính năng được gắn một trong 4 trạng thái thực tế: `ready`, `degraded`, `unavailable` hoặc `experimental`. Các phân hệ `experimental` bên dưới yêu cầu công cụ/nhân mở rộng bên ngoài; khi chưa cài đặt trên VPS, giao diện sẽ hiển thị rõ lý do cùng lệnh cài (`fixHint`) và trả về `HTTP 409 Conflict` khi gọi thực thi.',
          },
          {
            type: 'list',
            items: [
              'Rust Edge Cloud (`edge_cloud_wasi`, `edge_cloud_oci`, `edge_cloud_wireguard`): Yêu cầu `wasmtime` để chạy WASI Preview 2 Workers, `podman` hoặc `docker` cho container OCI, và `wg` (`wireguard-tools`) cho mạng lưới WireGuard Mesh kèm ảnh chụp BLAKE3.',
              'Polyglot FFI Bridge Compiler (`polyglot_ffi`): Yêu cầu cài sẵn `rustc` và `cargo` trên VPS để biên dịch thư viện liên kết động `cdylib` (`libferrous_bridge.so`) kết nối trực tiếp ABI với các ngôn ngữ bậc cao.',
              'eBPF / XDP Anti-DDoS (`ebpf_xdp`): Hiện tại tập trung vào gia cố chống SYN-flood qua `sysctl` và giới hạn tốc độ tầng 7; việc nạp trực tiếp bytecode XDP vào nhân mạng đang ở giai đoạn thử nghiệm và không bật mặc định.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Kiểm chứng chất lượng toàn diện trên Ubuntu 24.04 LTS',
            code: `cargo check --workspace --all-targets
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --release --workspace

# Chạy bộ kiểm thử khói & bảo mật 14 hạng mục (PASS / FAIL / SKIP):
sudo bash scripts/smoke-test.sh`,
          },
        ],
      },
    ],
  },
];

const ALL_DOC_CHAPTERS = [...DOCS_CHAPTERS_PART_1, ...DOCS_CHAPTERS_PART_2];

const ECOSYSTEM_METRICS = [
  { label: 'Mức tiêu thụ RAM FerrousX', value: '~11.8 MB', detail: 'Nhẹ hơn ~3.2x so với stack C/script truyền thống' },
  { label: 'Phụ thuộc Node.js trên VPS', value: '0 Bytes', detail: '100% Pure-Rust Binary nhúng giao diện qua rust-embed' },
  { label: 'Framework Hỗ trợ Git-Deploy', value: '23+ Runtimes', detail: 'Rust Native, Vite/React 19, Next 15, Nuxt 3, PHP 8.4, Go, Python' },
  { label: 'An toàn bộ nhớ & Thực thi', value: '100% Safe Rust', detail: '#![forbid(unsafe_code)] · Allowlist execve · Zero sh -c' },
];

const COMPARISON_ROWS = [
  {
    criterion: 'Ngôn ngữ nhân & Phụ thuộc máy chủ',
    ferrous: '100% Pure-Rust (ferrous-panel + ferrousx-bin), 0 Node.js / 0 Python daemon',
    legacy: 'Python / PHP / Node.js nặng nề, kéo theo hàng trăm gói runtime dễ xung đột',
  },
  {
    criterion: 'Độ trung thực số liệu & Trạng thái lỗi',
    ferrous: 'Đọc thật từ /proc & sysinfo; thiếu binary báo HTTP 409 + lệnh cài gợi ý',
    legacy: 'Thường ẩn lỗi shell hoặc hiển thị chỉ số giả lập khi thiếu công cụ nền',
  },
  {
    criterion: 'Thực thi lệnh đặc quyền & Chống SSRF',
    ferrous: 'Allowlist execve + `--` chống flag injection, SafePath + ghim IP chống SSRF',
    legacy: 'Gọi chuỗi `sh -c` dễ tổn thương command injection và path traversal',
  },
  {
    criterion: 'Web Server & Nạp nóng cấu hình',
    ferrous: 'Kép Nginx ⇄ FerrousX (UDS IPC SO_PEERCRED + 256-bit Token + RCU 0-downtime)',
    legacy: 'Cố định 1 web server, reload toàn cục dễ gây gián đoạn kết nối nếu lỗi cú pháp',
  },
  {
    criterion: 'Triển khai Git & Frontend hiện đại',
    ferrous: 'Git Clone/Pull an toàn + tự build Cargo & Bun/Tailwind CLI (Zero-Node.js)',
    legacy: 'Phải cài Node.js/npm thủ công, cấu hình PM2 và reverse proxy rời rạc',
  },
  {
    criterion: 'Quản trị Cơ sở dữ liệu SQL',
    ferrous: 'Chạy song song FerrousAdmin (/phpadmin/) & Myphpadmin (/phpmyadmin/) SSO, mật khẩu qua stdin',
    legacy: 'Chỉ có phpMyAdmin độc lập, dễ lộ mật khẩu trên dòng lệnh khi backup',
  },
];

const state = {
  route: 'showcase',
  docSlug: 'overview',
  dark: true,
  searchOpen: false,
  searchQuery: '',
  backendOnline: false,
  modeLabel: 'Zero-Node Static SPA Ready',
  install: {
    engine: 'ferrousx',
    bind: '127.0.0.1',
    port: 8443,
    entrance: '/panel',
    domain: '',
    prebuiltBinary: false,
    noJsToolchain: false,
  },
  vhost: {
    domain: 'docs.ferrouspanel.dev',
    framework: 'Actix-Web (Rust)',
    internalPort: 8080,
    rateLimitRps: 120,
    sslEnabled: true,
    websocketEnabled: true,
    gitRepoUrl: 'https://github.com/Ferrous-panel/ferrous-ecosystem-docs.git',
    tab: 'ferrousx',
  },
  gitGuide: {
    domain: 'docs.yourdomain.com',
    repoUrl: 'https://github.com/your-account/ferrous-ecosystem-docs.git',
    branch: 'main',
    mode: 'rust',
  },
};

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const LOGO_SVG = `<svg width="34" height="34" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g1" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#FB923C"/><stop offset="50%" stop-color="#EA580C"/><stop offset="100%" stop-color="#9A3412"/></linearGradient><linearGradient id="g2" x1="12" y1="10" x2="52" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#1E293B"/><stop offset="100%" stop-color="#0F172A"/></linearGradient></defs><path d="M29 3h6l1.2 4.6a22.5 22.5 0 0 1 5.1 2.1l4.1-2.4 4.2 4.2-2.4 4.1a22.5 22.5 0 0 1 2.1 5.1L54 22v6l-4.6 1.2a22.5 22.5 0 0 1 0 5.6L54 36v6l-4.7 1.3a22.5 22.5 0 0 1-2.1 5.1l2.4 4.1-4.2 4.2-4.1-2.4a22.5 22.5 0 0 1-5.1 2.1L35 61h-6l-1.2-4.6a22.5 22.5 0 0 1-5.1-2.1l-4.1 2.4-4.2-4.2 2.4-4.1a22.5 22.5 0 0 1-2.1-5.1L10 42v-6l4.6-1.2a22.5 22.5 0 0 1 0 5.6L10 28v-6l4.7-1.3a22.5 22.5 0 0 1 2.1-5.1l-2.4-4.1 4.2-4.2 4.1 2.4a22.5 22.5 0 0 1 5.1-2.1L29 3Z" fill="url(#g1)"/><polygon points="32,11 49,21 49,43 32,53 15,43 15,21" fill="url(#g2)" stroke="#F97316" stroke-width="1.75"/><path d="M23 22h18v4.5H28v5h10v4.5H28V44h-5V22Z" fill="#F8FAFC"/><path d="M36 36h6v8h-6v-8Z" fill="#F97316"/><circle cx="41" cy="24.25" r="2.25" fill="#FB923C"/></svg>`;

let snippetCounter = 0;
const snippetStore = new Map();

function codeBox(filename, code) {
  const id = `snip-${++snippetCounter}`;
  snippetStore.set(id, code);
  return `
    <div class="code-box">
      <div class="code-head">
        <span>${esc(filename)}</span>
        <button type="button" class="copy-btn" data-copy-id="${id}">Sao chép</button>
      </div>
      <pre><code>${esc(code)}</code></pre>
    </div>
  `;
}

function computeInstallOutput() {
  const req = state.install;
  const flags = [];
  const warnings = [];
  if (req.engine === 'ferrousx') flags.push('--engine ferrousx');
  let port = Number(req.port) || 8443;
  if (port === 80 || port === 443) {
    warnings.push('Cổng 80 và 443 dành riêng cho Website trên FerrousX/Nginx; tự chuyển cổng Panel về 8443.');
    port = 8443;
  }
  if (req.bind !== '127.0.0.1') {
    flags.push(`--bind ${req.bind}`);
    if (!req.domain.trim()) {
      warnings.push('Cảnh báo bảo mật: Bind công khai (0.0.0.0) chưa gắn domain HTTPS sẽ chạy HTTP không mã hóa cho tới khi chạy `sudo fp ssl`.');
    }
  }
  if (port !== 8443) flags.push(`--port ${port}`);
  const ent = req.entrance.trim() || '/panel';
  if (ent !== '/panel') flags.push(`--entrance ${ent.startsWith('/') ? ent : '/' + ent}`);
  if (req.domain.trim()) flags.push(`--domain ${req.domain.trim()}`);
  if (req.prebuiltBinary) flags.push('--prebuilt-binary');
  if (req.noJsToolchain) flags.push('--no-js-toolchain');

  const base = 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash';
  const installCmd = flags.length ? `${base} -s -- ${flags.join(' ')}` : base;
  const accessCmd =
    req.bind === '127.0.0.1'
      ? `ssh -N -L ${port}:127.0.0.1:${port} root@<VPS_IP>\n# Mở trình duyệt: http://127.0.0.1:${port}${ent}`
      : req.domain.trim()
      ? `sudo fp ssl ${req.domain.trim()}`
      : `sudo fp ssl --self-signed && echo "https://<VPS_IP>:${port}${ent}"`;
  const updateCmd =
    req.engine === 'ferrousx'
      ? 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash -s -- --ferrousx'
      : 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash';
  return { installCmd, accessCmd, updateCmd, warnings };
}

function computeVhostOutput() {
  const v = state.vhost;
  const cleaned = v.domain.trim().toLowerCase().replace(/[^a-z0-9.-]/g, '');
  const domain = cleaned.includes('.') ? cleaned : 'docs.ferrouspanel.dev';
  const slug = domain.replace(/\./g, '-');
  const port = Number(v.internalPort) || 8080;
  const isStatic = v.framework.includes('Vite');
  const isPhp = v.framework.includes('PHP');
  const docRoot = isStatic ? `/www/wwwroot/${domain}/dist` : isPhp ? `/www/wwwroot/${domain}/public` : `/www/wwwroot/${domain}`;

  const handlerToml = isStatic
    ? `[handler]\nkind = "static_spa"\nindex_file = "index.html"\nspa_fallback = true\nclean_urls = true\nprecompressed = true\nimmutable_assets = true`
    : isPhp
    ? `[handler]\nkind = "php_fpm"\nphp_version = "8.3"\nfastcgi_socket = "/run/php/php8.3-fpm.sock"\nindex_file = "index.php"`
    : `[handler]\nkind = "reverse_proxy"\nupstream = "127.0.0.1:${port}"\npass_host_header = true\nforwarded_headers = true`;

  const sslToml = v.sslEnabled
    ? `[ssl]\nenabled = true\nredirect_https = true\ncert_path = "/etc/letsencrypt/live/${domain}/fullchain.pem"\nkey_path = "/etc/letsencrypt/live/${domain}/privkey.pem"`
    : `[ssl]\nenabled = false\nredirect_https = false`;

  const ferrousxToml = `# Generated by FerrousPanel (/etc/ferrousx/sites/${domain}.toml)\ndomain = "${domain}"\nserver_names = ["www.${domain}"]\nroot = "${docRoot}"\nrate_limit_rps = ${v.rateLimitRps}\nhttp3_quic = false\nwaf_mode = "block"\n\n[acme]\nprefix = "/.well-known/acme-challenge/"\nwebroot = "/www/acme"\nserve_before_redirect = true\n\n${sslToml}\n\n${handlerToml}`;

  const ws = v.websocketEnabled ? `\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";` : '';
  const loc = isStatic
    ? `    location / {\n        try_files $uri $uri/ /index.html;\n    }`
    : isPhp
    ? `    location / {\n        try_files $uri $uri/ /index.php?$query_string;\n    }\n    location ~ \\.php$ {\n        include snippets/fastcgi-php.conf;\n        fastcgi_pass unix:/run/php/php8.3-fpm.sock;\n    }`
    : `    location / {\n        proxy_pass http://127.0.0.1:${port};\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;${ws}\n    }`;

  const rz = v.rateLimitRps > 0 ? `limit_req_zone $binary_remote_addr zone=fp_${slug}:10m rate=${v.rateLimitRps}r/s;\n\n` : '';
  const ra = v.rateLimitRps > 0 ? `    limit_req zone=fp_${slug} burst=40 nodelay;\n` : '';
  const nginxConf = `# Generated by FerrousPanel (/etc/nginx/sites-available/${domain}.conf)\n${rz}server {\n    listen 80;\n    server_name ${domain} www.${domain};\n    root ${docRoot};\n\n    location ^~ /.well-known/acme-challenge/ {\n        root /www/acme;\n    }\n${ra}${loc}\n}`;

  const execStart = v.framework.includes('Rust')
    ? `/www/wwwroot/${domain}/target/release/ferrous-ecosystem-docs`
    : `/usr/local/bin/bun --bun run start`;
  const systemdUnit = isStatic || isPhp
    ? `# Phục vụ trực tiếp bởi FerrousX / Nginx (không cần systemd daemon phụ)`
    : `# Source Git Repo: ${v.gitRepoUrl}\n[Unit]\nDescription=FerrousPanel App ${slug} (${domain})\nAfter=network.target\n\n[Service]\nType=simple\nUser=www-data\nGroup=www-data\nWorkingDirectory=/www/wwwroot/${domain}\nExecStart=${execStart}\nRestart=on-failure\nRestartSec=3\nMemoryMax=256M\nNoNewPrivileges=true\nPrivateTmp=true\nEnvironment="HOST=127.0.0.1"\nEnvironment="PORT=${port}"\nEnvironment="RUST_LOG=info"\n\n[Install]\nWantedBy=multi-user.target`;

  return { domain, ferrousxToml, nginxConf, systemdUnit };
}

function renderShowcase() {
  const inst = computeInstallOutput();
  const vh = computeVhostOutput();
  const activeVhostCode =
    state.vhost.tab === 'ferrousx'
      ? [vh.ferrousxToml, `/etc/ferrousx/sites/${vh.domain}.toml`]
      : state.vhost.tab === 'nginx'
      ? [vh.nginxConf, `/etc/nginx/sites-available/${vh.domain}.conf`]
      : [vh.systemdUnit, `/etc/systemd/system/ferrous-app-${vh.domain.replace(/\./g, '-')}.service`];

  return `
    <section class="hero">
      <div class="container">
        <div class="hero-tag">
          <span class="dot live"></span>
          <span>Phiên bản v2.5.0 • Rust 1.89+ • Ubuntu 22.04 / 24.04 LTS • Zero Node.js</span>
        </div>
        <div class="hero-grid">
          <div>
            <h1>Hạ tầng Quản trị VPS &amp; Web Server <span class="grad-text">100% Pure-Rust</span></h1>
            <p class="hero-lead">
              Kết hợp sức mạnh của <strong>FerrousPanel</strong> (Bảng điều khiển máy chủ một binary duy nhất nhúng giao diện Native UI, không cần Node.js) và <strong>FerrousX</strong> (Web Server &amp; Reverse Proxy thuần Rust ~11.8 MB RAM, nạp nóng RCU qua Unix Domain Socket IPC).
            </p>
            <div class="btn-row">
              <button type="button" class="btn-primary" data-nav="docs" data-slug="overview">Đọc Tài Liệu Toàn Tập (12 Chương) →</button>
              <button type="button" class="btn-secondary" data-nav="git-guide">Hướng dẫn Install Git trên FerrousPanel</button>
            </div>
            <div class="repo-links">
              <a href="https://github.com/Ferrous-panel/Ferrous-Panel" target="_blank" rel="noreferrer">↗ github.com/Ferrous-panel/Ferrous-Panel</a>
              <a href="https://github.com/Ferrous-panel/FerrousX" target="_blank" rel="noreferrer">↗ github.com/Ferrous-panel/FerrousX</a>
            </div>
          </div>
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span class="eyebrow">1-Command Pure-Rust Stack</span>
              <span class="mono" style="font-size:11px;color:var(--emerald);">SHA-256 Verified</span>
            </div>
            ${codeBox('Ubuntu 22.04 / 24.04 LTS (FerrousPanel + FerrousX)', 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx')}
            ${codeBox('Truy cập bảo mật qua SSH Loopback Tunnel', 'ssh -N -L 8443:127.0.0.1:8443 root@<VPS_IP>\n# Mở trình duyệt: http://127.0.0.1:8443/panel')}
          </div>
        </div>
        <div class="metrics-grid">
          ${ECOSYSTEM_METRICS.map((m) => `
            <div class="card">
              <div class="metric-val">${esc(m.value)}</div>
              <div class="metric-lbl">${esc(m.label)}</div>
              <div class="metric-sub">${esc(m.detail)}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="eyebrow">Hai Trụ Cột Cốt Lõi</div>
        <h2 class="section-title">FerrousPanel &amp; FerrousX — Đồng bộ từ Control Plane tới Data Plane</h2>
        <div class="two-col">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:12px;">
              <div>
                <h3 style="font-size:21px;font-weight:800;">FerrousPanel v2.5.0</h3>
                <div class="mono" style="font-size:12px;color:var(--subtle);margin-top:2px;">crates/ferrous-panel • Actix-Web 4.9 + SQLite WAL</div>
              </div>
              <span class="hero-tag" style="margin:0;">Control Plane</span>
            </div>
            <ul class="feature-list">
              <li><strong>100% Pure-Rust Binary:</strong> Giao diện Native UI nhúng trực tiếp qua <code>rust-embed</code>, không cài đặt Node.js trên VPS.</li>
              <li><strong>Zero Fabricated Data:</strong> Đọc số liệu thật từ <code>/proc</code> &amp; <code>sysinfo</code>; thực thi đặc quyền qua allowlist <code>execve</code> kèm rollback tự động.</li>
              <li><strong>Git Auto-Deploy 23+ Runtime:</strong> Tự động cài <code>git</code>, clone an toàn chống flag injection, build <code>cargo build --release</code> &amp; <code>bun --bun run build</code>.</li>
              <li><strong>Dual-Mode SQL Studio:</strong> Chạy song song <strong>FerrousAdmin</strong> (<code>/phpadmin/</code>) và <strong>Myphpadmin 5.2.3</strong> (<code>/phpmyadmin/</code>) tự động đăng nhập SSO.</li>
              <li><strong>Trọn gói vận hành:</strong> SafePath File Manager chống SSRF/Zip-Slip, Multi-PHP (8.4–7.4), Mail DKIM RSA-2048, UFW Anti-Lockout, Fail2ban &amp; CLI <code>fp</code> 19 lệnh.</li>
            </ul>
            <button type="button" class="btn-secondary" data-nav="docs" data-slug="installation">Khám phá tài liệu FerrousPanel →</button>
          </div>

          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:12px;">
              <div>
                <h3 style="font-size:21px;font-weight:800;">FerrousX Web Server</h3>
                <div class="mono" style="font-size:12px;color:var(--subtle);margin-top:2px;">crates/ferrousx • Hyper 1.6 + Tokio + Rustls 0.23</div>
              </div>
              <span class="hero-tag" style="margin:0;color:var(--emerald);border-color:rgba(16,185,129,0.35);background:var(--emerald-soft);">Data Plane · ~11.8 MB</span>
            </div>
            <ul class="feature-list emerald">
              <li><strong>4 Handler tối ưu:</strong> <code>static_spa</code> (Clean URLs, SPA fallback), <code>reverse_proxy</code> (WebSocket), <code>php_fpm</code> (FastCGI Unix socket) &amp; <code>redirect_https</code>.</li>
              <li><strong>Unix Domain Socket Admin IPC:</strong> Quản trị nội bộ qua <code>/run/ferrousx/panel-admin.sock</code> xác thực kép <code>SO_PEERCRED</code> + 256-bit <code>admin.token</code>.</li>
              <li><strong>Zero-Downtime RCU Reload:</strong> Hoán đổi nguyên tử cấu hình VHost &amp; chứng chỉ TLS SNI không rớt kết nối đang mở.</li>
              <li><strong>Bảo vệ lớp biên sẵn có:</strong> Giới hạn tốc độ Token-Bucket theo IP (<code>rate_limit_rps</code>), chống Hotlink, xác thực thư mục <code>$apr1$</code> htpasswd &amp; ACME HTTP-01.</li>
              <li><strong>CLI chuyên dụng <code>ferrousx-ctl</code> (<code>fx</code>):</strong> Truy vấn trạng thái thực, kiểm tra cú pháp, đồng bộ VHost và xoay vòng khóa token.</li>
            </ul>
            <button type="button" class="btn-secondary" data-nav="docs" data-slug="ferrousx-server">Xem đặc tả cấu hình FerrousX →</button>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="card">
          <div class="eyebrow">Trình Tạo Lệnh Cài Đặt Tương Tác</div>
          <h2 class="section-title">Tùy biến nhanh lệnh cài đặt FerrousPanel &amp; FerrousX</h2>
          <div class="tool-grid">
            <div>
              <div class="choice-grid">
                <button type="button" class="choice-card ${state.install.engine === 'ferrousx' ? 'selected' : ''}" data-inst-engine="ferrousx">
                  <div style="font-weight:700;font-size:13px;">FerrousX Engine</div>
                  <div class="mono" style="font-size:11px;color:var(--emerald);">Pure-Rust · ~11.8MB</div>
                </button>
                <button type="button" class="choice-card ${state.install.engine === 'nginx' ? 'selected' : ''}" data-inst-engine="nginx">
                  <div style="font-weight:700;font-size:13px;">Nginx 1.26</div>
                  <div class="mono" style="font-size:11px;color:var(--subtle);">Truyền thống</div>
                </button>
              </div>
              <div class="form-row">
                <div>
                  <label class="field-label">Chế độ Bind IP</label>
                  <select class="field-input" id="inst-bind">
                    <option value="127.0.0.1" ${state.install.bind === '127.0.0.1' ? 'selected' : ''}>127.0.0.1 (Loopback)</option>
                    <option value="0.0.0.0" ${state.install.bind === '0.0.0.0' ? 'selected' : ''}>0.0.0.0 (Public IP)</option>
                  </select>
                </div>
                <div>
                  <label class="field-label">Cổng Panel</label>
                  <input type="number" class="field-input" id="inst-port" value="${esc(state.install.port)}" />
                </div>
              </div>
              <div class="form-row">
                <div>
                  <label class="field-label">Security Entrance</label>
                  <input type="text" class="field-input" id="inst-entrance" value="${esc(state.install.entrance)}" />
                </div>
                <div>
                  <label class="field-label">Domain riêng (Tùy chọn)</label>
                  <input type="text" class="field-input" id="inst-domain" placeholder="panel.example.com" value="${esc(state.install.domain)}" />
                </div>
              </div>
              <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;margin-right:16px;cursor:pointer;">
                <input type="checkbox" id="inst-prebuilt" ${state.install.prebuiltBinary ? 'checked' : ''} /> Dùng --prebuilt-binary
              </label>
              <label style="display:inline-flex;align-items:center;gap:8px;font-size:12.5px;cursor:pointer;">
                <input type="checkbox" id="inst-nojs" ${state.install.noJsToolchain ? 'checked' : ''} /> --no-js-toolchain
              </label>
            </div>
            <div>
              ${inst.warnings.map((w) => `<div class="callout warning">${esc(w)}</div>`).join('')}
              ${codeBox('1. Lệnh cài đặt trên Ubuntu 22.04 / 24.04 LTS', inst.installCmd)}
              ${codeBox('2. Mở kết nối SSH Tunnel / Cấp SSL', inst.accessCmd)}
              ${codeBox('3. Lệnh cập nhật đồng bộ', inst.updateCmd)}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="card">
          <div class="eyebrow" style="color:var(--emerald);">Trình Mô Phỏng Biên Dịch Cấu Hình Kép</div>
          <h2 class="section-title">Xem trước tệp FerrousX (.toml), Nginx (.conf) &amp; Systemd (.service)</h2>
          <div class="tool-grid">
            <div>
              <div style="margin-bottom:12px;">
                <label class="field-label">Tên miền Website</label>
                <input type="text" class="field-input" id="vh-domain" value="${esc(state.vhost.domain)}" />
              </div>
              <div style="margin-bottom:12px;">
                <label class="field-label">Framework (FerrousPanel hỗ trợ)</label>
                <select class="field-input" id="vh-fw">
                  ${[
                    'Actix-Web (Rust)',
                    'Axum (Rust)',
                    'Vite + React 19 / Vue 3 SPA',
                    'Next.js 15 (React SSR)',
                    'PHP 8.3-FPM',
                  ]
                    .map((fw) => `<option value="${esc(fw)}" ${state.vhost.framework === fw ? 'selected' : ''}>${esc(fw)}</option>`)
                    .join('')}
                </select>
              </div>
              <div class="form-row">
                <div>
                  <label class="field-label">Cổng Upstream</label>
                  <input type="number" class="field-input" id="vh-port" value="${esc(state.vhost.internalPort)}" />
                </div>
                <div>
                  <label class="field-label">Rate Limit (req/s/IP)</label>
                  <input type="number" class="field-input" id="vh-rate" value="${esc(state.vhost.rateLimitRps)}" />
                </div>
              </div>
              <div style="margin-bottom:12px;">
                <label class="field-label">Git Repository URL</label>
                <input type="text" class="field-input" id="vh-git" value="${esc(state.vhost.gitRepoUrl)}" />
              </div>
            </div>
            <div>
              <div class="tab-bar">
                <button type="button" class="tab-btn ${state.vhost.tab === 'ferrousx' ? 'active' : ''}" data-vh-tab="ferrousx">FerrousX (.toml)</button>
                <button type="button" class="tab-btn ${state.vhost.tab === 'nginx' ? 'active' : ''}" data-vh-tab="nginx">Nginx (.conf)</button>
                <button type="button" class="tab-btn ${state.vhost.tab === 'systemd' ? 'active' : ''}" data-vh-tab="systemd">Systemd (.service)</button>
              </div>
              ${codeBox(activeVhostCode[1], activeVhostCode[0])}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="eyebrow">So Sánh Kiến Trúc</div>
        <h2 class="section-title">FerrousPanel + FerrousX đối chiếu với Panel truyền thống</h2>
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tiêu chí kỹ thuật</th>
                <th style="color:var(--accent-light);">FerrousPanel + FerrousX (Pure-Rust)</th>
                <th>Panel truyền thống (Python/PHP/Node)</th>
              </tr>
            </thead>
            <tbody>
              ${COMPARISON_ROWS.map((r) => `
                <tr>
                  <td style="font-weight:700;color:var(--text);">${esc(r.criterion)}</td>
                  <td style="color:var(--text);">${esc(r.ferrous)}</td>
                  <td>${esc(r.legacy)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="eyebrow">Danh Mục Tài Liệu Đầy Đủ</div>
        <h2 class="section-title">Trọn bộ 12 Chương Tài Liệu Kỹ Thuật Chính Thức</h2>
        <div class="chapters-grid">
          ${ALL_DOC_CHAPTERS.map((ch) => `
            <button type="button" class="card chapter-card" data-nav="docs" data-slug="${esc(ch.slug)}">
              <div>
                <div class="mono" style="font-size:11px;color:var(--accent-light);font-weight:700;">
                  Chương ${String(ch.chapterNumber).padStart(2, '0')} · ${esc(ch.category)}
                </div>
                <h3 style="font-size:16.5px;font-weight:800;margin-top:8px;color:var(--text);">${esc(ch.title)}</h3>
                <p style="font-size:12.5px;color:var(--subtle);margin:8px 0 0;">${esc(ch.summary)}</p>
              </div>
              <div class="mono" style="font-size:12px;color:var(--accent-light);margin-top:16px;">Đọc chương này (${esc(ch.readTime)}) →</div>
            </button>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderDocBlock(b) {
  if (b.type === 'paragraph') return `<p style="color:var(--muted);font-size:15px;margin:12px 0;">${esc(b.text)}</p>`;
  if (b.type === 'list') {
    return `<ul class="feature-list">${(b.items || []).map((it) => `<li>${esc(it)}</li>`).join('')}</ul>`;
  }
  if (b.type === 'callout') {
    return `
      <div class="callout ${esc(b.variant || 'info')}">
        ${b.title ? `<div class="callout-title">${esc(b.title)}</div>` : ''}
        <div>${esc(b.text)}</div>
      </div>
    `;
  }
  if (b.type === 'code') return codeBox(b.filename || b.language || 'CODE', b.code || '');
  if (b.type === 'table') {
    return `
      <div class="data-table-wrap" style="margin:14px 0;">
        <table class="data-table">
          <thead>
            <tr>${(b.columns || []).map((c) => `<th>${esc(c.header)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${(b.rows || [])
              .map(
                (r) =>
                  `<tr>${(b.columns || [])
                    .map((c) => `<td class="${c.mono ? 'mono-cell' : ''}">${esc(r[c.key])}</td>`)
                    .join('')}</tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  return '';
}

function renderDocsView() {
  const idx = Math.max(0, ALL_DOC_CHAPTERS.findIndex((c) => c.slug === state.docSlug));
  const ch = ALL_DOC_CHAPTERS[idx] || ALL_DOC_CHAPTERS[0];
  const prev = idx > 0 ? ALL_DOC_CHAPTERS[idx - 1] : null;
  const next = idx < ALL_DOC_CHAPTERS.length - 1 ? ALL_DOC_CHAPTERS[idx + 1] : null;
  const categories = [...new Set(ALL_DOC_CHAPTERS.map((c) => c.category))];

  return `
    <div class="container">
      <div class="mobile-doc-select" style="padding-top:20px;">
        <label class="field-label">Chọn chương tài liệu (${ch.chapterNumber}/12)</label>
        <select class="field-input" id="mobile-doc-picker">
          ${ALL_DOC_CHAPTERS.map((c) => `<option value="${esc(c.slug)}" ${c.slug === ch.slug ? 'selected' : ''}>${String(c.chapterNumber).padStart(2, '0')}. ${esc(c.title)}</option>`).join('')}
        </select>
      </div>
      <div class="docs-layout">
        <aside class="docs-sidebar">
          ${categories
            .map(
              (cat) => `
                <div class="cat-heading">${esc(cat)}</div>
                ${ALL_DOC_CHAPTERS.filter((c) => c.category === cat)
                  .map(
                    (c) => `
                      <button type="button" class="doc-nav-item ${c.slug === ch.slug ? 'active' : ''}" data-nav="docs" data-slug="${esc(c.slug)}">
                        <span class="mono" style="opacity:0.75;">${String(c.chapterNumber).padStart(2, '0')}</span>
                        <span>${esc(c.title)}</span>
                      </button>
                    `
                  )
                  .join('')}
              `
            )
            .join('')}
        </aside>

        <article>
          <div style="border-bottom:1px solid var(--border);padding-bottom:20px;margin-bottom:26px;">
            <div class="eyebrow">Chương ${String(ch.chapterNumber).padStart(2, '0')} • ${esc(ch.category)} • ${esc(ch.readTime)}</div>
            <h1 style="font-size:clamp(24px,3vw,34px);font-weight:800;margin-top:8px;">${esc(ch.title)}</h1>
            <p style="color:var(--muted);font-size:15.5px;margin:12px 0 0;">${esc(ch.summary)}</p>
          </div>

          ${ch.sections
            .map(
              (sec) => `
                <section id="${esc(sec.id)}" style="margin-bottom:36px;scroll-margin-top:84px;">
                  <h2 style="font-size:20px;font-weight:800;margin-bottom:12px;">${esc(sec.heading)}</h2>
                  ${sec.blocks.map(renderDocBlock).join('')}
                </section>
              `
            )
            .join('')}

          <div class="two-col" style="border-top:1px solid var(--border);padding-top:24px;margin-top:32px;">
            ${
              prev
                ? `<button type="button" class="card chapter-card" data-nav="docs" data-slug="${esc(prev.slug)}"><div class="mono" style="font-size:11px;color:var(--subtle);">← Chương trước</div><div style="font-weight:700;margin-top:6px;">${esc(prev.title)}</div></button>`
                : '<div></div>'
            }
            ${
              next
                ? `<button type="button" class="card chapter-card" style="text-align:right;" data-nav="docs" data-slug="${esc(next.slug)}"><div class="mono" style="font-size:11px;color:var(--subtle);">Chương tiếp theo →</div><div style="font-weight:700;margin-top:6px;">${esc(next.title)}</div></button>`
                : '<div></div>'
            }
          </div>
        </article>

        <aside class="docs-toc" style="position:sticky;top:82px;">
          <div class="card" style="padding:18px;">
            <div class="eyebrow" style="margin-bottom:10px;">Mục lục trang này</div>
            <div style="display:grid;gap:8px;font-size:12.5px;">
              ${ch.sections.map((s) => `<a href="#${esc(s.id)}" style="color:var(--muted);">${esc(s.heading)}</a>`).join('')}
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;
}

function renderGitGuide() {
  const g = state.gitGuide;
  const dom = g.domain.trim().toLowerCase() || 'docs.yourdomain.com';
  return `
    <div class="container" style="max-width:980px;padding-top:36px;padding-bottom:60px;">
      <div class="hero-tag">Git Auto-Deploy Ready trên FerrousPanel v2.5.0+</div>
      <h1 style="font-size:clamp(26px,3.4vw,38px);font-weight:800;">Triển khai trang giới thiệu này bằng Git trên FerrousPanel</h1>
      <p style="color:var(--muted);font-size:15.5px;margin:14px 0 26px;">
        Dự án này được cấu trúc chuẩn kép (<code>Cargo.toml</code> + <code>build.rs</code> + <code>package.json</code> + <code>dist/</code>) để bạn có thể cài đặt trực tiếp từ Git trên <strong>FerrousPanel</strong> ở cả hai chế độ: Full-Stack <code>Actix-Web (Rust)</code> hoặc tĩnh siêu nhẹ <code>Vite + React 19 / Vue 3 SPA</code>.
      </p>

      <div class="card" style="margin-bottom:26px;">
        <div class="form-row">
          <div>
            <label class="field-label">Tên miền triển khai</label>
            <input type="text" class="field-input" id="gg-domain" value="${esc(g.domain)}" />
          </div>
          <div>
            <label class="field-label">Nhánh Git (Branch)</label>
            <input type="text" class="field-input" id="gg-branch" value="${esc(g.branch)}" />
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <label class="field-label">Địa chỉ Git Repository</label>
          <input type="text" class="field-input" id="gg-repo" value="${esc(g.repoUrl)}" />
        </div>
        <div class="choice-grid" style="margin-bottom:0;">
          <button type="button" class="choice-card ${g.mode === 'rust' ? 'selected' : ''}" data-gg-mode="rust">
            <div style="font-weight:700;font-size:13.5px;">Cách 1: Full-Stack Actix-Web (Rust) — Khuyên dùng</div>
            <div style="font-size:12px;color:var(--subtle);margin-top:4px;">FerrousPanel tự chạy <code>cargo build --release</code>, nhúng <code>dist/</code> vào 1 binary duy nhất &amp; tạo systemd service.</div>
          </button>
          <button type="button" class="choice-card ${g.mode === 'spa' ? 'selected' : ''}" data-gg-mode="spa">
            <div style="font-weight:700;font-size:13.5px;">Cách 2: Vite + React 19 SPA trên FerrousX</div>
            <div style="font-size:12px;color:var(--subtle);margin-top:4px;">FerrousPanel chạy <code>bun --bun run build</code> (Zero-Node.js) và phục vụ trực tiếp thư mục <code>/dist</code>.</div>
          </button>
        </div>
      </div>

      <h3 style="font-size:18px;margin-bottom:8px;">Bước 1 — Đẩy mã nguồn dự án lên kho Git</h3>
      ${codeBox('Khởi tạo Git & Push', `cd ferrous-ecosystem-docs\ngit init -b ${g.branch}\ngit add .\ngit commit -m "feat: FerrousPanel & FerrousX showcase + complete docs"\ngit remote add origin ${g.repoUrl}\ngit push -u origin ${g.branch}`)}

      <h3 style="font-size:18px;margin:24px 0 10px;">Bước 2 — Thông số điền trong mục &ldquo;Thêm Website Mới&rdquo; trên FerrousPanel</h3>
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr><th>Trường cấu hình trên FerrousPanel</th><th>Giá trị cần chọn / nhập</th></tr></thead>
          <tbody>
            <tr><td>Web Server Engine</td><td class="mono-cell">FerrousX (Rust Web Server)</td></tr>
            <tr><td>Tên miền chính (Primary Domain)</td><td class="mono-cell">${esc(dom)}</td></tr>
            <tr><td>Framework / Ngôn ngữ</td><td class="mono-cell">${g.mode === 'rust' ? 'Actix-Web (Rust)' : 'Vite + React 19 / Vue 3 SPA'}</td></tr>
            <tr><td>Thư mục gốc Website</td><td class="mono-cell">/www/wwwroot/${esc(dom)}</td></tr>
            <tr><td>Cổng Upstream / Giới hạn RAM</td><td class="mono-cell">${g.mode === 'rust' ? '8080 · 256 MB RAM' : '80 (Static SPA)'}</td></tr>
            <tr><td>Git Repository (Auto-Deploy)</td><td class="mono-cell">${esc(g.repoUrl)}</td></tr>
          </tbody>
        </table>
      </div>

      <h3 style="font-size:18px;margin:24px 0 8px;">Bước 3 — Hoặc cài đặt &amp; cập nhật tự động qua REST API Script</h3>
      ${codeBox('scripts/deploy-on-ferrous.sh', `export PANEL_URL="http://127.0.0.1:8443"\nexport PANEL_USER="admin_ferrous"\nexport PANEL_PASS="<MAT_KHAU_ADMIN>"\n\nbash scripts/deploy-on-ferrous.sh \\\n  --domain ${dom} \\\n  --repo ${g.repoUrl} \\\n  --branch ${g.branch} \\\n  --engine ferrousx \\\n  --mode ${g.mode}`)}

      <div style="margin-top:18px;">
        <button type="button" class="btn-secondary" data-nav="docs" data-slug="git-deploy">Xem chi tiết kỹ thuật Chương 05: Git Auto-Deploy →</button>
      </div>
    </div>
  `;
}

function renderSearchModal() {
  if (!state.searchOpen) return '';
  const q = state.searchQuery.trim().toLowerCase();
  const hits = !q
    ? ALL_DOC_CHAPTERS
    : ALL_DOC_CHAPTERS.filter((ch) => {
        const hay = `${ch.slug} ${ch.title} ${ch.summary} ${ch.keywords.join(' ')} ${ch.sections
          .map((s) => `${s.heading} ${s.blocks.map((b) => `${b.text || ''} ${b.code || ''} ${(b.items || []).join(' ')}`).join(' ')}`)
          .join(' ')}`.toLowerCase();
        return q.split(/\s+/).every((term) => hay.includes(term));
      });

  return `
    <div class="modal-backdrop" id="search-backdrop">
      <div class="modal-box" onclick="event.stopPropagation()">
        <input type="text" id="search-box-input" class="search-input" placeholder="Tìm nhanh trong 12 chương tài liệu (ví dụ: ferrousx.toml, panel-admin.sock, git-deploy, fp ssl)..." value="${esc(state.searchQuery)}" />
        <div class="search-results">
          ${
            hits.length === 0
              ? `<div style="padding:28px;text-align:center;color:var(--subtle);font-size:13.5px;">Không tìm thấy kết quả phù hợp.</div>`
              : hits
                  .map(
                    (h) => `
                      <button type="button" class="search-hit" data-search-pick="${esc(h.slug)}">
                        <div class="mono" style="font-size:11px;color:var(--accent-light);">Chương ${String(h.chapterNumber).padStart(2, '0')} · ${esc(h.category)} · /docs/${esc(h.slug)}</div>
                        <div style="font-weight:700;font-size:14px;margin-top:3px;">${esc(h.title)}</div>
                        <div style="font-size:12px;color:var(--subtle);margin-top:3px;">${esc(h.summary)}</div>
                      </button>
                    `
                  )
                  .join('')
          }
        </div>
      </div>
    </div>
  `;
}

function renderApp() {
  snippetCounter = 0;
  snippetStore.clear();
  document.documentElement.classList.toggle('dark', state.dark);

  const root = document.getElementById('root');
  if (!root) return;

  const mainHtml =
    state.route === 'docs'
      ? renderDocsView()
      : state.route === 'git-guide'
      ? renderGitGuide()
      : renderShowcase();

  root.innerHTML = `
    <header class="topbar">
      <div class="container topbar-inner">
        <div style="display:flex;align-items:center;gap:22px;">
          <button type="button" class="brand" data-nav="showcase">
            ${LOGO_SVG}
            <span>
              <span class="brand-title">Ferrous<span>Ecosystem</span></span>
              <span class="brand-sub">FerrousPanel · FerrousX</span>
            </span>
          </button>
          <nav class="nav-links">
            <button type="button" class="nav-btn ${state.route === 'showcase' ? 'active' : ''}" data-nav="showcase">Giới thiệu Dự án</button>
            <button type="button" class="nav-btn ${state.route === 'docs' ? 'active' : ''}" data-nav="docs" data-slug="${esc(state.docSlug)}">Tài liệu (12 Chương)</button>
            <button type="button" class="nav-btn ${state.route === 'git-guide' ? 'active' : ''}" data-nav="git-guide">Install Git trên FerrousPanel</button>
          </nav>
        </div>
        <div class="top-actions">
          <span class="badge-pill">
            <span class="dot ${state.backendOnline ? 'live' : ''}"></span>
            <span>${esc(state.modeLabel)}</span>
          </span>
          <button type="button" class="icon-btn" id="open-search-btn">
            <span>Tìm Docs</span>
            <span class="kbd">Ctrl K</span>
          </button>
          <button type="button" class="icon-btn" id="toggle-theme-btn" title="Đổi giao diện Sáng / Tối">
            ${state.dark ? '☀ Sáng' : '☾ Tối'}
          </button>
        </div>
      </div>
    </header>

    <main>${mainHtml}</main>

    <footer class="footer">
      <div class="container" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center;">
        <div class="mono">FerrousPanel v2.5.0 &amp; FerrousX • MIT License • Actix-Web Rust + Vite React 19</div>
        <div class="repo-links">
          <a href="https://github.com/Ferrous-panel/Ferrous-Panel" target="_blank" rel="noreferrer">FerrousPanel GitHub</a>
          <a href="https://github.com/Ferrous-panel/FerrousX" target="_blank" rel="noreferrer">FerrousX GitHub</a>
        </div>
      </div>
    </footer>

    ${renderSearchModal()}
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-nav');
      const slug = btn.getAttribute('data-slug');
      if (target === 'docs') {
        state.route = 'docs';
        if (slug) state.docSlug = slug;
        window.location.hash = `/docs/${state.docSlug}`;
      } else if (target === 'git-guide') {
        state.route = 'git-guide';
        window.location.hash = '/git-deploy';
      } else {
        state.route = 'showcase';
        window.location.hash = '/';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    });
  });

  document.querySelectorAll('[data-copy-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-copy-id');
      const text = snippetStore.get(id) || '';
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = '✓ Đã chép';
        setTimeout(() => { btn.textContent = 'Sao chép'; }, 1500);
      } catch {}
    });
  });

  const themeBtn = document.getElementById('toggle-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      state.dark = !state.dark;
      renderApp();
    });
  }

  const openSearch = document.getElementById('open-search-btn');
  if (openSearch) {
    openSearch.addEventListener('click', () => {
      state.searchOpen = true;
      renderApp();
      const inp = document.getElementById('search-box-input');
      if (inp) inp.focus();
    });
  }

  const backdrop = document.getElementById('search-backdrop');
  if (backdrop) {
    backdrop.addEventListener('click', () => {
      state.searchOpen = false;
      renderApp();
    });
  }

  const searchInp = document.getElementById('search-box-input');
  if (searchInp) {
    searchInp.addEventListener('input', (e) => {
      const pos = e.target.selectionStart;
      state.searchQuery = e.target.value;
      renderApp();
      const nextInp = document.getElementById('search-box-input');
      if (nextInp) {
        nextInp.focus();
        nextInp.setSelectionRange(pos, pos);
      }
    });
  }

  document.querySelectorAll('[data-search-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.docSlug = btn.getAttribute('data-search-pick') || 'overview';
      state.route = 'docs';
      state.searchOpen = false;
      state.searchQuery = '';
      window.location.hash = `/docs/${state.docSlug}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderApp();
    });
  });

  const mobilePicker = document.getElementById('mobile-doc-picker');
  if (mobilePicker) {
    mobilePicker.addEventListener('change', (e) => {
      state.docSlug = e.target.value;
      window.location.hash = `/docs/${state.docSlug}`;
      renderApp();
    });
  }

  document.querySelectorAll('[data-inst-engine]').forEach((b) => {
    b.addEventListener('click', () => {
      state.install.engine = b.getAttribute('data-inst-engine');
      renderApp();
    });
  });
  const bindEl = document.getElementById('inst-bind');
  if (bindEl) bindEl.addEventListener('change', (e) => { state.install.bind = e.target.value; renderApp(); });
  const portEl = document.getElementById('inst-port');
  if (portEl) portEl.addEventListener('change', (e) => { state.install.port = Number(e.target.value) || 8443; renderApp(); });
  const entEl = document.getElementById('inst-entrance');
  if (entEl) entEl.addEventListener('change', (e) => { state.install.entrance = e.target.value; renderApp(); });
  const domEl = document.getElementById('inst-domain');
  if (domEl) domEl.addEventListener('change', (e) => { state.install.domain = e.target.value; renderApp(); });
  const preEl = document.getElementById('inst-prebuilt');
  if (preEl) preEl.addEventListener('change', (e) => { state.install.prebuiltBinary = e.target.checked; renderApp(); });
  const nojsEl = document.getElementById('inst-nojs');
  if (nojsEl) nojsEl.addEventListener('change', (e) => { state.install.noJsToolchain = e.target.checked; renderApp(); });

  const vhDom = document.getElementById('vh-domain');
  if (vhDom) vhDom.addEventListener('change', (e) => { state.vhost.domain = e.target.value; renderApp(); });
  const vhFw = document.getElementById('vh-fw');
  if (vhFw) vhFw.addEventListener('change', (e) => { state.vhost.framework = e.target.value; renderApp(); });
  const vhPort = document.getElementById('vh-port');
  if (vhPort) vhPort.addEventListener('change', (e) => { state.vhost.internalPort = Number(e.target.value) || 8080; renderApp(); });
  const vhRate = document.getElementById('vh-rate');
  if (vhRate) vhRate.addEventListener('change', (e) => { state.vhost.rateLimitRps = Number(e.target.value) || 0; renderApp(); });
  const vhGit = document.getElementById('vh-git');
  if (vhGit) vhGit.addEventListener('change', (e) => { state.vhost.gitRepoUrl = e.target.value; renderApp(); });
  document.querySelectorAll('[data-vh-tab]').forEach((b) => {
    b.addEventListener('click', () => {
      state.vhost.tab = b.getAttribute('data-vh-tab');
      renderApp();
    });
  });

  const ggDom = document.getElementById('gg-domain');
  if (ggDom) ggDom.addEventListener('change', (e) => { state.gitGuide.domain = e.target.value; renderApp(); });
  const ggBr = document.getElementById('gg-branch');
  if (ggBr) ggBr.addEventListener('change', (e) => { state.gitGuide.branch = e.target.value; renderApp(); });
  const ggRepo = document.getElementById('gg-repo');
  if (ggRepo) ggRepo.addEventListener('change', (e) => { state.gitGuide.repoUrl = e.target.value; renderApp(); });
  document.querySelectorAll('[data-gg-mode]').forEach((b) => {
    b.addEventListener('click', () => {
      state.gitGuide.mode = b.getAttribute('data-gg-mode');
      renderApp();
    });
  });
}

function syncHash() {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/docs/')) {
    state.route = 'docs';
    state.docSlug = h.replace('/docs/', '').split(/[?#]/)[0] || 'overview';
  } else if (h === '/docs') {
    state.route = 'docs';
  } else if (h.startsWith('/git-deploy')) {
    state.route = 'git-guide';
  } else if (h === '/' || h === '') {
    state.route = 'showcase';
  }
}

window.addEventListener('hashchange', () => {
  syncHash();
  renderApp();
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    state.searchOpen = !state.searchOpen;
    renderApp();
    const inp = document.getElementById('search-box-input');
    if (inp) inp.focus();
  } else if (e.key === 'Escape' && state.searchOpen) {
    state.searchOpen = false;
    renderApp();
  }
});

syncHash();
renderApp();

fetch('/api/v1/health')
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    if (d && d.status === 'ok') {
      state.backendOnline = true;
      state.modeLabel = 'Actix-Web Rust API Live';
      renderApp();
    }
  })
  .catch(() => {});