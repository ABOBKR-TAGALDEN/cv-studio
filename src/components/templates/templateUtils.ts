import type { CVDesign, FontFamilyId, SpacingScale } from '../../types/cv';

export const FONT_STACKS: Record<FontFamilyId, string> = {
  cairo: "'Cairo', 'Inter', sans-serif",
  tajawal: "'Tajawal', 'Inter', sans-serif",
  'ibm-plex': "'IBM Plex Sans Arabic', 'Inter', sans-serif",
  inter: "'Inter', 'IBM Plex Sans Arabic', sans-serif",
  outfit: "'Outfit', 'IBM Plex Sans Arabic', sans-serif",
};

export function fontStack(design: CVDesign): string {
  return FONT_STACKS[design.fontFamily] ?? FONT_STACKS.inter;
}

export function scale<T>(value: SpacingScale, options: { compact: T; normal: T; relaxed: T }): T {
  return options[value] ?? options.normal;
}

export function dateRange(start: string, end: string, current: boolean, isRTL: boolean): string {
  const to = current ? (isRTL ? 'حتى الآن' : 'Present') : end;
  if (!start && !to) return '';
  if (!start) return to;
  if (!to) return start;
  return `${start} – ${to}`;
}

export function stripProtocol(url = ''): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}

/** Standard section headings. ATS parsers classify sections by these exact words. */
export const SECTION_TITLES = {
  summary: { ar: 'الملخص المهني', en: 'Professional Summary' },
  experience: { ar: 'الخبرة العملية', en: 'Work Experience' },
  education: { ar: 'التعليم', en: 'Education' },
  skills: { ar: 'المهارات', en: 'Skills' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  certifications: { ar: 'الشهادات', en: 'Certifications' },
  languages: { ar: 'اللغات', en: 'Languages' },
} as const;

export type SectionKey = keyof typeof SECTION_TITLES;

export function sectionTitle(key: SectionKey, isRTL: boolean): string {
  return isRTL ? SECTION_TITLES[key].ar : SECTION_TITLES[key].en;
}
