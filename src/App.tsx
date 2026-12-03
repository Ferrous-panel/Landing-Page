import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  ExternalLink,
  Globe,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { FerrousLogo } from './components/FerrousLogo';
import { SearchModal } from './components/SearchModal';
import { useLanguage } from './i18n/LanguageContext';
import { probeRustBackend } from './services/api';
import {
  getInitialEcosystemState,
  LiveEcosystemState,
  synchronizeEcosystemProjects,
} from './services/projectSync';
import { PageRoute } from './types';
import { DocsHubView } from './views/DocsHubView';
import { ShowcaseView } from './views/ShowcaseView';

const BACKGROUND_REFRESH_MS = 5 * 60 * 1000;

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
    return { route: 'docs', docSlug: 'git-deploy' };
  }
  return { route: 'showcase', docSlug: 'overview' };
}

export const App: React.FC = () => {
  const { lang, setLang, t } = useLanguage();
  const initial = parseLocationState();

  const [route, setRoute] = useState<PageRoute>(initial.route);
  const [activeDocSlug, setActiveDocSlug] = useState<string>(initial.docSlug);
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [backendChecked, setBackendChecked] = useState<boolean>(false);
  const [backendOnline, setBackendOnline] = useState<boolean>(false);
  const [liveState, setLiveState] = useState<LiveEcosystemState>(getInitialEcosystemState);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  const runLiveSync = useCallback(async (isBackendUp: boolean, force = false) => {
    setLiveState((prev) => ({ ...prev, syncing: true }));
    try {
      const { snapshot, source } = await synchronizeEcosystemProjects({
        backendOnline: isBackendUp,
        force,
      });
      setLiveState({
        snapshot,
        source,
        syncing: false,
        lastCheckedAt: snapshot.syncedAt || new Date().toISOString(),
      });
    } catch {
      setLiveState((prev) => ({ ...prev, syncing: false }));
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    probeRustBackend().then((status) => {
      if (!mounted) return;
      setBackendOnline(status.online);
      setBackendChecked(true);
      runLiveSync(status.online, false);
    });
    return () => {
      mounted = false;
    };
  }, [runLiveSync]);

  useEffect(() => {
    if (!backendChecked) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        runLiveSync(backendOnline, true);
      }
    }, BACKGROUND_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [backendChecked, backendOnline, runLiveSync]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileMenuOpen(false);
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

  const runtimeLabel = !backendChecked
    ? t.nav.runtimeChecking
    : backendOnline
    ? t.nav.runtimeBackendLive
    : t.nav.runtimeStaticSpa;

  return (
    <div className="min-h-dvh flex flex-col text-slate-900 dark:text-slate-100">
      {/* Top Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/88 dark:bg-[#090d16]/88 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-5 min-w-0">
            <button
              id="brand-home-btn"
              type="button"
              onClick={navigateShowcase}
              className="cursor-pointer text-left min-w-0"
            >
              <FerrousLogo size="sm" subtitle="FerrousPanel · FerrousX" />
            </button>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
              <button
                id="nav-showcase-btn"
                type="button"
                onClick={navigateShowcase}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  route === 'showcase'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.nav.showcase}</span>
              </button>
              <button
                id="nav-docs-btn"
                type="button"
                onClick={() => navigateDocs(activeDocSlug)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  route === 'docs'
                    ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.nav.docs}</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                backendOnline
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-300 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendOnline ? 'bg-emerald-500' : 'bg-orange-500'
                }`}
              />
              <span>{runtimeLabel}</span>
            </span>

            <button
              id="open-search-modal-btn"
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label={t.nav.searchPlaceholderShort}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl surface-elevated text-xs text-slate-600 dark:text-slate-300 hover:border-orange-500/50 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-orange-500" />
              <span className="hidden sm:inline">{t.nav.searchPlaceholderShort}</span>
              <kbd className="hidden lg:inline px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                Ctrl K
              </kbd>
            </button>

            {/* VI / EN Segmented Language Switcher */}
            <div
              role="group"
              aria-label={t.nav.langSwitchTitle}
              title={t.nav.langSwitchTitle}
              className="min-h-[38px] inline-flex items-center rounded-xl p-0.5 surface-elevated text-[11px] font-mono font-bold"
            >
              <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1 hidden sm:inline" />
              <button
                id="lang-vi-btn"
                type="button"
                onClick={() => setLang('vi')}
                className={`px-2 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  lang === 'vi'
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                VI
              </button>
              <button
                id="lang-en-btn"
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
            </div>

            <button
              id="theme-toggle-btn"
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label={t.nav.themeToggleTitle}
              title={t.nav.themeToggleTitle}
              className="hidden sm:inline-flex min-h-[38px] min-w-[38px] items-center justify-center p-2 rounded-xl surface-elevated text-slate-600 dark:text-slate-300 hover:text-orange-500 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              id="mobile-menu-btn"
              type="button"
              onClick={() => setMobileMenuOpen((m) => !m)}
              aria-label="Toggle Menu"
              className="md:hidden min-h-[38px] min-w-[38px] inline-flex items-center justify-center p-2 rounded-xl surface-elevated cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Featured Sheet Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex justify-end"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-[84vw] max-w-xs h-full bg-white dark:bg-[#0c121e] border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <FerrousLogo size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close Menu"
                  className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={navigateShowcase}
                  className={`w-full px-4 py-3 rounded-xl text-left text-sm font-bold flex items-center gap-3 cursor-pointer ${
                    route === 'showcase'
                      ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>{t.nav.showcase}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateDocs(activeDocSlug)}
                  className={`w-full px-4 py-3 rounded-xl text-left text-sm font-bold flex items-center gap-3 cursor-pointer ${
                    route === 'docs'
                      ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{t.nav.docsMobile}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (route !== 'showcase') {
                      setRoute('showcase');
                      window.location.hash = '/';
                    }
                    window.setTimeout(() => {
                      document
                        .getElementById('live-upstream-activity')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }}
                  className="w-full px-4 py-3 rounded-xl text-left text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 flex items-center gap-3 cursor-pointer"
                >
                  <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{t.hero.ctaLiveUpdates}</span>
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-slate-500">{t.nav.themeToggleTitle}</span>
                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-xl surface-elevated text-xs font-mono font-semibold cursor-pointer"
                  >
                    {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                    <span>{darkMode ? 'Light' : 'Dark'}</span>
                  </button>
                </div>

                <div className="surface-sunken p-3 rounded-xl text-[11px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      backendOnline ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                  />
                  <span className="truncate">{runtimeLabel}</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs font-mono">
              <a
                href="https://github.com/Ferrous-panel/Ferrous-Panel"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-xl surface-elevated text-slate-700 dark:text-slate-300"
              >
                <span>FerrousPanel GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
              <a
                href="https://github.com/Ferrous-panel/FerrousX"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between px-3 py-2 rounded-xl surface-elevated text-slate-700 dark:text-slate-300"
              >
                <span>FerrousX GitHub</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main View Body */}
      <main className="flex-1">
        {route === 'showcase' && (
          <ShowcaseView
            backendOnline={backendOnline}
            liveState={liveState}
            onRefreshSync={() => runLiveSync(backendOnline, true)}
            onOpenDocs={navigateDocs}
          />
        )}
        {route === 'docs' && (
          <DocsHubView activeSlug={activeDocSlug} onSelectSlug={navigateDocs} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/60 py-8 pb-safe">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <FerrousLogo size="sm" />
            <span className="font-mono text-[11px] sm:text-xs">{t.footer.stackLicense}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5 font-mono">
            <button
              type="button"
              onClick={() => navigateDocs('overview')}
              className="hover:text-orange-500 cursor-pointer"
            >
              {t.footer.docsLink}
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
