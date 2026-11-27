import React, { useEffect, useState } from 'react';
import { BookOpen, GitBranch, Menu, Moon, Search, Sparkles, Sun, X } from 'lucide-react';
import { FerrousLogo } from './components/FerrousLogo';
import { SearchModal } from './components/SearchModal';
import { BackendStatus, probeRustBackend } from './services/api';
import { PageRoute } from './types';
import { DocsHubView } from './views/DocsHubView';
import { GitDeployGuideView } from './views/GitDeployGuideView';
import { ShowcaseView } from './views/ShowcaseView';

function parseLocationState(): { route: PageRoute; docSlug: string } {
  const hash = window.location.hash.replace(/^#/, '');
  const path = hash || window.location.pathname;
  if (path.startsWith('/docs/')) {
    const slug = path.replace('/docs/', '').split(/[?#]/)[0] || 'overview';
    return { route: 'docs', docSlug: slug };
  }
  if (path === '/docs') {
    return { route: 'docs', docSlug: 'overview' };
  }
  if (path.startsWith('/git-deploy')) {
    return { route: 'git-guide', docSlug: 'git-deploy' };
  }
  return { route: 'showcase', docSlug: 'overview' };
}

export const App: React.FC = () => {
  const initial = parseLocationState();
  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [activeDocSlug, setActiveDocSlug] = useState<string>(initial.docSlug);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>({
    online: false,
    modeLabel: 'Đang kiểm tra runtime...',
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    probeRustBackend().then(setBackendStatus);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    const onHashChange = () => {
      const next = parseLocationState();
      setRoute(next.route);
      setActiveDocSlug(next.docSlug);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const navigateShowcase = () => {
    setRoute('showcase');
    setMobileMenuOpen(false);
    window.location.hash = '/';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateDocs = (slug = 'overview') => {
    setRoute('docs');
    setActiveDocSlug(slug);
    setMobileMenuOpen(false);
    window.location.hash = `/docs/${slug}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateGitGuide = () => {
    setRoute('git-guide');
    setMobileMenuOpen(false);
    window.location.hash = '/git-deploy';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#090d16]/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={navigateShowcase}
              className="cursor-pointer text-left"
            >
              <FerrousLogo size="sm" subtitle="FerrousPanel · FerrousX" />
            </button>

            <nav className="hidden md:flex items-center gap-1">
              <button
                type="button"
                onClick={navigateShowcase}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  route === 'showcase'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Giới thiệu Dự án</span>
              </button>
              <button
                type="button"
                onClick={() => navigateDocs(activeDocSlug)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  route === 'docs'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Tài liệu (12 Chương)</span>
              </button>
              <button
                type="button"
                onClick={navigateGitGuide}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  route === 'git-guide'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <GitBranch className="w-3.5 h-3.5" />
                <span>Install Git trên FerrousPanel</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border ${
                backendStatus.online
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendStatus.online ? 'bg-emerald-500' : 'bg-orange-500'
                }`}
              />
              <span>{backendStatus.modeLabel}</span>
            </span>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 hover:border-orange-500/50 transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-orange-500" />
              <span className="hidden sm:inline">Tìm tài liệu...</span>
              <kbd className="hidden sm:inline px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-orange-500 cursor-pointer"
              title="Đổi giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((m) => !m)}
              className="md:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5 bg-white dark:bg-slate-950">
            <button
              type="button"
              onClick={navigateShowcase}
              className="w-full px-3 py-2 rounded-lg text-left text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Giới thiệu Dự án
            </button>
            <button
              type="button"
              onClick={() => navigateDocs(activeDocSlug)}
              className="w-full px-3 py-2 rounded-lg text-left text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Tài liệu Toàn tập (12 Chương)
            </button>
            <button
              type="button"
              onClick={navigateGitGuide}
              className="w-full px-3 py-2 rounded-lg text-left text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-900"
            >
              Hướng dẫn Install Git trên FerrousPanel
            </button>
          </div>
        )}
      </header>

      {/* Main View Body */}
      <main className="flex-1">
        {route === 'showcase' && (
          <ShowcaseView
            backendOnline={backendStatus.online}
            onOpenDocs={navigateDocs}
            onOpenGitGuide={navigateGitGuide}
          />
        )}
        {route === 'docs' && (
          <DocsHubView activeSlug={activeDocSlug} onSelectSlug={navigateDocs} />
        )}
        {route === 'git-guide' && (
          <GitDeployGuideView onOpenFullGitDoc={() => navigateDocs('git-deploy')} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950/60 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <FerrousLogo size="sm" />
            <span className="font-mono">
              MIT License • Pure-Rust Stack (Actix-Web 4.9 + Vite React 19)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono">
            <button
              type="button"
              onClick={() => navigateDocs('overview')}
              className="hover:text-orange-500 cursor-pointer"
            >
              Docs
            </button>
            <button
              type="button"
              onClick={navigateGitGuide}
              className="hover:text-orange-500 cursor-pointer"
            >
              Git-Deploy
            </button>
            <a
              href="https://github.com/Ferrous-panel/Ferrous-Panel"
              target="_blank"
              rel="noreferrer"
              className="hover:text-orange-500"
            >
              FerrousPanel GitHub
            </a>
            <a
              href="https://github.com/Ferrous-panel/FerrousX"
              target="_blank"
              rel="noreferrer"
              className="hover:text-orange-500"
            >
              FerrousX GitHub
            </a>
          </div>
        </div>
      </footer>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectDoc={navigateDocs}
      />
    </div>
  );
};

export default App;
