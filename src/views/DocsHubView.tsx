import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Info,
  Shield,
  Sparkles,
} from 'lucide-react';
import { CodeSnippet } from '../components/CodeSnippet';
import { ALL_DOC_CHAPTERS } from '../data';
import { DocBlock } from '../types';

interface DocsHubViewProps {
  activeSlug: string;
  onSelectSlug: (slug: string) => void;
}

const renderBlock = (block: DocBlock, idx: number) => {
  if (block.type === 'paragraph') {
    return (
      <p key={idx} className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">
        {block.text}
      </p>
    );
  }

  if (block.type === 'list' && block.items) {
    return (
      <ul key={idx} className="space-y-2.5 pl-1">
        {block.items.map((item, i) => (
          <li
            key={i}
            className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0 mt-2" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === 'callout') {
    const styles = {
      info: {
        box: 'border-sky-500/35 bg-sky-500/10 text-sky-900 dark:text-sky-200',
        icon: <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />,
      },
      tip: {
        box: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200',
        icon: <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />,
      },
      warning: {
        box: 'border-amber-500/35 bg-amber-500/10 text-amber-900 dark:text-amber-200',
        icon: <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,
      },
      security: {
        box: 'border-orange-500/40 bg-orange-500/10 text-orange-950 dark:text-orange-200',
        icon: <Shield className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />,
      },
    }[block.variant || 'info'];

    return (
      <div key={idx} className={`p-4 rounded-xl border ${styles.box} flex items-start gap-3`}>
        {styles.icon}
        <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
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
      <div
        key={idx}
        className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800"
      >
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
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
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70 bg-white dark:bg-slate-950/40">
            {block.rows.map((row, rIdx) => (
              <tr key={rIdx}>
                {block.columns?.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-top ${
                      col.mono
                        ? 'font-mono text-xs text-orange-700 dark:text-orange-300 whitespace-nowrap'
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
    );
  }

  return null;
};

export const DocsHubView: React.FC<DocsHubViewProps> = ({ activeSlug, onSelectSlug }) => {
  const currentIndex = Math.max(
    0,
    ALL_DOC_CHAPTERS.findIndex((c) => c.slug === activeSlug)
  );
  const chapter = ALL_DOC_CHAPTERS[currentIndex] || ALL_DOC_CHAPTERS[0];
  const prevChapter = currentIndex > 0 ? ALL_DOC_CHAPTERS[currentIndex - 1] : null;
  const nextChapter =
    currentIndex < ALL_DOC_CHAPTERS.length - 1 ? ALL_DOC_CHAPTERS[currentIndex + 1] : null;

  const categories = Array.from(new Set(ALL_DOC_CHAPTERS.map((c) => c.category)));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Mobile Chapter Selector */}
      <div className="lg:hidden mb-6">
        <label className="block text-xs font-mono font-bold text-slate-500 mb-1.5">
          Chọn chương tài liệu ({chapter.chapterNumber}/12)
        </label>
        <select
          value={chapter.slug}
          onChange={(e) => onSelectSlug(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
          {ALL_DOC_CHAPTERS.map((c) => (
            <option key={c.slug} value={c.slug}>
              {String(c.chapterNumber).padStart(2, '0')}. {c.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-2 space-y-6">
          {categories.map((cat) => (
            <div key={cat} className="space-y-1.5">
              <div className="px-2.5 text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {cat}
              </div>
              {ALL_DOC_CHAPTERS.filter((c) => c.category === cat).map((item) => {
                const active = item.slug === chapter.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => onSelectSlug(item.slug)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs font-medium transition-colors flex items-start gap-2 cursor-pointer ${
                      active
                        ? 'bg-orange-500/15 text-orange-700 dark:text-orange-300 font-bold border border-orange-500/30'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span className="font-mono text-[11px] opacity-75 mt-0.5">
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
          <header className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-orange-600 dark:text-orange-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                Chương {String(chapter.chapterNumber).padStart(2, '0')} • {chapter.category} •{' '}
                {chapter.readTime}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {chapter.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {chapter.summary}
            </p>
          </header>

          <div className="space-y-10">
            {chapter.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-24 space-y-4">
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
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevChapter ? (
              <button
                type="button"
                onClick={() => onSelectSlug(prevChapter.slug)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-500/50 text-left transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-400 inline-flex items-center gap-1">
                  <ArrowLeft className="w-3 h-3" />
                  <span>Chương trước</span>
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {prevChapter.title}
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextChapter && (
              <button
                type="button"
                onClick={() => onSelectSlug(nextChapter.slug)}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-orange-500/50 text-right transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-mono text-slate-400 inline-flex items-center justify-end gap-1">
                  <span>Chương tiếp theo</span>
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {nextChapter.title}
                </div>
              </button>
            )}
          </div>
        </article>

        {/* Right Table of Contents */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 space-y-3">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Mục lục trang này
            </div>
            <ul className="space-y-2 text-xs">
              {chapter.sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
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
                  className="px-2 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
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
