import { Plus, X } from 'lucide-react';
import type { Certification, CustomSectionItem, LanguageItem } from '../../types/cv';
import { Button, IconButton, Input, SectionLabel, Textarea } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { makeId } from '../../lib/id';
import { updateItem } from '../../lib/list';

interface Props {
  certifications: Certification[];
  languages: LanguageItem[];
  customSections: CustomSectionItem[];
  onCertificationsChange: (value: Certification[]) => void;
  onLanguagesChange: (value: LanguageItem[]) => void;
  onCustomSectionsChange: (value: CustomSectionItem[]) => void;
}

export function ExtrasEditor({
  certifications,
  languages,
  customSections,
  onCertificationsChange,
  onLanguagesChange,
  onCustomSectionsChange,
}: Props) {
  const { t } = useLocale();

  return (
    <div className="space-y-7">
      <section className="space-y-2.5">
        <Header
          title={t('الشهادات', 'Certifications')}
          action={t('إضافة شهادة', 'Add')}
          onAdd={() => onCertificationsChange([...certifications, { id: makeId('cert'), name: '', issuer: '', date: '', link: '' }])}
        />
        {certifications.map((c) => (
          <div key={c.id} className="flex items-start gap-1.5">
            <div className="grid flex-1 grid-cols-1 gap-1.5 sm:grid-cols-[1fr_10rem_5rem]">
              <Input
                aria-label={t('اسم الشهادة', 'Certificate name')}
                placeholder={t('اسم الشهادة', 'Certificate')}
                value={c.name}
                onChange={(e) => onCertificationsChange(updateItem(certifications, c.id, { name: e.target.value }))}
              />
              <Input
                aria-label={t('الجهة المانحة', 'Issuer')}
                placeholder={t('الجهة المانحة', 'Issuer')}
                value={c.issuer}
                onChange={(e) => onCertificationsChange(updateItem(certifications, c.id, { issuer: e.target.value }))}
              />
              <Input
                aria-label={t('السنة', 'Year')}
                placeholder={t('السنة', 'Year')}
                value={c.date}
                onChange={(e) => onCertificationsChange(updateItem(certifications, c.id, { date: e.target.value }))}
              />
            </div>
            <IconButton icon={X} label={t('حذف', 'Remove')} onClick={() => onCertificationsChange(certifications.filter((x) => x.id !== c.id))} />
          </div>
        ))}
        {certifications.length === 0 && <Empty text={t('لا توجد شهادات.', 'No certifications.')} />}
      </section>

      <section className="space-y-2.5">
        <Header
          title={t('اللغات', 'Languages')}
          action={t('إضافة لغة', 'Add')}
          onAdd={() => onLanguagesChange([...languages, { id: makeId('lang'), name: '', level: '' }])}
        />
        {languages.map((l) => (
          <div key={l.id} className="flex items-start gap-1.5">
            <div className="grid flex-1 grid-cols-2 gap-1.5">
              <Input
                aria-label={t('اللغة', 'Language')}
                placeholder={t('اللغة', 'Language')}
                value={l.name}
                onChange={(e) => onLanguagesChange(updateItem(languages, l.id, { name: e.target.value }))}
              />
              <Input
                aria-label={t('المستوى', 'Level')}
                placeholder={t('اللغة الأم، طلاقة (C1)…', 'Native, Fluent (C1)…')}
                value={l.level}
                onChange={(e) => onLanguagesChange(updateItem(languages, l.id, { level: e.target.value }))}
              />
            </div>
            <IconButton icon={X} label={t('حذف', 'Remove')} onClick={() => onLanguagesChange(languages.filter((x) => x.id !== l.id))} />
          </div>
        ))}
        {languages.length === 0 && <Empty text={t('لا توجد لغات.', 'No languages.')} />}
      </section>

      <section className="space-y-2.5">
        <Header
          title={t('أقسام إضافية', 'Custom sections')}
          action={t('إضافة قسم', 'Add')}
          onAdd={() => onCustomSectionsChange([...customSections, { id: makeId('sec'), title: '', content: '' }])}
        />
        <p className="text-[11px] text-fg-subtle">
          {t('مثل: العمل التطوعي، الجوائز، المنشورات.', 'For example: Volunteering, Awards, Publications.')}
        </p>
        {customSections.map((s) => (
          <div key={s.id} className="space-y-1.5 rounded-lg border border-line bg-surface p-2.5">
            <div className="flex items-center gap-1.5">
              <Input
                aria-label={t('عنوان القسم', 'Section title')}
                placeholder={t('عنوان القسم', 'Section title')}
                value={s.title}
                onChange={(e) => onCustomSectionsChange(updateItem(customSections, s.id, { title: e.target.value }))}
                className="font-medium"
              />
              <IconButton icon={X} label={t('حذف', 'Remove')} onClick={() => onCustomSectionsChange(customSections.filter((x) => x.id !== s.id))} />
            </div>
            <Textarea
              aria-label={t('محتوى القسم', 'Section content')}
              rows={3}
              value={s.content}
              onChange={(e) => onCustomSectionsChange(updateItem(customSections, s.id, { content: e.target.value }))}
            />
          </div>
        ))}
      </section>
    </div>
  );
}

function Header({ title, action, onAdd }: { title: string; action: string; onAdd: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <SectionLabel>{title}</SectionLabel>
      <Button size="sm" variant="ghost" icon={Plus} onClick={onAdd}>
        {action}
      </Button>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-xs text-fg-subtle">{text}</p>;
}
