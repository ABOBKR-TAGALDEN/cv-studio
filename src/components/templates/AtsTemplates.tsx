import type { ReactNode } from 'react';
import type { CVData, CVDesign, Education, Experience, Skill } from '../../types/cv';
import { dateRange, fontStack, scale, sectionTitle, stripProtocol, type SectionKey } from './templateUtils';

/**
 * Single-column, text-only layouts built for applicant tracking systems:
 * standard headings, no icons, no photo, no tables or columns, contact details
 * in the document body, simple bullets and one date format.
 */

type Variant = 'classic' | 'modern' | 'graduate';

interface TemplateProps {
  data: CVData;
  design: CVDesign;
}

interface VariantStyle {
  headerAlign: 'start' | 'center';
  nameClass: string;
  titleColor: (design: CVDesign) => string;
  separator: string;
  heading: (design: CVDesign, isRTL: boolean) => { className: string; style?: React.CSSProperties };
  order: SectionKey[];
}

const VARIANTS: Record<Variant, VariantStyle> = {
  classic: {
    headerAlign: 'start',
    nameClass: 'text-[26px] font-bold text-[#111827]',
    titleColor: () => '#374151',
    separator: ' | ',
    heading: (_d, isRTL) => ({
      className: `text-[13px] font-bold text-[#111827] border-b border-[#111827] pb-0.5 ${isRTL ? '' : 'uppercase tracking-[0.06em]'}`,
    }),
    order: ['summary', 'experience', 'education', 'skills', 'projects', 'certifications', 'languages'],
  },
  modern: {
    headerAlign: 'start',
    nameClass: 'text-[28px] font-semibold text-[#0f172a]',
    titleColor: (d) => d.primaryColor,
    separator: '  ·  ',
    heading: (d, isRTL) => ({
      className: `text-[12.5px] font-bold border-b border-[#e5e7eb] pb-1 ${isRTL ? '' : 'uppercase tracking-[0.08em]'}`,
      style: { color: d.primaryColor },
    }),
    order: ['summary', 'experience', 'skills', 'education', 'projects', 'certifications', 'languages'],
  },
  graduate: {
    headerAlign: 'center',
    nameClass: 'text-[24px] font-bold text-[#111827]',
    titleColor: () => '#374151',
    separator: '  •  ',
    heading: (_d, isRTL) => ({
      className: `text-[13px] font-bold text-[#111827] border-b border-[#9ca3af] pb-0.5 ${isRTL ? '' : 'uppercase tracking-[0.05em]'}`,
    }),
    order: ['summary', 'education', 'projects', 'experience', 'skills', 'certifications', 'languages'],
  },
};

