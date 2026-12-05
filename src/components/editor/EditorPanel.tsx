import type { CVData, CVDesign } from '../../types/cv';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';
import { PersonalInfoEditor } from './PersonalInfoEditor';
import { ExperienceEditor } from './ExperienceEditor';
import { EducationEditor } from './EducationEditor';
import { SkillsEditor } from './SkillsEditor';
import { ProjectsEditor } from './ProjectsEditor';
import { ExtrasEditor } from './ExtrasEditor';

export type EditorSection = 'personal' | 'experience' | 'education' | 'skills' | 'projects' | 'extra';

interface Props {
  cv: CVData;
  design: CVDesign;
  section: EditorSection;
  onSectionChange: (section: EditorSection) => void;
  onChange: (recipe: (cv: CVData) => CVData) => void;
  onAskAssistant: (prompt: string) => void;
}

export function EditorPanel({ cv, design, section, onSectionChange, onChange, onAskAssistant }: Props) {
  const { t } = useLocale();

  const sections: { id: EditorSection; label: string; count?: number }[] = [
    { id: 'personal', label: t('الملف', 'Profile') },
    { id: 'experience', label: t('الخبرات', 'Experience'), count: cv.experiences.length },
    { id: 'education', label: t('التعليم', 'Education'), count: cv.education.length },
    { id: 'skills', label: t('المهارات', 'Skills'), count: cv.skills.length },
    { id: 'projects', label: t('المشاريع', 'Projects'), count: cv.projects.length },
    { id: 'extra', label: t('المزيد', 'More') },
  ];

  const set =
    <K extends keyof CVData>(key: K) =>
    (value: CVData[K]) =>
      onChange((current) => ({ ...current, [key]: value }));

  return (
    <div className="flex h-full min-h-0 flex-col">
      <nav
        aria-label={t('أقسام السيرة', 'CV sections')}
        className="scrollbar-none flex h-11 shrink-0 items-end gap-4 overflow-x-auto border-b border-line px-4"
      >
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSectionChange(s.id)}
            aria-current={section === s.id ? 'page' : undefined}
            className={cx(
              '-mb-px flex h-full items-center gap-1.5 border-b-2 text-[13px] whitespace-nowrap transition-colors',
              section === s.id ? 'border-accent font-medium text-fg' : 'border-transparent text-fg-muted hover:text-fg',
            )}
          >
            {s.label}
            {s.count !== undefined && s.count > 0 && (
              <span className="font-mono text-[10px] text-fg-subtle">{s.count}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 py-5">
        {section === 'personal' && (
          <PersonalInfoEditor
            data={cv.personalInfo}
            onChange={set('personalInfo')}
            cvDirection={design.direction}
            onAskAssistant={onAskAssistant}
          />
        )}
        {section === 'experience' && (
          <ExperienceEditor
            data={cv.experiences}
            onChange={set('experiences')}
            cvDirection={design.direction}
            onAskAssistant={onAskAssistant}
          />
        )}
        {section === 'education' && <EducationEditor data={cv.education} onChange={set('education')} />}
        {section === 'skills' && <SkillsEditor data={cv.skills} onChange={set('skills')} />}
        {section === 'projects' && <ProjectsEditor data={cv.projects} onChange={set('projects')} />}
        {section === 'extra' && (
          <ExtrasEditor
            certifications={cv.certifications}
            languages={cv.languages}
            customSections={cv.customSections}
            onCertificationsChange={set('certifications')}
            onLanguagesChange={set('languages')}
            onCustomSectionsChange={set('customSections')}
          />
        )}
      </div>
    </div>
  );
}
