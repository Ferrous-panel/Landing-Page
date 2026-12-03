#!/usr/bin/env node
/**
 * Ferrous Ecosystem Upstream Auto-Sync Script
 * ----------------------------------------------------------------------------
 * Automatically fetches the latest repository metadata, Cargo.toml versions,
 * releases/tags, and commit history from BOTH flagship repositories:
 *   1. https://github.com/Ferrous-panel/Ferrous-Panel
 *   2. https://github.com/Ferrous-panel/FerrousX
 *
 * Outputs:
 *   - public/data/ecosystem-snapshot.json  (Hot-reloadable by Static SPA & Rust Actix-Web)
 *   - src/data/snapshotFallback.json       (Embedded compile-time fallback for 0ms startup)
 *
 * Usage:
 *   node scripts/sync-projects.mjs
 *   GITHUB_TOKEN=ghp_xxx node scripts/sync-projects.mjs
 */

import { execFile } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_SNAPSHOT_PATH = path.join(ROOT_DIR, 'public', 'data', 'ecosystem-snapshot.json');
const SRC_FALLBACK_PATH = path.join(ROOT_DIR, 'src', 'data', 'snapshotFallback.json');

const UPSTREAM_TARGETS = [
  {
    id: 'ferrous-panel',
    name: 'FerrousPanel',
    owner: 'Ferrous-panel',
    repo: 'Ferrous-Panel',
    fallbackVersion: '2.5.0',
    fallbackRustVersion: '1.89',
    fallbackEdition: '2021',
    fallbackLicense: 'MIT',
    binaryNames: ['ferrous-panel', 'fp', 'ferrous'],
    memoryFootprint: '~16–24 MB RSS',
    stackLine: 'crates/ferrous-panel • Actix-Web 4.9 + SQLite WAL + Argon2id',
    coreStack: [
      'Actix-Web 4.9',
      'Tokio 1.43',
      'SQLite 3 WAL (rusqlite)',
      'Argon2id + OsRng',
      'rust-embed 8.5',
      'Rustls 0.23',
    ],
    docSlugPrimary: 'installation',
    docSlugSecondary: 'cli-reference',
    i18n: {
      vi: {
        roleBadge: 'Control Plane',
        tagline: 'Bảng điều khiển quản trị VPS Ubuntu 100% Pure-Rust — Zero Node.js trên máy chủ',
        summary:
          'Đóng gói toàn bộ REST API, cơ sở dữ liệu cấu hình SQLite WAL, công cụ CLI `fp` (19 lệnh) và giao diện Web song ngữ (VI/EN) vào một binary Rust duy nhất mà không cần Node.js trên máy chủ.',
        highlights: [
          'Triple-Mode SQL & Database Studio: tích hợp đồng thời Pure-Rust FPSql & Database (/phpadmin/), Myphpadmin 5.2.3 (/phpmyadmin/ cổng nội bộ 18889) và pgAdmin 4 (/pgadmin/) kèm đồng bộ 2 chiều & tự động đăng nhập SSO.',
          'Giao diện Native UI song ngữ Anh – Việt (EN/VI i18n) nhúng trực tiếp qua rust-embed; trang index mặc định hiện đại và trình cài đặt 1 chạm cho Edge Cloud runtimes (Wasmtime, Podman/Docker, WireGuard).',
          'Bảo mật thực thi tuyệt đối: mật khẩu Argon2id (0600), phiên 32-byte OsRng SHA-256, thực thi đặc quyền qua allowlist execve (không dùng sh -c) kèm kiểm chứng readback & tự động rollback.',
          'Git Auto-Deploy cho 23+ Framework: tự cài git, chống flag-injection, tự động build Cargo (Rust) hoặc Bun/Tailwind CLI (Zero-Node.js) và giám sát systemd.',
          'Trọn bộ vận hành: SafePath File Manager chống SSRF/Zip-Slip, SSL Let’s Encrypt tự động trên cả site lẫn cổng Panel :8443 (`fp ssl`), Multi-PHP (8.4–7.4), Mail DKIM RSA-2048, UFW Anti-Lockout & Zstd Backup.',
        ],
        primaryCta: 'Xem tài liệu FerrousPanel',
        secondaryCta: 'Tra cứu 19 lệnh CLI `fp` →',
      },
      en: {
        roleBadge: 'Control Plane',
        tagline: '100% Pure-Rust Ubuntu VPS Control Panel — Zero Node.js on Production Servers',
        summary:
          'Packs the entire REST API, SQLite WAL state store, 19-command `fp` terminal CLI, and bilingual (EN/VI) Native Web UI into a single self-contained Rust binary with zero Node.js runtime overhead.',
        highlights: [
          'Triple-Mode SQL & Database Studio: runs Pure-Rust FPSql & Database (/phpadmin/), Myphpadmin 5.2.3 (/phpmyadmin/ on unprivileged port 18889), and pgAdmin 4 (/pgadmin/) side by side with 2-way sync and Panel SSO.',
          'Built-in EN/VI bilingual Native UI via rust-embed, styled default site index pages, and 1-click Edge Cloud runtime installers (Wasmtime WASI, Podman/Docker OCI, WireGuard).',
          'Hardened execution model: Argon2id password hashing (0600), 32-byte OsRng SHA-256 sessions, allowlisted execve command runner (zero sh -c) with readback verification and automatic rollback.',
          'Git Auto-Deploy across 23+ Runtimes: safe shallow clone with flag-injection defense, automated `cargo build --release` & `bun --bun run build` (Zero-Node.js), and sandboxed systemd units.',
          'Full operations suite: SafePath File Manager (SSRF & Zip-Slip shield), persistent Let’s Encrypt SSL on websites and Panel port :8443 (`fp ssl`), Multi-PHP (8.4–7.4), RSA-2048 DKIM Mail, UFW Anti-Lockout & Zstd Backups.',
        ],
        primaryCta: 'Explore FerrousPanel Docs',
        secondaryCta: 'Browse 19 `fp` CLI commands →',
      },
    },
  },
  {
    id: 'ferrousx',
    name: 'FerrousX',
    owner: 'Ferrous-panel',
    repo: 'FerrousX',
    fallbackVersion: '0.1.0',
    fallbackRustVersion: '1.85',
    fallbackEdition: '2024',
    fallbackLicense: 'Apache-2.0',
    binaryNames: ['ferrousx-bin', 'ferrousx-ctl', 'ferrousx-admin', 'fx'],
    memoryFootprint: '~11.8 MB RSS',
    stackLine: 'crates/ferrousx • Tokio + Hyper + Rustls 0.23 + Quinn HTTP/3',
    coreStack: [
      'Hyper 1.6 + h2',
      'Quinn / HTTP/3 QUIC',
      'Rustls 0.23 (SNI)',
      'ArcSwap RCU (<50µs)',
      '64-Shard GCRA WAF',
      'UDS Admin IPC',
    ],
    docSlugPrimary: 'ferrousx-server',
    docSlugSecondary: 'ferrousx-ipc',
    i18n: {
      vi: {
        roleBadge: 'Data Plane · ~11.8 MB',
        tagline: 'Máy chủ Web, Reverse Proxy, L7 WAF & Edge Cache 100% Safe Rust (HTTP/1.1 · H2 · H3 QUIC)',
        summary:
          'Web Server & Reverse Proxy thế hệ mới kiến trúc Thread-Per-Core thuần Rust, tích hợp bảng điều khiển Terminal tương tác `sudo fx` (`[1]`–`[12]`) và chuyển đổi song hành không gián đoạn với Nginx.',
        highlights: [
          'Mạng Triple-Stack chuẩn Cloudflare: lắng nghe đồng thời TCP :80 (HTTP/1.1), TCP :443 (TLS 1.3/1.2 ALPN h2, tương thích hoàn toàn Cloudflare Full/Strict SSL không lỗi 521) và UDP :443 (HTTP/3 QUIC + Alt-Svc).',
          'Bảng điều khiển Terminal tương tác (`sudo fx` / `ferrousx-admin`): 12 tác vụ quản trị trực tiếp từ kiểm tra port/epoch, reload RCU, thêm/xóa VHost, `panel-sync`, `pma-restart` đến `repair` và tối ưu nhân `harden` (TCP BBR).',
          'Nạp nóng Zero-Downtime < 50 µs: hoán đổi con trỏ nguyên tử `ArcSwap<ServerConfig>` qua SIGHUP, file watcher hoặc UDS IPC (`/run/ferrousx/panel-admin.sock` xác thực kép SO_PEERCRED + 256-bit `admin.token`).',
          '64-Shard IPv4/IPv6 GCRA Rate Limiter & L7 WAF (< 3.5 µs): chặn SQLi, XSS, Path Traversal, Log4Shell, HTTP/2 Rapid Reset (CVE-2023-44487), Httpoxy (CVE-2016-5385) và giả mạo IP qua Trusted Proxy CIDR.',
          '4 Handler chuyên biệt: `static_spa` (Clean URLs, SPA fallback, precompressed), `reverse_proxy` (WebSocket), `php_fpm` (FastCGI Unix socket) và `redirect_https` ưu tiên ACME HTTP-01.',
        ],
        primaryCta: 'Xem đặc tả cấu hình FerrousX',
        secondaryCta: 'Bảng điều khiển `fx` & UDS IPC →',
      },
      en: {
        roleBadge: 'Data Plane · ~11.8 MB',
        tagline: '100% Safe-Rust Web Server, Reverse Proxy, L7 WAF & Edge Cache (HTTP/1.1 · H2 · H3 QUIC)',
        summary:
          'Production-hardened Thread-Per-Core Rust web engine featuring an interactive VPS Terminal Admin Console (`sudo fx` `[1]`–`[12]`) and zero-port-overlap live switching alongside Nginx.',
        highlights: [
          'Triple-Stack Cloudflare-Ready Networking: serves TCP :80 (HTTP/1.1), TCP :443 (TLS 1.3/1.2 ALPN h2 for Cloudflare Full/Strict SSL without Error 521), and UDP :443 (HTTP/3 QUIC RFC 9114 + Alt-Svc).',
          'Interactive VPS Terminal Admin Console (`sudo fx` / `ferrousx-admin`): 12 instant ops actions covering port/epoch telemetry, config test, RCU reload, VHost add/del, `panel-sync`, `pma-restart`, `repair`, and kernel `harden` (TCP BBR).',
          'Sub-50µs Lock-Free RCU Hot-Reload: atomic `ArcSwap<ServerConfig>` pointer swaps via SIGHUP, file watcher, or UDS IPC (`/run/ferrousx/panel-admin.sock` with dual SO_PEERCRED + 256-bit `admin.token` auth).',
          '64-Shard IPv4/IPv6 GCRA Rate Limiter & L7 WAF (< 3.5 µs): blocks SQLi, XSS, Path Traversal, Log4Shell, HTTP/2 Rapid Reset (CVE-2023-44487), Httpoxy (CVE-2016-5385), and XFF spoofing via Trusted Proxy CIDRs.',
          '4 Dedicated Handlers: `static_spa` (Clean URLs, SPA fallback, precompressed), `reverse_proxy` (WebSocket), `php_fpm` (FastCGI Unix socket), and ACME-first `redirect_https`.',
        ],
        primaryCta: 'Explore FerrousX Config Spec',
        secondaryCta: '`fx` Console & UDS IPC Protocol →',
      },
    },
  },
];