function AtsLayout({ data, design, variant }: TemplateProps & { variant: Variant }) {
  const v = VARIANTS[variant];
  const isRTL = design.direction === 'rtl';
  const hidden = design.hiddenSections ?? {};
  const { personalInfo: p } = data;

  const padding = scale(design.spacing, { compact: '13mm 15mm', normal: '15mm 17mm', relaxed: '18mm 20mm' });
  const sectionGap = scale(design.spacing, { compact: 'gap-3', normal: 'gap-4', relaxed: 'gap-5' });
  const bodySize = scale(design.fontSize, { compact: 'text-[11px]', normal: 'text-[12px]', relaxed: 'text-[13px]' });

  const contact = [p.email, p.phone, p.location, stripProtocol(p.linkedin), stripProtocol(p.website), stripProtocol(p.github)]
    .filter(Boolean);

  const heading = (key: SectionKey) => {
    const h = v.heading(design, isRTL);
    return (
      <h2 className={h.className} style={h.style}>
        {sectionTitle(key, isRTL)}
      </h2>
    );
  };

  const sections: Record<SectionKey, ReactNode> = {
    summary: !hidden.summary && p.summary && (
      <Section key="summary" heading={heading('summary')}>
        <p className="leading-relaxed text-[#1f2937]">{p.summary}</p>
      </Section>
    ),
    experience: !hidden.experience && data.experiences.length > 0 && (
      <Section key="experience" heading={heading('experience')}>
        {data.experiences.map((exp) => (
          <ExperienceEntry key={exp.id} exp={exp} isRTL={isRTL} variant={variant} />
        ))}
      </Section>
    ),
    education: !hidden.education && data.education.length > 0 && (
      <Section key="education" heading={heading('education')}>
        {data.education.map((edu) => (
          <EducationEntry key={edu.id} edu={edu} isRTL={isRTL} variant={variant} />
        ))}
      </Section>
    ),
    skills: !hidden.skills && data.skills.length > 0 && (
      <Section key="skills" heading={heading('skills')}>
        <SkillLines skills={data.skills} isRTL={isRTL} />
      </Section>
    ),
    projects: !hidden.projects && data.projects.length > 0 && (
      <Section key="projects" heading={heading('projects')}>
        {data.projects.map((proj) => (
          <div key={proj.id} className="space-y-0.5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-bold text-[#111827]">{proj.name}</span>
              {(proj.link || proj.github) && (
                <span className="shrink-0 text-[#4b5563]" dir="ltr">
                  {stripProtocol(proj.link || proj.github)}
                </span>
              )}
            </div>
            {proj.description && <p className="leading-relaxed text-[#1f2937]">{proj.description}</p>}
            {proj.technologies.length > 0 && (
              <p className="text-[#4b5563]">
                <span className="font-semibold">{isRTL ? 'التقنيات: ' : 'Technologies: '}</span>
                {proj.technologies.join(', ')}
              </p>
            )}
          </div>
        ))}
      </Section>
    ),
    certifications: !hidden.certifications && data.certifications.length > 0 && (
      <Section key="certifications" heading={heading('certifications')}>
        <ul className="space-y-0.5">
          {data.certifications.map((c) => (
            <li key={c.id} className="flex items-baseline justify-between gap-4">
              <span>
                <span className="font-semibold text-[#111827]">{c.name}</span>
                {c.issuer && <span className="text-[#374151]"> — {c.issuer}</span>}
              </span>
              {c.date && <span className="shrink-0 text-[#4b5563]">{c.date}</span>}
            </li>
          ))}
        </ul>
      </Section>
    ),
    languages: !hidden.languages && data.languages.length > 0 && (
      <Section key="languages" heading={heading('languages')}>
        <p className="text-[#1f2937]">
          {data.languages.map((l, i) => (
            <span key={l.id}>
              {i > 0 && ', '}
              <span className="font-semibold">{l.name}</span>
              {l.level && ` (${l.level})`}
            </span>
          ))}
        </p>
      </Section>
    ),
  };

  return (
    <div
      className={`flex min-h-[297mm] w-full flex-col bg-white text-[#1f2937] ${bodySize} ${sectionGap}`}
      style={{ direction: design.direction, fontFamily: fontStack(design), padding }}
    >
      <header className={v.headerAlign === 'center' ? 'text-center' : ''}>
        <h1 className={`leading-tight ${v.nameClass}`}>{p.fullName || (isRTL ? 'الاسم الكامل' : 'Your Name')}</h1>
        {p.jobTitle && (
          <p className="mt-0.5 text-[14px] font-medium" style={{ color: v.titleColor(design) }}>
            {p.jobTitle}
          </p>
        )}
        {contact.length > 0 && (
          <p className="mt-1.5 text-[#374151]">
            {contact.map((item, i) => (
              <span key={item}>
                {i > 0 && <span className="text-[#9ca3af]">{v.separator}</span>}
                <span dir="auto">{item}</span>
              </span>
            ))}
          </p>
        )}
      </header>

      {v.order.map((key) => sections[key])}

      {data.customSections.map(
        (sec) =>
          sec.title && (
            <Section
              key={sec.id}
              heading={
                <h2 className={v.heading(design, isRTL).className} style={v.heading(design, isRTL).style}>
                  {sec.title}
                </h2>
              }
            >
              <p className="whitespace-pre-line leading-relaxed text-[#1f2937]">{sec.content}</p>
            </Section>
          ),
      )}
    </div>
  );
}

