import { DocChapter } from '../types';

export const DOCS_CHAPTERS_EN_PART_2: DocChapter[] = [
  {
    slug: 'ssl-webserver',
    chapterNumber: 7,
    category: 'Web Infrastructure',
    title: 'SSL/TLS Lifecycle & Live Nginx ⇄ FerrousX Switching',
    summary:
      'DNS-preflighted Let’s Encrypt issuance, Certbot lineage reconciliation, automatic OpenSSL self-signed fallback, Panel :8443 SSL, and rollback-safe web engine switching.',
    readTime: '7 min read',
    keywords: ['ssl', 'letsencrypt', 'certbot', 'https', 'nginx', 'switch engine', 'acme'],
    sections: [
      {
        id: 'ssl-lifecycle',
        heading: '7.1 Production SSL/TLS Certificate Lifecycle',
        blocks: [
          {
            type: 'list',
            items: [
              'DNS Preflight Before Certbot: Before invoking `certbot certonly --webroot -w /www/acme`, FerrousPanel resolves live A/AAAA records to verify the domain points to the server — preventing wasted Let’s Encrypt rate-limit quotas.',
              'Zero Phantom Certificate Configs & Lineage Reconciliation: TLS directives are written only after `fullchain.pem` and `privkey.pem` are verified on disk, automatically reconciling Certbot `-0001` archive lineages.',
              'Instant Self-Signed Fallback & Auto-Upgrade: Newly added domains behind Cloudflare Full SSL or pending DNS receive an immediate RSA-2048 X.509 v3 SAN certificate so `:443` works immediately, upgrading cleanly to Let’s Encrypt once DNS propagates.',
              'Panel Port `:8443` SSL (`fp ssl`): Issues real Let’s Encrypt certificates directly for the Panel custom domain on `:8443` and persists custom domain bindings across `update.sh` runs.',
            ],
          },
        ],
      },
      {
        id: 'dual-engine-switch',
        heading: '7.2 Zero-Port-Overlap Switching Between Nginx and FerrousX',
        blocks: [
          {
            type: 'paragraph',
            text: 'Per-site settings (`rateLimitRps`, `redirects`, `hotlinkProtection`, `$apr1$` `directoryAuth`, `websocketEnabled`) compile identically to both Nginx and FerrousX. Unsupported flags (such as `http3Quic: true` on stock Ubuntu Nginx 1.24) return `HTTP 409 Conflict` with a clear explanation rather than silently dropping security rules.',
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'Switch Active Web Server Engine Safely via CLI',
            code: `# Inspect active web server engine:
sudo fp webserver

# Switch live from Nginx to FerrousX (validates config, probes HTTP & auto-rolls back on error):
sudo fp webserver ferrousx

# Or switch back to Nginx anytime:
sudo fp webserver nginx`,
          },
        ],
      },
    ],
  },
  {
    slug: 'databases',
    chapterNumber: 8,
    category: 'Data & Services',
    title: 'Databases & Triple-Mode Studio: FPSql + Myphpadmin + pgAdmin 4',
    summary:
      'Manage MariaDB 11.4, PostgreSQL 17, and SQLite 3 WAL with zero-argv stdin credentials, 2-way schema sync, and 1-click SSO across FPSql, Myphpadmin 5.2.3, and pgAdmin 4.',
    readTime: '7 min read',
    keywords: ['database', 'mariadb', 'postgresql', 'sqlite', 'phpmyadmin', 'myphpadmin', 'fpsql', 'pgadmin', 'sso'],
    sections: [
      {
        id: 'db-engines-security',
        heading: '8.1 Multi-Engine SQL Management & Zero-Argv Credential Piping',
        blocks: [
          {
            type: 'paragraph',
            text: 'FerrousPanel provisions databases and roles, inspects schemas, executes queries, and streams `.sql` imports/exports (up to 128 MiB upload limit across database proxies) for MariaDB, PostgreSQL 17, and embedded pure-Rust SQLite 3 WAL.',
          },
          {
            type: 'callout',
            variant: 'security',
            title: 'Credentials Piped Strictly via stdin (Zero-Argv Leak)',
            text: 'Every `mysql`, `mysqldump`, `psql`, and `pg_dump` invocation pipes credentials over `stdin` (`run_with_stdin`), never exposing passwords on `-p...` command-line arguments or system logs.',
          },
        ],
      },
      {
        id: 'dual-mode-studio',
        heading: '8.2 Triple-Mode Database Studio Architecture (2-Way Sync + Panel SSO)',
        blocks: [
          {
            type: 'table',
            columns: [
              { header: 'Database Studio', key: 'ui', mono: true },
              { header: 'Gateway Route', key: 'route', mono: true },
              { header: 'Key Capabilities', key: 'feature' },
            ],
            rows: [
              {
                ui: 'FPSql & Database (Pure-Rust)',
                route: '/phpadmin/',
                feature: 'Ultra-fast embedded Rust SQL studio built into FerrousPanel for browsing tables, running SQL, and importing/exporting dumps with zero PHP or Python overhead.',
              },
              {
                ui: 'Myphpadmin 5.2.3',
                route: '/phpmyadmin/',
                feature: 'Runs on an isolated unprivileged worker (`127.0.0.1:18889`) with pmadb support, automatic two-way MariaDB schema sync, and Panel-authenticated Single Sign-On (SSO).',
              },
              {
                ui: 'pgAdmin 4 (v9.18 Verified)',
                route: '/pgadmin/',
                feature: 'Official pgAdmin 4 reverse proxy (pinned verified wheel bundles & namespace auto-heal) featuring automatic two-way PostgreSQL 17 sync and 1-click Panel SSO.',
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
    category: 'Data & Services',
    title: 'SafePath File Manager, Multi-PHP, DKIM Mail & Zstd Backups',
    summary:
      'Daily server operations: SSRF/Zip-Slip hardened file management with live daemon/OPcache sync, Multi-PHP 8.4–7.4, Postfix/Dovecot DKIM mail, Cron, SFTP, and Zstd backups.',
    readTime: '8 min read',
    keywords: ['safepath', 'ssrf', 'zip-slip', 'php-fpm', 'postfix', 'dkim', 'backup', 'zstd', 'cron'],
    sections: [
      {
        id: 'safepath-files',
        heading: '9.1 SafePath File Manager: Confinement, SSRF Shield & Live Sync',
        blocks: [
          {
            type: 'list',
            items: [
              'Strict `/www/wwwroot` Confinement & Live Sync: All read, edit, delete, archive, and `batch-chmod` operations pass canonicalized `SafePath` checks, cleanly removing symlinks/read-only build artifacts on delete while live-syncing the web server, systemd app daemon, and PHP OPcache.',
              'Multi-Layer SSRF Defense on `remote-download`: Enforces `--max-redirs 0`, `--proto-redir =http,https`, DNS pre-resolution with `--resolve` IP pinning, and blocks RFC1918, loopback, CGNAT `100.64.0.0/10`, cloud metadata `169.254.169.254`, IPv4-mapped IPv6 `::ffff:a.b.c.d`, and hex/octal IP obfuscation.',
              'Zip-Slip & Symlink Extraction Validation: Pre-scans archive entries across both `.tar`/`.tar.gz` (`tar -tf` + `tar -tvf`) and `.zip` (`unzip -Z` + staging symlink inspection) prior to extraction.',
            ],
          },
        ],
      },
      {
        id: 'php-mail-backup',
        heading: '9.2 Multi-PHP FPM, RSA-2048 DKIM Mail & Zstd Archives',
        blocks: [
          {
            type: 'list',
            items: [
              'Multi-PHP (`8.4 / 8.3 / 8.2 / 8.1 / 7.4`): Extension toggles and `php.ini` edits validate `php-fpm -t` syntax with automatic snapshot rollback on error and per-site Unix socket switching.',
              'Mail Server (Postfix / Dovecot): Generates `0600` OpenSSL RSA-2048 DKIM keys, verifies live SPF/DKIM/DMARC records via `dig +short TXT`, and updates Postfix virtual maps atomically with `postmap` + rollback.',
              'cPanel Ops Suite (Crontab, Chroot SFTP & Zstd Backups): Manages real `crontab -u` entries, chrooted SFTP users, and high-speed `tar --zstd` backups with mandatory `SHA-256` verification before restore.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'security',
    chapterNumber: 10,
    category: 'Security & Operations',
    title: 'Defense-in-Depth, UFW Anti-Lockout, Fail2ban & SSH',
    summary:
      'Cryptographic session hardening (Argon2id + OsRng SHA-256), UFW anti-lockout guard, Fail2ban, rollback-verified sshd -t edits, read-only WebSSH, and sysctl tuning.',
    readTime: '8 min read',
    keywords: ['security', 'argon2id', 'ufw', 'fail2ban', 'ssh', 'webssh', 'sysctl', 'fim', 'audit'],
    sections: [
      {
        id: 'auth-hardening',
        heading: '10.1 Cryptographic Sessions, Login Rate-Limiting & Audit Trail',
        blocks: [
          {
            type: 'list',
            items: [
              'Argon2id & Constant-Time Sessions: Admin credentials use Argon2id (`0600`). 32-byte `OsRng` session tokens store only their `SHA-256` digest in SQLite and compare in constant time via `subtle`.',
              'Cookie Hardening & Brute-Force Protection: Enforces `HttpOnly; SameSite=Strict` cookies (`Secure` auto-enabled on HTTPS) and caps failed logins at `5 attempts / 15m / IP` (`HTTP 429`).',
              'Immutable Audit Log: Every administrative state mutation records the authenticated `actor`, client IP, timestamp, and operation summary.',
            ],
          },
        ],
      },
      {
        id: 'ufw-ssh-sysctl',
        heading: '10.2 UFW Anti-Lockout, Fail2ban, OpenSSH Rollback & Kernel Optimizer',
        blocks: [
          {
            type: 'list',
            items: [
              'UFW Anti-Lockout Guard: Parses `ufw status numbered` and refuses rules that would lock out the active SSH port or FerrousPanel port unless explicitly confirmed (`?force=true`).',
              'Fail2ban & SHA-256 FIM Scan: Manages jail bans via `fail2ban-client` and runs SHA-256 File Integrity Monitoring scans.',
              'Safe OpenSSH Management: Requires `confirmPortChange: true` on SSH port edits, validates syntax with `sshd -t` before reload with automatic rollback, and generates real Ed25519/RSA keys via `ssh-keygen`.',
              'Scoped WebSSH Allowlist: Permits strictly read-only diagnostic commands (blocking `ss -K` socket kills, `journalctl --vacuum*`, and confining `ls` inside canonicalized `wwwroot`/`data_dir`).',
              'Kernel Optimizer (`/etc/sysctl.d/99-ferrous-optimizer.conf`): Applies allowlisted `sysctl` directives verified via `sysctl -p` and `/proc/sys` readback with automatic rollback.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'cli-reference',
    chapterNumber: 11,
    category: 'Reference',
    title: 'Complete fp / ferrous CLI Command Reference (1–19)',
    summary:
      'Full reference table for all 19 built-in terminal commands in FerrousPanel — callable by subcommand name or numeric shortcut fp 1..19.',
    readTime: '6 min read',
    keywords: ['cli', 'fp', 'ferrous', 'fp status', 'fp passwd', 'fp ssl', 'fp update', 'fp webserver'],
    sections: [
      {
        id: 'fp-commands-table',
        heading: '11.1 All 19 Built-In fp Terminal Commands',
        blocks: [
          {
            type: 'paragraph',
            text: 'Run `sudo fp` with no arguments to open the interactive terminal dashboard, or invoke any command directly:',
          },
          {
            type: 'table',
            columns: [
              { header: 'Shortcut', key: 'num', mono: true },
              { header: 'Command Syntax', key: 'cmd', mono: true },
              { header: 'Operation', key: 'desc' },
            ],
            rows: [
              { num: 'fp 1', cmd: 'sudo fp restart', desc: 'Restart `ferrous-panel.service`.' },
              { num: 'fp 2', cmd: 'sudo fp stop', desc: 'Stop `ferrous-panel.service`.' },
              { num: 'fp 3', cmd: 'sudo fp start', desc: 'Start `ferrous-panel.service`.' },
              { num: 'fp 4', cmd: 'sudo fp reload', desc: 'Reload both the active Web Server Engine (Nginx/FerrousX) and FerrousPanel.' },
              { num: 'fp 5', cmd: 'sudo fp passwd [--generate]', desc: 'Rotate Admin password (hidden prompt or 24-char `OsRng` generator, stored with Argon2id).' },
              { num: 'fp 6', cmd: 'sudo fp username [USER]', desc: 'Update administrator login username.' },
              { num: 'fp 7', cmd: 'sudo fp port [PORT]', desc: 'Update Panel TCP port in `panel.env` (disallows 80/443) and open UFW rule.' },
              { num: 'fp 8', cmd: 'sudo fp entrance [PATH]', desc: 'Set custom Security Entrance URI path (e.g. `/admin-secret`).' },
              { num: 'fp 9', cmd: 'sudo fp clear-entrance', desc: 'Reset Security Entrance path back to `/`.' },
              { num: 'fp 10', cmd: 'sudo fp domain [DOMAIN]', desc: 'Bind a persistent custom domain to the Panel.' },
              { num: 'fp 11', cmd: 'sudo fp repair', desc: 'Validate web server syntax, repair `/www/acme` permissions, and reload services.' },
              { num: 'fp 12', cmd: 'sudo fp clear-domain', desc: 'Remove custom Panel domain binding.' },
              { num: 'fp 13', cmd: 'sudo fp bind [127.0.0.1|0.0.0.0]', desc: 'Switch Panel between loopback-only and public interface binding.' },
              { num: 'fp 14', cmd: 'sudo fp status', desc: 'Display Panel access URL, active Web Engine, credential path, and Admin user.' },
              { num: 'fp 15', cmd: 'sudo fp check', desc: 'Probe live health of `ferrous-panel`, `nginx`/`ferrousx`, `mariadb`, `postgresql`, `php8.3-fpm`.' },
              { num: 'fp 16', cmd: 'sudo fp logs [-n 40]', desc: 'Tail recent `journalctl` entries for `ferrous-panel.service`.' },
              { num: 'fp 17', cmd: 'sudo fp update [--check|--prebuilt|--ferrousx|--rollback]', desc: 'Check updates, upgrade via prebuilt binary, sync FerrousX, or `--rollback` to previous working binary.' },
              { num: 'fp 18', cmd: 'sudo fp ssl [DOMAIN] [--self-signed|--disable]', desc: 'Issue or renew HTTPS certificates directly on the Panel port (Let’s Encrypt or OpenSSL self-signed).' },
              { num: 'fp 19', cmd: 'sudo fp webserver [nginx|ferrousx]', desc: 'Inspect or live-switch the active front-end Web Server Engine.' },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'api-experimental',
    chapterNumber: 12,
    category: 'Reference',
    title: 'REST API Map, Live Capabilities & Edge Cloud Runtimes',
    summary:
      'Overview of FerrousPanel REST endpoints, GET /api/capabilities host probing, 1-Click Edge Cloud runtime installers, and the 14-point Ubuntu 24.04 smoke test suite.',
    readTime: '8 min read',
    keywords: ['api', 'capabilities', '409 conflict', 'wasi', 'wireguard', 'polyglot ffi', 'ebpf', 'smoke-test'],
    sections: [
      {
        id: 'rest-api-map',
        heading: '12.1 Core REST API Endpoint Map (/api/*)',
        blocks: [
          {
            type: 'paragraph',
            text: 'All `/api` routes (except `/api/health` and `/api/auth/login`) enforce `require_auth` session middleware. Long-running operations (Cargo/Bun builds, Certbot issuance, Zstd backups, runtime installers) expose async `/api/jobs/*` queues to prevent HTTP 522/524 proxy timeouts.',
          },
          {
            type: 'table',
            columns: [
              { header: 'Subsystem', key: 'mod' },
              { header: 'Representative Endpoints', key: 'ep', mono: true },
              { header: 'Responsibility', key: 'desc' },
            ],
            rows: [
              { mod: 'Auth & Health', ep: 'GET /api/health · POST /api/auth/login · GET /api/capabilities', desc: 'Service health check, session sign-in, and real-time host binary/daemon capability probing.' },
              { mod: 'Web Engine & IPC', ep: 'GET|PUT /api/webserver · POST /api/webserver/switch · GET|POST /api/ferrousx/ipc/*', desc: 'Global web engine settings, live Nginx ⇄ FerrousX switching, and UDS IPC dispatch.' },
              { mod: 'Websites & Git', ep: 'GET|POST /api/apps · POST /api/apps/{id}/git-deploy · POST /api/apps/{id}/rebuild · PUT /api/apps/{id}/site-settings', desc: 'App provisioning, Git pull + rebuild, and per-site SSL / Rate Limit / Redirect / Auth rules.' },
              { mod: 'Background Jobs', ep: 'POST /api/jobs/apps/{id}/git-deploy · GET /api/jobs/{id}/poll', desc: 'Asynchronous execution and live log polling for Git deploys, SSL renewals, and backups.' },
              { mod: 'Databases & SQL Studios', ep: 'GET|POST /api/databases · /phpadmin/* · /phpmyadmin/* · /pgadmin/*', desc: 'Database provisioning, SQL execution, and SSO gateway for FPSql, Myphpadmin & pgAdmin 4.' },
              { mod: 'Files & SysOps', ep: 'GET|POST /api/files/{app_id} · POST /api/files/{app_id}/remote-download · GET /api/sysops/overview', desc: 'SafePath file operations (with live daemon & OPcache sync) and `/proc`, `ss`, `df` telemetry.' },
              { mod: 'Security & Ops', ep: 'GET /api/security · POST /api/security/ufw · GET|POST /api/mail · GET|POST /api/cpanel/backups', desc: 'UFW firewall, Fail2ban, FIM scan, DKIM mail server, Crontab, and Zstd backups.' },
            ],
          },
        ],
      },
      {
        id: 'capabilities-experimental',
        heading: '12.2 Live Capability Probing & 1-Click Edge Cloud Installers',
        blocks: [
          {
            type: 'callout',
            variant: 'warning',
            title: 'Honest Capability States & 1-Click Runtime Provisioning',
            text: 'Every feature reports `ready`, `degraded`, `unavailable`, or `experimental` via `GET /api/capabilities`. When external runtimes are not yet installed on a VPS, the Native UI offers **1-Click Runtime Installers** (plus CLI `fixHint` commands) and returns `HTTP 409 Conflict` if invoked prematurely.',
          },
          {
            type: 'list',
            items: [
              'Rust Edge Cloud (`edge_cloud_wasi`, `edge_cloud_oci`, `edge_cloud_wireguard`): Includes 1-click UI installers for `wasmtime` (WASI Preview 2 Workers), `podman` / `docker` (OCI Containers), and `wireguard-tools` (`wg` Mesh with BLAKE3 snapshots).',
              'Polyglot FFI Bridge Compiler (`polyglot_ffi`): Uses host `rustc` and `cargo` to compile native `cdylib` (`libferrous_bridge.so`) C-ABI shared libraries.',
              'eBPF / XDP Anti-DDoS (`ebpf_xdp`): Provides `sysctl` SYN-flood hardening and Layer-7 GCRA protection today; kernel XDP bytecode attachment remains experimental and opt-in.',
            ],
          },
          {
            type: 'code',
            language: 'bash',
            filename: 'End-to-End Verification & 14-Point Smoke Test on Ubuntu 24.04',
            code: `cargo check --workspace --all-targets
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace
cargo build --release --workspace

# Run full 14-point functional & security verification suite (PASS / FAIL / SKIP):
sudo bash scripts/smoke-test.sh`,
          },
        ],
      },
    ],
  },
];