const ECOSYSTEM_STATIC_CONTENT = {
  supportedOs: ['Ubuntu 22.04 LTS (Jammy)', 'Ubuntu 24.04 LTS (Noble)'],
  supportedArch: ['x86_64 (amd64)', 'aarch64 (arm64)'],
  metrics: {
    vi: [
      {
        label: 'Mức tiêu thụ RAM FerrousX',
        value: '~11.8 MB',
        detail: 'Kiến trúc Thread-Per-Core & nạp nóng ArcSwap RCU < 50 µs',
      },
      {
        label: 'Phụ thuộc Node.js trên VPS',
        value: '0 Bytes',
        detail: '100% Pure-Rust Binary nhúng giao diện song ngữ VI/EN qua rust-embed',
      },
      {
        label: 'Quản trị SQL & Runtimes',
        value: '3 SQL Studios · 23+ FW',
        detail: 'FPSql + Myphpadmin + pgAdmin 4 SSO · Rust, Vite/React 19, Next 15, PHP 8.4',
      },
      {
        label: 'An toàn bộ nhớ & Thực thi',
        value: '100% Safe Rust',
        detail: '#![forbid(unsafe_code)] · Allowlist execve · 64-Shard GCRA L7 WAF',
      },
    ],
    en: [
      {
        label: 'FerrousX Memory Footprint',
        value: '~11.8 MB',
        detail: 'Thread-Per-Core architecture & sub-50µs ArcSwap RCU hot-reload',
      },
      {
        label: 'Node.js Runtime on VPS',
        value: '0 Bytes',
        detail: '100% Pure-Rust single binary with embedded EN/VI UI via rust-embed',
      },
      {
        label: 'SQL Studios & Git Runtimes',
        value: '3 SQL Studios · 23+ FW',
        detail: 'FPSql + Myphpadmin + pgAdmin 4 SSO · Rust, Vite/React 19, Next 15, PHP 8.4',
      },
      {
        label: 'Memory & Execution Safety',
        value: '100% Safe Rust',
        detail: '#![forbid(unsafe_code)] · Allowlist execve · 64-Shard GCRA L7 WAF',
      },
    ],
  },
  comparisonRows: {
    vi: [
      {
        criterion: 'Ngôn ngữ nhân & Phụ thuộc máy chủ',
        ferrous: '100% Pure-Rust (ferrous-panel + ferrousx-bin), 0 Node.js / 0 Python daemon, giao diện VI/EN tích hợp sẵn',
        legacy: 'Python / PHP / Node.js nặng nề, kéo theo hàng trăm gói phụ thuộc dễ xung đột',
      },
      {
        criterion: 'Độ trung thực số liệu & Trạng thái lỗi',
        ferrous: 'Đọc thật từ /proc & sysinfo; thiếu runtime báo HTTP 409 kèm nút cài đặt 1 chạm & lệnh gợi ý',
        legacy: 'Thường ẩn lỗi shell hoặc hiển thị chỉ số giả lập khi thiếu công cụ nền',
      },
      {
        criterion: 'Thực thi lệnh đặc quyền & Chống SSRF',
        ferrous: 'Allowlist execve + `--` chống flag injection, SafePath + ghim IP chống SSRF & Trusted Proxy CIDR',
        legacy: 'Gọi chuỗi `sh -c` dễ tổn thương command injection và path traversal',
      },
      {
        criterion: 'Web Server, HTTP/3 & Nạp nóng cấu hình',
        ferrous: 'Kép Nginx ⇄ FerrousX (HTTP/1.1 + H2 + H3 QUIC, UDS IPC + ArcSwap RCU < 50µs, 64-Shard WAF)',
        legacy: 'Cố định 1 web server, reload toàn cục dễ gây gián đoạn kết nối nếu lỗi cú pháp',
      },
      {
        criterion: 'Triển khai Git & Frontend hiện đại',
        ferrous: 'Git Clone/Pull an toàn + tự build Cargo & Bun/Tailwind CLI (Zero-Node.js) + 1-click Edge Cloud',
        legacy: 'Phải cài Node.js/npm thủ công, cấu hình PM2 và reverse proxy rời rạc',
      },
      {
        criterion: 'Quản trị Cơ sở dữ liệu SQL',
        ferrous: 'Bộ 3 song hành: FPSql (/phpadmin/), Myphpadmin (/phpmyadmin/) & pgAdmin 4 (/pgadmin/) đồng bộ 2 chiều + SSO',
        legacy: 'Chỉ có phpMyAdmin rời rạc, thiếu pgAdmin SSO và dễ lộ mật khẩu trên argv khi backup',
      },
    ],
    en: [
      {
        criterion: 'Core Language & Host Footprint',
        ferrous: '100% Pure-Rust (ferrous-panel + ferrousx-bin), 0 Node.js / 0 Python daemons, built-in EN/VI UI',
        legacy: 'Heavy Python / PHP / Node.js daemons pulling hundreds of fragile runtime packages',
      },
      {
        criterion: 'Telemetry Fidelity & Capability Probing',
        ferrous: 'Reads real /proc & sysinfo metrics; missing runtimes return HTTP 409 with 1-click installers & fixHints',
        legacy: 'Frequently masks shell failures or renders placeholder metrics when host tools are absent',
      },
      {
        criterion: 'Privileged Execution & SSRF Defense',
        ferrous: 'Allowlisted execve + `--` flag-injection guard, SafePath confinement + IP-pinned SSRF & CIDR shields',
        legacy: 'String-interpolated `sh -c` invocations vulnerable to command injection and symlink traversal',
      },
      {
        criterion: 'Web Engine, HTTP/3 & Hot-Reload',
        ferrous: 'Dual Nginx ⇄ FerrousX (HTTP/1.1 + H2 + H3 QUIC, UDS IPC + <50µs ArcSwap RCU, 64-Shard WAF)',
        legacy: 'Locked to a single web server; full process reloads risk dropping active connections on config errors',
      },
      {
        criterion: 'Git Auto-Deploy & Modern Toolchains',
        ferrous: 'Safe Git Clone/Pull + automated Cargo & Bun/Tailwind CLI builds (Zero-Node.js) + 1-click Edge Cloud',
        legacy: 'Requires manual Node.js/npm setup, external PM2 process managers, and manual proxy wiring',
      },
      {
        criterion: 'SQL Database Administration',
        ferrous: 'Triple-Studio: FPSql (/phpadmin/), Myphpadmin (/phpmyadmin/) & pgAdmin 4 (/pgadmin/) with 2-way sync + SSO',
        legacy: 'Standalone phpMyAdmin only, no integrated pgAdmin 4 SSO, often leaks credentials via CLI flags',
      },
    ],
  },
};

