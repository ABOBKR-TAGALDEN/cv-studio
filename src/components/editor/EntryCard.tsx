import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, Trash2 } from 'lucide-react';
import { IconButton } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';

interface EntryCardProps {
  title: string;
  subtitle?: string;
  placeholderTitle: string;
  expanded: boolean;
  onToggle: () => void;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  onDelete: () => void;
  children: ReactNode;
}

/** Collapsible list item with reorder and delete controls, shared by all list editors. */
export function EntryCard({
  title,
  subtitle,
  placeholderTitle,
  expanded,
  onToggle,
  index,
  count,
  onMove,
  onDelete,
  children,
}: EntryCardProps) {
  const { t } = useLocale();
  return (
    <div className={cx('rounded-lg border bg-surface transition-colors', expanded ? 'border-line-strong' : 'border-line')}>
      <div className="flex items-center gap-1 ps-3 pe-1.5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-2 py-2.5 text-start"
        >
          <ChevronDown
            className={cx('size-3.5 shrink-0 text-fg-subtle transition-transform', !expanded && '-rotate-90 rtl:rotate-90')}
            aria-hidden
          />
          <span className="min-w-0">
            <span dir="auto" className={cx('block truncate text-[13px] font-medium', title ? 'text-fg' : 'text-fg-subtle')}>
              {title || placeholderTitle}
            </span>
            {subtitle && (
              <span dir="auto" className="block truncate text-[11px] text-fg-subtle">
                {subtitle}
              </span>
            )}
          </span>
        </button>
        <IconButton icon={ArrowUp} size="sm" label={t('تحريك لأعلى', 'Move up')} disabled={index === 0} onClick={() => onMove(index, index - 1)} />
        <IconButton
          icon={ArrowDown}
          size="sm"
          label={t('تحريك لأسفل', 'Move down')}
          disabled={index === count - 1}
          onClick={() => onMove(index, index + 1)}
        />
        <IconButton icon={Trash2} size="sm" label={t('حذف', 'Delete')} onClick={onDelete} className="hover:!text-danger" />
      </div>
      {expanded && <div className="space-y-3 border-t border-line px-3 py-3">{children}</div>}
    </div>
  );
}
