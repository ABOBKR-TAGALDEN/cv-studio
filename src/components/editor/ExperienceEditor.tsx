import { useState } from 'react';
import { Briefcase, ListPlus, MessageSquareText, Plus, X } from 'lucide-react';
import type { Experience } from '../../types/cv';
import { Button, Checkbox, EmptyState, Field, IconButton, Input, Textarea } from '../ui/primitives';
import { EntryCard } from './EntryCard';
import { moveItem, updateItem } from '../../lib/list';
import { useLocale } from '../../i18n/locale';
import { makeId } from '../../lib/id';
import { ACHIEVEMENT_PRESETS } from './presets';

interface Props {
  data: Experience[];
  onChange: (data: Experience[]) => void;
  cvDirection: 'rtl' | 'ltr';
  onAskAssistant: (prompt: string) => void;
}

export function ExperienceEditor({ data, onChange, cvDirection, onAskAssistant }: Props) {
  const { t } = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id ?? null);
  const [presetsFor, setPresetsFor] = useState<string | null>(null);

  const add = () => {
    const item: Experience = {
      id: makeId('exp'),
      role: '',
      company: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      description: '',
      achievements: [''],
    };
    onChange([item, ...data]);
    setExpandedId(item.id);
  };

  const patch = (id: string, value: Partial<Experience>) => onChange(updateItem(data, id, value));

  const setBullet = (exp: Experience, index: number, value: string) =>
    patch(exp.id, { achievements: exp.achievements.map((b, i) => (i === index ? value : b)) });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">
          {t('الأحدث أولاً. ركّز على النتائج القابلة للقياس.', 'Most recent first. Lead with measurable results.')}
        </p>
        <Button size="sm" variant="primary" icon={Plus} onClick={add}>
          {t('إضافة خبرة', 'Add role')}
        </Button>
      </div>

      {data.length === 0 && (
        <EmptyState
          icon={Briefcase}
          title={t('لا توجد خبرات بعد', 'No experience yet')}
          description={t('أضف أحدث وظيفة لك، أو اطلب من المساعد استيرادها من سيرتك القديمة.', 'Add your latest role, or ask the assistant to import it from your old CV.')}
        />
      )}

      {data.map((exp, index) => (
        <EntryCard
          key={exp.id}
          title={exp.role}
          subtitle={[exp.company, [exp.startDate, exp.current ? t('حتى الآن', 'Present') : exp.endDate].filter(Boolean).join(' – ')]
            .filter(Boolean)
            .join(' · ')}
          placeholderTitle={t('وظيفة بدون عنوان', 'Untitled role')}
          expanded={expandedId === exp.id}
          onToggle={() => setExpandedId(expandedId === exp.id ? null : exp.id)}
          index={index}
          count={data.length}
          onMove={(from, to) => onChange(moveItem(data, from, to))}
          onDelete={() => onChange(data.filter((e) => e.id !== exp.id))}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={t('المسمى الوظيفي', 'Job title')} required>
              {(id) => <Input id={id} value={exp.role} onChange={(e) => patch(exp.id, { role: e.target.value })} />}
            </Field>
            <Field label={t('الشركة', 'Company')} required>
              {(id) => <Input id={id} value={exp.company} onChange={(e) => patch(exp.id, { company: e.target.value })} />}
            </Field>
            <Field label={t('الموقع', 'Location')}>
              {(id) => <Input id={id} value={exp.location} onChange={(e) => patch(exp.id, { location: e.target.value })} />}
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('من', 'Start')}>
                {(id) => (
                  <Input id={id} value={exp.startDate} placeholder="MM/YYYY" onChange={(e) => patch(exp.id, { startDate: e.target.value })} />
                )}
              </Field>
              <Field label={t('إلى', 'End')}>
                {(id) => (
                  <Input
                    id={id}
                    value={exp.current ? t('حتى الآن', 'Present') : exp.endDate}
                    disabled={exp.current}
                    placeholder="MM/YYYY"
                    onChange={(e) => patch(exp.id, { endDate: e.target.value })}
                  />
                )}
              </Field>
            </div>
          </div>
          <Checkbox
            checked={exp.current}
            onChange={(current) => patch(exp.id, { current, endDate: current ? '' : exp.endDate })}
            label={t('أعمل هنا حالياً', 'I currently work here')}
          />
          <Field label={t('نطاق الدور (سطر واحد)', 'Role scope (one line)')}>
            {(id) => (
              <Textarea id={id} rows={2} value={exp.description} onChange={(e) => patch(exp.id, { description: e.target.value })} />
            )}
          </Field>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-fg-muted">{t('الإنجازات', 'Achievements')}</span>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  icon={MessageSquareText}
                  onClick={() =>
                    onAskAssistant(
                      t(
                        `حسّن نقاط الإنجاز لوظيفة "${exp.role}" في "${exp.company}". اسألني عن الأرقام الناقصة ولا تختلقها.`,
                        `Improve the achievement bullets for "${exp.role}" at "${exp.company}". Ask me for missing numbers instead of inventing them.`,
                      ),
                    )
                  }
                >
                  {t('تحسين', 'Improve')}
                </Button>
                {cvDirection === 'rtl' && (
                  <Button size="sm" variant="ghost" icon={ListPlus} onClick={() => setPresetsFor(presetsFor === exp.id ? null : exp.id)}>
                    {t('أمثلة', 'Examples')}
                  </Button>
                )}
              </div>
            </div>

            {presetsFor === exp.id && (
              <div className="max-h-56 space-y-3 overflow-y-auto rounded-md border border-line bg-surface-2 p-2.5 scrollbar-thin">
                {ACHIEVEMENT_PRESETS.map((group) => (
                  <div key={group.category} className="space-y-1">
                    <p className="text-[11px] font-medium text-fg-subtle">{group.category}</p>
                    {group.items.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          const bullets = exp.achievements.filter(Boolean);
                          patch(exp.id, { achievements: [...bullets, item] });
                        }}
                        className="block w-full rounded px-2 py-1 text-start text-xs text-fg-muted hover:bg-surface hover:text-fg"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}

            <ul className="space-y-1.5">
              {exp.achievements.map((bullet, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="mt-3.5 size-1 shrink-0 rounded-full bg-fg-subtle" aria-hidden />
                  <Textarea
                    rows={1}
                    value={bullet}
                    aria-label={`${t('إنجاز', 'Achievement')} ${i + 1}`}
                    placeholder={t('فعل قوي + ماذا فعلت + النتيجة بالأرقام', 'Action verb + what you did + measurable result')}
                    onChange={(e) => setBullet(exp, i, e.target.value)}
                    className="min-h-8 flex-1 resize-none py-1.5 [field-sizing:content]"
                  />
                  <IconButton
                    icon={X}
                    size="sm"
                    label={t('حذف', 'Remove')}
                    onClick={() => patch(exp.id, { achievements: exp.achievements.filter((_, j) => j !== i) })}
                  />
                </li>
              ))}
            </ul>
            <Button size="sm" variant="ghost" icon={Plus} onClick={() => patch(exp.id, { achievements: [...exp.achievements, ''] })}>
              {t('إضافة نقطة', 'Add bullet')}
            </Button>
          </div>
        </EntryCard>
      ))}
    </div>
  );
}
