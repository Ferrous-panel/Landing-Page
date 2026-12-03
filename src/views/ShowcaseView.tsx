import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileCode,
  GitCommit,
  RefreshCw,
  Star,
  Terminal,
  Zap,
} from 'lucide-react';
import { CodeSnippet } from '../components/CodeSnippet';
import { getDocChapters } from '../data';
import { useLanguage } from '../i18n/LanguageContext';
import { formatRelativeTime } from '../i18n/ui';
import { generateInstallCommand, generateVhostPreview } from '../services/api';
import { LiveEcosystemState } from '../services/projectSync';
import {
  InstallBuilderInput,
  InstallBuilderOutput,
  VhostPreviewInput,
  VhostPreviewOutput,
} from '../types';

interface ShowcaseViewProps {
  backendOnline: boolean;
  liveState: LiveEcosystemState;
  onRefreshSync: () => void;
  onOpenDocs: (slug?: string) => void;
}

export const ShowcaseView: React.FC<ShowcaseViewProps> = ({
  backendOnline,
  liveState,
  onRefreshSync,
  onOpenDocs,
}) => {
  const { lang, t } = useLanguage();
  const { snapshot, source, syncing, lastCheckedAt } = liveState;
  const chapters = getDocChapters(lang);

  const [activityFilter, setActivityFilter] = useState<'all' | 'ferrous-panel' | 'ferrousx'>('all');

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
    domain: 'app.ferrouspanel.dev',
    framework: 'Actix-Web (Rust)',
    internalPort: 8080,
    sslEnabled: true,
    websocketEnabled: true,
    rateLimitRps: 120,
    memoryLimitMb: 256,
    gitRepoUrl: 'https://github.com/Ferrous-panel/Ferrous-Panel.git',
  });
  const [vhostTab, setVhostTab] = useState<'ferrousx' | 'nginx' | 'systemd'>('ferrousx');
  const [vhostOut, setVhostOut] = useState<VhostPreviewOutput | null>(null);

  useEffect(() => {
    let active = true;
    generateInstallCommand({ ...installInput, lang }, backendOnline).then((res) => {
      if (active) setInstallOut(res);
    });
    return () => {
      active = false;
    };
  }, [installInput, backendOnline, lang]);

  useEffect(() => {
    let active = true;
    generateVhostPreview({ ...vhostInput, lang }, backendOnline).then((res) => {
      if (active) setVhostOut(res);
    });
    return () => {
      active = false;
    };
  }, [vhostInput, backendOnline, lang]);

  const combinedCommits = useMemo(() => {
    const items = snapshot.projects.flatMap((proj) =>
      proj.recentCommits.map((commit) => ({
        ...commit,
        projectId: proj.id,
        projectName: proj.name,
        repoSlug: `${proj.owner}/${proj.repo}`,
      }))
    );
    const filtered =
      activityFilter === 'all'
        ? items
        : items.filter((item) => item.projectId === activityFilter);
    return filtered
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 8);
  }, [snapshot.projects, activityFilter]);

  const syncSourceLabel =
    source === 'github-live'
      ? t.liveSync.sourceLiveGithub
      : source === 'backend-live'
      ? t.liveSync.sourceBackendCache
      : t.liveSync.sourceSnapshot;

  const metrics = snapshot.ecosystem.metrics[lang];
  const comparisonRows = snapshot.ecosystem.comparisonRows[lang];

  return (
    <div className="space-y-14 sm:space-y-24 pb-16 sm:pb-24">
      {/* 1. Hero Section */}
      <section className="relative pt-6 sm:pt-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 sm:space-y-6 min-w-0">
              <div className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-orange-600 dark:text-orange-400 font-bold">
                {t.hero.metaLine(snapshot.ecosystem.version, snapshot.ecosystem.rustMinVersion)}
              </div>

              <h1 className="text-[28px] min-[400px]:text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.13]">
                {t.hero.headlinePrefix}{' '}
                <span className="text-orange-600 dark:text-orange-500">
                  {t.hero.headlineAccent}
                </span>
              </h1>

              <p className="text-[15px] sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                {t.hero.leadPart1}{' '}
                <strong className="text-slate-900 dark:text-white font-bold">FerrousPanel</strong>{' '}
                {t.hero.leadPanelDesc} {t.hero.leadAnd}{' '}
                <strong className="text-slate-900 dark:text-white font-bold">FerrousX</strong>{' '}
                {t.hero.leadFxDesc}
              </p>

              {/* Mobile-Full-Width CTA Stack, Desktop Row */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <button
                  id="hero-open-docs-btn"
                  type="button"
                  onClick={() => onOpenDocs('overview')}
                  className="btn-forged-primary min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>{t.hero.ctaDocs}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <button
                  id="hero-jump-live-sync-btn"
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('live-upstream-activity')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="surface-card-interactive min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-slate-800 dark:text-slate-100 text-sm font-semibold cursor-pointer"
                >
                  <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{t.hero.ctaLiveUpdates}</span>
                </button>
              </div>

              {/* Upstream Repository Badges */}
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 pt-1">
                {snapshot.projects.map((proj) => (
                  <a
                    key={proj.id}
                    href={proj.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="surface-elevated px-3.5 py-2 rounded-xl inline-flex items-center justify-between sm:justify-start gap-2.5 text-xs font-mono text-slate-700 dark:text-slate-300 hover:border-orange-500/50 transition-colors"
                  >
                    <span className="truncate font-semibold">
                      {proj.owner}/{proj.repo}
                    </span>
                    <span className="inline-flex items-center gap-2 shrink-0">
                      <span className="px-1.5 py-0.5 rounded-md bg-orange-500/15 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                        v{proj.version}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Install Terminal Workbench */}
            <div className="lg:col-span-5 surface-card rounded-3xl p-4 sm:p-6 space-y-3.5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400 font-mono flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 shrink-0" />
                  <span>{t.hero.quickCardTitle}</span>
                </span>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                  {t.hero.quickCardVerified}
                </span>
              </div>
              <CodeSnippet
                filename={t.hero.quickSnippet1Title}
                code={`curl -fsSL https://raw.githubusercontent.com/Ferrous-panel/Ferrous-Panel/main/install.sh | sudo bash -s -- --engine ferrousx`}
              />
              <CodeSnippet
                filename={t.hero.quickSnippet2Title}
                code={`ssh -N -L 8443:127.0.0.1:8443 root@<VPS_IP>\n${t.hero.quickSnippet2Comment}`}
              />
            </div>
          </div>

          {/* 4-Pillar Key Metrics Strip (2x2 on Mobile, 4x1 on Desktop) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-8 sm:mt-12">
            {metrics.map((m) => (
              <div
                key={m.label}
                className="surface-card p-4 sm:p-5 rounded-2xl flex flex-col justify-between"
              >
                <div>
                  <div className="text-lg min-[400px]:text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-mono tabular-nums leading-tight">
                    {m.value}
                  </div>
                  <div className="text-[11px] sm:text-xs font-bold text-orange-600 dark:text-orange-400 mt-1.5">
                    {m.label}
                  </div>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                  {m.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Two Flagship Projects Deep Dive */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="max-w-3xl space-y-1">
          <div className="text-xs font-mono font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            {t.pillars.eyebrow}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {t.pillars.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
          {snapshot.projects.map((proj) => {
            const isPanel = proj.id === 'ferrous-panel';
            const copy = proj.i18n[lang];
            const accentText = isPanel
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-emerald-600 dark:text-emerald-400';
            const accentBg = isPanel ? 'bg-orange-500/15' : 'bg-emerald-500/15';

            return (
              <article
                key={proj.id}
                className="surface-card rounded-3xl p-5 sm:p-8 flex flex-col justify-between space-y-6 min-w-0"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`p-2.5 sm:p-3 rounded-2xl shrink-0 ${accentBg} ${accentText}`}>
                        {isPanel ? <Cpu className="w-6 h-6" /> : <Zap className="w-6 h-6" />}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                            {proj.name}
                          </h3>
                          <span className="px-2 py-0.5 text-[11px] font-mono font-bold rounded-md surface-elevated text-slate-800 dark:text-slate-200">
                            v{proj.version}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono rounded-md surface-elevated text-slate-600 dark:text-slate-300">
                            <Star className="w-3 h-3 text-amber-500" />
                            <span>{proj.stars}</span>
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 break-words">
                          {proj.stackLine}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg shrink-0 ${accentBg} ${accentText}`}
                    >
                      {copy.roleBadge}
                    </span>
                  </div>

                  {/* Latest Upstream Commit Strip */}
                  {proj.latestCommit && (
                    <a
                      href={proj.latestCommit.url}
                      target="_blank"
                      rel="noreferrer"
                      className="surface-sunken p-3 rounded-2xl flex items-center justify-between gap-3 text-xs hover:border-orange-500/40 transition-colors group"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <GitCommit className={`w-3.5 h-3.5 shrink-0 ${accentText}`} />
                        <span className={`font-mono font-bold shrink-0 ${accentText}`}>
                          {proj.latestCommit.shortSha}
                        </span>
                        <span className="text-slate-700 dark:text-slate-300 truncate group-hover:text-slate-950 dark:group-hover:text-white">
                          {proj.latestCommit.message}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400 shrink-0">
                        {formatRelativeTime(proj.latestCommit.date, lang)}
                      </span>
                    </a>
                  )}

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {copy.summary}
                  </p>

                  {/* Core Stack Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold surface-elevated text-slate-700 dark:text-slate-200">
                      Rust {proj.rustVersion}+ ({proj.edition})
                    </span>
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono surface-elevated text-slate-700 dark:text-slate-300">
                      {proj.license}
                    </span>
                    {proj.coreStack.map((item) => (
                      <span
                        key={item}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-mono surface-elevated text-slate-600 dark:text-slate-400"
                      >
                        {item}
                      </span>
                    ))}
                  </div>

                  <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 pt-1">
                    {copy.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isPanel ? 'text-orange-500' : 'text-emerald-500'
                          }`}
                        />
                        <span className="min-w-0 break-words">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span className="break-words">
                      {t.pillars.binariesLabel}: {proj.binaryNames.join(', ')}
                    </span>
                    <span>
                      {t.pillars.latestPushLabel}: {formatRelativeTime(proj.pushedAt, lang)}
                    </span>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenDocs(proj.docSlugPrimary)}
                      className={`min-h-[40px] sm:min-h-0 px-3.5 sm:px-0 py-2 sm:py-0 rounded-xl sm:rounded-none surface-elevated sm:bg-transparent sm:border-0 inline-flex items-center justify-center sm:justify-start gap-1.5 text-xs font-bold hover:underline cursor-pointer ${accentText}`}
                    >
                      <span>{copy.primaryCta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDocs(proj.docSlugSecondary)}
                      className="min-h-[38px] sm:min-h-0 text-xs font-mono text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer text-center sm:text-right"
                    >
                      {copy.secondaryCta}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Live Upstream Auto-Sync & Commit Feed */}
      <section
        id="live-upstream-activity"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24"
      >
        <div className="surface-card rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Activity className="w-4 h-4 shrink-0" />
                <span>{t.liveSync.eyebrow}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
                {t.liveSync.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.liveSync.subtitle}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="surface-sunken px-3.5 py-2 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    source === 'snapshot' ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
                <span>{syncSourceLabel}</span>
                <span className="text-slate-400">•</span>
                <span className="text-slate-500 dark:text-slate-400">
                  {t.liveSync.lastSynced}: {formatRelativeTime(lastCheckedAt, lang)}
                </span>
              </div>

              <button
                id="sync-upstream-now-btn"
                type="button"
                disabled={syncing}
                onClick={onRefreshSync}
                className="min-h-[42px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-mono font-semibold transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? t.liveSync.syncing : t.liveSync.syncNow}</span>
              </button>
            </div>
          </div>

          {/* Mobile-Scrollable Filter Tabs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="flex overflow-x-auto no-scrollbar rounded-xl p-1 surface-sunken max-w-full">
              {(
                [
                  ['all', t.liveSync.filterAll],
                  ['ferrous-panel', 'FerrousPanel'],
                  ['ferrousx', 'FerrousX'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActivityFilter(key)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activityFilter === key
                      ? 'bg-orange-600 text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-500 dark:text-slate-400">
              {snapshot.projects.map((p) => (
                <a
                  key={p.id}
                  href={`${p.repoUrl}/commits/${p.defaultBranch}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-orange-500 transition-colors"
                >
                  <span>
                    {p.repo} ({p.defaultBranch})
                  </span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ))}
            </div>
          </div>

          {/* Recent Commits Stream */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {combinedCommits.map((item) => {
              const isPanel = item.projectId === 'ferrous-panel';
              return (
                <a
                  key={`${item.projectId}-${item.sha}`}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="surface-sunken p-4 rounded-2xl hover:border-orange-500/50 transition-colors flex flex-col justify-between gap-2.5 group min-w-0"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded-md font-bold truncate ${
                          isPanel
                            ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        }`}
                      >
                        {item.projectName}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md surface-elevated text-slate-700 dark:text-slate-300 shrink-0">
                        {item.shortSha}
                      </span>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {formatRelativeTime(item.date, lang)}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug break-words">
                    {item.message}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive Tool 1: Install Command Builder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="surface-card rounded-3xl p-5 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
                {t.installBuilder.eyebrow}
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
                {t.installBuilder.title}
              </h2>
            </div>
            <span className="text-[11px] sm:text-xs font-mono text-slate-500 shrink-0">
              {backendOnline
                ? t.installBuilder.processedByBackend
                : t.installBuilder.processedInBrowser}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-4 min-w-0">
              <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setInstallInput((s) => ({ ...s, engine: 'ferrousx' }))}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    installInput.engine === 'ferrousx'
                      ? 'border-orange-500 bg-orange-500/10 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 surface-sunken'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    FerrousX Engine
                  </div>
                  <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                    Pure-Rust · ~11.8MB
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setInstallInput((s) => ({ ...s, engine: 'nginx' }))}
                  className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    installInput.engine === 'nginx'
                      ? 'border-orange-500 bg-orange-500/10 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 surface-sunken'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Nginx 1.26</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                    {t.installBuilder.traditionalLabel}
                  </div>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.installBuilder.bindModeLabel}
                  </label>
                  <select
                    value={installInput.bind}
                    onChange={(e) => setInstallInput((s) => ({ ...s, bind: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  >
                    <option value="127.0.0.1">{t.installBuilder.bindLoopbackOption}</option>
                    <option value="0.0.0.0">{t.installBuilder.bindPublicOption}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.installBuilder.panelPortLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={installInput.port}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, port: Number(e.target.value) || 8443 }))
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.installBuilder.securityEntranceLabel}
                  </label>
                  <input
                    type="text"
                    value={installInput.entrance}
                    onChange={(e) => setInstallInput((s) => ({ ...s, entrance: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.installBuilder.customDomainLabel}
                  </label>
                  <input
                    type="text"
                    placeholder="panel.example.com"
                    value={installInput.domain}
                    onChange={(e) => setInstallInput((s) => ({ ...s, domain: e.target.value }))}
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2.5 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={installInput.prebuiltBinary}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, prebuiltBinary: e.target.checked }))
                    }
                    className="w-4 h-4 accent-orange-600 rounded"
                  />
                  <span>{t.installBuilder.prebuiltCheckbox}</span>
                </label>
                <label className="inline-flex items-center gap-2.5 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={installInput.noJsToolchain}
                    onChange={(e) =>
                      setInstallInput((s) => ({ ...s, noJsToolchain: e.target.checked }))
                    }
                    className="w-4 h-4 accent-orange-600 rounded"
                  />
                  <span>{t.installBuilder.noJsCheckbox}</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3 min-w-0">
              {installOut && (
                <>
                  {installOut.warnings.map((w) => (
                    <div
                      key={w}
                      className="p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                      <span className="leading-relaxed">{w}</span>
                    </div>
                  ))}
                  <CodeSnippet
                    filename={t.installBuilder.step1Filename}
                    code={installOut.installCmd}
                  />
                  <CodeSnippet
                    filename={t.installBuilder.step2Filename}
                    code={installOut.tunnelOrAccessCmd}
                  />
                  <CodeSnippet
                    filename={t.installBuilder.step3Filename}
                    code={installOut.updateCmd}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Tool 2: FerrousX .toml <-> Nginx .conf + Systemd Generator */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="surface-card rounded-3xl p-5 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 shrink-0" />
              <span>{t.vhostBuilder.eyebrow}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
              {t.vhostBuilder.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-3.5 min-w-0">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.vhostBuilder.domainLabel}
                </label>
                <input
                  type="text"
                  value={vhostInput.domain}
                  onChange={(e) => setVhostInput((s) => ({ ...s, domain: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.vhostBuilder.frameworkLabel}
                </label>
                <select
                  value={vhostInput.framework}
                  onChange={(e) => setVhostInput((s) => ({ ...s, framework: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                >
                  <option value="Actix-Web (Rust)">
                    Actix-Web 4.9 (Rust Native + Embedded SPA)
                  </option>
                  <option value="Axum (Rust)">Axum 0.8 (Rust Tokio Hyper)</option>
                  <option value="Vite + React 19 / Vue 3 SPA">
                    Vite 6 + React 19 SPA (Zero-Node.js Bun)
                  </option>
                  <option value="Next.js 15 (React SSR)">
                    Next.js 15 SSR (Bun Zero-Node.js)
                  </option>
                  <option value="PHP 8.3-FPM">PHP 8.4 / 8.3-FPM (Laravel / WordPress)</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.vhostBuilder.upstreamPortLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={vhostInput.internalPort}
                    onChange={(e) =>
                      setVhostInput((s) => ({
                        ...s,
                        internalPort: Number(e.target.value) || 8080,
                      }))
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    {t.vhostBuilder.rateLimitLabel}
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={vhostInput.rateLimitRps}
                    onChange={(e) =>
                      setVhostInput((s) => ({
                        ...s,
                        rateLimitRps: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {t.vhostBuilder.gitRepoLabel}
                </label>
                <input
                  type="url"
                  value={vhostInput.gitRepoUrl}
                  onChange={(e) => setVhostInput((s) => ({ ...s, gitRepoUrl: e.target.value }))}
                  className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-xs font-mono rounded-xl surface-sunken text-slate-900 dark:text-slate-100 focus:outline-none focus:border-orange-500"
                />
              </div>

              <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-2.5 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vhostInput.sslEnabled}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, sslEnabled: e.target.checked }))
                    }
                    className="w-4 h-4 accent-orange-600 rounded"
                  />
                  <span>{t.vhostBuilder.sslCheckbox}</span>
                </label>
                <label className="inline-flex items-center gap-2.5 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={vhostInput.websocketEnabled}
                    onChange={(e) =>
                      setVhostInput((s) => ({ ...s, websocketEnabled: e.target.checked }))
                    }
                    className="w-4 h-4 accent-orange-600 rounded"
                  />
                  <span>{t.vhostBuilder.wsCheckbox}</span>
                </label>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-3 min-w-0">
              <div className="flex overflow-x-auto no-scrollbar rounded-xl p-1 surface-sunken max-w-full">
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
                    className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-mono font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      vhostTab === key
                        ? 'bg-orange-600 text-white shadow-xs'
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

      {/* 6. Architecture Comparison (Mobile Stacked Cards + Desktop Table) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
            {t.comparison.eyebrow}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
            {t.comparison.title}
          </h2>
        </div>

        {/* Mobile Comparison Cards (<768px) */}
        <div className="md:hidden space-y-3">
          {comparisonRows.map((row) => (
            <div key={row.criterion} className="surface-card rounded-2xl p-4 space-y-3">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {row.criterion}
              </div>
              <div className="p-3 rounded-xl bg-orange-500/[0.08] border border-orange-500/25 space-y-1">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  {t.comparison.colFerrous}
                </div>
                <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed">
                  {row.ferrous}
                </p>
              </div>
              <div className="px-1 space-y-0.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {t.comparison.colLegacy}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {row.legacy}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Comparison Table (>=768px) */}
        <div className="hidden md:block overflow-x-auto rounded-3xl surface-card">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-950/60">
                <th className="p-4 font-bold text-slate-900 dark:text-white w-[24%]">
                  {t.comparison.colCriterion}
                </th>
                <th className="p-4 font-bold text-orange-600 dark:text-orange-400 w-[40%]">
                  {t.comparison.colFerrous}
                </th>
                <th className="p-4 font-bold text-slate-500 w-[36%]">{t.comparison.colLegacy}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
              {comparisonRows.map((row) => (
                <tr key={row.criterion}>
                  <td className="p-4 font-semibold text-slate-900 dark:text-slate-100 align-top">
                    {row.criterion}
                  </td>
                  <td className="p-4 text-slate-800 dark:text-slate-200 bg-orange-500/[0.03] align-top leading-relaxed">
                    {row.ferrous}
                  </td>
                  <td className="p-4 text-slate-500 dark:text-slate-400 align-top leading-relaxed">
                    {row.legacy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 7. 12 Chapters Quick Directory */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5 sm:space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-xs font-mono font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              {t.docsDirectory.eyebrow}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 leading-tight">
              {t.docsDirectory.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenDocs('overview')}
            className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
          >
            {t.docsDirectory.openReader}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {chapters.map((ch) => (
            <button
              key={ch.slug}
              type="button"
              onClick={() => onOpenDocs(ch.slug)}
              className="surface-card-interactive p-5 rounded-2xl text-left group cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span className="text-orange-600 dark:text-orange-400 font-bold truncate">
                    {t.docsDirectory.chapterPrefix}{' '}
                    {String(ch.chapterNumber).padStart(2, '0')} · {ch.category}
                  </span>
                  <span className="shrink-0">{ch.readTime}</span>
                </div>
                <h3 className="text-[15.5px] sm:text-base font-bold text-slate-900 dark:text-white mt-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors leading-snug">
                  {ch.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed line-clamp-3">
                  {ch.summary}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-800/80 text-xs font-mono font-semibold text-orange-600 dark:text-orange-400 inline-flex items-center gap-1">
                <span>{t.docsDirectory.readMore}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
