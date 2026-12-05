import { createContext, useContext } from 'react';

export type Lang = 'ar' | 'en';

export interface LocaleValue {
  lang: Lang;
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
  setLang: (lang: Lang) => void;
  /** Picks the string for the active UI language. */
  t: (ar: string, en: string) => string;
}

export const LocaleContext = createContext<LocaleValue | null>(null);

export function useLocale(): LocaleValue {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale must be used inside <LocaleProvider>');
  return value;
}
