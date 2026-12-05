import type {
  CVData,
  CVDesign,
  Certification,
  CustomSectionItem,
  Education,
  Experience,
  FontFamilyId,
  LanguageItem,
  PersonalInfo,
  PhotoShape,
  Project,
  Skill,
  SpacingScale,
} from '../types/cv';
import { isTemplateId } from '../../shared/templateCatalog.ts';
import { defaultDesign } from '../data/initialData';
import { makeId } from './id';

/**
 * Boundary validation for untrusted CV data: localStorage, imported JSON files
 * and assistant tool calls. Everything is coerced into a complete, well-typed
 * shape so rendering code never has to guard against missing fields.
 */

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown, max = 5000): string =>
  typeof v === 'string' ? v.slice(0, max) : typeof v === 'number' ? String(v) : '';
const bool = (v: unknown): boolean => v === true;
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const textList = (v: unknown): string[] => list(v).map((x) => text(x, 1000)).filter(Boolean);
const idOf = (v: Raw, prefix: string): string => (typeof v.id === 'string' && v.id ? v.id : makeId(prefix));

export function normalizePersonalInfo(v: unknown, base?: PersonalInfo): PersonalInfo {
  const r = isObject(v) ? v : {};
  const pick = (key: keyof PersonalInfo, max?: number) =>
    key in r ? text(r[key], max) : (base?.[key] ?? '');
  return {
    fullName: pick('fullName', 200),
    jobTitle: pick('jobTitle', 200),
    email: pick('email', 200),
    phone: pick('phone', 100),
    location: pick('location', 200),
    website: pick('website', 500),
    linkedin: pick('linkedin', 500),
    github: pick('github', 500),
    summary: pick('summary', 4000),
    // Data URLs for photos can be large; allow them through from trusted-shape sources.
    avatarUrl: pick('avatarUrl', 3_000_000),
  };
}

export function normalizeExperience(v: unknown): Experience | null {
  if (!isObject(v)) return null;
  return {
    id: idOf(v, 'exp'),
    role: text(v.role, 200),
    company: text(v.company, 200),
    location: text(v.location, 200),
    startDate: text(v.startDate, 50),
    endDate: text(v.endDate, 50),
    current: bool(v.current),
    description: text(v.description, 2000),
    achievements: textList(v.achievements),
  };
}

export function normalizeEducation(v: unknown): Education | null {
  if (!isObject(v)) return null;
  return {
    id: idOf(v, 'edu'),
    degree: text(v.degree, 200),
    field: text(v.field, 200),
    institution: text(v.institution, 200),
    location: text(v.location, 200),
    startDate: text(v.startDate, 50),
    endDate: text(v.endDate, 50),
    current: bool(v.current),
    gpa: text(v.gpa, 100),
    description: text(v.description, 2000),
  };
}

export function normalizeSkill(v: unknown): Skill | null {
  if (!isObject(v)) return null;
  const name = text(v.name, 120).trim();
  if (!name) return null;
  const level = Math.round(Number(v.level));
  return {
    id: idOf(v, 'skill'),
    name,
    level: Number.isFinite(level) ? Math.min(5, Math.max(1, level)) : 4,
    category: text(v.category, 100) || undefined,
  };
}

export function normalizeProject(v: unknown): Project | null {
  if (!isObject(v)) return null;
  return {
    id: idOf(v, 'proj'),
    name: text(v.name, 200),
    description: text(v.description, 2000),
    technologies: textList(v.technologies),
    link: text(v.link, 500),
    github: text(v.github, 500),
  };
}

export function normalizeCertification(v: unknown): Certification | null {
  if (!isObject(v)) return null;
  return {
    id: idOf(v, 'cert'),
    name: text(v.name, 200),
    issuer: text(v.issuer, 200),
    date: text(v.date, 50),
    link: text(v.link, 500),
  };
}

export function normalizeLanguage(v: unknown): LanguageItem | null {
  if (!isObject(v)) return null;
  return { id: idOf(v, 'lang'), name: text(v.name, 100), level: text(v.level, 100) };
}

export function normalizeCustomSection(v: unknown): CustomSectionItem | null {
  if (!isObject(v)) return null;
  return { id: idOf(v, 'sec'), title: text(v.title, 200), content: text(v.content, 4000) };
}

export function normalizeList<T>(v: unknown, fn: (item: unknown) => T | null, max = 50): T[] {
  return list(v)
    .slice(0, max)
    .map(fn)
    .filter((x): x is T => x !== null);
}

/** Returns null when the input is not recognisably a CV (no personalInfo object). */
export function normalizeCV(v: unknown): CVData | null {
  if (!isObject(v) || !isObject(v.personalInfo)) return null;
  return {
    personalInfo: normalizePersonalInfo(v.personalInfo),
    experiences: normalizeList(v.experiences, normalizeExperience),
    education: normalizeList(v.education, normalizeEducation),
    skills: normalizeList(v.skills, normalizeSkill, 60),
    projects: normalizeList(v.projects, normalizeProject),
    certifications: normalizeList(v.certifications, normalizeCertification),
    languages: normalizeList(v.languages, normalizeLanguage),
    customSections: normalizeList(v.customSections, normalizeCustomSection),
  };
}

const SCALES: readonly SpacingScale[] = ['compact', 'normal', 'relaxed'];
const FONTS: readonly FontFamilyId[] = ['cairo', 'tajawal', 'ibm-plex', 'inter', 'outfit'];
const SHAPES: readonly PhotoShape[] = ['circle', 'rounded', 'square'];
const HEX = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;

const oneOf = <T extends string>(options: readonly T[], v: unknown, fallback: T): T =>
  options.includes(v as T) ? (v as T) : fallback;

export function normalizeDesign(v: unknown, base: CVDesign = defaultDesign): CVDesign {
  const r = isObject(v) ? v : {};
  const hidden = isObject(r.hiddenSections) ? r.hiddenSections : isObject(base.hiddenSections) ? base.hiddenSections : {};
  const size = Number(r.photoSize);
  return {
    template: isTemplateId(r.template) ? r.template : base.template,
    primaryColor: typeof r.primaryColor === 'string' && HEX.test(r.primaryColor) ? r.primaryColor : base.primaryColor,
    secondaryColor:
      typeof r.secondaryColor === 'string' && HEX.test(r.secondaryColor) ? r.secondaryColor : base.secondaryColor,
    fontFamily: oneOf(FONTS, r.fontFamily, base.fontFamily),
    fontSize: oneOf(SCALES, r.fontSize, base.fontSize),
    spacing: oneOf(SCALES, r.spacing, base.spacing),
    margins: oneOf(SCALES, r.margins, base.margins),
    showPhoto: typeof r.showPhoto === 'boolean' ? r.showPhoto : base.showPhoto,
    photoShape: oneOf(SHAPES, r.photoShape, base.photoShape),
    photoSize: Number.isFinite(size) ? Math.min(160, Math.max(60, size)) : base.photoSize,
    direction: r.direction === 'ltr' || r.direction === 'rtl' ? r.direction : base.direction,
    hiddenSections: Object.fromEntries(Object.entries(hidden).filter(([, value]) => typeof value === 'boolean')),
  };
}
