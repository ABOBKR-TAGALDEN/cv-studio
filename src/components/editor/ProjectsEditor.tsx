import { useState } from 'react';
import { FolderGit2, Plus } from 'lucide-react';
import type { Project } from '../../types/cv';
import { Button, EmptyState, Field, Input, Textarea } from '../ui/primitives';
import { EntryCard } from './EntryCard';
import { moveItem, updateItem } from '../../lib/list';
import { useLocale } from '../../i18n/locale';
import { makeId } from '../../lib/id';

interface Props {
  data: Project[];
  onChange: (data: Project[]) => void;
}

export function ProjectsEditor({ data, onChange }: Props) {
  const { t } = useLocale();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const add = () => {
    const item: Project = { id: makeId('proj'), name: '', description: '', technologies: [], link: '', github: '' };
    onChange([item, ...data]);
    setExpandedId(item.id);
  };

  const patch = (id: string, value: Partial<Project>) => onChange(updateItem(data, id, value));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">
          {t('مهمة لحديثي التخرج والمطورين والمصممين.', 'Especially useful for graduates, engineers and designers.')}
        </p>
        <Button size="sm" variant="primary" icon={Plus} onClick={add}>
          {t('إضافة مشروع', 'Add project')}
        </Button>
      </div>

      {data.length === 0 && <EmptyState icon={FolderGit2} title={t('لا توجد مشاريع بعد', 'No projects yet')} />}

      {data.map((proj, index) => (
        <EntryCard
          key={proj.id}
          title={proj.name}
          subtitle={proj.technologies.join(', ')}
          placeholderTitle={t('مشروع بدون اسم', 'Untitled project')}
          expanded={expandedId === proj.id}
          onToggle={() => setExpandedId(expandedId === proj.id ? null : proj.id)}
          index={index}
          count={data.length}
          onMove={(from, to) => onChange(moveItem(data, from, to))}
          onDelete={() => onChange(data.filter((p) => p.id !== proj.id))}
        >
          <Field label={t('اسم المشروع', 'Project name')} required>
            {(id) => <Input id={id} value={proj.name} onChange={(e) => patch(proj.id, { name: e.target.value })} />}
          </Field>
          <Field label={t('الوصف والنتيجة', 'What it does and the outcome')}>
            {(id) => (
              <Textarea id={id} rows={3} value={proj.description} onChange={(e) => patch(proj.id, { description: e.target.value })} />
            )}
          </Field>
          <Field label={t('التقنيات', 'Technologies')} hint={t('افصل بينها بفاصلة', 'Comma separated')}>
            {(id) => <CommaListInput id={id} value={proj.technologies} onChange={(technologies) => patch(proj.id, { technologies })} />}
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={t('رابط مباشر', 'Live URL')}>
              {(id) => <Input id={id} dir="ltr" value={proj.link ?? ''} onChange={(e) => patch(proj.id, { link: e.target.value })} />}
            </Field>
            <Field label={t('المستودع', 'Repository')}>
              {(id) => <Input id={id} dir="ltr" value={proj.github ?? ''} onChange={(e) => patch(proj.id, { github: e.target.value })} />}
            </Field>
          </div>
        </EntryCard>
      ))}
    </div>
  );
}

const parseList = (text: string) =>
  text
    .split(/[,،]/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Edits a string[] as comma-separated text while keeping the user's in-progress typing (e.g. a trailing comma). */
function CommaListInput({ id, value, onChange }: { id: string; value: string[]; onChange: (value: string[]) => void }) {
  const [text, setText] = useState(value.join(', '));
  const [synced, setSynced] = useState(value);

  // Adopt external changes (assistant edits, undo) that did not originate from this input.
  if (value !== synced) {
    setSynced(value);
    if (parseList(text).join('\u0000') !== value.join('\u0000')) setText(value.join(', '));
  }

  return (
    <Input
      id={id}
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const next = parseList(e.target.value);
        setSynced(next);
        onChange(next);
      }}
    />
  );
}
