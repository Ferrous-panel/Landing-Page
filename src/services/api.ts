import { getDocChapters } from '../data';
import { UI_STRINGS } from '../i18n/ui';
import {
  InstallBuilderInput,
  InstallBuilderOutput,
  Language,
  VhostPreviewInput,
  VhostPreviewOutput,
} from '../types';

export interface BackendStatus {
  online: boolean;
  uptimeSeconds?: number;
}

export async function probeRustBackend(): Promise<BackendStatus> {
  try {
    const res = await fetch('/api/v1/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { online: false };
    }
    const data = (await res.json()) as { status?: string; uptimeSeconds?: number };
    if (data.status === 'ok') {
      return {
        online: true,
        uptimeSeconds: data.uptimeSeconds,
      };
    }
  } catch {
    // Running in Static SPA / Local Preview mode without Actix-Web upstream
  }
  return { online: false };
}

export function buildInstallCommandLocal(req: InstallBuilderInput): InstallBuilderOutput {
  const lang: Language = req.lang === 'en' ? 'en' : 'vi';
  const dict = UI_STRINGS[lang].installBuilder;
  const flags: string[] = [];
  const warnings: string[] = [];

  if (req.engine === 'ferrousx') {
    flags.push('--engine ferrousx');
  }

  const cleanBind = req.bind.trim() || '127.0.0.1';
  let port = req.port || 8443;
  if (port === 80 || port === 443) {
    warnings.push(dict.warnReservedPorts);
    port = 8443;
  }

  if (cleanBind !== '127.0.0.1' && cleanBind !== '::1') {
    flags.push(`--bind ${cleanBind}`);
    if (!req.domain.trim()) {
      warnings.push(dict.warnPublicBindNoTls);
    }
  }

  if (port !== 8443) {
    flags.push(`--port ${port}`);
  }

  const entrance = req.entrance.trim() || '/panel';
  if (entrance !== '/panel') {
    flags.push(`--entrance ${entrance.startsWith('/') ? entrance : `/${entrance}`}`);
  }
  if (req.domain.trim()) {
    flags.push(`--domain ${req.domain.trim()}`);
  }
  if (req.prebuiltBinary) {
    flags.push('--prebuilt-binary');
  }
  if (req.noJsToolchain) {
    flags.push('--no-js-toolchain');
  }
  if (req.noSwap) {
    flags.push('--no-swap');
  }

  const base =
    'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash';
  const installCmd = flags.length === 0 ? base : `${base} -s -- ${flags.join(' ')}`;

  const tunnelOrAccessCmd =
    cleanBind === '127.0.0.1' || cleanBind === '::1'
      ? `ssh -N -L ${port}:127.0.0.1:${port} root@<VPS_IP>`
      : req.domain.trim()
      ? `sudo fp ssl ${req.domain.trim()}`
      : `sudo fp ssl --self-signed && echo "https://<VPS_IP>:${port}${entrance}"`;

  const updateCmd =
    req.engine === 'ferrousx'
      ? 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash -s -- --ferrousx'
      : 'curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/update.sh | sudo bash';

  return { installCmd, tunnelOrAccessCmd, updateCmd, warnings };
}

export async function generateInstallCommand(
  input: InstallBuilderInput,
  useBackend: boolean
): Promise<InstallBuilderOutput> {
  if (useBackend) {
    try {
      const res = await fetch('/api/v1/tools/install-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        return (await res.json()) as InstallBuilderOutput;
      }
    } catch {
      // Fallback to local engine
    }
  }
  return buildInstallCommandLocal(input);
}

