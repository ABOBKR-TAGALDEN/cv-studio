import { Check } from 'lucide-react';
import type { CVDesign, FontFamilyId, PhotoShape, SpacingScale } from '../../types/cv';
import { FONT_OPTIONS } from '../../data/initialData';
import { TEMPLATE_BY_ID } from '../../../shared/templateCatalog.ts';
import { Checkbox, SectionLabel, Segmented, Select } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';

interface Props {
  design: CVDesign;
  onChange: (patch: Partial<CVDesign>) => void;
}

/** Restrained, print-safe accents; blue first. */
const ACCENTS = [
  { value: '#2563eb', ar: 'أزرق', en: 'Blue' },
  { value: '#0f766e', ar: 'أخضر مزرق', en: 'Teal' },
  { value: '#334155', ar: 'رمادي', en: 'Slate' },
  { value: '#0f172a', ar: 'كحلي', en: 'Navy' },
  { value: '#4338ca', ar: 'نيلي', en: 'Indigo' },
  { value: '#047857', ar: 'أخضر', en: 'Green' },
  { value: '#9f1239', ar: 'عنابي', en: 'Burgundy' },
  { value: '#b45309', ar: 'برونزي', en: 'Bronze' },
];

type HiddenKey = keyof NonNullable<CVDesign['hiddenSections']>;

export function StylePanel({ design, onChange }: Props) {
  const { t, lang } = useLocale();
  const meta = TEMPLATE_BY_ID[design.template];
  const hidden = design.hiddenSections ?? {};

  const scaleOptions: { value: SpacingScale; label: string }[] = [
    { value: 'compact', label: t('مضغوط', 'Compact') },
    { value: 'normal', label: t('عادي', 'Normal') },
    { value: 'relaxed', label: t('مريح', 'Relaxed') },
  ];

  const sections: { key: HiddenKey; label: string }[] = [
    { key: 'summary', label: t('الملخص', 'Summary') },
    { key: 'experience', label: t('الخبرات', 'Experience') },
    { key: 'education', label: t('التعليم', 'Education') },
    { key: 'skills', label: t('المهارات', 'Skills') },
    { key: 'projects', label: t('المشاريع', 'Projects') },
    { key: 'certifications', label: t('الشهادات', 'Certifications') },
    { key: 'languages', label: t('اللغات', 'Languages') },
  ];

  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <div className="space-y-7 px-4 py-5">
        <div>
          <h2 className="text-sm font-semibold text-fg">{t('التنسيق', 'Style')}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">
            {t('إعدادات تنطبق على القالب الحالي:', 'Applies to the current template:')} {meta.name[lang]}
          </p>
        </div>

        <Row label={t('لغة واتجاه السيرة', 'CV language & direction')}>
          <Segmented
            value={design.direction}
            onChange={(direction) => onChange({ direction })}
            options={[
              { value: 'rtl', label: t('عربي (من اليمين)', 'Arabic (RTL)') },
              { value: 'ltr', label: t('إنجليزي (من اليسار)', 'English (LTR)') },
            ]}
            className="w-full"
          />
        </Row>

        <Row label={t('اللون الأساسي', 'Accent color')} hint={meta.id === 'ats-classic' ? t('قالب ATS الكلاسيكي أحادي اللون.', 'ATS Classic is monochrome.') : undefined}>
          <div className="flex flex-wrap items-center gap-2">
            {ACCENTS.map((c) => {
              const selected = design.primaryColor.toLowerCase() === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onChange({ primaryColor: c.value })}
                  title={t(c.ar, c.en)}
                  aria-label={t(c.ar, c.en)}
                  aria-pressed={selected}
                  className={cx(
                    'flex size-7 items-center justify-center rounded-full ring-offset-2 ring-offset-surface transition',
                    selected ? 'ring-2 ring-fg' : 'hover:ring-2 hover:ring-line-strong',
                  )}
                  style={{ backgroundColor: c.value }}
                >
                  {selected && <Check className="size-3.5 text-white" strokeWidth={2.5} aria-hidden />}
                </button>
              );
            })}
            <label className="relative flex h-7 items-center gap-1.5 rounded-md border border-line px-2 text-[11px] text-fg-muted hover:border-line-strong">
              <input
                type="color"
                value={design.primaryColor}
                onChange={(e) => onChange({ primaryColor: e.target.value })}
                className="size-4 cursor-pointer rounded border-0 bg-transparent p-0"
                aria-label={t('لون مخصص', 'Custom color')}
              />
              <span className="font-mono" dir="ltr">
                {design.primaryColor}
              </span>
            </label>
          </div>
        </Row>

        <Row label={t('الخط', 'Typeface')}>
          <Select value={design.fontFamily} onChange={(e) => onChange({ fontFamily: e.target.value as FontFamilyId })}>
            {FONT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>
        </Row>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Row label={t('حجم النص', 'Text size')}>
            <Segmented value={design.fontSize} onChange={(fontSize) => onChange({ fontSize })} options={scaleOptions} className="w-full" />
          </Row>
          <Row label={t('المسافات', 'Spacing')}>
            <Segmented value={design.spacing} onChange={(spacing) => onChange({ spacing })} options={scaleOptions} className="w-full" />
          </Row>
        </div>

        <Row
          label={t('الصورة الشخصية', 'Photo')}
          hint={
            !meta.supportsPhoto
              ? t('هذا القالب لا يعرض الصور لأسباب تتعلق بتوافق ATS.', 'This template never shows a photo, for ATS compatibility.')
              : t('تجنّب الصورة عند التقديم في أمريكا وبريطانيا وكندا وأستراليا.', 'Leave the photo out for US, UK, Canada and Australia applications.')
          }
        >
          <div className="flex flex-wrap items-center gap-3">
            <Checkbox checked={design.showPhoto} onChange={(showPhoto) => onChange({ showPhoto })} label={t('إظهار الصورة', 'Show photo')} />
            {design.showPhoto && meta.supportsPhoto && (
              <>
                <Segmented
                  size="sm"
                  value={design.photoShape}
                  onChange={(photoShape: PhotoShape) => onChange({ photoShape })}
                  options={[
                    { value: 'circle', label: t('دائرة', 'Circle') },
                    { value: 'rounded', label: t('مستدير', 'Rounded') },
                    { value: 'square', label: t('مربع', 'Square') },
                  ]}
                />
                <input
                  type="range"
                  min={70}
                  max={140}
                  step={5}
                  value={design.photoSize}
                  onChange={(e) => onChange({ photoSize: Number(e.target.value) })}
                  aria-label={t('حجم الصورة', 'Photo size')}
                  className="w-28 accent-accent"
                />
              </>
            )}
          </div>
        </Row>

        <Row label={t('الأقسام الظاهرة', 'Visible sections')}>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            {sections.map((s) => (
              <Checkbox
                key={s.key}
                checked={!hidden[s.key]}
                onChange={(visible) => onChange({ hiddenSections: { ...hidden, [s.key]: !visible } })}
                label={s.label}
              />
            ))}
          </div>
        </Row>
      </div>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <SectionLabel>{label}</SectionLabel>
      {children}
      {hint && <p className="text-[11px] text-fg-subtle">{hint}</p>}
    </section>
  );
}
