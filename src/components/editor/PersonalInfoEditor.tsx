import { useRef } from 'react';
import { Globe, ImagePlus, Mail, MapPin, Phone, Trash2, User, MessageSquareText } from 'lucide-react';
import type { PersonalInfo } from '../../types/cv';
import { SUMMARY_SUGGESTIONS } from '../../data/initialData';
import { Button, Field, Input, SectionLabel, Textarea } from '../ui/primitives';
import { LinkedinIcon, GithubIcon } from '../icons/SocialIcons';
import { useLocale } from '../../i18n/locale';
import { useToast } from '../ui/useToast';

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
  cvDirection: 'rtl' | 'ltr';
  onAskAssistant: (prompt: string) => void;
}

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function PersonalInfoEditor({ data, onChange, cvDirection, onAskAssistant }: Props) {
  const { t } = useLocale();
  const notify = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const set = (field: keyof PersonalInfo) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    onChange({ ...data, [field]: e.target.value });

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify(t('الملف المختار ليس صورة.', 'The selected file is not an image.'), 'error');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      notify(t('حجم الصورة أكبر من 2 ميغابايت.', 'Image is larger than 2 MB.'), 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' && onChange({ ...data, avatarUrl: reader.result });
    reader.readAsDataURL(file);
  };

  const words = data.summary.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <section className="flex items-center gap-4">
        <div className="size-16 shrink-0 overflow-hidden rounded-full border border-line bg-surface-2">
          {data.avatarUrl ? (
            <img src={data.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            <User className="m-auto mt-4 size-7 text-fg-subtle" strokeWidth={1.5} aria-hidden />
          )}
        </div>
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" icon={ImagePlus} onClick={() => fileRef.current?.click()}>
              {data.avatarUrl ? t('تغيير الصورة', 'Change photo') : t('إضافة صورة', 'Add photo')}
            </Button>
            {data.avatarUrl && (
              <Button size="sm" variant="danger" icon={Trash2} onClick={() => onChange({ ...data, avatarUrl: '' })}>
                {t('إزالة', 'Remove')}
              </Button>
            )}
          </div>
          <p className="text-[11px] text-fg-subtle">
            {t('PNG أو JPG حتى 2MB. لا تظهر الصورة في قوالب ATS.', 'PNG or JPG up to 2 MB. Photos are hidden in ATS templates.')}
          </p>
        </div>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={onPhoto} />
      </section>

      <section className="space-y-3">
        <SectionLabel>{t('البيانات الأساسية', 'Basics')}</SectionLabel>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t('الاسم الكامل', 'Full name')} required>
            {(id) => <Input id={id} value={data.fullName} onChange={set('fullName')} autoComplete="name" />}
          </Field>
          <Field label={t('المسمى الوظيفي المستهدف', 'Target job title')} required>
            {(id) => <Input id={id} value={data.jobTitle} onChange={set('jobTitle')} autoComplete="organization-title" />}
          </Field>
          <Field label={t('البريد الإلكتروني', 'Email')} required>
            {(id) => <Input id={id} type="email" icon={Mail} value={data.email} onChange={set('email')} autoComplete="email" />}
          </Field>
          <Field label={t('الهاتف', 'Phone')} required>
            {(id) => <Input id={id} type="tel" icon={Phone} value={data.phone} onChange={set('phone')} autoComplete="tel" />}
          </Field>
          <Field label={t('المدينة والدولة', 'City, country')} required className="sm:col-span-2">
            {(id) => <Input id={id} icon={MapPin} value={data.location} onChange={set('location')} />}
          </Field>
        </div>
      </section>

      <section className="space-y-3">
        <SectionLabel>{t('الروابط', 'Links')}</SectionLabel>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="LinkedIn">
            {(id) => (
              <Input id={id} icon={LinkedinIcon} value={data.linkedin ?? ''} onChange={set('linkedin')} placeholder="linkedin.com/in/…" />
            )}
          </Field>
          <Field label="GitHub">
            {(id) => <Input id={id} icon={GithubIcon} value={data.github ?? ''} onChange={set('github')} placeholder="github.com/…" />}
          </Field>
          <Field label={t('الموقع الشخصي / معرض الأعمال', 'Website / portfolio')} className="sm:col-span-2">
            {(id) => <Input id={id} icon={Globe} value={data.website ?? ''} onChange={set('website')} placeholder="https://" />}
          </Field>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <SectionLabel>{t('الملخص المهني', 'Professional summary')}</SectionLabel>
          <Button
            size="sm"
            variant="ghost"
            icon={MessageSquareText}
            onClick={() =>
              onAskAssistant(
                t(
                  'أعد كتابة ملخصي المهني ليكون أقوى وأكثر توافقاً مع ATS (3-5 جمل) بدون اختلاق معلومات.',
                  'Rewrite my professional summary to be stronger and ATS-friendly (3-5 sentences) without inventing facts.',
                ),
              )
            }
          >
            {t('تحسين بالمساعد', 'Improve with assistant')}
          </Button>
        </div>
        <Field
          label={t('نبذة من 3 إلى 5 جمل', '3–5 sentences')}
          hint={
            <span className={words > 0 && (words < 25 || words > 110) ? 'text-warning' : undefined}>
              {words} {t('كلمة · المستحسن 40–90', 'words · aim for 40–90')}
            </span>
          }
        >
          {(id) => <Textarea id={id} rows={5} value={data.summary} onChange={set('summary')} />}
        </Field>
        {cvDirection === 'rtl' && (
          <div className="flex flex-wrap gap-1.5">
            <span className="text-[11px] text-fg-subtle">{t('أمثلة جاهزة:', 'Examples:')}</span>
            {SUMMARY_SUGGESTIONS.map((s) => (
              <button
                key={s.role}
                type="button"
                onClick={() => onChange({ ...data, summary: s.text })}
                className="rounded border border-line px-1.5 py-0.5 text-[11px] text-fg-muted hover:border-line-strong hover:text-fg"
              >
                {s.role}
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
