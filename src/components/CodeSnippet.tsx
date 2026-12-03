import React, { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface CodeSnippetProps {
  code: string;
  language?: string;
  filename?: string;
}

export const CodeSnippet: React.FC<CodeSnippetProps> = ({
  code,
  language = 'bash',
  filename,
}) => {
  const [copied, setCopied] = useState(false);
  const { t } = useLanguage();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="terminal-shell rounded-2xl text-slate-100 overflow-hidden max-w-full">
      <div className="px-3.5 sm:px-4 py-2.5 border-b border-slate-800/90 bg-slate-900/75 flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-3.5 h-3.5 text-orange-400 shrink-0" />
          <span className="text-[11px] sm:text-xs font-mono text-slate-300 truncate">
            {filename || language.toUpperCase()}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[30px] rounded-lg text-[11px] font-mono font-medium bg-slate-800/90 hover:bg-slate-700 active:scale-[0.98] text-slate-200 border border-slate-700/70 transition-all cursor-pointer shrink-0"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">{t.codeSnippet.copied}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.codeSnippet.copy}</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-3.5 sm:p-4 text-[12px] sm:text-[13px] leading-relaxed font-mono overflow-x-auto text-slate-100 selection:bg-orange-500/35">
        <code className="block min-w-0">{code}</code>
      </pre>
    </div>
  );
};
