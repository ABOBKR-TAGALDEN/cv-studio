import type { AtsCompatibility } from '../../shared/templateCatalog.ts';
import type { Lang } from './locale';

/** "1 page" / "صفحة واحدة", with Arabic dual and plural forms. */
export function pagesLabel(count: number, lang: Lang): string {
  if (lang === 'en') return `${count} ${count === 1 ? 'page' : 'pages'}`;
  if (count === 1) return 'صفحة واحدة';
  if (count === 2) return 'صفحتان';
  if (count <= 10) return `${count} صفحات`;
  return `${count} صفحة`;
}

const ATS_LEVELS: Record<AtsCompatibility, { ar: string; en: string }> = {
  high: { ar: 'عالي', en: 'high' },
  medium: { ar: 'متوسط', en: 'medium' },
  low: { ar: 'منخفض', en: 'low' },
};

export function atsLabel(level: AtsCompatibility, lang: Lang): string {
  return `ATS ${ATS_LEVELS[level][lang]}`;
}

const RTL_CHAR = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const LTR_CHAR = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ]/;

/** Direction of the first strongly-directional character, or undefined when there is none (inherit). */
export function textDirection(text: string): 'rtl' | 'ltr' | undefined {
  for (const ch of text) {
    if (RTL_CHAR.test(ch)) return 'rtl';
    if (LTR_CHAR.test(ch)) return 'ltr';
  }
  return undefined;
}
