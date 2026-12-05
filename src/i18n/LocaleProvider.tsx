import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage';
import { LocaleContext, type Lang, type LocaleValue } from './locale';

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => (readJson(STORAGE_KEYS.uiLang) === 'en' ? 'en' : 'ar'));

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    writeJson(STORAGE_KEYS.uiLang, next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const value = useMemo<LocaleValue>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRTL: lang === 'ar',
      setLang,
      t: (ar, en) => (lang === 'ar' ? ar : en),
    }),
    [lang, setLang],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}