function buildHeaders(accept = 'application/vnd.github+json') {
  const headers = {
    Accept: accept,
    'User-Agent': 'ferrous-ecosystem-landing-sync/2.5',
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token && token.trim()) {
    headers.Authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

async function fetchJsonSafe(url) {
  try {
    const res = await fetch(url, { headers: buildHeaders() });
    if (res.ok) {
      return await res.json();
    }
  } catch {
    // Fall through to gh CLI fallback if available
  }

  if (url.startsWith('https://api.github.com/')) {
    const apiPath = url.replace('https://api.github.com/', '');
    try {
      const { stdout } = await execFileAsync('gh', ['api', apiPath], {
        timeout: 10000,
        maxBuffer: 2 * 1024 * 1024,
      });
      if (stdout && stdout.trim()) {
        return JSON.parse(stdout);
      }
    } catch {
      return null;
    }
  }
  return null;
}

async function fetchTextSafe(url) {
  try {
    const res = await fetch(url, { headers: buildHeaders('text/plain') });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function parseAtomCommits(atomXml, owner, repo) {
  if (!atomXml || !atomXml.includes('<entry>')) return [];
  const entries = atomXml.split('<entry>').slice(1, 7);
  return entries
    .map((chunk) => {
      const shaMatch = chunk.match(/Commit\/([0-9a-f]{40})/i);
      const updatedMatch = chunk.match(/<updated>([^<]+)<\/updated>/);
      const authorMatch = chunk.match(/<author>\s*<name>([^<]+)<\/name>/);
      const preMatch = chunk.match(/&lt;pre[^&]*&gt;([\s\S]*?)&lt;\/pre&gt;/);
      const titleMatch = chunk.match(/<title>([\s\S]*?)<\/title>/);

      const sha = shaMatch ? shaMatch[1] : '';
      if (!sha) return null;

      const rawMsg = preMatch
        ? decodeXmlEntities(decodeXmlEntities(preMatch[1]))
        : decodeXmlEntities(titleMatch ? titleMatch[1] : '');
      const parsed = parseConventionalCommit(rawMsg);

      return {
        sha,
        shortSha: sha.slice(0, 7),
        message: parsed.headline,
        type: parsed.type,
        scope: parsed.scope,
        date: updatedMatch ? updatedMatch[1].trim() : new Date().toISOString(),
        author: authorMatch ? decodeXmlEntities(authorMatch[1].trim()) : owner,
        url: `https://github.com/${owner}/${repo}/commit/${sha}`,
      };
    })
    .filter(Boolean);
}

function parseCargoMetadata(cargoToml) {
  if (!cargoToml) return {};
  const versionMatch = cargoToml.match(/^\s*version\s*=\s*"([^"]+)"/m);
  const rustVerMatch = cargoToml.match(/^\s*rust-version\s*=\s*"([^"]+)"/m);
  const editionMatch = cargoToml.match(/^\s*edition\s*=\s*"([^"]+)"/m);
  const licenseMatch = cargoToml.match(/^\s*license\s*=\s*"([^"]+)"/m);
  return {
    version: versionMatch ? versionMatch[1] : undefined,
    rustVersion: rustVerMatch ? rustVerMatch[1] : undefined,
    edition: editionMatch ? editionMatch[1] : undefined,
    license: licenseMatch ? licenseMatch[1] : undefined,
  };
}