export function buildVhostPreviewLocal(req: VhostPreviewInput): VhostPreviewOutput {
  const lang: Language = req.lang === 'en' ? 'en' : 'vi';
  const dict = UI_STRINGS[lang].vhostBuilder;
  const cleaned = req.domain
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9.-]/g, '');
  const domain = cleaned.includes('.') ? cleaned : 'docs.ferrouspanel.dev';
  const slug = domain.replace(/\./g, '-');
  const port = req.internalPort > 0 ? req.internalPort : 8080;

  const isStatic = req.framework.includes('Vite') || req.framework.includes('Static');
  const isPhp = req.framework.includes('PHP');
  const modeKind = isStatic ? 'static_spa' : isPhp ? 'php_fpm' : 'reverse_proxy';

  const docRoot = req.framework.includes('Vite')
    ? `/www/wwwroot/${domain}/dist`
    : isPhp
    ? `/www/wwwroot/${domain}/public`
    : `/www/wwwroot/${domain}`;

  const handlerToml =
    modeKind === 'static_spa'
      ? `[handler]\nkind = "static_spa"\nindex_file = "index.html"\nspa_fallback = true\nclean_urls = true\nprecompressed = true\nimmutable_assets = true`
      : modeKind === 'php_fpm'
      ? `[handler]\nkind = "php_fpm"\nphp_version = "8.3"\nfastcgi_socket = "/run/php/php8.3-fpm.sock"\nindex_file = "index.php"`
      : `[handler]\nkind = "reverse_proxy"\nupstream = "127.0.0.1:${port}"\npass_host_header = true\nforwarded_headers = true`;

  const sslToml = req.sslEnabled
    ? `[ssl]\nenabled = true\nredirect_https = true\ncert_path = "/etc/letsencrypt/live/${domain}/fullchain.pem"\nkey_path = "/etc/letsencrypt/live/${domain}/privkey.pem"`
    : `[ssl]\nenabled = false\nredirect_https = false`;

  const ferrousxToml = `# Generated by FerrousPanel for FerrousX (/etc/ferrousx/sites/${domain}.toml)
domain = "${domain}"
server_names = ["www.${domain}"]
root = "${docRoot}"
rate_limit_rps = ${req.rateLimitRps}
http3_quic = false
waf_mode = "block"

[acme]
prefix = "/.well-known/acme-challenge/"
webroot = "/www/acme"
serve_before_redirect = true

${sslToml}

${handlerToml}
`;

  const wsLines = req.websocketEnabled
    ? `\n        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";`
    : '';

  const nginxLocation =
    modeKind === 'static_spa'
      ? `    location / {\n        try_files $uri $uri/ /index.html;\n    }`
      : modeKind === 'php_fpm'
      ? `    location / {\n        try_files $uri $uri/ /index.php?$query_string;\n    }\n    location ~ \\.php$ {\n        include snippets/fastcgi-php.conf;\n        fastcgi_pass unix:/run/php/php8.3-fpm.sock;\n    }`
      : `    location / {\n        proxy_pass http://127.0.0.1:${port};\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n        proxy_set_header X-Forwarded-Proto $scheme;${wsLines}\n    }`;

  const rateZone =
    req.rateLimitRps > 0
      ? `limit_req_zone $binary_remote_addr zone=fp_${slug}:10m rate=${req.rateLimitRps}r/s;\n\n`
      : '';
  const rateApply =
    req.rateLimitRps > 0 ? `    limit_req zone=fp_${slug} burst=40 nodelay;\n` : '';

  const nginxConf = `# Generated by FerrousPanel (/etc/nginx/sites-available/${domain}.conf)
${rateZone}server {
    listen 80;
    listen [::]:80;
    server_name ${domain} www.${domain};
    root ${docRoot};

    location ^~ /.well-known/acme-challenge/ {
        root /www/acme;
    }
${rateApply}${nginxLocation}
}
`;

  const execStart = req.framework.includes('Rust')
    ? `/www/wwwroot/${domain}/target/release/app`
    : req.framework.includes('Next.js')
    ? `/usr/local/bin/bun /www/wwwroot/${domain}/.next/standalone/server.js`
    : `/usr/local/bin/bun --bun run start`;

  const systemdUnit =
    isStatic || isPhp
      ? dict.staticSystemdComment(modeKind)
      : `${req.gitRepoUrl.trim() ? `# Source Git Repo: ${req.gitRepoUrl.trim()}\n` : ''}[Unit]
Description=FerrousPanel App ${slug} (${domain})
After=network.target

[Service]
Type=simple
User=www-data
Group=www-data
WorkingDirectory=/www/wwwroot/${domain}
ExecStart=${execStart}
Restart=on-failure
RestartSec=3
MemoryMax=${Math.max(64, req.memoryLimitMb)}M
NoNewPrivileges=true
PrivateTmp=true
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
Environment="HOME=/tmp"
Environment="HOST=127.0.0.1"
Environment="PORT=${port}"
Environment="RUST_LOG=info"

[Install]
WantedBy=multi-user.target
`;

  return {
    domain,
    modeKind,
    ferrousxToml,
    nginxConf,
    systemdUnit,
    valid: true,
  };
}

export async function generateVhostPreview(
  input: VhostPreviewInput,
  useBackend: boolean
): Promise<VhostPreviewOutput> {
  if (useBackend) {
    try {
      const res = await fetch('/api/v1/tools/vhost-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (res.ok) {
        return (await res.json()) as VhostPreviewOutput;
      }
    } catch {
      // Fallback to local engine
    }
  }
  return buildVhostPreviewLocal(input);
}

export function searchDocsLocal(rawQuery: string, lang: Language = 'vi') {
  const chapters = getDocChapters(lang);
  const altChapters = getDocChapters(lang === 'vi' ? 'en' : 'vi');
  const altBySlug = new Map(altChapters.map((c) => [c.slug, c]));

  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return chapters.map((ch) => ({
      slug: ch.slug,
      chapterNumber: ch.chapterNumber,
      category: ch.category,
      title: ch.title,
      summary: ch.summary,
      score: 1,
    }));
  }

  const terms = q.split(/\s+/);
  const scored = chapters
    .map((ch) => {
      let score = 0;
      const alt = altBySlug.get(ch.slug);
      const bodyText = ch.sections
        .map(
          (s) =>
            `${s.heading} ${s.blocks
              .map((b) => `${b.text || ''} ${b.code || ''} ${(b.items || []).join(' ')}`)
              .join(' ')}`
        )
        .join(' ')
        .toLowerCase();
      const altText = alt
        ? `${alt.title} ${alt.summary} ${alt.keywords.join(' ')}`.toLowerCase()
        : '';

      for (const t of terms) {
        if (ch.slug.includes(t)) score += 14;
        if (ch.title.toLowerCase().includes(t)) score += 12;
        if (ch.keywords.some((k) => k.toLowerCase().includes(t))) score += 9;
        if (ch.summary.toLowerCase().includes(t)) score += 6;
        if (bodyText.includes(t)) score += 4;
        if (altText.includes(t)) score += 3;
      }
      return {
        slug: ch.slug,
        chapterNumber: ch.chapterNumber,
        category: ch.category,
        title: ch.title,
        summary: ch.summary,
        score,
      };
    })
    .filter((item) => item.score > 0);

  return scored.sort((a, b) => b.score - a.score);
}
