import { Eye, LayoutTemplate, MessagesSquare, PenLine, ShieldCheck, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';

export type PanelView = 'assistant' | 'editor' | 'templates' | 'style' | 'review';

interface Item {
  id: PanelView;
  icon: LucideIcon;
  label: string;
}

function useItems(): Item[] {
  const { t } = useLocale();
  return [
    { id: 'assistant', icon: MessagesSquare, label: t('المساعد', 'Assistant') },
    { id: 'editor', icon: PenLine, label: t('المحرر', 'Editor') },
    { id: 'templates', icon: LayoutTemplate, label: t('القوالب', 'Templates') },
    { id: 'style', icon: SlidersHorizontal, label: t('التنسيق', 'Style') },
    { id: 'review', icon: ShieldCheck, label: t('فحص ATS', 'ATS check') },
  ];
}

interface Props {
  view: PanelView;
  onChange: (view: PanelView) => void;
  reviewScore: number;
}

/** Desktop: vertical icon rail on the start edge. */
export function ActivityRail({ view, onChange, reviewScore }: Props) {
  const items = useItems();
  return (
    <nav aria-label="Workspace" className="hidden w-12 shrink-0 flex-col items-center gap-1 border-e border-line bg-surface py-2 md:flex">
      {items.map(({ id, icon: Icon, label }) => {
        const active = view === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-current={active ? 'page' : undefined}
            title={label}
            aria-label={label}
            className={cx(
              'relative flex size-9 items-center justify-center rounded-md transition-colors',
              active ? 'bg-accent-soft text-accent-text' : 'text-fg-subtle hover:bg-surface-2 hover:text-fg',
            )}
          >
            {active && <span className="absolute -start-1.5 top-2 bottom-2 w-0.5 rounded-full bg-accent" aria-hidden />}
            <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
            {id === 'review' && (
              <span className="absolute -end-0.5 -bottom-0.5 rounded bg-surface px-0.5 font-mono text-[9px] leading-none text-fg-muted ring-1 ring-line">
                {reviewScore}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

/** Mobile: bottom tab bar, with an extra Preview tab since panel and preview cannot sit side by side. */
export function MobileTabBar({
  view,
  onChange,
  previewActive,
  onPreview,
}: {
  view: PanelView;
  onChange: (view: PanelView) => void;
  previewActive: boolean;
  onPreview: () => void;
}) {
  const { t } = useLocale();
  const items = useItems();
  const tabs = [...items.slice(0, 3), { id: 'preview' as const, icon: Eye, label: t('المعاينة', 'Preview') }, ...items.slice(3)];

  return (
    <nav aria-label="Workspace" className="flex shrink-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map(({ id, icon: Icon, label }) => {
        const active = id === 'preview' ? previewActive : !previewActive && view === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => (id === 'preview' ? onPreview() : onChange(id))}
            aria-current={active ? 'page' : undefined}
            className={cx(
              'flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[10px] transition-colors',
              active ? 'text-accent-text' : 'text-fg-subtle',
            )}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
            <span className="max-w-full truncate px-0.5">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
