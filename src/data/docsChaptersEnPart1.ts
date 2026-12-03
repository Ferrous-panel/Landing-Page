import { DocChapter } from '../types';

export const DOCS_CHAPTERS_EN_PART_1: DocChapter[] = [
  {
    slug: 'overview',
    chapterNumber: 1,
    category: 'Getting Started',
    title: 'FerrousPanel & FerrousX Ecosystem Overview',
    summary:
      '100% Pure-Rust architecture for Ubuntu 22.04 / 24.04 LTS servers: zero Node.js runtime on production hosts, zero fabricated telemetry, and memory-safe compilation with #![forbid(unsafe_code)].',
    readTime: '6 min read',
    keywords: ['overview', 'architecture', 'rust 1.89', 'ubuntu 24.04', 'zero nodejs', 'rust-embed'],
    sections: [
      {
        id: 'vision',
        heading: '1.1 Core Engineering Philosophy',
        blocks: [
          {
            type: 'paragraph',
            text: 'The Ferrous Ecosystem unites two open-source infrastructure projects written 100% in Rust (Rust stable >= 1.89): FerrousPanel (a full-lifecycle VPS control plane with an embedded EN/VI bilingual UI) and FerrousX (a Thread-Per-Core Web Server, Reverse Proxy & L7 WAF supporting Triple-Stack HTTP/1.1, HTTP/2, HTTP/3 QUIC, TLS SNI, FastCGI, and WebSockets).',
          },
          {
            type: 'list',
            items: [
              '100% Pure-Rust Binary (Zero Node.js on VPS): The bilingual (EN/VI) Native UI (`i18n.js`) and styled default index pages are compiled directly into the `ferrous-panel` binary via `rust-embed` — eliminating Node.js and npm from production hosts.',
              'Zero Fabricated Data & 1-Click Runtime Installers: CPU, RAM, process, socket, and disk metrics are read directly from `/proc` and `sysinfo`. When optional host runtimes (such as Edge Cloud WASI/OCI/WireGuard) are absent, the API returns honest capability states with 1-click UI installers and `HTTP 409 Conflict` hints rather than faking success.',
              'Memory Safety & Privilege Hardening: Enforces `unsafe_code = "forbid"`, `unwrap_used = "deny"`, and `expect_used = "deny"`. System commands execute strictly via an `AllowedBinary` `execve` allowlist (never `sh -c`), live-syncing web servers, systemd daemons, and PHP OPcache on file updates with automatic rollback on verification failure.',
              'Dual Web Server Engine (`nginx` ⇄ `ferrousx`): Run stock Nginx 1.24/1.26 or switch live to FerrousX (~11.8 MB RSS, sub-50 µs `ArcSwap` RCU hot-reload) with a single `fp webserver ferrousx` command and zero port overlap.',
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Supported Operating Systems & CPU Architectures',
            text: 'FerrousPanel v2.5.0 and FerrousX are continuously verified end-to-end on Ubuntu 22.04 LTS (Jammy) and Ubuntu 24.04 LTS (Noble) across both x86_64 (amd64) and aarch64 (arm64).',
          },
        ],
      },
      {
        id: 'workspace-layout',
        heading: '1.2 System Binaries & Architectural Data Flow',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Component / Binary', key: 'bin', mono: true },
              { header: 'Host Path', key: 'path', mono: true },
              { header: 'Technical Role', key: 'role' },
            ],
            rows: [
              {
                bin: 'ferrous-panel',
                path: '/usr/local/bin/ferrous-panel',
                role: 'Control Plane daemon (Actix-Web 4.9 + SQLite WAL + Embedded EN/VI UI + Triple-Mode SQL Proxy).',
              },
              {
                bin: 'fp / ferrous',
                path: '/usr/local/bin/fp',
                role: 'Terminal administration CLI symlink providing 19 instant operations (including `fp ssl` & `fp update`).',
              },
              {
                bin: 'ferrousx-bin',
                path: '/usr/local/bin/ferrousx-bin',
                role: 'Pure-Rust HTTP/1.1 · H2 · H3 QUIC · TLS · FastCGI · WebSocket Web Server & 64-Shard GCRA WAF daemon.',
              },
              {
                bin: 'fx / ferrousx-admin / ferrousx-ctl',
                path: '/usr/local/bin/fx',
                role: 'Interactive Terminal Admin Console (`[1]`–`[12]`) & UDS CLI client over `/run/ferrousx/panel-admin.sock`.',
              },
            ],
          },
          {
            type: 'code',
            language: 'text',
            filename: 'Architectural Connection Flow',
            code: `Internet / Cloudflare (TCP :80 / TLS :443 / UDP QUIC :443)
        │
        ▼
┌──────────────────────────────────────────────────────────────┐
│  FerrousX (Pure-Rust ~11.8MB)    OR     Nginx 1.26            │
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
    category: 'Getting Started',
    title: '1-Command Install, In-Place Updates & Uninstall',
    summary:
      'Complete guide to the secure-by-default install.sh bootstrapper, SSH loopback tunneling, CLI flags, zero-downtime update.sh upgrades, and panel.env configuration.',
    readTime: '8 min read',
    keywords: ['install.sh', 'update.sh', 'uninstall.sh', 'panel.env', 'ssh tunnel', 'sha256sums', 'swap'],
    sections: [
      {
        id: 'quick-install',
        heading: '2.1 One-Command Setup on Ubuntu 22.04 / 24.04 LTS',
        blocks: [
          {
            type: 'paragraph',
            text: '`install.sh` automatically provisions a 2 GB `/swapfile` on servers with < 4 GB RAM (preventing Cargo OOMs), installs Rust `stable (>= 1.89)`, enforces `SHA256SUMS.txt` verification, generates an Argon2id-hashed admin credential (`0600`), and enables the systemd unit.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Option A — Recommended: Pure-Rust Stack (FerrousPanel + FerrousX)',
            code: `# Install FerrousPanel paired with the Pure-Rust FerrousX Web Server:
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx

# Open a secure SSH tunnel from your workstation to VPS loopback 127.0.0.1:8443:
ssh -N -L 8443:127.0.0.1:8443 root@<YOUR_VPS_IP>
# Then open in browser: http://127.0.0.1:8443/panel`,
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Option B — Default Nginx Mode or Instant Prebuilt Binary (~5s)',
            code: `# Default install (Nginx engine, bound strictly to 127.0.0.1:8443):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash

# Download verified Prebuilt Release Binaries directly (strict SHA256SUMS.txt check):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx --prebuilt-binary`,
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Zero Cleartext Password CLI Flag Policy',
            text: '`install.sh` actively rejects `--admin-pass` and `--password` flags so admin secrets never leak in `ps aux` process tables. Initial credentials are generated via OS CSPRNG (`OsRng`) and stored hashed with Argon2id (`0600`). Run `sudo fp passwd` afterward to rotate interactively.',
          },
        ],
      },
      {
        id: 'installer-flags',
        heading: '2.2 Complete install.sh Flag Reference',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'CLI Flag', key: 'flag', mono: true },
              { header: 'Default', key: 'def', mono: true },
              { header: 'Description', key: 'desc' },
            ],
            rows: [
              { flag: '--engine <nginx|ferrousx>', def: 'nginx', desc: 'Selects the front-end HTTP/HTTPS web server bound to ports 80/443.' },
              { flag: '--bind <IP>', def: '127.0.0.1', desc: 'Panel listen address. Pass `--bind 0.0.0.0` for public exposure (pair with `fp ssl`).' },
              { flag: '--local-only', def: 'true', desc: 'Forces loopback-only `127.0.0.1` binding.' },
              { flag: '--port <PORT>', def: '8443', desc: 'Panel TCP port (`1..65535`; ports 80 and 443 are reserved for hosted websites).' },
              { flag: '--entrance <PATH>', def: '/panel', desc: 'Secret URI prefix guarding the login gateway (Security Entrance).' },
              { flag: '--admin-user <USER>', def: 'admin_ferrous', desc: 'Initial administrator username.' },
              { flag: '--domain <DOMAIN>', def: '(empty)', desc: 'Binds a custom domain to the Panel (persisted across updates) and enables `Secure` cookies under TLS.' },
              { flag: '--prebuilt-binary', def: 'false', desc: 'Downloads precompiled GitHub Release binaries verified against `SHA256SUMS.txt`.' },
              { flag: '--no-js-toolchain', def: 'false', desc: 'Skips installing the Zero-Node.js frontend build tools (`bun` + standalone `tailwindcss`).' },
              { flag: '--no-swap', def: 'false', desc: 'Skips automatic 2 GB `/swapfile` creation on low-memory servers.' },
              { flag: '--interactive / -y', def: 'auto', desc: 'Runs interactive prompts or unattended non-interactive setup.' },
            ],
          },
        ],
      },
      {
        id: 'update-uninstall-env',
        heading: '2.3 In-Place Upgrades, Uninstall & /etc/ferrous-panel/panel.env',
        blocks: [
          {
            type: 'code',
            language: 'bash',
            filename: 'Zero-Downtime Updates & Safe Uninstall',
            code: `# In-place FerrousPanel update (preserves custom Panel domain & SSL certs):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash

# Synchronize and upgrade both FerrousPanel + FerrousX (ferrousx-bin & fx):
curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash -s -- --ferrousx

# Uninstall Panel daemon while PRESERVING /www/wwwroot websites and all SQL databases:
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
    title: 'FerrousX — Pure-Rust Web Server & TOML Specification',
    summary:
      'Deep dive into FerrousX: Triple-Stack HTTP/1.1 + H2 + HTTP/3 QUIC networking, 64-Shard GCRA WAF, environment precedence, ferrousx.toml, and per-site VHost configs.',
    readTime: '9 min read',
    keywords: ['ferrousx', 'ferrousx.toml', 'ferrousx.env', 'static_spa', 'reverse_proxy', 'php_fpm', 'http3', 'waf'],
    sections: [
      {
        id: 'ferrousx-arch',
        heading: '3.1 Triple-Stack Architecture & Configuration Precedence',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousX (`github.com/Ferrous-panel/FerrousX`) is a memory-safe (`#![forbid(unsafe_code)]`) web server, reverse proxy, L7 WAF, and edge cache running at ~11.8 MB RSS. It listens simultaneously on TCP `:80` (HTTP/1.1), TCP `:443` (TLS 1.3/1.2 ALPN `h2, http/1.1` — 100% compatible with Cloudflare Full/Strict SSL without Error 521), and UDP `:443` (HTTP/3 QUIC RFC 9114 + `Alt-Svc`).',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Standardized Environment Precedence',
            text: 'FerrousX merges configuration deterministically from highest to lowest priority: `Process ENV > $FERROUSX_ENV_FILE > ./.env > /etc/ferrousx/ferrousx.env > /etc/ferrousx/ferrousx.toml` — never invoking shell `eval` on `.env` files.',
          },
          {
            type: 'code',
            language: 'toml',
            filename: '/etc/ferrousx/ferrousx.toml (Master Config)',
            code: `worker_threads = 0                  # 0 = auto-pin 1 event loop per CPU core
bind_http = "0.0.0.0:80"
bind_https = "0.0.0.0:443"
sites_dir = "/etc/ferrousx/sites"
acme_webroot = "/www/acme"
acme_challenge_prefix = "/.well-known/acme-challenge/"
server_tokens = false               # Suppress server version banner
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
waf_mode = "block"                  # 64-Shard GCRA Rate Limiter & L7 WAF
enable_phpmyadmin_route = true      # Routes /phpadmin/ & /phpmyadmin/
phpmyadmin_upstream = "127.0.0.1:888"`,
          },
        ],
      },
      {
        id: 'site-handlers',
        heading: '3.2 Four VHost Handler Modes in /etc/ferrousx/sites/<domain>.toml',
        blocks: [
          {
            type: 'paragraph',
            text: 'Each hosted domain lives in an isolated TOML manifest inside `/etc/ferrousx/sites/`. Validate all site manifests and TLS SNI keypairs anytime via `sudo fx test` (`ferrousx-bin --check-config`).',
          },
          {
            type: 'code',
            language: 'toml',
            filename: '/etc/ferrousx/sites/app.example.com.toml',
            code: `domain = "app.example.com"
server_names = ["www.app.example.com"]
root = "/www/wwwroot/app.example.com"
rate_limit_rps = 120                # Per-IP token-bucket / GCRA limit (-> HTTP 429)
waf_mode = "block"

[acme]
prefix = "/.well-known/acme-challenge/"
webroot = "/www/acme"
serve_before_redirect = true        # Serves HTTP-01 challenge prior to 301 HTTPS redirect

[ssl]
enabled = true
redirect_https = true
cert_path = "/etc/letsencrypt/live/app.example.com/fullchain.pem"
key_path = "/etc/letsencrypt/live/app.example.com/privkey.pem"

# Choose 1 of 4 [handler] modes:
# (A) Reverse Proxy for Rust Actix-Web / Axum / Bun SSR (with WebSocket upgrade):
[handler]
kind = "reverse_proxy"
upstream = "127.0.0.1:8080"
pass_host_header = true
forwarded_headers = true

# (B) Static SPA for Vite + React 19 / Vue 3 / Tailwind:
# [handler]
# kind = "static_spa"
# index_file = "index.html"
# spa_fallback = true
# clean_urls = true
# precompressed = true
# immutable_assets = true

# (C) Native PHP-FPM over Unix Domain Socket (Httpoxy CVE-2016-5385 shielded):
# [handler]
# kind = "php_fpm"
# php_version = "8.3"
# fastcgi_socket = "/run/php/php8.3-fpm.sock"
# index_file = "index.php"`,
          },
        ],
      },
    ],
  },
  {
    slug: 'ferrousx-ipc',
    chapterNumber: 4,
    category: 'FerrousX Engine',
    title: 'FerrousX UDS Admin IPC & Interactive fx Console',
    summary:
      'Microsecond control plane over /run/ferrousx/panel-admin.sock: kernel SO_PEERCRED + 256-bit admin.token auth, <50 µs ArcSwap RCU reload, and the interactive sudo fx console.',
    readTime: '8 min read',
    keywords: ['ipc', 'panel-admin.sock', 'admin.token', 'so_peercred', 'ferrousx-ctl', 'ferrousx-admin', 'fx', 'rcu reload'],
    sections: [
      {
        id: 'uds-security',
        heading: '4.1 Unix Domain Socket Control Plane Hardening',
        blocks: [
          {
            type: 'list',
            items: [
              'Symlink Defense & Atomic Socket Staging: Verifies non-symlink parent permissions (`0o750`), binds inside a `0o700` staging directory with `0o600`/`0o660` permissions, and atomically renames to `/run/ferrousx/panel-admin.sock`.',
              'Dual SO_PEERCRED + 256-bit Token Auth: Validates caller kernel `uid`/`gid` alongside constant-time (`subtle::ConstantTimeEq`) comparison against `/etc/ferrousx/admin.token` (`0600`).',
              'RBAC & BruteForceGuard: Separates `FullAdmin` and `ReadOnly` (`status`-only) roles, locking offending `uid` callers on repeated token failures.',
              'Sub-50 µs ArcSwap RCU Hot-Reload: On `reload`, `panel_sync`, `vhost_add`, or `vhost_del`, FerrousX validates the candidate bundle and atomically swaps `ArcSwap<ServerConfig>`, incrementing `epoch` with zero dropped HTTP/2, HTTP/3, or WebSocket streams.',
            ],
          },
        ],
      },
      {
        id: 'fx-cli',
        heading: '4.2 Interactive Terminal Console sudo fx ([1]–[12]) & CLI Commands',
        blocks: [
          {
            type: 'paragraph',
            text: 'Run `sudo fx` (or `sudo ferrousx-admin` / `sudo ferrousx-ctl admin`) on your VPS terminal to launch the interactive `[1]`–`[12]` operations console, or invoke subcommands directly:',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'FerrousX VPS Terminal Operations (fx / ferrousx-admin)',
            code: `sudo fx                             # Launch Interactive Terminal Admin Console ([1] -> [12])
sudo fx info                        # Or sudo fx status: inspect Ports (:80/:443/:888), RCU Epoch & WAF
sudo fx test                        # Validate ferrousx.toml + sites/*.toml + TLS certificates
sudo fx reload                      # Trigger <50 µs Zero-Downtime ArcSwap RCU hot-reload
sudo fx panel-sync                  # Live-sync with FerrousPanel (panel.env, admin.json, sites/*.toml)
sudo fx pma-restart                 # Restart internal phpMyAdmin worker
sudo fx vhost list                  # List active VirtualHosts, SSL status & WAF mode
sudo fx vhost add app.com --root /www/wwwroot/app.com --php 8.3
sudo fx vhost del app.com           # Delete VirtualHost manifest and hot-reload routing table
sudo fx token --rotate              # Rotate 256-bit /etc/ferrousx/admin.token (0600) live
sudo fx repair                      # Auto-verify & repair file permissions, SSL & systemd unit
sudo fx harden                      # Apply Kernel Sysctl tuning (TCP BBR, SYN Cookies, QUIC Buffers)`,
          },
          {
            type: 'code',
            language: 'json',
            filename: 'UDS JSON Wire Frame (64 KiB max frame cap)',
            code: `// Request (newline-delimited \\n):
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
    category: 'Deployments & Git',
    title: 'Website Deployment & Git Auto-Deploy on FerrousPanel',
    summary:
      'Inside FerrousPanel’s Git deployment engine: automated git installation, SSH/HTTPS URL normalization, flag-injection protection, Cargo/Bun build pipelines, and async webhook jobs.',
    readTime: '10 min read',
    keywords: ['git', 'git-deploy', 'clone', 'auto-deploy', 'cargo build', 'bun build', 'ferrous-deploy.toml'],
    sections: [
      {
        id: 'how-git-deploy-works',
        heading: '5.1 Hardened Git Clone & Synchronization Engine',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousPanel includes a native Git deployment pipeline in `crates/ferrous-panel/src/modules/apps.rs` (`clone_or_sync_git_repository` and `git_deploy_app`) that pulls source code from GitHub, GitLab, Gitea, or Bitbucket into `/www/wwwroot/<domain>`, runs language-specific release builds, and supervises systemd units.',
          },
          {
            type: 'list',
            items: [
              'Automatic `git` Provisioning: On minimal VPS images without `git`, FerrousPanel runs `apt-get update -qq && apt-get install -y -qq git ca-certificates` under `DEBIAN_FRONTEND=noninteractive`.',
              'Smart Git URL Normalization: Converts SSH URLs (`git@github.com:org/repo.git`) to HTTPS and extracts branch names automatically if a browser tree URL (`https://github.com/org/repo/tree/develop`) is pasted.',
              'Strict Flag-Injection Defense: Every URL and branch ref passes `validate_no_flag_injection` and is separated with `--` in `git clone --depth 1 --branch <branch> -- <repo> <dir>` with `GIT_TERMINAL_PROMPT=0`.',
              'Default Branch Fallback & In-Place Sync: Automatically retries without `--branch` when upstream uses `master` instead of `main`, and initializes shallow `fetch` + `reset --hard FETCH_HEAD` when deploying over placeholder directories.',
            ],
          },
        ],
      },
      {
        id: 'build-pipelines',
        heading: '5.2 Automated Build Pipelines by Runtime Family',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Selected Panel Runtime', key: 'runtime' },
              { header: 'Detected Manifest', key: 'detect', mono: true },
              { header: 'Automated Build & Supervision Pipeline', key: 'pipeline' },
            ],
            rows: [
              {
                runtime: 'Actix-Web / Axum / Rocket (Rust)',
                detect: 'Cargo.toml',
                pipeline: 'Runs `cargo build --release`, resolves `[package]`/`[[bin]]` binary under `target/release/<name>`, and provisions a `www-data` systemd unit with `HOST=127.0.0.1` and `PORT=<port>`.',
              },
              {
                runtime: 'Vite + React 19 / Vue 3 SPA',
                detect: 'package.json',
                pipeline: 'Executes `bun install --no-progress` and `bun --bun run build` (Zero-Node.js), pointing the FerrousX/Nginx Document Root directly to `dist/`.',
              },
              {
                runtime: 'Next.js 15 / Nuxt 3 / SvelteKit 2 / Astro 5',
                detect: 'package.json',
                pipeline: 'Builds with `bun --bun run build`, normalizes `node`/`npm`/`npx` start commands to `bun --bun`, and wires a reverse-proxy systemd daemon.',
              },
              {
                runtime: 'Deno 2 / Tailwind CSS v4 Standalone',
                detect: 'deno.json / src/input.css',
                pipeline: 'Runs `deno task build` or standalone `tailwindcss -i ... -o ... --minify` with zero Node.js dependencies.',
              },
              {
                runtime: 'PHP 8.4 / 8.3 (Laravel / Symfony)',
                detect: 'composer.json',
                pipeline: 'Runs `composer install --no-dev --optimize-autoloader` if `vendor/autoload.php` is absent and binds the selected PHP-FPM Unix socket.',
              },
            ],
          },
        ],
      },
      {
        id: 'deploy-this-portal',
        heading: '5.3 Triggering Git Redeploys via REST API & Background Jobs',
        blocks: [
          {
            type: 'callout',
            variant: 'tip',
            title: 'Full-Stack Single-Binary Rust + JS Pattern',
            text: 'Selecting `Actix-Web (Rust)` invokes `cargo build --release` at the repository root. Pairing a smart `build.rs` (calling `bun --bun run build` when Bun is present) with `rust-embed` packages your entire React/Vite SPA and Rust API into one self-contained release binary.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Trigger Git Pull + Rebuild via Synchronous or Async Job API',
            code: `# 1. Synchronous Git pull + rebuild + systemctl restart:
curl -X POST "http://127.0.0.1:8443/api/apps/app-docs-example-com/git-deploy" \\
  -H "Cookie: ferrous_session=<SESSION_TOKEN>"

# 2. Recommended Async Background Job (prevents Cloudflare 524 timeouts during Cargo builds):
curl -X POST "http://127.0.0.1:8443/api/jobs/apps/app-docs-example-com/git-deploy" \\
  -H "Cookie: ferrous_session=<SESSION_TOKEN>"
# Poll live build progress via: GET /api/jobs/<JOB_ID>/poll`,
          },
        ],
      },
    ],
  },
  {
    slug: 'frameworks',
    chapterNumber: 6,
    category: 'Deployments & Git',
    title: '23+ Supported JS/TS, Rust & Polyglot Frameworks',
    summary:
      'Complete matrix of natively supported web frameworks, Zero-Node.js command normalization, styled default index pages, and hardened systemd sandboxing.',
    readTime: '7 min read',
    keywords: ['framework', 'vite', 'react 19', 'nextjs', 'nuxt', 'sveltekit', 'astro', 'actix-web', 'axum', 'bun'],
    sections: [
      {
        id: 'supported-matrix',
        heading: '6.1 Matrix of 23+ Natively Supported Runtimes',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Category', key: 'group' },
              { header: 'DeployModal Runtime', key: 'fw', mono: true },
              { header: 'Default Serving & Execution Pipeline', key: 'exec' },
            ],
            rows: [
              {
                group: '1. Rust Native',
                fw: 'Actix-Web (Rust) · Axum (Rust) · Rocket (Rust)',
                exec: 'Compiles `cargo build --release` and supervises `target/release/<app>` via systemd + Reverse Proxy.',
              },
              {
                group: '2. JS/CSS Static SPA',
                fw: 'Static HTML / SPA · Vite + React 19 / Vue 3 SPA',
                exec: 'Builds via Bun / Tailwind CLI (Zero-Node.js) and serves directly via FerrousX `static_spa` or Nginx `try_files`.',
              },
              {
                group: '2. JS/TS SSR & API',
                fw: 'Next.js 15 · Nuxt 3 · SvelteKit 2 · Astro 5 · Remix v7 · NestJS 10 · Bun / ElysiaJS · Deno 2',
                exec: 'Executes natively via `/usr/local/bin/bun` or `/usr/local/bin/deno` without Node.js installed.',
              },
              {
                group: '3. PHP Enterprise',
                fw: 'PHP 8.3-FPM (8.4/8.3/8.2/8.1/7.4) · PHP / Symfony 7',
                exec: 'FastCGI over Unix socket `/run/php/php8.x-fpm.sock` (Laravel 11, WordPress, Symfony 7) with live OPcache sync.',
              },
              {
                group: '3. Polyglot & WASI',
                fw: 'FastAPI · Django 5 · Flask 3 · Go Fiber/Gin · Spring Boot 3 · .NET 8 · Rails 3.3 · C++20/Zig · WASI Wasmtime',
                exec: 'Dedicated systemd unit with `MemoryMax` cgroup enforcement and real `systemctl is-active` readback.',
              },
            ],
          },
        ],
      },
      {
        id: 'systemd-sandbox',
        heading: '6.2 Zero-Node.js Normalization & Systemd Sandbox Unit',
        blocks: [
          {
            type: 'paragraph',
            text: '`normalize_zero_node_exec_command` transparently rewrites legacy `node server.js`, `npm start`, `pnpm run start`, and `npx` commands to `/usr/local/bin/bun --bun ...` while injecting `PORT`, `HOST=127.0.0.1`, `HOSTNAME=127.0.0.1`, `NITRO_PORT`, and `NODE_ENV=production` (or `ROCKET_PORT` and `RUST_LOG=info` for Rust apps). Newly created sites also receive clean, responsive default index pages automatically.',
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
