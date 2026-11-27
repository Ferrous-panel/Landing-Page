import React, { useState } from 'react';
import { Check, Cpu, GitBranch, Globe, RefreshCw, Shield, Terminal } from 'lucide-react';
import { CodeSnippet } from '../components/CodeSnippet';

interface GitDeployGuideViewProps {
  onOpenFullGitDoc: () => void;
}

export const GitDeployGuideView: React.FC<GitDeployGuideViewProps> = ({
  onOpenFullGitDoc,
}) => {
  const [repoUrl, setRepoUrl] = useState(
    'https://github.com/your-account/ferrous-ecosystem-docs.git'
  );
  const [domain, setDomain] = useState('docs.yourdomain.com');
  const [branch, setBranch] = useState('main');
  const [deployMode, setDeployMode] = useState<'rust' | 'spa'>('rust');

  const cleanDomain = domain.trim().toLowerCase() || 'docs.yourdomain.com';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 text-xs font-mono font-semibold">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Git Auto-Deploy Ready trên FerrousPanel v2.5.0+</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          Triển khai trang giới thiệu này bằng Git trên FerrousPanel
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          Dự án này được thiết kế chuẩn kép (Dual-Runtime) để tương thích trực tiếp với trình cài đặt Git của{' '}
          <strong>FerrousPanel</strong>: hỗ trợ biên dịch Full-Stack{' '}
          <code className="font-mono text-orange-600 dark:text-orange-400">Actix-Web (Rust)</code> nhúng giao diện vào 1 binary duy nhất, hoặc phục vụ tĩnh siêu tốc với{' '}
          <code className="font-mono text-orange-600 dark:text-orange-400">
            Vite + React 19 / Vue 3 SPA
          </code>{' '}
          trên FerrousX.
        </p>
      </header>

      {/* Config Customizer */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Tên miền triển khai
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Địa chỉ Git Repository
            </label>
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Nhánh Git (Branch)
            </label>
            <input
              type="text"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setDeployMode('rust')}
            className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
              deployMode === 'rust'
                ? 'border-orange-500 bg-orange-500/10'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-orange-500" />
                Cách 1: Full-Stack Rust Backend + JS SPA (Khuyên dùng)
              </span>
              {deployMode === 'rust' && <Check className="w-4 h-4 text-orange-500" />}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              Chọn Framework <code className="font-mono">Actix-Web (Rust)</code>. FerrousPanel tự chạy{' '}
              <code className="font-mono">cargo build --release</code> (kích hoạt <code className="font-mono">build.rs</code> build Vite/Bun nếu có, nhúng <code className="font-mono">dist/</code> vào binary) và tạo systemd unit.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setDeployMode('spa')}
            className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${
              deployMode === 'spa'
                ? 'border-orange-500 bg-orange-500/10'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                Cách 2: Pure Static SPA trên FerrousX
              </span>
              {deployMode === 'spa' && <Check className="w-4 h-4 text-orange-500" />}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
              Chọn Framework <code className="font-mono">Vite + React 19 / Vue 3 SPA</code>. FerrousPanel chạy{' '}
              <code className="font-mono">bun --bun run build</code> (Zero-Node.js) và phục vụ trực tiếp thư mục <code className="font-mono">/dist</code> qua FerrousX.
            </p>
          </button>
        </div>
      </section>

      {/* Step 1: Push to Git */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Terminal className="w-5 h-5 text-orange-500" />
          <span>Bước 1 — Đẩy mã nguồn dự án lên GitHub / GitLab / Gitea</span>
        </h2>
        <CodeSnippet
          filename="Khởi tạo Git & Push lên kho lưu trữ của bạn"
          code={`cd ferrous-ecosystem-docs
git init -b ${branch}
git add .
git commit -m "feat: FerrousPanel & FerrousX showcase + complete docs"
git remote add origin ${repoUrl}
git push -u origin ${branch}`}
        />
      </section>

      {/* Step 2: UI Form Values on FerrousPanel */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-orange-500" />
          <span>Bước 2 — Điền biểu mẫu &ldquo;Thêm Website Mới&rdquo; trên giao diện FerrousPanel</span>
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
                <th className="p-3.5 font-bold">Trường cấu hình trên FerrousPanel</th>
                <th className="p-3.5 font-bold">Giá trị cần chọn / nhập</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
              <tr>
                <td className="p-3.5 font-medium">Web Server Engine</td>
                <td className="p-3.5 font-mono text-orange-600 dark:text-orange-400">
                  FerrousX (Rust Web Server)
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Tên miền chính (Primary Domain)</td>
                <td className="p-3.5 font-mono">{cleanDomain}</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Framework / Ngôn ngữ</td>
                <td className="p-3.5 font-mono text-emerald-600 dark:text-emerald-400">
                  {deployMode === 'rust'
                    ? 'Actix-Web (Rust)'
                    : 'Vite + React 19 / Vue 3 SPA'}
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Thư mục gốc (Document Root)</td>
                <td className="p-3.5 font-mono">/www/wwwroot/{cleanDomain}</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Cổng Upstream / Giới hạn RAM</td>
                <td className="p-3.5 font-mono">
                  {deployMode === 'rust' ? '8080 · 256 MB RAM' : '80 (Static SPA — không tốn daemon)'}
                </td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Khởi tạo Database SQL đi kèm</td>
                <td className="p-3.5 font-mono">Bỏ chọn (Tài liệu nhúng sẵn 100% trong binary)</td>
              </tr>
              <tr>
                <td className="p-3.5 font-medium">Git Repository (Auto-Deploy)</td>
                <td className="p-3.5 font-mono text-orange-600 dark:text-orange-400">{repoUrl}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Step 3: CLI / API Script */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <RefreshCw className="w-5 h-5 text-orange-500" />
          <span>Bước 3 — Hoặc triển khai &amp; kéo bản cập nhật Git 1 lệnh bằng Script đi kèm</span>
        </h2>
        <CodeSnippet
          filename="scripts/deploy-on-ferrous.sh"
          code={`export PANEL_URL="http://127.0.0.1:8443"
export PANEL_USER="admin_ferrous"
export PANEL_PASS="<MAT_KHAU_ADMIN>"

bash scripts/deploy-on-ferrous.sh \\
  --domain ${cleanDomain} \\
  --repo ${repoUrl} \\
  --branch ${branch} \\
  --engine ferrousx \\
  --mode ${deployMode}`}
        />
        <div>
          <button
            type="button"
            onClick={onOpenFullGitDoc}
            className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            Đọc cơ chế bảo mật bên trong clone_or_sync_git_repository (Chương 05) →
          </button>
        </div>
      </section>
    </div>
  );
};
