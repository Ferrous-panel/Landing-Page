import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Info,
  List,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { CodeSnippet } from '../components/CodeSnippet';
import { getDocChapters } from '../data';
import { useLanguage } from '../i18n/LanguageContext';
import { DocBlock } from '../types';

interface DocsHubViewProps {
  activeSlug: string;
  onSelectSlug: (slug: string) => void;
}

const renderBlock = (block: DocBlock, idx: number) => {
  if (block.type === 'paragraph') {
    return (
      <p
        key={idx}
        className="text-sm sm:text-[15.5px] text-slate-700 dark:text-slate-300 leading-[1.75]"
      >
        {block.text}
      </p>
    );
  }

  if (block.type === 'list' && block.items) {
    return (
      <ul key={idx} className="space-y-3 pl-1">
        {block.items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.7]"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-2.5" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === 'callout') {
    const styles = {
      info: {
        box: 'border-sky-500/35 bg-sky-500/10 text-sky-950 dark:text-sky-100',
        icon: <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />,
      },
      tip: {
        box: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100',
        icon: <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
      },
      warning: {
        box: 'border-amber-500/35 bg-amber-500/10 text-amber-950 dark:text-amber-100',
        icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,
      },
      security: {
        box: 'border-orange-500/40 bg-orange-500/10 text-orange-950 dark:text-orange-100',
        icon: <Shield className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />,
      },
    }[block.variant || 'info'];

    return (
      <div
        key={idx}
        className={`p-4 sm:p-5 rounded-2xl border ${styles.box} flex items-start gap-3`}
      >
        {styles.icon}
        <div className="space-y-1 text-xs sm:text-sm leading-relaxed min-w-0 break-words">
          {block.title && <div className="font-bold">{block.title}</div>}
          <div>{block.text}</div>
        </div>
      </div>
    );
  }

  if (block.type === 'code' && block.code) {
    return (
      <CodeSnippet
        key={idx}
        code={block.code}
        language={block.language}
        filename={block.filename}
      />
    );
  }

  if (block.type === 'table' && block.columns && block.rows) {
    return (
      <div key={idx} className="space-y-2">
        {/* Stacked Cards on Narrow Mobile (<640px) */}
        <div className="sm:hidden space-y-2.5">
          {block.rows.map((row, rIdx) => (
            <div
              key={rIdx}
              className="surface-card rounded-2xl p-3.5 space-y-2 text-xs"
            >
              {block.columns?.map((col, cIdx) => (
                <div
                  key={col.key}
                  className={
                    cIdx === 0
                      ? 'pb-1.5 border-b border-slate-200/70 dark:border-slate-800/80'
                      : 'pt-0.5'
                  }
                >
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {col.header}
                  </div>
                  <div
                    className={`mt-0.5 break-words leading-relaxed ${
                      col.mono
                        ? 'font-mono font-semibold text-orange-700 dark:text-orange-300'
                        : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {row[col.key]}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Full Data Table on Tablet & Desktop (>=640px) */}
        <div className="hidden sm:block overflow-x-auto rounded-2xl surface-card">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-100/80 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
                {block.columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/70">
              {block.rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                >
                  {block.columns?.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 align-top leading-relaxed ${
                        col.mono
                          ? 'font-mono text-xs text-orange-700 dark:text-orange-300'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return null;
};

export const DocsHubView: React.FC<DocsHubViewProps> = ({ activeSlug, onSelectSlug }) => {
  const { lang, t } = useLanguage();
  const chapters = getDocChapters(lang);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  const currentIndex = Math.max(
    0,
    chapters.findIndex((c) => c.slug === activeSlug)
  );
  const chapter = chapters[currentIndex] || chapters[0];
  const prevChapter = currentIndex > 0 ? chapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < chapters.length - 1 ? chapters[currentIndex + 1] : null;

  const categories = Array.from(new Set(chapters.map((c) => c.category)));
  const paddedChapterNum = String(chapter.chapterNumber).padStart(2, '0');

  useEffect(() => {
    setMobileDrawerOpen(false);
    setMobileTocOpen(false);
  }, [activeSlug, lang]);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDrawerOpen]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
      {/* Sticky Mobile Chapter & TOC Bar */}
      <div className="lg:hidden sticky top-16 z-30 -mx-4 px-4 py-2.5 mb-6 bg-white/90 dark:bg-[#090d16]/92 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <button
            id="mobile-docs-drawer-btn"
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="flex-1 min-w-0 inline-flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl surface-elevated text-left cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <List className="w-4 h-4 text-orange-500 shrink-0" />
              <span className="text-xs font-mono font-bold text-orange-600 dark:text-orange-400 shrink-0">
                {paddedChapterNum}/{chapters.length}
              </span>
              <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {chapter.title}
              </span>
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            id="mobile-toc-toggle-btn"
            type="button"
            onClick={() => setMobileTocOpen((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-mono font-semibold border transition-colors shrink-0 cursor-pointer ${
              mobileTocOpen
                ? 'border-orange-500 bg-orange-500/15 text-orange-600 dark:text-orange-400'
                : 'border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
            }`}
          >
            TOC
          </button>
        </div>

        {/* Collapsible Mobile On-This-Page Jump Links */}
        {mobileTocOpen && (
          <div className="mt-2.5 p-3 rounded-xl surface-card space-y-1.5">
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
              {t.docsReader.tocTitle}
            </div>
            {chapter.sections.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileTocOpen(false);
                  document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="block py-1.5 px-2 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-orange-500/10 active:bg-orange-500/15"
              >
                {sec.heading}
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Mobile Full-Height Chapter Drawer */}
      {mobileDrawerOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex justify-start"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="w-[86vw] max-w-sm h-full bg-white dark:bg-[#0c121e] border-r border-slate-200 dark:border-slate-800 flex flex-col shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <BookOpen className="w-4 h-4" />
                <span>
                  {t.docsReader.mobileSelectLabel(chapter.chapterNumber, chapters.length)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close chapters drawer"
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-5">
              {categories.map((cat) => (
                <div key={cat} className="space-y-1">
                  <div className="px-2.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {cat}
                  </div>
                  {chapters
                    .filter((c) => c.category === cat)
                    .map((item) => {
                      const active = item.slug === chapter.slug;
                      return (
                        <button
                          key={item.slug}
                          type="button"
                          onClick={() => {
                            onSelectSlug(item.slug);
                            setMobileDrawerOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 rounded-xl text-left text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                            active
                              ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300 font-bold border border-orange-500/30'
                              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                          }`}
                        >
                          <span className="font-mono text-[11px] opacity-75 mt-0.5 shrink-0">
                            {String(item.chapterNumber).padStart(2, '0')}
                          </span>
                          <span className="leading-snug">{item.title}</span>
                        </button>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 space-y-6">
          {categories.map((cat) => (
            <div key={cat} className="space-y-1.5">
              <div className="px-2.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {cat}
              </div>
              {chapters
                .filter((c) => c.category === cat)
                .map((item) => {
                  const active = item.slug === chapter.slug;
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => onSelectSlug(item.slug)}
                      className={`w-full px-3 py-2.5 rounded-xl text-left text-xs font-medium transition-all flex items-start gap-2.5 cursor-pointer ${
                        active
                          ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300 font-bold border border-orange-500/30'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900/70 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[11px] opacity-75 mt-0.5 shrink-0">
                        {String(item.chapterNumber).padStart(2, '0')}
                      </span>
                      <span className="leading-snug">{item.title}</span>
                    </button>
                  );
                })}
            </div>
          ))}
        </aside>

        {/* Main Documentation Article */}
        <article className="lg:col-span-6 min-w-0 space-y-8">
          <header className="surface-card rounded-2xl p-5 sm:p-7 space-y-3">
            <div className="inline-flex flex-wrap items-center gap-2 text-xs font-mono font-semibold text-orange-600 dark:text-orange-400">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t.docsReader.chapterHeaderMeta(
                  paddedChapterNum,
                  chapter.category,
                  chapter.readTime
                )}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {chapter.title}
            </h1>
            <p className="text-sm sm:text-[15.5px] text-slate-600 dark:text-slate-300 leading-relaxed">
              {chapter.summary}
            </p>
          </header>

          <div className="space-y-10">
            {chapter.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-32 lg:scroll-mt-24 space-y-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  {sec.heading}
                </h2>
                <div className="space-y-4">
                  {sec.blocks.map((block, bIdx) => renderBlock(block, bIdx))}
                </div>
              </section>
            ))}
          </div>

          {/* Prev / Next Navigation */}
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectSlug(prevChapter.slug)}
                className="surface-card-interactive p-4 rounded-2xl text-left cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-400 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{t.docsReader.prevChapter}</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {prevChapter.title}
                </div>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => onSelectSlug(nextChapter.slug)}
                className="surface-card-interactive p-4 rounded-2xl sm:text-right cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-400 inline-flex items-center sm:justify-end gap-1">
                  <span>{t.docsReader.nextChapter}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                  {nextChapter.title}
                </div>
              </button>
            )}
          </div>
        </article>

        {/* Right Table of Contents (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <div className="surface-card p-5 rounded-2xl space-y-3.5">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.docsReader.tocTitle}
            </div>
            <ul className="space-y-2.5 text-xs">
              {chapter.sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="text-slate-600 dark:text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors block leading-snug"
                  >
                    {sec.heading}
                  </a>
                </li>
              ))}
            </ul>
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1.5">
              {chapter.keywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2 py-0.5 text-[10px] font-mono rounded-md bg-slate-100 dark:bg-slate-800/90 text-slate-600 dark:text-slate-300"
                >
                  #{kw}
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