function Section({ heading, children }: { heading: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      {heading}
      <div className="flex flex-col gap-2.5">{children}</div>
    </section>
  );
}

function ExperienceEntry({ exp, isRTL, variant }: { exp: Experience; isRTL: boolean; variant: Variant }) {
  const bullets = exp.achievements.filter(Boolean);
  const dates = dateRange(exp.startDate, exp.endDate, exp.current, isRTL);
  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[#111827]">
          <span className="font-bold">{exp.role}</span>
          {exp.company && (
            <span className={variant === 'modern' ? 'font-medium text-[#374151]' : 'font-semibold'}>
              {variant === 'classic' ? ', ' : ' — '}
              {exp.company}
            </span>
          )}
        </span>
        {dates && <span className="shrink-0 text-[#4b5563]">{dates}</span>}
      </div>
      {exp.location && <div className="italic text-[#6b7280]">{exp.location}</div>}
      {exp.description && <p className="leading-relaxed text-[#1f2937]">{exp.description}</p>}
      {bullets.length > 0 && (
        <ul className="list-disc space-y-0.5 ps-5 leading-relaxed marker:text-[#6b7280]">
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EducationEntry({ edu, isRTL, variant }: { edu: Education; isRTL: boolean; variant: Variant }) {
  const dates = dateRange(edu.startDate, edu.endDate, edu.current, isRTL);
  const degree = [edu.degree, edu.field].filter(Boolean).join(isRTL ? ' في ' : ', ');

  if (variant === 'graduate') {
    return (
      <div className="space-y-0.5">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-bold text-[#111827]">{edu.institution}</span>
          {edu.location && <span className="shrink-0 text-[#4b5563]">{edu.location}</span>}
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <span className="italic text-[#1f2937]">{degree}</span>
          {dates && <span className="shrink-0 text-[#4b5563]">{dates}</span>}
        </div>
        {edu.gpa && <div className="text-[#374151]">{isRTL ? 'المعدل: ' : 'GPA: '}{edu.gpa}</div>}
        {edu.description && <p className="leading-relaxed text-[#374151]">{edu.description}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-0.5">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[#111827]">
          <span className="font-bold">{degree}</span>
          {edu.institution && <span className="font-medium text-[#374151]"> — {edu.institution}</span>}
        </span>
        {dates && <span className="shrink-0 text-[#4b5563]">{dates}</span>}
      </div>
      {(edu.location || edu.gpa) && (
        <div className="text-[#4b5563]">
          {[edu.location, edu.gpa && `${isRTL ? 'المعدل' : 'GPA'}: ${edu.gpa}`].filter(Boolean).join(' · ')}
        </div>
      )}
      {edu.description && <p className="leading-relaxed text-[#374151]">{edu.description}</p>}
    </div>
  );
}

/** Groups skills by category as plain text lines ("Category: a, b, c") which parse reliably. */
function SkillLines({ skills, isRTL }: { skills: Skill[]; isRTL: boolean }) {
  const groups = new Map<string, string[]>();
  for (const s of skills) {
    const key = s.category?.trim() ?? '';
    groups.set(key, [...(groups.get(key) ?? []), s.name]);
  }
  const hasCategories = groups.size > 1 || !groups.has('');
  if (!hasCategories) return <p className="leading-relaxed text-[#1f2937]">{skills.map((s) => s.name).join(', ')}</p>;
  return (
    <div className="space-y-0.5">
      {[...groups].map(([category, names]) => (
        <p key={category || 'other'} className="leading-relaxed text-[#1f2937]">
          <span className="font-semibold text-[#111827]">{category || (isRTL ? 'أخرى' : 'Other')}: </span>
          {names.join(', ')}
        </p>
      ))}
    </div>
  );
}

export const AtsClassicTemplate = (props: TemplateProps) => <AtsLayout {...props} variant="classic" />;
export const AtsModernTemplate = (props: TemplateProps) => <AtsLayout {...props} variant="modern" />;
export const AtsGraduateTemplate = (props: TemplateProps) => <AtsLayout {...props} variant="graduate" />;
