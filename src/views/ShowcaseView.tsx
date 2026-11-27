import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Cpu,
  Database,
  ExternalLink,
  FileCode,
  GitBranch,
  Layers,
  Lock,
  Server,
  Shield,
  Terminal,
  Zap,
} from 'lucide-react';
import { CodeSnippet } from '../components/CodeSnippet';
import { ALL_DOC_CHAPTERS, COMPARISON_ROWS, ECOSYSTEM_METRICS } from '../data';
import { generateInstallCommand, generateVhostPreview } from '../services/api';
import {
  InstallBuilderInput,
  InstallBuilderOutput,
  VhostPreviewInput,
  VhostPreviewOutput,
} from '../types';

interface ShowcaseViewProps {
  backendOnline: boolean;
  onOpenDocs: (slug?: string) => void;
  onOpenGitGuide: () => void;
}

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({
  backendOnline,
  onOpenDocs,
  onOpenGitGuide,
}) => {
  const [installInput, setInstallInput] = useState<InstallBuilderInput>({
    engine: 'ferrousx',
    bind: '127.0.0.1',
    port: 8443,
    entrance: '/panel',
    domain: '',
    prebuiltBinary: false,
    noJsToolchain: false,
    noSwap: false,
  });
  const [installOut, setInstallOut] = useState<InstallBuilderOutput | null>(null);

  const [vhostInput, setVhostInput] = useState<VhostPreviewInput>({
    domain: 'docs.ferrouspanel.dev',
    framework: 'Actix-Web (Rust)',
    internalPort: 8080,
    sslEnabled: true,
    websocketEnabled: true,
    rateLimitRps: 120,
    memoryLimitMb: 256,
    gitRepoUrl: 'https://github.com/Ferrous-panel/ferrous-ecosystem-docs.git',
  });
  const [vhostTab, setVhostTab] = useState<'ferrousx' | 'nginx' | 'systemd'>('ferrousx');
  const [vhostOut, setVhostOut] = useState<VhostPreviewOutput | null>(null);

  useEffect(() => {
    let active = true;
    generateInstallCommand(installInput, backendOnline).then((res) => {
      if (active) setInstallOut(res);
    });
    return () => {
      active = false;
    };
  }, [installInput, backendOnline]);

  useEffect(() => {
    let active = true;
    generateVhostPreview(vhostInput, backendOnline).then((res) => {
      if (active) setVhostOut(res);
    });
    return () => {
      active = false;
    };
  }, [vhostInput, backendOnline]);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Banner */}
      <section className="relative pt-10 sm:pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 text-xs font-mono text-orange-700 dark:text-orange-300 mb-6">
            <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
            <span>Phiên bản v2.5.0 • Rust 1.89+ • Ubuntu 22.04 / 24.04 LTS • Zero Node.js</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                Hạ tầng Quản trị VPS &amp; Web Server{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600">
                  100% Pure-Rust
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Kết hợp sức mạnh của <strong className="text-slate-900 dark:text-white">FerrousPanel</strong>{' '}
                (Bảng điều khiển máy chủ một binary duy nhất, không cần Node.js) và{' '}
                <strong className="text-slate-900 dark:text-white">FerrousX</strong>{' '}
                (Web Server &amp; Reverse Proxy thuần Rust ~11.8 MB RAM, nạp nóng RCU qua Unix Domain Socket IPC).
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenDocs('overview')}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-sm font-semibold shadow-lg shadow-orange-600/20 transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Đọc Tài Liệu Toàn Tập (12 Chương)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenGitGuide}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-orange-500/60 text-slate-800 dark:text-slate-100 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <GitBranch className="w-4 h-4 text-orange-500" />
                  <span>Hướng dẫn Install Git trên FerrousPanel</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs font-mono text-slate-500 dark:text-slate-400">
                <a
                  href="https://github.com/Ferrous-panel/Ferrous-Panel"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-orange-500 transition-colors"
                >
                  <span>github.com/Ferrous-panel/Ferrous-Panel</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href="https://github.com/Ferrous-panel/FerrousX"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-orange-500 transition-colors"
                >
                  <span>github.com/Ferrous-panel/FerrousX</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Quick Install Card */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 font-mono flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" />
                  1-Command Pure-Rust Stack
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  SHA-256 Verified
                </span>
              </div>
              <CodeSnippet
                filename="Ubuntu 22.04 / 24.04 LTS (FerrousPanel + FerrousX)"
                code={`curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx`}
              />
              <CodeSnippet
                filename="Truy cập bảo mật qua SSH Loopback Tunnel"
                code={`ssh -N -L 8443:127.0.0.1:8443 root@<VPS_IP>\n# Mở trình duyệt: http://127.0.0.1:8443/panel`}
              />
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
            {ECOSYSTEM_METRICS.map((m) => (
              <div
                key={m.label}
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
              >
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums">
                  {m.value}
                </div>
                <div className="text-xs font-bold text-orange-600 dark:text-orange-400 mt-1">
                  {m.label}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two Flagship Projects Deep Dive */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="max-w-3xl">
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            Hai Trụ Cột Cốt Lõi
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            FerrousPanel &amp; FerrousX — Đồng bộ từ Control Plane tới Data Plane
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: FerrousPanel */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-orange-500/15 text-orange-600 dark:text-orange-400">
                    <Cpu className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      FerrousPanel v2.5.0
                    </h3>
                    <p className="text-xs font-mono text-slate-500">
                      crates/ferrous-panel • Actix-Web 4.9 + SQLite WAL
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                  Control Plane
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Bảng điều khiển quản trị VPS Ubuntu thế hệ mới đóng gói toàn bộ API, cơ sở dữ liệu cấu hình, CLI{' '}
                <code className="font-mono text-orange-600 dark:text-orange-400">fp</code> và giao diện Web Native vào{' '}
                <strong>một binary Rust duy nhất</strong> mà không cần Node.js trên máy chủ.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Shield className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Bảo mật thực thi tuyệt đối:</strong> Mật khẩu Argon2id (<code className="font-mono">0600</code>), phiên 32-byte OsRng SHA-256, thực thi lệnh qua allowlist <code className="font-mono">execve</code> không dùng <code className="font-mono">sh -c</code>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <GitBranch className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Git Auto-Deploy 23+ Framework:</strong> Kéo mã Git an toàn, tự động chạy <code className="font-mono">cargo build --release</code> hoặc <code className="font-mono">bun --bun run build</code> và giám sát qua systemd.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Database className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Dual-Mode SQL Studio:</strong> Tích hợp đồng thời Pure-Rust <strong>FerrousAdmin</strong> (<code className="font-mono">/phpadmin/</code>) và <strong>Myphpadmin 5.2.3</strong> (<code className="font-mono">/phpmyadmin/</code>) kèm tự động đăng nhập SSO.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Trọn bộ vận hành:</strong> SafePath File Manager chống SSRF &amp; Zip-Slip, Multi-PHP (8.4–7.4), Mail DKIM RSA-2048, UFW Anti-Lockout, Fail2ban &amp; Zstd Backup.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpenDocs('installation')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
              >
                <span>Xem tài liệu FerrousPanel</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenDocs('cli-reference')}
                className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Tra cứu 19 lệnh CLI `fp` →
              </button>
            </div>
          </div>

          {/* Card 2: FerrousX */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2.5">
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      FerrousX Web Server
                    </h3>
                    <p className="text-xs font-mono text-slate-500">
                      crates/ferrousx • Hyper 1.6 + Tokio + Rustls 0.23
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 text-[11px] font-mono font-semibold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Data Plane · ~11.8 MB
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Web Server &amp; Reverse Proxy viết 100% bằng Safe Rust (<code className="font-mono">#![forbid(unsafe_code)]</code>), thay thế mượt mà hoặc chuyển đổi song hành với Nginx chỉ trong tích tắc.
              </p>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Layers className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>4 Handler chuyên biệt:</strong> <code className="font-mono">static_spa</code> (Clean URLs, SPA fallback), <code className="font-mono">reverse_proxy</code> (WebSocket), <code className="font-mono">php_fpm</code> (FastCGI socket) và <code className="font-mono">redirect_https</code>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Server className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Unix Domain Socket Admin IPC:</strong> Điều khiển qua <code className="font-mono">/run/ferrousx/panel-admin.sock</code> xác thực kép <code className="font-mono">SO_PEERCRED</code> + khóa 256-bit <code className="font-mono">admin.token</code>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Zap className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Zero-Downtime RCU Reload:</strong> Hoán đổi nguyên tử cấu hình VHost &amp; chứng chỉ TLS SNI không làm rớt bất kỳ kết nối nào; giữ nguyên cấu hình cũ nếu TOML mới lỗi.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Shield className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Bảo vệ lớp biên tích hợp:</strong> Giới hạn tốc độ Token-Bucket theo IP (<code className="font-mono">rate_limit_rps</code>), chống Hotlink, xác thực <code className="font-mono">$apr1$</code> htpasswd và ưu tiên ACME HTTP-01.
                  </span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onOpenDocs('ferrousx-server')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
              >
                <span>Xem đặc tả cấu hình FerrousX</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onOpenDocs('ferrousx-ipc')}
                className="text-xs font-mono text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                Giao thức UDS IPC &amp; CLI `fx` →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Tool 1: Install Command Builder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                Trình Tạo Lệnh Cài Đặt Tương Tác
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                Tùy biến lệnh cài đặt FerrousPanel &amp; FerrousX cho VPS của bạn
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {backendOnline ? 'Xử lý bởi Rust Actix-Web API' : 'Xử lý trực tiếp trên trình duyệt'}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInstallInput((s) => ({ ...s, engine: 'ferrousx' }))}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    installInput.engine === 'ferrousx'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">FerrousX Engine</div>
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Pure-Rust · ~11.8MB
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallInput((s) => ({ ...s, engine: 'nginx' }))}
                  className={`p-3 rounded-xl border text-left cursor-pointer transition-colors ${
                    installInput.engine === 'nginx'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Nginx 1.26</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">Truyền thống</div>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Chế độ Bind IP
                  </label>
                  <select
                    value={installInput.bind}
                    onChange={(e) => setInstallInput((s) => ({ ...s, bind: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="127.0.0.1">127.0.0.1 (Loopback an toàn)</option>
                    <option value="0.0.0.0">0.0.0.0 (Public IP)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cổng Panel
                  </label>
                  <input
                    type="number"
                    value={installInput.port}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, port: Number(e.target.value) || 8443 }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Security Entrance
                  </label>
                  <input
                    type="text"
                    value={installInput.entrance}
                    onChange={(e) => setInstallInput((s) => ({ ...s, entrance: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Domain riêng (Tùy chọn)
                  </label>
                  <input
                    type="text"
                    placeholder="panel.example.com"
                    value={installInput.domain}
                    onChange={(e) => setInstallInput((s) => ({ ...s, domain: e.target.value }))}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={installInput.prebuiltBinary}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, prebuiltBinary: e.target.checked }))
                    }
                    className="accent-orange-600"
                  />
                  <span>Dùng Prebuilt Binary (--prebuilt-binary)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={installInput.noJsToolchain}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, noJsToolchain: e.target.checked }))
                    }
                    className="accent-orange-600"
                  />
                  <span>Bỏ qua Bun/Tailwind (--no-js-toolchain)</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              {installOut && (
                <>
                  {installOut.warnings.map((w) => (
                    <div
                      key={w}
                      className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                  <CodeSnippet
                    filename="1. Lệnh cài đặt trên máy chủ Ubuntu"
                    code={installOut.installCmd}
                  />
                  <CodeSnippet
                    filename="2. Mở kết nối bảo mật / Cấp SSL cho Panel"
                    code={installOut.tunnelOrAccessCmd}
                  />
                  <CodeSnippet
                    filename="3. Lệnh cập nhật đồng bộ sau này"
                    code={installOut.updateCmd}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Tool 2: FerrousX .toml <-> Nginx .conf + Systemd Generator */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <FileCode className="w-4 h-4" />
              Trình Mô Phỏng Biên Dịch Cấu Hình Kép
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              Xem trực tiếp tệp cấu hình FerrousX TOML, Nginx VHost &amp; Systemd Unit khi Git-Deploy
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tên miền Website
                </label>
                <input
                  type="text"
                  value={vhostInput.domain}
                  onChange={(e) => setVhostInput((s) => ({ ...s, domain: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Framework (Được FerrousPanel hỗ trợ)
                </label>
                <select
                  value={vhostInput.framework}
                  onChange={(e) => setVhostInput((s) => ({ ...s, framework: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                >
                  <option value="Actix-Web (Rust)">Actix-Web 4.9 (Rust Native + Embedded SPA)</option>
                  <option value="Axum (Rust)">Axum 0.8 (Rust Tokio Hyper)</option>
                  <option value="Vite + React 19 / Vue 3 SPA">Vite 6 + React 19 SPA (Zero-Node.js Bun)</option>
                  <option value="Next.js 15 (React SSR)">Next.js 15 SSR (Bun Zero-Node.js)</option>
                  <option value="PHP 8.3-FPM">PHP 8.4 / 8.3-FPM (Laravel / WordPress)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cổng Upstream
                  </label>
                  <input
                    type="number"
                    value={vhostInput.internalPort}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, internalPort: Number(e.target.value) || 8080 }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rate Limit (req/s/IP)
                  </label>
                  <input
                    type="number"
                    value={vhostInput.rateLimitRps}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, rateLimitRps: Number(e.target.value) || 0 }))
                    }
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Git Repository URL (Tự động Clone &amp; Build)
                </label>
                <input
                  type="text"
                  value={vhostInput.gitRepoUrl}
                  onChange={(e) => setVhostInput((s) => ({ ...s, gitRepoUrl: e.target.value }))}
                  className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vhostInput.sslEnabled}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, sslEnabled: e.target.checked }))
                    }
                    className="accent-orange-600"
                  />
                  <span>Let&apos;s Encrypt HTTPS</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vhostInput.websocketEnabled}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, websocketEnabled: e.target.checked }))
                    }
                    className="accent-orange-600"
                  />
                  <span>WebSocket Upgrade</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex rounded-xl p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                {(
                  [
                    ['ferrousx', 'FerrousX (.toml)'],
                    ['nginx', 'Nginx (.conf)'],
                    ['systemd', 'Systemd (.service)'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVhostTab(key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors cursor-pointer ${
                      vhostTab === key
                        ? 'bg-orange-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {vhostOut && (
                <CodeSnippet
                  language={vhostTab === 'ferrousx' ? 'toml' : 'ini'}
                  filename={
                    vhostTab === 'ferrousx'
                      ? `/etc/ferrousx/sites/${vhostOut.domain}.toml`
                      : vhostTab === 'nginx'
                      ? `/etc/nginx/sites-available/${vhostOut.domain}.conf`
                      : `/etc/systemd/system/ferrous-app-${vhostOut.domain.replace(/\./g, '-')}.service`
                  }
                  code={
                    vhostTab === 'ferrousx'
                      ? vhostOut.ferrousxToml
                      : vhostTab === 'nginx'
                      ? vhostOut.nginxConf
                      : vhostOut.systemdUnit
                  }
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
            So Sánh Kiến Trúc Thực Tế
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
            Vì sao chọn FerrousPanel + FerrousX thay cho các Panel truyền thống?
          </h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70">
                <th className="p-4 font-bold text-slate-900 dark:text-white">Tiêu chí kỹ thuật</th>
                <th className="p-4 font-bold text-orange-600 dark:text-orange-400">
                  FerrousPanel + FerrousX (Pure-Rust)
                </th>
                <th className="p-4 font-bold text-slate-500">Panel truyền thống (Python/PHP/Node)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.criterion}>
                  <td className="p-4 font-semibold text-slate-900 dark:text-slate-100">
                    {row.criterion}
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-200 bg-orange-500/[0.03]">
                    {row.ferrous}
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400">{row.legacy}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12 Chapters Quick Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              Danh Mục Tài Liệu Đầy Đủ
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              12 Chương Tài Liệu Chính Thức từ Cơ Bản tới Chuyên Sâu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenDocs('overview')}
            className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            Mở trình đọc tài liệu →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_DOC_CHAPTERS.map((ch) => (
            <button
              key={ch.slug}
              type="button"
              onClick={() => onOpenDocs(ch.slug)}
              className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 hover:border-orange-500/60 text-left transition-all group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span className="text-orange-600 dark:text-orange-400 font-semibold">
                    Chương {String(ch.chapterNumber).padStart(2, '0')} · {ch.category}
                  </span>
                  <span>{ch.readTime}</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                  {ch.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-3">
                  {ch.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-mono text-orange-600 dark:text-orange-400 inline-flex items-center gap-1">
                <span>Đọc chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
