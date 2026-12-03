use crate::models::DocSummary;

pub fn doc_summaries(lang: &str) -> Vec<DocSummary> {
    if lang.trim().eq_ignore_ascii_case("en") {
        doc_summaries_en()
    } else {
        doc_summaries_vi()
    }
}

pub fn doc_summaries_vi() -> Vec<DocSummary> {
    vec![
        DocSummary {
            slug: "overview",
            chapter_number: 1,
            category: "Bắt đầu",
            title: "Tổng quan Hệ sinh thái FerrousPanel & FerrousX",
            summary: "Kiến trúc 100% Pure-Rust, giao diện song ngữ VI/EN nhúng sẵn, bộ 3 quản trị SQL (FPSql, Myphpadmin, pgAdmin 4) và FerrousX HTTP/3 QUIC.",
            keywords: vec!["overview", "kiến trúc", "rust 1.89", "ubuntu 24.04", "zero nodejs", "i18n"],
        },
        DocSummary {
            slug: "installation",
            chapter_number: 2,
            category: "Bắt đầu",
            title: "Cài đặt 1 Lệnh, Cập nhật & Gỡ bỏ",
            summary: "Hướng dẫn install.sh (loopback mặc định, SHA-256, 2GB swap), SSH tunnel, update.sh bảo toàn domain/SSL và panel.env.",
            keywords: vec!["install.sh", "update.sh", "uninstall.sh", "panel.env", "ssh tunnel", "sha256sums"],
        },
        DocSummary {
            slug: "ferrousx-server",
            chapter_number: 3,
            category: "FerrousX Engine",
            title: "FerrousX — Pure-Rust Web Server & Cấu hình TOML",
            summary: "Mạng Triple-Stack (:80, TLS :443 ALPN Cloudflare, UDP :443 HTTP/3 QUIC), 64-Shard GCRA WAF, ferrousx.toml và 4 chế độ handler.",
            keywords: vec!["ferrousx", "ferrousx.toml", "http3", "waf", "static_spa", "reverse_proxy", "php_fpm"],
        },
        DocSummary {
            slug: "ferrousx-ipc",
            chapter_number: 4,
            category: "FerrousX Engine",
            title: "FerrousX UDS Admin IPC & Bảng Điều Khiển Terminal fx",
            summary: "Giao thức /run/ferrousx/panel-admin.sock, xác thực SO_PEERCRED + 256-bit token, ArcSwap RCU < 50 µs và console tương tác sudo fx ([1]–[12]).",
            keywords: vec!["ipc", "panel-admin.sock", "admin.token", "so_peercred", "ferrousx-admin", "fx", "rcu reload"],
        },
        DocSummary {
            slug: "git-deploy",
            chapter_number: 5,
            category: "Triển khai & Git",
            title: "Triển khai Website & Cài đặt Git trên FerrousPanel",
            summary: "Cơ chế clone/pull chống flag-injection, tự cài git, chuẩn hóa URL SSH/HTTPS, tự động build Cargo & Bun Zero-Node.js và Background Jobs.",
            keywords: vec!["git", "git-deploy", "clone", "auto-deploy", "cargo build", "bun build"],
        },
        DocSummary {
            slug: "frameworks",
            chapter_number: 6,
            category: "Triển khai & Git",
            title: "Danh mục 23+ Framework JS/TS, Rust & Đa Ngôn Ngữ",
            summary: "Chi tiết hỗ trợ Actix-Web/Axum/Rocket, Vite + React 19, Next.js 15, Nuxt 3, SvelteKit 2, Astro 5, Deno 2, PHP-FPM, Python, Go, Java, .NET.",
            keywords: vec!["framework", "vite", "react 19", "nextjs", "nuxt", "sveltekit", "astro", "actix-web", "axum", "bun"],
        },
        DocSummary {
            slug: "ssl-webserver",
            chapter_number: 7,
            category: "Hạ tầng Web",
            title: "Chứng chỉ SSL/TLS & Chuyển đổi Kép Nginx ⇄ FerrousX",
            summary: "Cấp Let's Encrypt qua Certbot webroot, đối chiếu lineage -0001, SSL cổng Panel :8443 (fp ssl) và chuyển đổi web engine không chồng chéo cổng.",
            keywords: vec!["ssl", "letsencrypt", "certbot", "https", "nginx", "switch engine", "acme"],
        },
        DocSummary {
            slug: "databases",
            chapter_number: 8,
            category: "Dữ liệu & Dịch vụ",
            title: "Cơ sở dữ liệu & Bộ 3 Quản trị FPSql + Myphpadmin + pgAdmin 4",
            summary: "Quản lý MariaDB 11.4, PostgreSQL 17, SQLite 3 WAL; truyền mật khẩu qua stdin; đồng bộ 2 chiều & SSO trên /phpadmin/, /phpmyadmin/ và /pgadmin/.",
            keywords: vec!["database", "mariadb", "postgresql", "sqlite", "phpmyadmin", "myphpadmin", "fpsql", "pgadmin", "sso"],
        },
        DocSummary {
            slug: "ops-suite",
            chapter_number: 9,
            category: "Dữ liệu & Dịch vụ",
            title: "SafePath File Manager, Multi-PHP, Mail DKIM & Zstd Backup",
            summary: "Quản lý tệp cô lập trong /www/wwwroot (tự đồng bộ daemon & OPcache), Multi-PHP 8.4–7.4, Mail DKIM RSA-2048, Cron, SFTP & Zstd Backups.",
            keywords: vec!["safepath", "ssrf", "zip-slip", "php-fpm", "postfix", "dkim", "backup", "zstd", "cron"],
        },
        DocSummary {
            slug: "security",
            chapter_number: 10,
            category: "Bảo mật & Vận hành",
            title: "Bảo mật Hệ thống, UFW Anti-Lockout, Fail2ban & SSH",
            summary: "Xác thực Argon2id, phiên OsRng SHA-256, UFW Anti-Lockout, Fail2ban, kiểm tra sshd -t kèm rollback, WebSSH allowlist và Sysctl Optimizer.",
            keywords: vec!["security", "argon2id", "ufw", "fail2ban", "ssh", "webssh", "sysctl", "fim", "audit"],
        },
        DocSummary {
            slug: "cli-reference",
            chapter_number: 11,
            category: "Tham chiếu",
            title: "Tham chiếu Toàn bộ Lệnh CLI fp / ferrous (1–19)",
            summary: "Bảng tra cứu đầy đủ 19 lệnh quản trị trên thiết bị đầu cuối từ fp restart, fp passwd --generate, fp port, fp ssl, fp update đến fp webserver.",
            keywords: vec!["cli", "fp", "ferrous", "fp status", "fp passwd", "fp ssl", "fp update", "fp webserver"],
        },
        DocSummary {
            slug: "api-experimental",
            chapter_number: 12,
            category: "Tham chiếu",
            title: "Tham chiếu REST API, Capabilities & Cài đặt 1 Chạm Edge Cloud",
            summary: "Bản đồ endpoint /api/*, cơ chế GET /api/capabilities kèm trình cài đặt 1 chạm Edge Cloud (Wasmtime, Podman/Docker, WireGuard), FFI và eBPF.",
            keywords: vec!["api", "capabilities", "409 conflict", "wasi", "wireguard", "polyglot ffi", "ebpf", "smoke-test"],
        },
    ]
}

