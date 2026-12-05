import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { Skill } from '../../types/cv';
import { Button, Input, SectionLabel } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { makeId } from '../../lib/id';
import { cx } from '../../lib/cx';

interface Props {
  data: Skill[];
  onChange: (data: Skill[]) => void;
}

const COMMON_SKILLS = [
  'TypeScript', 'JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'PostgreSQL', 'Docker', 'AWS', 'Git',
  'REST APIs', 'Agile / Scrum', 'Figma', 'Excel', 'Power BI', 'Project Management',
  'حل المشكلات', 'التواصل الفعال', 'العمل الجماعي', 'إدارة الوقت', 'القيادة',
];

export function SkillsEditor({ data, onChange }: Props) {
  const { t } = useLocale();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');

  const exists = (value: string) => data.some((s) => s.name.toLowerCase() === value.trim().toLowerCase());

  const add = (value = name, cat = category) => {
    const trimmed = value.trim();
    if (!trimmed || exists(trimmed)) return;
    onChange([...data, { id: makeId('skill'), name: trimmed, level: 4, category: cat.trim() || undefined }]);
    setName('');
  };

  const patch = (id: string, value: Partial<Skill>) => onChange(data.map((s) => (s.id === id ? { ...s, ...value } : s)));

  const categories = [...new Set(data.map((s) => s.category?.trim()).filter(Boolean))] as string[];

  return (
    <div className="space-y-5">
      <form
        className="flex flex-col gap-2 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <div className="flex-1">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('اسم المهارة، مثل: SQL', 'Skill, e.g. SQL')}
            aria-label={t('اسم المهارة', 'Skill name')}
          />
        </div>
        <div className="sm:w-40">
          <Input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder={t('الفئة (اختياري)', 'Group (optional)')}
            aria-label={t('الفئة', 'Group')}
            list="skill-categories"
          />
          <datalist id="skill-categories">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <Button type="submit" variant="primary" icon={Plus} disabled={!name.trim()}>
          {t('إضافة', 'Add')}
        </Button>
      </form>

      <p className="text-[11px] leading-relaxed text-fg-subtle">
        {t(
          'استخدم نفس الكلمات الواردة في إعلان الوظيفة. قوالب ATS تعرض المهارات كنص مجمّع حسب الفئة؛ مستوى الإتقان يظهر في القوالب المصممة فقط.',
          'Use the exact wording from the job posting. ATS templates list skills as text grouped by category; proficiency only shows in designed templates.',
        )}
      </p>

      <div className="space-y-2">
        <SectionLabel>
          {t('المهارات', 'Skills')} <span className="font-mono text-fg-subtle">({data.length})</span>
        </SectionLabel>
        {data.length === 0 ? (
          <p className="py-3 text-xs text-fg-subtle">{t('لم تُضف أي مهارة بعد.', 'No skills yet.')}</p>
        ) : (
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {data.map((skill) => (
              <li key={skill.id} className="flex items-center gap-2 px-3 py-1.5">
                <span dir="auto" className="min-w-0 flex-1 truncate text-[13px] text-fg">
                  {skill.name}
                </span>
                {skill.category && (
                  <span dir="auto" className="hidden max-w-28 truncate text-[11px] text-fg-subtle sm:block">
                    {skill.category}
                  </span>
                )}
                <LevelPicker value={skill.level} onChange={(level) => patch(skill.id, { level })} />
                <button
                  type="button"
                  onClick={() => onChange(data.filter((s) => s.id !== skill.id))}
                  className="rounded p-1 text-fg-subtle hover:bg-surface-2 hover:text-danger"
                  aria-label={t(`حذف ${skill.name}`, `Remove ${skill.name}`)}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-2">
        <SectionLabel>{t('اقتراحات', 'Suggestions')}</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {COMMON_SKILLS.filter((s) => !exists(s)).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s, '')}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-xs text-fg-muted hover:border-line-strong hover:text-fg"
            >
              <Plus className="size-3" aria-hidden />
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function LevelPicker({ value, onChange }: { value: number; onChange: (level: number) => void }) {
  const { t } = useLocale();
  return (
    <div className="flex items-center gap-0.5" role="radiogroup" aria-label={t('مستوى الإتقان', 'Proficiency')} dir="ltr">
      {[1, 2, 3, 4, 5].map((level) => (
        <button
          key={level}
          type="button"
          role="radio"
          aria-checked={value === level}
          aria-label={`${level}/5`}
          onClick={() => onChange(level)}
          className="p-0.5"
        >
          <span className={cx('block h-3 w-1.5 rounded-sm transition-colors', level <= value ? 'bg-accent' : 'bg-surface-3')} />
        </button>
      ))}
    </div>
  );
}
