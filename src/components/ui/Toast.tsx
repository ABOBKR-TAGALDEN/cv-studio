import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { cx } from '../../lib/cx';
import { ToastContext, type Notify, type ToastTone } from './useToast';

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

const icons = { success: CheckCircle2, error: AlertCircle, info: Info } as const;
const tones = { success: 'text-success', error: 'text-danger', info: 'text-accent' } as const;

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);

  const notify = useCallback<Notify>((message, tone = 'success') => {
    const id = nextId++;
    setToasts((all) => [...all.slice(-2), { id, tone, message }]);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-16 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-10"
      >
        {toasts.map((t) => (
          <ToastView key={t.id} toast={t} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.tone === 'error' ? 6000 : 3500);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  const Icon = icons[toast.tone];
  return (
    <div
      role={toast.tone === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-lg border border-line bg-surface px-3 py-2.5 text-[13px] text-fg shadow-lg shadow-black/10"
    >
      <Icon className={cx('mt-0.5 size-4 shrink-0', tones[toast.tone])} strokeWidth={1.75} aria-hidden />
      <span className="flex-1">{toast.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="-me-1 rounded p-0.5 text-fg-subtle hover:text-fg"
        aria-label="Dismiss"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
