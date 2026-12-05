/**
 * Template metadata shared by the web app (gallery, recommendations) and the
 * API server (assistant system prompt). Rendering components live in
 * src/components/templates and are wired up in src/components/templates/registry.ts.
 */

export const TEMPLATE_IDS = [
  'ats-classic',
  'ats-modern',
  'ats-graduate',
  'executive',
  'minimal',
  'tech',
  'modern',
  'creative',
] as const;

export type TemplateId = (typeof TEMPLATE_IDS)[number];

export type TemplateCategory = 'ats' | 'professional' | 'technical' | 'creative';
export type AtsCompatibility = 'high' | 'medium' | 'low';

export interface Localized {
  ar: string;
  en: string;
}

export interface TemplateMeta {
  id: TemplateId;
  name: Localized;
  summary: Localized;
  bestFor: Localized;
  category: TemplateCategory;
  ats: AtsCompatibility;
  layout: 'single-column' | 'two-column';
  supportsPhoto: boolean;
}

export const TEMPLATE_CATALOG: readonly TemplateMeta[] = [
  {
    id: 'ats-classic',
    name: { ar: 'ATS كلاسيكي', en: 'ATS Classic' },
    summary: {
      ar: 'عمود واحد، عناوين قياسية، بدون صور أو أيقونات. أعلى توافق مع أنظمة الفرز الآلي.',
      en: 'Single column, standard headings, no photo or icons. Highest parser compatibility.',
    },
    bestFor: {
      ar: 'بوابات التوظيف الإلكترونية، الشركات الكبرى، البنوك، الجهات الحكومية والصحية',
      en: 'Online job portals, large enterprises, banking, government and healthcare',
    },
    category: 'ats',
    ats: 'high',
    layout: 'single-column',
    supportsPhoto: false,
  },
  {
    id: 'ats-modern',
    name: { ar: 'ATS عصري', en: 'ATS Modern' },
    summary: {
      ar: 'نفس بنية ATS الآمنة مع لمسة لونية خفيفة وتنسيق أحدث للعناوين والتواريخ.',
      en: 'The same parser-safe structure with a subtle accent color and cleaner hierarchy.',
    },
    bestFor: {
      ar: 'التقنية، المنتجات، التسويق، العمليات — عند التقديم عبر بوابة إلكترونية',
      en: 'Tech, product, marketing and operations roles applied to through a portal',
    },
    category: 'ats',
    ats: 'high',
    layout: 'single-column',
    supportsPhoto: false,
  },
  {
    id: 'ats-graduate',
    name: { ar: 'ATS للخريجين', en: 'ATS Graduate' },
    summary: {
      ar: 'التعليم أولاً ثم المشاريع والخبرات. مناسب لمن خبرته العملية محدودة.',
      en: 'Education first, then projects and experience. Built for limited work history.',
    },
    bestFor: {
      ar: 'الطلاب، حديثو التخرج، التدريب التعاوني، الوظائف الأكاديمية والبحثية',
      en: 'Students, new graduates, internships, academic and research positions',
    },
    category: 'ats',
    ats: 'high',
    layout: 'single-column',
    supportsPhoto: false,
  },
  {
    id: 'executive',
    name: { ar: 'تنفيذي', en: 'Executive' },
    summary: {
      ar: 'ترويسة رسمية مع صورة اختيارية وأقسام سفلية بعمودين.',
      en: 'Formal header with optional photo and two-column lower sections.',
    },
    bestFor: {
      ar: 'المناصب القيادية والإدارية عند الإرسال المباشر لمسؤول التوظيف',
      en: 'Senior and management roles sent directly to a recruiter',
    },
    category: 'professional',
    ats: 'medium',
    layout: 'single-column',
    supportsPhoto: true,
  },
  {
    id: 'minimal',
    name: { ar: 'بسيط', en: 'Minimal' },
    summary: {
      ar: 'طباعة هادئة ومساحات بيضاء واسعة مع تركيز كامل على المحتوى.',
      en: 'Quiet typography and generous whitespace that keeps focus on content.',
    },
    bestFor: {
      ar: 'الاستشارات، القانون، البحث، والأدوار التي تقدّر البساطة',
      en: 'Consulting, legal, research and roles that value restraint',
    },
    category: 'professional',
    ats: 'medium',
    layout: 'single-column',
    supportsPhoto: true,
  },
  {
    id: 'tech',
    name: { ar: 'تقني', en: 'Developer' },
    summary: {
      ar: 'تنسيق مستوحى من محررات الكود مع إبراز المهارات والمستودعات.',
      en: 'Editor-inspired styling that surfaces skills, stack and repositories.',
    },
    bestFor: {
      ar: 'المطورون ومهندسو البرمجيات والبيانات عند الإرسال المباشر أو عبر المعارف',
      en: 'Software, data and DevOps engineers sending to hiring managers or referrals',
    },
    category: 'technical',
    ats: 'medium',
    layout: 'single-column',
    supportsPhoto: true,
  },
  {
    id: 'modern',
    name: { ar: 'عصري بعمودين', en: 'Modern Sidebar' },
    summary: {
      ar: 'شريط جانبي ملوّن للتواصل والمهارات وعمود رئيسي للخبرات.',
      en: 'Colored sidebar for contact and skills, main column for experience.',
    },
    bestFor: {
      ar: 'الإرسال بالبريد، المعارض الوظيفية، والتوصيات الشخصية',
      en: 'Email applications, career fairs and personal referrals',
    },
    category: 'professional',
    ats: 'low',
    layout: 'two-column',
    supportsPhoto: true,
  },
  {
    id: 'creative',
    name: { ar: 'إبداعي', en: 'Creative' },
    summary: {
      ar: 'ترويسة بارزة وبطاقات للمشاريع لإظهار الأعمال.',
      en: 'Bold header and project cards that showcase work.',
    },
    bestFor: {
      ar: 'المصممون، صناع المحتوى، التسويق الإبداعي والوكالات',
      en: 'Designers, content creators, creative marketing and agencies',
    },
    category: 'creative',
    ats: 'low',
    layout: 'two-column',
    supportsPhoto: true,
  },
];

