import { AlertTriangle, ArrowRight, CheckCircle2, Circle, MessageSquareText } from 'lucide-react';
import type { CVDesign, TemplateId } from '../../types/cv';
import { scoreTone, type CVScoreResult } from '../../utils/scoreCalculator';
import { TEMPLATE_BY_ID } from '../../../shared/templateCatalog.ts';
import { Button, SectionLabel } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';
import type { EditorSection } from '../editor/EditorPanel';

interface Props {
  result: CVScoreResult;
  design: CVDesign;
  onFix: (section: EditorSection) => void;
  onSwitchTemplate: (template: TemplateId) => void;
  onAskAssistant: (prompt: string) => void;
}

const toneText = { success: 'text-success', accent: 'text-accent', warning: 'text-warning', danger: 'text-danger' } as const;
const toneStroke = { success: 'stroke-success', accent: 'stroke-accent', warning: 'stroke-warning', danger: 'stroke-danger' } as const;

export function ReviewPanel({ result, design, onFix, onSwitchTemplate, onAskAssistant }: Props) {
  const { t, lang } = useLocale();
  const tone = scoreTone(result.score);
  const meta = TEMPLATE_BY_ID[design.template];
  const radius = 26;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <div className="space-y-6 px-4 py-5">
        <div>
          <h2 className="text-sm font-semibold text-fg">{t('فحص ATS', 'ATS check')}</h2>
          <p className="mt-0.5 text-xs text-fg-muted">
            {t('فحص محلي لاكتمال السيرة وبنيتها. يتحدث تلقائياً مع كل تعديل.', 'Local completeness and structure checks. Updates as you edit.')}
          </p>
        </div>

        <div className="flex items-center gap-4 rounded-lg border border-line bg-surface p-4">
          <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90" aria-hidden>
            <circle cx="32" cy="32" r={radius} fill="none" strokeWidth="5" className="stroke-surface-3" />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              className={cx('transition-[stroke-dashoffset] duration-500', toneStroke[tone])}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - result.score / 100)}
            />
          </svg>
          <div>
            <p className={cx('font-mono text-2xl font-semibold', toneText[tone])}>
              {result.score}
              <span className="text-sm text-fg-subtle">/100</span>
            </p>
            <p className="text-xs font-medium text-fg">{lang === 'ar' ? result.ratingAr : result.ratingEn}</p>
          </div>
        </div>

        {meta.ats !== 'high' && (
          <div className="rounded-lg border border-warning/30 bg-warning/5 p-3">
            <div className="flex gap-2.5">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" strokeWidth={1.75} aria-hidden />
              <div className="space-y-2">
                <p className="text-xs font-medium text-fg">
                  {t(`قالب "${meta.name.ar}" توافقه مع ATS ${meta.ats === 'medium' ? 'متوسط' : 'منخفض'}`, `"${meta.name.en}" has ${meta.ats} ATS compatibility`)}
                </p>
                <p className="text-xs leading-relaxed text-fg-muted">
                  {meta.layout === 'two-column'
                    ? t('التخطيط بعمودين قد يجعل أنظمة الفرز تقرأ النص بترتيب خاطئ.', 'Two-column layouts can make parsers read text out of order.')
                    : t('الأيقونات والصورة والعناصر الرسومية قد تُفقد عند التحليل.', 'Icons, photos and graphic elements can be lost during parsing.')}{' '}
                  {t('للتقديم عبر بوابات التوظيف استخدم قالب ATS.', 'For online portals, use an ATS template.')}
                </p>
                <Button size="sm" onClick={() => onSwitchTemplate('ats-modern')}>
                  {t('التبديل إلى ATS عصري', 'Switch to ATS Modern')}
                </Button>
              </div>
            </div>
          </div>
        )}

        <section className="space-y-2">
          <SectionLabel>{t('الفحوصات', 'Checks')}</SectionLabel>
          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
            {result.items.map((item) => {
              const Icon = item.status === 'passed' ? CheckCircle2 : item.status === 'warning' ? AlertTriangle : Circle;
              return (
                <li key={item.id} className="flex items-start gap-3 px-3 py-2.5">
                  <Icon
                    className={cx(
                      'mt-0.5 size-4 shrink-0',
                      item.status === 'passed' ? 'text-success' : item.status === 'warning' ? 'text-warning' : 'text-fg-subtle',
                    )}
                    strokeWidth={1.75}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[13px] font-medium text-fg">{lang === 'ar' ? item.titleAr : item.titleEn}</p>
                      <span className="shrink-0 font-mono text-[11px] text-fg-subtle">
                        {item.points}/{item.maxPoints}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{lang === 'ar' ? item.tipAr : item.tipEn}</p>
                    {item.status !== 'passed' && (
                      <button
                        type="button"
                        onClick={() => onFix(item.targetTab as EditorSection)}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent-text hover:underline"
                      >
                        {t('إصلاح', 'Fix')}
                        <ArrowRight className="size-3 rtl:-scale-x-100" aria-hidden />
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="rounded-lg border border-line bg-surface-2 p-3">
          <p className="text-xs leading-relaxed text-fg-muted">
            {t(
              'هذا الفحص يقيس الاكتمال والبنية فقط. لمطابقة وظيفة معينة، الصق إعلانها في المساعد ليقارن الكلمات المفتاحية.',
              'This check measures completeness and structure only. To match a specific job, paste the posting into the assistant to compare keywords.',
            )}
          </p>
          <Button
            size="sm"
            variant="secondary"
            icon={MessageSquareText}
            className="mt-2.5"
            onClick={() =>
              onAskAssistant(t('قارن سيرتي بهذا الإعلان الوظيفي وأخبرني بالكلمات المفتاحية الناقصة:\n\n', 'Compare my CV with this job posting and list the missing keywords:\n\n'))
            }
          >
            {t('مطابقة مع إعلان وظيفي', 'Match against a job post')}
          </Button>
        </div>
      </div>
    </div>
  );
}
