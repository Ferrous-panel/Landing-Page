$ErrorActionPreference = "Stop"
$root = "C:\Users\Administrator\.gemini\antigravity\scratch\ferrous-ecosystem-docs"

function Strip-TsTypes([string]$raw) {
  $out = $raw -replace "import\s+\{[^}]+\}\s+from\s+'\.\./types';\r?\n?", ""
  $out = $out -replace "export const DOCS_CHAPTERS_PART_1:\s*DocChapter\[\]\s*=", "const DOCS_CHAPTERS_PART_1 ="
  $out = $out -replace "export const DOCS_CHAPTERS_PART_2:\s*DocChapter\[\]\s*=", "const DOCS_CHAPTERS_PART_2 ="
  return $out.Trim()
}

$p1 = Strip-TsTypes (Get-Content -Raw -Encoding UTF8 "$root\src\data\docsChaptersPart1.ts")
$p2 = Strip-TsTypes (Get-Content -Raw -Encoding UTF8 "$root\src\data\docsChaptersPart2.ts")

$runtimeJs = @'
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
'@

$combined = "// Prebuilt Zero-Dependency SPA Bundle for FerrousPanel & FerrousX Docs`r`n" + $p1 + "`r`n`r`n" + $p2 + "`r`n`r`n" + $runtimeJs
[System.IO.File]::WriteAllText("$root\dist\app.js", $combined, [System.Text.UTF8Encoding]::new($false))
Write-Host "Successfully generated dist/app.js ($((Get-Item "$root\dist\app.js").Length) bytes)"