function parseConventionalCommit(rawMessage) {
  const headline = String(rawMessage || '').split('\n')[0].trim();
  const match = headline.match(/^([a-zA-Z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);
  if (!match) {
    return {
      headline,
      type: 'update',
      scope: '',
      summary: headline,
    };
  }
  return {
    headline,
    type: match[1].toLowerCase(),
    scope: match[2] || '',
    summary: match[3].trim(),
  };
}

async function loadExistingSnapshot() {
  try {
    const raw = await readFile(PUBLIC_SNAPSHOT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function syncSingleProject(target, previousProject) {
  const repoApiBase = `https://api.github.com/repos/${target.owner}/${target.repo}`;
  const [repoInfo, commitsRaw, latestRelease] = await Promise.all([
    fetchJsonSafe(repoApiBase),
    fetchJsonSafe(`${repoApiBase}/commits?per_page=6`),
    fetchJsonSafe(`${repoApiBase}/releases/latest`),
  ]);

  const branch = repoInfo?.default_branch || previousProject?.defaultBranch || 'main';
  const cargoRaw = await fetchTextSafe(
    `https://raw.githubusercontent.com/${target.owner}/${target.repo}/${branch}/Cargo.toml`
  );
  const cargoMeta = parseCargoMetadata(cargoRaw);

  const version =
    latestRelease?.tag_name?.replace(/^v/i, '') ||
    cargoMeta.version ||
    previousProject?.version ||
    target.fallbackVersion;

  const rustVersion =
    cargoMeta.rustVersion || previousProject?.rustVersion || target.fallbackRustVersion;
  const edition = cargoMeta.edition || previousProject?.edition || target.fallbackEdition;
  const license =
    cargoMeta.license ||
    (repoInfo?.license?.spdx_id && repoInfo.license.spdx_id !== 'NOASSERTION'
      ? repoInfo.license.spdx_id
      : null) ||
    previousProject?.license ||
    target.fallbackLicense;

  let recentCommits =
    Array.isArray(commitsRaw) && commitsRaw.length > 0
      ? commitsRaw.map((item) => {
          const parsed = parseConventionalCommit(item?.commit?.message || '');
          return {
            sha: item.sha,
            shortSha: String(item.sha || '').slice(0, 7),
            message: parsed.headline,
            type: parsed.type,
            scope: parsed.scope,
            date: item?.commit?.author?.date || new Date().toISOString(),
            author: item?.commit?.author?.name || item?.author?.login || target.owner,
            url:
              item?.html_url || `https://github.com/${target.owner}/${target.repo}/commit/${item.sha}`,
          };
        })
      : [];

  if (recentCommits.length === 0) {
    const atomRaw = await fetchTextSafe(
      `https://github.com/${target.owner}/${target.repo}/commits/${branch}.atom`
    );
    recentCommits = parseAtomCommits(atomRaw, target.owner, target.repo);
  }

  if (recentCommits.length === 0) {
    recentCommits = previousProject?.recentCommits || [];
  }

  const latestCommit = recentCommits[0] || previousProject?.latestCommit || null;

  return {
    id: target.id,
    name: target.name,
    owner: target.owner,
    repo: target.repo,
    repoUrl: repoInfo?.html_url || `https://github.com/${target.owner}/${target.repo}`,
    description:
      repoInfo?.description ||
      previousProject?.description ||
      target.i18n.en.tagline,
    version,
    rustVersion,
    edition,
    license,
    defaultBranch: branch,
    stars: typeof repoInfo?.stargazers_count === 'number'
      ? repoInfo.stargazers_count
      : previousProject?.stars ?? 0,
    forks: typeof repoInfo?.forks_count === 'number'
      ? repoInfo.forks_count
      : previousProject?.forks ?? 0,
    openIssues: typeof repoInfo?.open_issues_count === 'number'
      ? repoInfo.open_issues_count
      : previousProject?.openIssues ?? 0,
    pushedAt:
      repoInfo?.pushed_at ||
      latestCommit?.date ||
      previousProject?.pushedAt ||
      new Date().toISOString(),
    latestRelease: latestRelease?.tag_name
      ? {
          tagName: latestRelease.tag_name,
          name: latestRelease.name || latestRelease.tag_name,
          publishedAt: latestRelease.published_at || new Date().toISOString(),
          url: latestRelease.html_url,
        }
      : previousProject?.latestRelease || null,
    latestCommit,
    recentCommits,
    binaryNames: target.binaryNames,
    memoryFootprint: target.memoryFootprint,
    stackLine: target.stackLine,
    coreStack: target.coreStack,
    docSlugPrimary: target.docSlugPrimary,
    docSlugSecondary: target.docSlugSecondary,
    i18n: target.i18n,
  };
}

async function main() {
  const existing = await loadExistingSnapshot();
  const prevById = new Map((existing?.projects || []).map((p) => [p.id, p]));

  const syncedProjects = await Promise.all(
    UPSTREAM_TARGETS.map((target) => syncSingleProject(target, prevById.get(target.id)))
  );

  const panelProj = syncedProjects.find((p) => p.id === 'ferrous-panel');
  const snapshot = {
    schemaVersion: 2,
    syncedAt: new Date().toISOString(),
    syncSource: 'github-upstream',
    ecosystem: {
      version: panelProj?.version || '2.5.0',
      rustMinVersion: `${panelProj?.rustVersion || '1.89'}+`,
      supportedOs: ECOSYSTEM_STATIC_CONTENT.supportedOs,
      supportedArch: ECOSYSTEM_STATIC_CONTENT.supportedArch,
      metrics: ECOSYSTEM_STATIC_CONTENT.metrics,
      comparisonRows: ECOSYSTEM_STATIC_CONTENT.comparisonRows,
    },
    projects: syncedProjects,
  };

  await mkdir(path.dirname(PUBLIC_SNAPSHOT_PATH), { recursive: true });
  await mkdir(path.dirname(SRC_FALLBACK_PATH), { recursive: true });

  const formatted = `${JSON.stringify(snapshot, null, 2)}\n`;
  await writeFile(PUBLIC_SNAPSHOT_PATH, formatted, 'utf8');
  await writeFile(SRC_FALLBACK_PATH, formatted, 'utf8');

  for (const proj of syncedProjects) {
    console.log(
      `[sync] ${proj.owner}/${proj.repo} -> v${proj.version} (Rust ${proj.rustVersion}+, ★${proj.stars}, commit ${proj.latestCommit?.shortSha || 'n/a'} @ ${proj.pushedAt})`
    );
  }
  console.log(`[sync] Updated ${PUBLIC_SNAPSHOT_PATH} and ${SRC_FALLBACK_PATH}`);
}

main().catch((err) => {
  console.error('[sync] Failed to synchronize upstream projects:', err);
  process.exitCode = 1;
});
