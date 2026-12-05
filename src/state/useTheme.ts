import { useCallback, useEffect, useState } from 'react';
import { STORAGE_KEYS, readJson, writeJson } from '../lib/storage';

export type Theme = 'light' | 'dark';

function initialTheme(): Theme {
  const saved = readJson(STORAGE_KEYS.theme);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      writeJson(STORAGE_KEYS.theme, next);
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