pub fn doc_summaries_en() -> Vec<DocSummary> {
    vec![
        DocSummary {
            slug: "overview",
            chapter_number: 1,
            category: "Getting Started",
            title: "FerrousPanel & FerrousX Ecosystem Overview",
            summary: "100% Pure-Rust architecture, embedded EN/VI Native UI, Triple-Mode SQL Studio (FPSql, Myphpadmin, pgAdmin 4), and FerrousX HTTP/3 QUIC.",
            keywords: vec!["overview", "architecture", "rust 1.89", "ubuntu 24.04", "zero nodejs", "i18n"],
        },
        DocSummary {
            slug: "installation",
            chapter_number: 2,
            category: "Getting Started",
            title: "1-Command Install, In-Place Updates & Uninstall",
            summary: "Complete guide to install.sh (loopback-first, SHA-256 verified, 2GB swap), SSH tunneling, domain-preserving update.sh, and panel.env.",
            keywords: vec!["install.sh", "update.sh", "uninstall.sh", "panel.env", "ssh tunnel", "sha256sums"],
        },
        DocSummary {
            slug: "ferrousx-server",
            chapter_number: 3,
            category: "FerrousX Engine",
            title: "FerrousX — Pure-Rust Web Server & TOML Specification",
            summary: "Triple-Stack networking (:80, TLS :443 Cloudflare ALPN, UDP :443 HTTP/3 QUIC), 64-Shard GCRA WAF, ferrousx.toml, and 4 handler modes.",
            keywords: vec!["ferrousx", "ferrousx.toml", "http3", "waf", "static_spa", "reverse_proxy", "php_fpm"],
        },
        DocSummary {
            slug: "ferrousx-ipc",
            chapter_number: 4,
            category: "FerrousX Engine",
            title: "FerrousX UDS Admin IPC & Interactive fx Console",
            summary: "Control plane over /run/ferrousx/panel-admin.sock, SO_PEERCRED + 256-bit token auth, <50 µs ArcSwap RCU reload, and sudo fx ([1]–[12]) console.",
            keywords: vec!["ipc", "panel-admin.sock", "admin.token", "so_peercred", "ferrousx-admin", "fx", "rcu reload"],
        },
        DocSummary {
            slug: "git-deploy",
            chapter_number: 5,
            category: "Deployments & Git",
            title: "Website Deployment & Git Auto-Deploy on FerrousPanel",
            summary: "Flag-injection hardened Git clone/pull, auto git install, SSH/HTTPS URL normalization, Cargo & Bun Zero-Node.js builds, and async job queues.",
            keywords: vec!["git", "git-deploy", "clone", "auto-deploy", "cargo build", "bun build"],
        },
        DocSummary {
            slug: "frameworks",
            chapter_number: 6,
            category: "Deployments & Git",
            title: "23+ Supported JS/TS, Rust & Polyglot Frameworks",
            summary: "Native support matrix for Actix-Web/Axum/Rocket, Vite + React 19, Next.js 15, Nuxt 3, SvelteKit 2, Astro 5, Deno 2, PHP-FPM, Python, Go, .NET.",
            keywords: vec!["framework", "vite", "react 19", "nextjs", "nuxt", "sveltekit", "astro", "actix-web", "axum", "bun"],
        },
        DocSummary {
            slug: "ssl-webserver",
            chapter_number: 7,
            category: "Web Infrastructure",
            title: "SSL/TLS Lifecycle & Live Nginx ⇄ FerrousX Switching",
            summary: "DNS-preflighted Let's Encrypt issuance, Certbot -0001 lineage reconciliation, Panel :8443 SSL (fp ssl), and zero-overlap engine switching.",
            keywords: vec!["ssl", "letsencrypt", "certbot", "https", "nginx", "switch engine", "acme"],
        },
        DocSummary {
            slug: "databases",
            chapter_number: 8,
            category: "Data & Services",
            title: "Databases & Triple-Mode Studio: FPSql + Myphpadmin + pgAdmin 4",
            summary: "Manage MariaDB 11.4, PostgreSQL 17, and SQLite 3 WAL with zero-argv stdin credentials, 2-way sync, and SSO across /phpadmin/, /phpmyadmin/, /pgadmin/.",
            keywords: vec!["database", "mariadb", "postgresql", "sqlite", "phpmyadmin", "myphpadmin", "fpsql", "pgadmin", "sso"],
        },
        DocSummary {
            slug: "ops-suite",
            chapter_number: 9,
            category: "Data & Services",
            title: "SafePath File Manager, Multi-PHP, DKIM Mail & Zstd Backups",
            summary: "Canonicalized /www/wwwroot file ops (with live daemon & OPcache sync), Multi-PHP 8.4–7.4, RSA-2048 DKIM mail, Cron, SFTP & Zstd backups.",
            keywords: vec!["safepath", "ssrf", "zip-slip", "php-fpm", "postfix", "dkim", "backup", "zstd", "cron"],
        },
        DocSummary {
            slug: "security",
            chapter_number: 10,
            category: "Security & Operations",
            title: "Defense-in-Depth, UFW Anti-Lockout, Fail2ban & SSH",
            summary: "Argon2id credentials, OsRng SHA-256 sessions, UFW anti-lockout guard, Fail2ban, rollback-verified sshd -t edits, WebSSH allowlist & sysctl.",
            keywords: vec!["security", "argon2id", "ufw", "fail2ban", "ssh", "webssh", "sysctl", "fim", "audit"],
        },
        DocSummary {
            slug: "cli-reference",
            chapter_number: 11,
            category: "Reference",
            title: "Complete fp / ferrous CLI Command Reference (1–19)",
            summary: "Reference table for all 19 built-in terminal commands from fp restart, fp passwd --generate, fp port, fp ssl, fp update to fp webserver.",
            keywords: vec!["cli", "fp", "ferrous", "fp status", "fp passwd", "fp ssl", "fp update", "fp webserver"],
        },
        DocSummary {
            slug: "api-experimental",
            chapter_number: 12,
            category: "Reference",
            title: "REST API Map, Live Capabilities & Edge Cloud Runtimes",
            summary: "Overview of /api/* endpoints, GET /api/capabilities host probing, 1-click Edge Cloud runtime installers (Wasmtime, Podman/Docker, WireGuard), and FFI.",
            keywords: vec!["api", "capabilities", "409 conflict", "wasi", "wireguard", "polyglot ffi", "ebpf", "smoke-test"],
        },
    ]
}
