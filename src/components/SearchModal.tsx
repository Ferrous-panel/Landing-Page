import React, { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Search, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { searchDocsLocal } from '../services/api';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectDoc: (slug: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  onSelectDoc,
}) => {
  const [query, setQuery] = useState('');
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const hits = searchDocsLocal(query, lang);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-start justify-center sm:pt-20 p-0 sm:p-4 bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[88dvh] sm:max-h-[76vh] flex flex-col rounded-t-3xl sm:rounded-2xl border-t sm:border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1624] shadow-2xl overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-orange-500 shrink-0" />
          <input
            id="docs-search-input"
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.search.inputPlaceholder}
            className="flex-1 min-w-0 bg-transparent text-base sm:text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          <button
            id="docs-search-close"
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-2 -mr-1 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {hits.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t.search.noResultsPrefix} &ldquo;{query}&rdquo;.
            </div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.slug}
                type="button"
                onClick={() => {
                  onSelectDoc(hit.slug);
                  onClose();
                }}
                className="w-full px-4 sm:px-5 py-3.5 text-left hover:bg-orange-500/5 active:bg-orange-500/10 dark:hover:bg-orange-500/10 transition-colors flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono text-orange-600 dark:text-orange-400">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {t.search.chapterLabel} {String(hit.chapterNumber).padStart(2, '0')}
                    </span>
                    <span>•</span>
                    <span>{hit.category}</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                    {hit.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {hit.summary}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-2" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