export const TEMPLATE_BY_ID: Record<TemplateId, TemplateMeta> = Object.fromEntries(
  TEMPLATE_CATALOG.map((t) => [t.id, t]),
) as Record<TemplateId, TemplateMeta>;

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && (TEMPLATE_IDS as readonly string[]).includes(value);
}

export type ApplicationChannel = 'online_portal' | 'direct_to_recruiter' | 'networking';

export interface RecommendationInput {
  jobTitle?: string;
  experienceCount?: number;
  channel?: ApplicationChannel;
}

export interface TemplateRecommendation {
  id: TemplateId;
  score: number;
  reason: Localized;
}

type RoleGroup = 'tech' | 'creative' | 'leadership' | 'regulated' | 'graduate' | 'academic';

const ROLE_KEYWORDS: Record<RoleGroup, string[]> = {
  tech: [
    'developer', 'engineer', 'software', 'devops', 'data', 'backend', 'frontend', 'full stack',
    'fullstack', 'programmer', 'cloud', 'security', 'machine learning', 'ai ', 'qa', 'sre', 'it ',
    'مطور', 'مبرمج', 'برمجيات', 'برمجة', 'بيانات', 'تقني', 'شبكات', 'سيبراني', 'سحاب', 'ذكاء اصطناعي',
  ],
  creative: [
    'designer', 'design', 'ui', 'ux', 'graphic', 'creative', 'art', 'brand', 'content', 'copywriter',
    'photograph', 'video', 'motion', 'illustrat', 'social media',
    'مصمم', 'تصميم', 'إبداع', 'محتوى', 'هوية', 'مصور', 'مونتاج', 'رسام', 'تواصل اجتماعي',
  ],
  leadership: [
    'manager', 'director', 'head of', 'chief', 'ceo', 'cto', 'cfo', 'coo', 'vp', 'vice president',
    'executive', 'general manager', 'lead',
    'مدير', 'رئيس', 'قائد', 'تنفيذي', 'نائب الرئيس',
  ],
  regulated: [
    'accountant', 'finance', 'financial', 'bank', 'audit', 'legal', 'lawyer', 'government', 'hr',
    'human resources', 'admin', 'nurse', 'doctor', 'physician', 'pharmac', 'compliance', 'insurance',
    'محاسب', 'مالي', 'بنك', 'مصرف', 'تدقيق', 'مراجع', 'قانون', 'محامي', 'حكومي', 'موارد بشرية',
    'إداري', 'طبيب', 'ممرض', 'صيدل', 'امتثال', 'تأمين',
  ],
  graduate: [
    'student', 'graduate', 'intern', 'trainee', 'junior', 'entry level', 'fresh',
    'طالب', 'خريج', 'متدرب', 'حديث التخرج', 'تدريب',
  ],
  academic: [
    'researcher', 'research', 'lecturer', 'professor', 'teacher', 'teaching assistant', 'phd',
    'باحث', 'محاضر', 'أستاذ', 'معلم', 'معيد', 'دكتوراه',
  ],
};

