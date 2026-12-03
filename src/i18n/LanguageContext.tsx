import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Language } from '../types';
import { UI_STRINGS, UiDictionary } from './ui';

const LANG_STORAGE_KEY = 'fp_lang';

function detectInitialLanguage(): Language {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const urlLang = searchParams.get('lang')?.toLowerCase();
    if (urlLang === 'en' || urlLang === 'vi') {
      return urlLang;
    }

    const hashQueryIdx = window.location.hash.indexOf('?');
    if (hashQueryIdx >= 0) {
      const hashParams = new URLSearchParams(window.location.hash.slice(hashQueryIdx));
      const hLang = hashParams.get('lang')?.toLowerCase();
      if (hLang === 'en' || hLang === 'vi') {
        return hLang;
      }
    }

    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted webviews
  }
  return 'vi';
}

interface LanguageContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  t: UiDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'vi',
  setLang: () => undefined,
  toggleLang: () => undefined,
  t: UI_STRINGS.vi,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(detectInitialLanguage);

  const setLang = (next: Language) => {
    const clean: Language = next === 'en' ? 'en' : 'vi';
    setLangState(clean);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, clean);
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleLang = () => {
    setLang(lang === 'vi' ? 'en' : 'vi');
  };

  useEffect(() => {
    const dict = UI_STRINGS[lang];
    document.documentElement.lang = lang;
    document.title = dict.meta.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', dict.meta.description);
    }
  }, [lang]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      t: UI_STRINGS[lang],
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
