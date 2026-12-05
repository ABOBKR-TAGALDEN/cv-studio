import { useState } from 'react';
import { GraduationCap, Plus } from 'lucide-react';
import type { Education } from '../../types/cv';
import { Button, Checkbox, EmptyState, Field, Input, Textarea } from '../ui/primitives';
import { EntryCard } from './EntryCard';
import { moveItem, updateItem } from '../../lib/list';
import { useLocale } from '../../i18n/locale';
import { makeId } from '../../lib/id';

interface Props {
  data: Education[];
  onChange: (data: Education[]) => void;
}

export function EducationEditor({ data, onChange }: Props) {
  const { t } = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(data[0]?.id ?? null);

  const add = () => {
    const item: Education = {
      id: makeId('edu'),
      degree: '',
      field: '',
      institution: '',
      location: '',
      startDate: '',
      endDate: '',
      current: false,
      gpa: '',
      description: '',
    };
    onChange([item, ...data]);
    setExpandedId(item.id);
  };

  const patch = (id: string, value: Partial<Education>) => onChange(updateItem(data, id, value));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">{t('ابدأ بأعلى مؤهل.', 'Start with your highest degree.')}</p>
        <Button size="sm" variant="primary" icon={Plus} onClick={add}>
          {t('إضافة مؤهل', 'Add education')}
        </Button>
      </div>

      {data.length === 0 && <EmptyState icon={GraduationCap} title={t('لا يوجد تعليم بعد', 'No education yet')} />}

      {data.map((edu, index) => (
        <EntryCard
          key={edu.id}
          title={[edu.degree, edu.field].filter(Boolean).join(' · ')}
          subtitle={[edu.institution, [edu.startDate, edu.current ? t('حتى الآن', 'Present') : edu.endDate].filter(Boolean).join(' – ')]
            .filter(Boolean)
            .join(' · ')}
          placeholderTitle={t('مؤهل بدون عنوان', 'Untitled degree')}
          expanded={expandedId === edu.id}
          onToggle={() => setExpandedId(expandedId === edu.id ? null : edu.id)}
          index={index}
          count={data.length}
          onMove={(from, to) => onChange(moveItem(data, from, to))}
          onDelete={() => onChange(data.filter((e) => e.id !== edu.id))}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={t('الدرجة', 'Degree')} required>
              {(id) => <Input id={id} value={edu.degree} onChange={(e) => patch(edu.id, { degree: e.target.value })} />}
            </Field>
            <Field label={t('التخصص', 'Field of study')}>
              {(id) => <Input id={id} value={edu.field} onChange={(e) => patch(edu.id, { field: e.target.value })} />}
            </Field>
            <Field label={t('الجامعة / المؤسسة', 'Institution')} required>
              {(id) => <Input id={id} value={edu.institution} onChange={(e) => patch(edu.id, { institution: e.target.value })} />}
            </Field>
            <Field label={t('المدينة', 'Location')}>
              {(id) => <Input id={id} value={edu.location} onChange={(e) => patch(edu.id, { location: e.target.value })} />}
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label={t('من', 'Start')}>
                {(id) => <Input id={id} value={edu.startDate} onChange={(e) => patch(edu.id, { startDate: e.target.value })} />}
              </Field>
              <Field label={t('إلى', 'End')}>
                {(id) => (
                  <Input
                    id={id}
                    value={edu.current ? t('حتى الآن', 'Present') : edu.endDate}
                    disabled={edu.current}
                    onChange={(e) => patch(edu.id, { endDate: e.target.value })}
                  />
                )}
              </Field>
            </div>
            <Field label={t('المعدل / مرتبة الشرف', 'GPA / honors')}>
              {(id) => <Input id={id} value={edu.gpa ?? ''} onChange={(e) => patch(edu.id, { gpa: e.target.value })} />}
            </Field>
          </div>
          <Checkbox checked={edu.current} onChange={(current) => patch(edu.id, { current })} label={t('ما زلت أدرس', 'Currently studying')} />
          <Field label={t('مواد أو مشروع تخرج (اختياري)', 'Coursework or thesis (optional)')}>
            {(id) => (
              <Textarea id={id} rows={2} value={edu.description ?? ''} onChange={(e) => patch(edu.id, { description: e.target.value })} />
            )}
          </Field>
        </EntryCard>
      ))}
    </div>
  );
}
