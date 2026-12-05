import type { CVData, CVDesign } from '../../types/cv';
import type { CvDocument } from '../../state/useCvStore';
import {
  normalizeCertification,
  normalizeCustomSection,
  normalizeDesign,
  normalizeEducation,
  normalizeExperience,
  normalizeLanguage,
  normalizeList,
  normalizePersonalInfo,
  normalizeProject,
  normalizeSkill,
} from '../../lib/normalize';
import { calculateCVScore } from '../../utils/scoreCalculator';
import {
  TEMPLATE_BY_ID,
  isTemplateId,
  recommendTemplates,
  type ApplicationChannel,
  type Localized,
} from '../../../shared/templateCatalog.ts';

export interface ToolOutcome {
  doc: CvDocument;
  /** JSON-serialisable result sent back to the model. */
  result: Record<string, unknown>;
  /** Human-readable change description; absent for read-only tools and failures. */
  change?: Localized;
}

type Args = Record<string, unknown>;

const PROFILE_FIELDS = {
  fullName: { ar: 'الاسم', en: 'name' },
  jobTitle: { ar: 'المسمى الوظيفي', en: 'job title' },
  email: { ar: 'البريد', en: 'email' },
  phone: { ar: 'الهاتف', en: 'phone' },
  location: { ar: 'الموقع', en: 'location' },
  website: { ar: 'الموقع الشخصي', en: 'website' },
  linkedin: { ar: 'LinkedIn', en: 'LinkedIn' },
  github: { ar: 'GitHub', en: 'GitHub' },
  summary: { ar: 'الملخص', en: 'summary' },
} as const;

type ListSection = 'experiences' | 'education' | 'skills' | 'projects' | 'certifications' | 'languages' | 'customSections';

const LIST_TOOLS: Record<string, { section: ListSection; normalize: (v: unknown) => unknown; label: Localized }> = {
  set_experiences: { section: 'experiences', normalize: normalizeExperience, label: { ar: 'الخبرات', en: 'Experience' } },
  set_education: { section: 'education', normalize: normalizeEducation, label: { ar: 'التعليم', en: 'Education' } },
  set_skills: { section: 'skills', normalize: normalizeSkill, label: { ar: 'المهارات', en: 'Skills' } },
  set_projects: { section: 'projects', normalize: normalizeProject, label: { ar: 'المشاريع', en: 'Projects' } },
  set_certifications: {
    section: 'certifications',
    normalize: normalizeCertification,
    label: { ar: 'الشهادات', en: 'Certifications' },
  },
  set_languages: { section: 'languages', normalize: normalizeLanguage, label: { ar: 'اللغات', en: 'Languages' } },
  set_custom_sections: {
    section: 'customSections',
    normalize: normalizeCustomSection,
    label: { ar: 'أقسام إضافية', en: 'Custom sections' },
  },
};

const STYLE_FIELDS = ['direction', 'primaryColor', 'fontFamily', 'fontSize', 'spacing', 'showPhoto'] as const;

const fail = (doc: CvDocument, error: string): ToolOutcome => ({ doc, result: { ok: false, error } });

/**
 * Applies one assistant tool call to the document. Pure: returns a new document
 * and never throws, so a malformed call becomes an error the model can correct.
 */
