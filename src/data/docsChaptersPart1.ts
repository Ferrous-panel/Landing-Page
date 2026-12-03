import { DocChapter } from '../types';

export const DOCS_CHAPTERS_PART_1: DocChapter[] = [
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
            text: 'Hệ sinh thái Ferrous bao gồm hai dự án mã nguồn mở viết 100% bằng Rust (Rust stable >= 1.89): FerrousPanel (Control Plane quản trị máy chủ VPS toàn diện tích hợp giao diện song ngữ VI/EN) và FerrousX (Web Server, Reverse Proxy & L7 WAF kiến trúc Thread-Per-Core hỗ trợ Triple-Stack HTTP/1.1, HTTP/2, HTTP/3 QUIC, TLS SNI, FastCGI và WebSocket).',
          },
          {
            type: 'list',
            items: [
              '100% Pure-Rust Binary (Zero Node.js trên VPS): Giao diện quản trị Native UI song ngữ Anh – Việt (`i18n.js`) cùng các trang index mặc định hiện đại được nhúng trực tiếp vào tệp thực thi `ferrous-panel` qua `rust-embed` — không cần cài đặt Node.js hay npm trên máy chủ sản xuất.',
              'Zero Fabricated Data & Cài đặt Runtime 1 Chạm: Mọi thông số CPU, RAM, tiến trình, mạng và đĩa được đọc trực tiếp từ `/proc` và `sysinfo`. Khi máy chủ thiếu gói phần mềm mở rộng (như Edge Cloud WASI/OCI/WireGuard), API trả về trạng thái thực kèm nút cài đặt 1 chạm và mã `HTTP 409 Conflict` thay vì báo thành công giả.',
              'An toàn bộ nhớ & Chống leo thang đặc quyền: Toàn bộ workspace cấu hình `unsafe_code = "forbid"`, `unwrap_used = "deny"`, `expect_used = "deny"`. Mọi lệnh hệ thống chạy qua danh sách trắng `AllowedBinary` (`execve` trực tiếp, tuyệt đối không gọi `sh -c`), đồng bộ trực tuyến khi xóa/sửa tệp (tự dọn symlink, nạp lại daemon & xóa PHP OPcache) và tự động rollback khi kiểm chứng thất bại.',
              'Linh hoạt động cơ Web kép (`nginx` ⇄ `ferrousx`): Có thể vận hành với Nginx 1.24/1.26 truyền thống hoặc chuyển sang FerrousX (~11.8 MB RAM, nạp nóng `ArcSwap` RCU < 50 µs) chỉ bằng một lệnh `fp webserver ferrousx` mà không trùng cổng.',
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
                role: 'Daemon Control Plane (Actix-Web 4.9 + SQLite WAL + Embedded EN/VI UI + Triple-Mode SQL Proxy).',
              },
              {
                bin: 'fp / ferrous',
                path: '/usr/local/bin/fp',
                role: 'Symlink CLI quản trị nhanh trên terminal với 19 tác vụ vận hành cốt lõi (gồm cả `fp ssl` & `fp update`).',
              },
              {
                bin: 'ferrousx-bin',
                path: '/usr/local/bin/ferrousx-bin',
                role: 'Pure-Rust HTTP/1.1 · H2 · H3 QUIC · TLS · FastCGI · WebSocket Web Server & 64-Shard GCRA WAF daemon.',
              },
              {
                bin: 'fx / ferrousx-admin / ferrousx-ctl',
                path: '/usr/local/bin/fx',
                role: 'Bảng điều khiển Terminal tương tác (`[1]`–`[12]`) & CLI điều khiển FerrousX qua UDS `/run/ferrousx/panel-admin.sock`.',
              },
            ],
          },
          {
            type: 'code',
            language: 'text',
            filename: 'Sơ đồ luồng kết nối kiến trúc',
            code: `Internet / Cloudflare (TCP :80 / TLS :443 / UDP QUIC :443)
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│  FerrousX (Pure-Rust ~11.8MB)   HOẶC   Nginx 1.26            │
│  • Static SPA (Clean URLs)  • Reverse Proxy (WS)  • PHP-FPM  │
│  • 64-Shard GCRA L7 WAF     • ACME /www/acme      • TLS SNI  │
└───────────────┬──────────────────────────────┬───────────────┘
                │ UDS IPC (SO_PEERCRED+Token)  │ Upstream Proxy
                ▼                              ▼
┌───────────────────────────────┐   ┌──────────────────────────┐
│ FerrousPanel (:8443 Loopback) │   │ Systemd Sandbox Apps     │
│ • Actix-Web 4.9 + EN/VI UI    │──▶│ • Rust (Actix/Axum)      │
│ • FPSql + Myphpadmin + pgAdmin│   │ • Bun/Deno Zero-Node SSR │
│ • SafePath + Allowlist execve │   │ • PHP 8.4–7.4 / Python   │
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
    title: 'FerrousX UDS Admin IPC & Bảng Điều Khiển Terminal fx',
    summary:
      'Giao thức điều khiển độ trễ micro-giây qua /run/ferrousx/panel-admin.sock: xác thực SO_PEERCRED + khóa 256-bit admin.token, ArcSwap RCU < 50 µs và Bảng điều khiển tương tác sudo fx ([1]–[12]).',
    readTime: '8 phút đọc',
    keywords: ['ipc', 'panel-admin.sock', 'admin.token', 'so_peercred', 'ferrousx-ctl', 'ferrousx-admin', 'fx', 'rcu reload'],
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
              'Zero-Downtime ArcSwap RCU Hot-Reload (< 50 µs): Khi nhận lệnh `reload`, `panel_sync`, `vhost_add` hoặc `vhost_del`, FerrousX nạp và kiểm tra toàn bộ bundle mới rồi hoán đổi con trỏ nguyên tử, tăng `epoch` mà không ngắt bất kỳ kết nối HTTP/2, HTTP/3 hay WebSocket nào đang mở.',
            ],
          },
        ],
      },
      {
        id: 'fx-cli',
        heading: '4.2 Bảng điều khiển tương tác sudo fx ([1]–[12]) & Lệnh nhanh CLI',
        blocks: [
          {
            type: 'paragraph',
            text: 'Gõ `sudo fx` (hoặc `sudo ferrousx-admin` / `sudo ferrousx-ctl admin`) trên terminal VPS để mở menu quản trị tương tác từ `[1]` đến `[12]`, hoặc gọi trực tiếp từng lệnh quản trị nhanh:',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Quản trị trực tiếp FerrousX trên Terminal VPS (fx / ferrousx-admin)',
            code: `sudo fx                             # Mở Bảng điều khiển tương tác Terminal ([1] -> [12])
sudo fx info                        # Hoặc sudo fx status: xem Ports (:80/:443/:888), RCU Epoch & WAF
sudo fx test                        # Kiểm tra cú pháp ferrousx.toml + sites/*.toml + chứng chỉ TLS
sudo fx reload                      # Nạp nóng ArcSwap RCU < 50 µs Zero-Downtime
sudo fx panel-sync                  # Đồng bộ tức thì với FerrousPanel (panel.env, admin.json, sites/*.toml)
sudo fx pma-restart                 # Khởi động lại dịch vụ phpMyAdmin nội bộ
sudo fx vhost list                  # Liệt kê danh sách VirtualHosts, SSL & chế độ WAF
sudo fx vhost add app.com --root /www/wwwroot/app.com --php 8.3
sudo fx vhost del app.com           # Gỡ bỏ cấu hình VirtualHost và nạp lại định tuyến
sudo fx token --rotate              # Xoay vòng khóa 256-bit /etc/ferrousx/admin.token (0600)
sudo fx repair                      # Tự động kiểm tra & sửa chữa quyền tệp, SSL và systemd unit
sudo fx harden                      # Áp dụng tối ưu hóa Kernel Sysctl (TCP BBR, SYN Cookies, QUIC Buffers)`,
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