function detectGroups(jobTitle: string): Set<RoleGroup> {
  const title = ` ${jobTitle.toLowerCase()} `;
  const groups = new Set<RoleGroup>();
  for (const [group, keywords] of Object.entries(ROLE_KEYWORDS) as [RoleGroup, string[]][]) {
    if (keywords.some((k) => title.includes(k))) groups.add(group);
  }
  return groups;
}

/**
 * Deterministic template ranking. Encodes the common guidance that applications
 * submitted through an online portal should use a single-column, text-only
 * layout, while designed layouts are reserved for human-first channels.
 */
export function recommendTemplates(input: RecommendationInput): TemplateRecommendation[] {
  const channel = input.channel ?? 'online_portal';
  const groups = detectGroups(input.jobTitle ?? '');
  const earlyCareer = groups.has('graduate') || (input.experienceCount ?? 1) === 0;

  const scored = TEMPLATE_CATALOG.map((t): TemplateRecommendation => {
    let score = 0;
    let reason: Localized = t.bestFor;

    if (channel === 'online_portal') {
      score += t.ats === 'high' ? 6 : t.ats === 'medium' ? 2 : -3;
    } else {
      score += t.ats === 'high' ? 2 : 3;
    }

    switch (t.id) {
      case 'ats-classic':
        if (groups.has('regulated') || groups.has('leadership')) {
          score += 3;
          reason = {
            ar: 'القطاعات الرسمية والقيادية تعتمد غالباً على أنظمة ATS صارمة؛ البنية الكلاسيكية الأكثر أماناً.',
            en: 'Regulated and senior hiring pipelines lean on strict ATS parsing; the classic structure is the safest.',
          };
        }
        if (groups.size === 0) score += 1;
        break;
      case 'ats-modern':
        if (groups.has('tech') || groups.has('creative')) {
          score += 3;
          reason = {
            ar: 'متوافق تماماً مع ATS مع مظهر حديث يناسب الشركات التقنية والمنتجات.',
            en: 'Fully parser-safe with a contemporary look that fits tech and product companies.',
          };
        }
        break;
      case 'ats-graduate':
        if (earlyCareer || groups.has('academic')) {
          score += 5;
          reason = {
            ar: 'يضع التعليم والمشاريع أولاً، وهو ما يبحث عنه مسؤولو التوظيف في المستويات المبتدئة والأكاديمية.',
            en: 'Leads with education and projects, which is what early-career and academic screeners look for first.',
          };
        } else {
          score -= 2;
        }
        break;
      case 'executive':
        if (groups.has('leadership')) score += 3;
        break;
      case 'minimal':
        if (groups.has('regulated') || groups.has('academic')) score += 1;
        break;
      case 'tech':
        if (groups.has('tech')) score += 3;
        break;
      case 'modern':
        if (channel !== 'online_portal') score += 1;
        break;
      case 'creative':
        if (groups.has('creative')) score += 4;
        break;
    }

    return { id: t.id, score, reason };
  });

  return scored.sort((a, b) => b.score - a.score);
}
