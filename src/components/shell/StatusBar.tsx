import { MODELS } from '../../../shared/assistantProtocol.ts';
import { TEMPLATE_BY_ID } from '../../../shared/templateCatalog.ts';
import type { CVDesign } from '../../types/cv';
import type { HealthState, AssistantPrefs } from '../../features/assistant/useAssistant';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';
import { scoreTone } from '../../utils/scoreCalculator';
import { atsLabel, pagesLabel } from '../../i18n/format';

interface Props {
  design: CVDesign;
  pageCount: number;
  score: number;
  health: HealthState;
  prefs: AssistantPrefs;
  onOpenReview: () => void;
  onOpenAssistant: () => void;
}

const toneDot = { success: 'bg-success', accent: 'bg-accent', warning: 'bg-warning', danger: 'bg-danger' } as const;

/** IDE-style footer with document facts and assistant connection state. Desktop only. */
export function StatusBar({ design, pageCount, score, health, prefs, onOpenReview, onOpenAssistant }: Props) {
  const { t, lang } = useLocale();
  const meta = TEMPLATE_BY_ID[design.template];
  const model = MODELS.find((m) => m.id === prefs.model)?.label ?? prefs.model;
  const connected = health.status === 'ready' && health.health.configured;

  return (
    <footer className="hidden h-6 shrink-0 items-center gap-4 border-t border-line bg-surface px-3 text-[11px] text-fg-subtle md:flex">
      <span>
        {meta.name[lang]} · {atsLabel(meta.ats, lang)}
      </span>
      <span>
        {pagesLabel(pageCount, lang)} · A4
      </span>
      <span>{design.direction === 'rtl' ? t('سيرة عربية', 'Arabic CV') : t('سيرة إنجليزية', 'English CV')}</span>

      <div className="ms-auto flex items-center gap-4">
        <button type="button" onClick={onOpenReview} className="flex items-center gap-1.5 hover:text-fg">
          <span className={cx('size-1.5 rounded-full', toneDot[scoreTone(score)])} aria-hidden />
          {t('فحص ATS', 'ATS check')} <span className="font-mono">{score}</span>
        </button>
        <button type="button" onClick={onOpenAssistant} className="flex items-center gap-1.5 hover:text-fg">
          <span
            className={cx('size-1.5 rounded-full', health.status === 'checking' ? 'bg-fg-subtle' : connected ? 'bg-success' : 'bg-warning')}
            aria-hidden
          />
          <span className="font-mono">{model}</span>
          {!connected && health.status !== 'checking' && <span>· {t('غير مفعّل', 'not configured')}</span>}
        </button>
      </div>
    </footer>
  );
}