export function executeToolCall(name: string, rawArgs: string, doc: CvDocument): ToolOutcome {
  let args: Args;
  try {
    const parsed: unknown = rawArgs.trim() ? JSON.parse(rawArgs) : {};
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return fail(doc, 'Arguments must be a JSON object.');
    args = parsed as Args;
  } catch {
    return fail(doc, 'Arguments were not valid JSON.');
  }

  const listTool = LIST_TOOLS[name];
  if (listTool) {
    if (!Array.isArray(args.items)) return fail(doc, '"items" must be an array.');
    const items = normalizeList(args.items, listTool.normalize, 60);
    const cv = { ...doc.cv, [listTool.section]: items } as CVData;
    return {
      doc: { ...doc, cv },
      result: { ok: true, section: listTool.section, count: items.length },
      change: {
        ar: `${listTool.label.ar}: ${items.length} ${items.length === 1 ? 'عنصر' : 'عناصر'}`,
        en: `${listTool.label.en}: ${items.length} ${items.length === 1 ? 'item' : 'items'}`,
      },
    };
  }

  switch (name) {
    case 'update_profile': {
      const keys = (Object.keys(PROFILE_FIELDS) as (keyof typeof PROFILE_FIELDS)[]).filter(
        (k) => typeof args[k] === 'string',
      );
      if (keys.length === 0) return fail(doc, 'No valid profile fields were provided.');
      const patch = Object.fromEntries(keys.map((k) => [k, args[k]]));
      const personalInfo = normalizePersonalInfo(patch, doc.cv.personalInfo);
      return {
        doc: { ...doc, cv: { ...doc.cv, personalInfo } },
        result: { ok: true, updated: keys },
        change: {
          ar: `الملف الشخصي: ${keys.map((k) => PROFILE_FIELDS[k].ar).join('، ')}`,
          en: `Profile: ${keys.map((k) => PROFILE_FIELDS[k].en).join(', ')}`,
        },
      };
    }

    case 'apply_template': {
      if (!isTemplateId(args.template)) return fail(doc, `Unknown template "${String(args.template)}".`);
      const meta = TEMPLATE_BY_ID[args.template];
      return {
        doc: { ...doc, design: { ...doc.design, template: args.template } },
        result: { ok: true, template: args.template },
        change: { ar: `القالب: ${meta.name.ar}`, en: `Template: ${meta.name.en}` },
      };
    }

    case 'update_style': {
      const patch = Object.fromEntries(STYLE_FIELDS.filter((k) => k in args).map((k) => [k, args[k]]));
      if (Object.keys(patch).length === 0) return fail(doc, 'No valid style fields were provided.');
      const design: CVDesign = normalizeDesign({ ...doc.design, ...patch }, doc.design);
      const applied = STYLE_FIELDS.filter((k) => k in patch && design[k] === patch[k]);
      return {
        doc: { ...doc, design },
        result: { ok: true, applied, ignored: Object.keys(patch).filter((k) => !applied.includes(k as never)) },
        change: {
          ar: `التنسيق: ${applied.join('، ') || 'بدون تغيير'}`,
          en: `Style: ${applied.join(', ') || 'no change'}`,
        },
      };
    }

    case 'recommend_templates': {
      const channel = ['online_portal', 'direct_to_recruiter', 'networking'].includes(String(args.channel))
        ? (args.channel as ApplicationChannel)
        : undefined;
      const ranked = recommendTemplates({
        jobTitle: typeof args.jobTitle === 'string' ? args.jobTitle : doc.cv.personalInfo.jobTitle,
        experienceCount: doc.cv.experiences.length,
        channel,
      });
      return {
        doc,
        result: {
          ok: true,
          ranking: ranked.slice(0, 4).map((r) => ({
            template: r.id,
            name: TEMPLATE_BY_ID[r.id].name.en,
            ats: TEMPLATE_BY_ID[r.id].ats,
            why: r.reason.en,
          })),
        },
      };
    }

    case 'get_ats_report': {
      const report = calculateCVScore(doc.cv);
      const meta = TEMPLATE_BY_ID[doc.design.template];
      return {
        doc,
        result: {
          ok: true,
          score: report.score,
          checks: report.items.map((i) => ({ check: i.titleEn, points: `${i.points}/${i.maxPoints}`, status: i.status, tip: i.tipEn })),
          template: { id: meta.id, atsCompatibility: meta.ats, layout: meta.layout },
        },
      };
    }

    default:
      return fail(doc, `Unknown tool "${name}".`);
  }
}

/** The CV as sent to the model: the photo (often a large data URL) is replaced by a flag. */
export function cvForModel(cv: CVData): CVData {
  return { ...cv, personalInfo: { ...cv.personalInfo, avatarUrl: cv.personalInfo.avatarUrl ? '[photo uploaded]' : '' } };
}
