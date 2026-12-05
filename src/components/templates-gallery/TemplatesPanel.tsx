import { memo, useMemo, useState } from 'react';
import { Check, Info } from 'lucide-react';
import type { CVData, CVDesign, TemplateId } from '../../types/cv';
import {
  TEMPLATE_CATALOG,
  TEMPLATE_BY_ID,
  recommendTemplates,
  type ApplicationChannel,
  type TemplateCategory,
  type TemplateMeta,
} from '../../../shared/templateCatalog.ts';
import { CVRenderer } from '../templates/CVRenderer';
import { Badge, SectionLabel, Segmented } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';
import { useElementSize } from '../../lib/useElementSize';
import { PAGE_WIDTH_PX } from '../preview/PreviewCanvas';
import { atsLabel } from '../../i18n/format';

interface Props {
  cv: CVData;
  design: CVDesign;
  onSelect: (template: TemplateId) => void;
}

type Filter = 'all' | TemplateCategory;

export function TemplatesPanel({ cv, design, onSelect }: Props) {
  const { t, lang } = useLocale();
  const [filter, setFilter] = useState<Filter>('all');
  const [channel, setChannel] = useState<ApplicationChannel>('online_portal');

  const recommended = useMemo(
    () => recommendTemplates({ jobTitle: cv.personalInfo.jobTitle, experienceCount: cv.experiences.length, channel }).slice(0, 3),
    [cv.personalInfo.jobTitle, cv.experiences.length, channel],
  );

  const visible = TEMPLATE_CATALOG.filter((tpl) => filter === 'all' || tpl.category === filter);

  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <div className="space-y-6 px-4 py-5">
        <div>
          <h2 className="text-sm font-semibold text-fg">{t('القوالب', 'Templates')}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">
            {t('المعاينة تستخدم بيانات سيرتك الحالية.', 'Previews use your current CV content.')}
          </p>
        </div>

        <div className="flex gap-2.5 rounded-lg border border-line bg-surface-2 p-3 text-xs leading-relaxed text-fg-muted">
          <Info className="mt-0.5 size-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden />
          <p>
            {t(
              'معظم الشركات الكبرى تفرز الطلبات عبر أنظمة ATS مثل Workday وTaleo وGreenhouse. عند التقديم عبر بوابة إلكترونية استخدم قالباً بعمود واحد وعناوين قياسية ودون صورة أو أيقونات. احتفظ بالقوالب المصممة للإرسال المباشر إلى شخص، أو للوظائف الإبداعية.',
              'Most large employers screen applications with an ATS such as Workday, Taleo or Greenhouse. When applying through an online portal, use a single-column template with standard headings and no photo or icons. Keep designed templates for CVs that go straight to a person, or for creative roles.',
            )}
          </p>
        </div>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionLabel>{t('موصى به لك', 'Recommended for you')}</SectionLabel>
            <Segmented
              size="sm"
              value={channel}
              onChange={setChannel}
              ariaLabel={t('طريقة التقديم', 'How you apply')}
              options={[
                { value: 'online_portal', label: t('بوابة إلكترونية', 'Online portal') },
                { value: 'direct_to_recruiter', label: t('إرسال مباشر', 'Direct / email') },
              ]}
            />
          </div>
          <ol className="space-y-1.5">
            {recommended.map((rec, i) => {
              const meta = TEMPLATE_BY_ID[rec.id];
              const selected = design.template === rec.id;
              return (
                <li key={rec.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(rec.id)}
                    className={cx(
                      'flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-start transition-colors',
                      selected ? 'border-accent bg-accent-soft/60' : 'border-line bg-surface hover:border-line-strong',
                    )}
                  >
                    <span className="mt-px font-mono text-[11px] text-fg-subtle">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-fg">{meta.name[lang]}</span>
                        <AtsBadge meta={meta} />
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-fg-muted">{rec.reason[lang]}</span>
                    </span>
                    {selected && <Check className="mt-0.5 size-4 text-accent" aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ol>
          {!cv.personalInfo.jobTitle && (
            <p className="text-[11px] text-fg-subtle">
              {t('أضف المسمى الوظيفي المستهدف لتوصيات أدق.', 'Add a target job title for sharper recommendations.')}
            </p>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <SectionLabel>{t('كل القوالب', 'All templates')}</SectionLabel>
            <Segmented
              size="sm"
              value={filter}
              onChange={setFilter}
              ariaLabel={t('تصفية', 'Filter')}
              options={[
                { value: 'all', label: t('الكل', 'All') },
                { value: 'ats', label: 'ATS' },
                { value: 'professional', label: t('احترافي', 'Professional') },
                { value: 'technical', label: t('تقني', 'Technical') },
                { value: 'creative', label: t('إبداعي', 'Creative') },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {visible.map((meta) => (
              <TemplateCard key={meta.id} meta={meta} cv={cv} design={design} selected={design.template === meta.id} onSelect={onSelect} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function AtsBadge({ meta }: { meta: TemplateMeta }) {
  const { lang } = useLocale();
  return <Badge tone={meta.ats === 'high' ? 'success' : meta.ats === 'medium' ? 'warning' : 'neutral'}>{atsLabel(meta.ats, lang)}</Badge>;
}

const TemplateCard = memo(function TemplateCard({
  meta,
  cv,
  design,
  selected,
  onSelect,
}: {
  meta: TemplateMeta;
  cv: CVData;
  design: CVDesign;
  selected: boolean;
  onSelect: (id: TemplateId) => void;
}) {
  const { lang } = useLocale();
  const previewDesign = useMemo(() => ({ ...design, template: meta.id }), [design, meta.id]);
  const [frameRef, frame] = useElementSize<HTMLDivElement>();
  const scale = frame.width ? frame.width / PAGE_WIDTH_PX : 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(meta.id)}
      aria-pressed={selected}
      className={cx(
        'group flex flex-col overflow-hidden rounded-lg border bg-surface text-start transition-colors',
        selected ? 'border-accent ring-2 ring-accent/20' : 'border-line hover:border-line-strong',
      )}
    >
      <div ref={frameRef} className="relative aspect-[210/297] w-full overflow-hidden border-b border-line bg-white" dir="ltr">
        {scale > 0 && (
          <div
            className="pointer-events-none absolute top-0 left-0 origin-top-left"
            style={{ width: PAGE_WIDTH_PX, transform: `scale(${scale})` }}
            aria-hidden
          >
            <CVRenderer data={cv} design={previewDesign} />
          </div>
        )}
        {selected && (
          <span className="absolute top-2 right-2 flex size-5 items-center justify-center rounded-full bg-accent text-white">
            <Check className="size-3" strokeWidth={2.5} aria-hidden />
          </span>
        )}
      </div>
      <div className="space-y-1 p-2.5">
        <div className="flex items-center justify-between gap-1.5">
          <span className="truncate text-xs font-medium text-fg">{meta.name[lang]}</span>
          <AtsBadge meta={meta} />
        </div>
        <p className="line-clamp-2 text-[11px] leading-snug text-fg-subtle">{meta.bestFor[lang]}</p>
      </div>
    </button>
  );
});
