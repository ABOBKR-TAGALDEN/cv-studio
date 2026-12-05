import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { cx } from '../../lib/cx';

export interface MenuItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  shortcut?: string;
  danger?: boolean;
  /** Renders a checkmark column; true marks the selected option in a group. */
  checked?: boolean;
  onSelect: () => void;
}

export type MenuEntry = MenuItem | 'separator' | { heading: string };

interface MenuProps {
  trigger: (props: { open: boolean; toggle: () => void; id: string }) => ReactNode;
  items: MenuEntry[];
  align?: 'start' | 'end';
  width?: string;
}

/** Minimal accessible dropdown: click-outside and Escape close it, arrow keys move focus. */
export function Menu({ trigger, items, align = 'end', width = 'w-64' }: MenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    listRef.current?.querySelector<HTMLButtonElement>('[role^="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]') ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === 'ArrowDown' ? (index + 1) % buttons.length : (index - 1 + buttons.length) % buttons.length;
    buttons[next]?.focus();
  };

  return (
    <div ref={rootRef} className="relative">
      {trigger({ open, toggle: () => setOpen((o) => !o), id })}
      {open && (
        <div
          ref={listRef}
          id={id}
          role="menu"
          onKeyDown={onListKeyDown}
          className={cx(
            'absolute top-full z-50 mt-1.5 rounded-lg border border-line bg-surface p-1 shadow-lg shadow-black/5',
            align === 'end' ? 'end-0' : 'start-0',
            width,
          )}
        >
          {items.map((item, i) => {
            if (item === 'separator') return <div key={`sep-${i}`} className="my-1 h-px bg-line" />;
            if ('heading' in item) {
              return (
                <div key={`h-${i}`} className="px-2 pt-1.5 pb-1 text-[11px] font-medium text-fg-subtle">
                  {item.heading}
                </div>
              );
            }
            const Icon = item.checked ? Check : item.icon;
            return (
              <button
                key={item.id}
                type="button"
                role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
                aria-checked={item.checked}
                onClick={() => {
                  setOpen(false);
                  item.onSelect();
                }}
                className={cx(
                  'flex w-full items-start gap-2.5 rounded-md px-2 py-1.5 text-start outline-none',
                  'hover:bg-surface-2 focus-visible:bg-surface-2',
                  item.danger ? 'text-danger' : 'text-fg',
                )}
              >
                {Icon ? (
                  <Icon className={cx('mt-0.5 size-4 shrink-0', item.checked ? 'text-accent' : 'text-fg-muted')} strokeWidth={1.75} aria-hidden />
                ) : (
                  item.checked === false && <span className="size-4 shrink-0" aria-hidden />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px]">{item.label}</span>
                  {item.description && <span className="block text-[11px] text-fg-subtle">{item.description}</span>}
                </span>
                {item.shortcut && (
                  <span className="mt-0.5 font-mono text-[10px] text-fg-subtle" dir="ltr">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
