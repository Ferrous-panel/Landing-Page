import { DocChapter } from '../types';

export const DOCS_CHAPTERS_PART_2: DocChapter[] = [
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
    title: 'Cơ sở dữ liệu & Bộ 3 Quản trị FPSql + Myphpadmin + pgAdmin 4',
    summary:
      'Quản trị MariaDB 11.4, PostgreSQL 17 và SQLite 3 WAL với bảo mật mật khẩu qua stdin, đồng bộ 2 chiều và tự động đăng nhập SSO trên cả 3 giao diện FPSql, Myphpadmin 5.2.3 và pgAdmin 4.',
    readTime: '7 phút đọc',
    keywords: ['database', 'mariadb', 'postgresql', 'sqlite', 'phpmyadmin', 'myphpadmin', 'fpsql', 'pgadmin', 'sso'],
    sections: [
      {
        id: 'db-engines-security',
        heading: '8.1 Hỗ trợ đa hệ quản trị SQL & Bảo mật thông tin xác thực',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousPanel hỗ trợ khởi tạo database, phân quyền người dùng, duyệt bảng, thực thi truy vấn SQL, import/export tệp `.sql` (tải lên tới 128 MiB qua proxy CSDL) cho cả MariaDB, PostgreSQL 17 và SQLite 3 (chế độ WAL nhúng thuần Rust).',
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
        heading: '8.2 Kiến trúc Bộ 3 Quản trị CSDL (FPSql + Myphpadmin + pgAdmin 4 SSO)',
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
                ui: 'FPSql & Database (Pure-Rust)',
                route: '/phpadmin/',
                feature: 'Trình quản trị SQL siêu nhẹ viết thuần Rust nhúng sẵn trong Panel, duyệt bảng, chạy query, xuất/nhập SQL tức thì không cần PHP hay Python.',
              },
              {
                ui: 'Myphpadmin 5.2.3',
                route: '/phpmyadmin/',
                feature: 'Chạy trên worker cô lập cổng không đặc quyền `127.0.0.1:18889`, tự động đồng bộ 2 chiều schema MariaDB, hỗ trợ pmadb và tự động đăng nhập SSO từ phiên Panel.',
              },
              {
                ui: 'pgAdmin 4 (v9.18 Verified)',
                route: '/pgadmin/',
                feature: 'Tích hợp pgAdmin 4 chính thức (ghim gói wheel xác thực & cơ chế tự phục hồi namespace), đồng bộ 2 chiều PostgreSQL 17 và tự động đăng nhập SSO một chạm.',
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
              { mod: 'Databases & SQL Studios', ep: 'GET|POST /api/databases · /phpadmin/* · /phpmyadmin/* · /pgadmin/*', desc: 'Khởi tạo DB, thực thi SQL và phục vụ bộ 3 giao diện FPSql, Myphpadmin & pgAdmin 4 kèm SSO.' },
              { mod: 'Files & SysOps', ep: 'GET|POST /api/files/{app_id} · POST /api/files/{app_id}/remote-download · GET /api/sysops/overview', desc: 'Quản lý tệp SafePath (tự đồng bộ daemon & OPcache khi xóa/sửa) và giám sát `/proc`, `ss`, `df`.' },
              { mod: 'Security & Ops', ep: 'GET /api/security · POST /api/security/ufw · GET|POST /api/mail · GET|POST /api/cpanel/backups', desc: 'Quản lý tường lửa UFW, Fail2ban, FIM scan, máy chủ thư DKIM, Crontab và sao lưu Zstd.' },
            ],
          },
        ],
      },
      {
        id: 'capabilities-experimental',
        heading: '12.2 Cơ chế Live Capabilities & Cài đặt 1 Chạm Edge Cloud',
        blocks: [
          {
            type: 'callout',
            variant: 'warning',
            title: 'Minh bạch trạng thái với GET /api/capabilities & Cài đặt 1 Chạm',
            text: 'Mỗi tính năng được gắn một trong 4 trạng thái thực tế: `ready`, `degraded`, `unavailable` hoặc `experimental`. Khi chưa cài đặt runtime ngoài trên VPS, giao diện cung cấp nút **Cài đặt Runtime 1 Chạm** (hoặc hiển thị lệnh `fixHint`) và trả về `HTTP 409 Conflict` khi gọi API trực tiếp.',
          },
          {
            type: 'list',
            items: [
              'Rust Edge Cloud (`edge_cloud_wasi`, `edge_cloud_oci`, `edge_cloud_wireguard`): Tích hợp trình cài đặt 1 chạm trực tiếp trên giao diện cho `wasmtime` (WASI Preview 2 Workers), `podman` / `docker` (OCI Containers) và `wireguard-tools` (`wg` Mesh kèm ảnh chụp BLAKE3).',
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
