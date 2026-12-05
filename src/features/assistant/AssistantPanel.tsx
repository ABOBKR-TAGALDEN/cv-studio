import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import {
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardPaste,
  FilePlus2,
  KeyRound,
  LayoutTemplate,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Square,
  SquarePen,
  Target,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { MODELS, REASONING_LEVELS, type ModelId, type ReasoningLevel } from '../../../shared/assistantProtocol.ts';
import { useLocale } from '../../i18n/locale';
import { cx } from '../../lib/cx';
import { Button, IconButton, Kbd } from '../../components/ui/primitives';
import { Menu } from '../../components/ui/Menu';
import { Markdown } from './Markdown';
import type { AssistantController, AssistantPrefs, ChatEntry } from './useAssistant';

interface Props {
  assistant: AssistantController;
}

export function AssistantPanel({ assistant }: Props) {
  const { t } = useLocale();
  const { entries, busy, prefs, setPrefs, health, send, stop, reset, revert, refreshHealth, input, setInput, prefill, focusRequest } = assistant;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  // Focus the composer (caret at the end) when another view prefilled it.
  useEffect(() => {
    if (!focusRequest) return;
    const el = inputRef.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [focusRequest]);

  // Keep the newest message in view while streaming, unless the user scrolled up to read.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickToBottom.current) el.scrollTop = el.scrollHeight;
  }, [entries]);

  // Auto-grow the composer up to a limit.
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [input]);

  const configured = health.status === 'ready' && health.health.configured;

  const submit = (text = input) => {
    if (!text.trim() || busy || !configured) return;
    stickToBottom.current = true;
    void send(text);
    setInput('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line px-3">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-[13px] font-semibold text-fg">{t('المساعد', 'Assistant')}</h2>
          <ConnectionDot health={health} />
        </div>
        <div className="flex items-center gap-1">
          <ModelPicker prefs={prefs} onChange={setPrefs} />
          <IconButton
            icon={SquarePen}
            size="sm"
            label={t('محادثة جديدة', 'New chat')}
            onClick={reset}
            disabled={entries.length === 0 && !busy}
          />
        </div>
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
        }}
        className="scrollbar-thin min-h-0 flex-1 overflow-y-auto"
      >
        {health.status !== 'checking' && !configured ? (
          <SetupNotice unreachable={health.status === 'unreachable'} onRetry={refreshHealth} />
        ) : entries.length === 0 ? (
          <Starters onSend={submit} onPrefill={prefill} disabled={!configured} />
        ) : (
          <div className="space-y-5 px-4 py-4">
            {entries.map((entry) => (
              <EntryView key={entry.id} entry={entry} onRevert={revert} />
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-line p-3">
        <div
          className={cx(
            'rounded-lg border bg-surface transition-colors',
            'border-line focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15',
          )}
        >
          <textarea
            ref={inputRef}
            dir="auto"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            disabled={!configured}
            placeholder={
              configured
                ? t('اكتب رسالتك، أو الصق وصفاً وظيفياً أو سيرتك القديمة…', 'Message the assistant, or paste a job post or your old CV…')
                : t('المساعد غير مفعّل بعد', 'Assistant is not configured yet')
            }
            className="block max-h-[220px] w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-[13px] leading-relaxed text-fg placeholder:text-fg-subtle focus:outline-none disabled:cursor-not-allowed"
          />
          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <span className="hidden items-center gap-1 px-1 text-[11px] text-fg-subtle sm:flex">
              <Kbd>Enter</Kbd> {t('للإرسال', 'to send')} · <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> {t('لسطر جديد', 'new line')}
            </span>
            {busy ? (
              <Button size="sm" variant="secondary" icon={Square} onClick={stop} className="ms-auto">
                {t('إيقاف', 'Stop')}
              </Button>
            ) : (
              <IconButton
                icon={ArrowUp}
                size="sm"
                label={t('إرسال', 'Send')}
                onClick={() => submit()}
                disabled={!input.trim() || !configured}
                className="ms-auto !bg-accent !text-white hover:!bg-accent-hover disabled:!bg-surface-3 disabled:!text-fg-subtle"
              />
            )}
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-fg-subtle">
          {t('راجع كل ما يكتبه المساعد قبل إرسال سيرتك.', 'Review everything the assistant writes before you send your CV.')}
        </p>
      </div>
    </div>
  );
}

function ModelPicker({ prefs, onChange }: { prefs: AssistantPrefs; onChange: (patch: Partial<AssistantPrefs>) => void }) {
  const { t } = useLocale();
  const reasoning: Record<ReasoningLevel, { label: string; description: string }> = {
    off: { label: t('سريع', 'Fast'), description: t('أسرع رد، بدون تفكير مسبق', 'Quickest replies, no extended thinking') },
    low: { label: t('تفكير خفيف', 'Think: low'), description: t('يفكّر قليلاً قبل الرد', 'Brief reasoning before answering') },
    high: { label: t('تفكير عميق', 'Think: high'), description: t('أدق وأبطأ، للمهام المعقدة', 'Most thorough, slower') },
  };
  const modelNotes: Record<ModelId, string> = {
    'deepseek-v4-pro': t('الأقوى — موصى به للكتابة', 'Most capable — recommended for writing'),
    'deepseek-flash': t('أسرع وأقل تكلفة', 'Faster and cheaper'),
  };
  const model = MODELS.find((m) => m.id === prefs.model) ?? MODELS[0];

  return (
    <Menu
      width="w-64"
      trigger={({ open, toggle, id }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls={id}
          aria-label={t('النموذج وطريقة التفكير', 'Model and reasoning')}
          className={cx(
            'flex h-7 items-center gap-1.5 rounded-md px-2 text-xs transition-colors',
            open ? 'bg-surface-2 text-fg' : 'text-fg-muted hover:bg-surface-2 hover:text-fg',
          )}
        >
          <span dir="ltr" className="font-mono text-[11px]">
            {model.label.replace('DeepSeek ', '')}
          </span>
          <span className="text-fg-subtle">·</span>
          <span>{reasoning[prefs.reasoning].label}</span>
          <ChevronDown className="size-3.5 text-fg-subtle" aria-hidden />
        </button>
      )}
      items={[
        { heading: t('النموذج', 'Model') },
        ...MODELS.map((m) => ({
          id: m.id,
          label: m.label,
          description: modelNotes[m.id],
          checked: prefs.model === m.id,
          onSelect: () => onChange({ model: m.id }),
        })),
        'separator',
        { heading: t('التفكير', 'Reasoning') },
        ...REASONING_LEVELS.map((level) => ({
          id: `reasoning-${level}`,
          label: reasoning[level].label,
          description: reasoning[level].description,
          checked: prefs.reasoning === level,
          onSelect: () => onChange({ reasoning: level }),
        })),
      ]}
    />
  );
}

function ConnectionDot({ health }: { health: AssistantController['health'] }) {
  const { t } = useLocale();
  const state =
    health.status === 'checking'
      ? { tone: 'bg-fg-subtle', label: t('جارٍ التحقق', 'Checking') }
      : health.status === 'ready' && health.health.configured
        ? { tone: 'bg-success', label: t('متصل', 'Connected') }
        : { tone: 'bg-warning', label: t('غير مفعّل', 'Not configured') };
  return (
    <span className="flex items-center gap-1.5 text-[11px] text-fg-subtle">
      <span className={cx('size-1.5 rounded-full', state.tone)} aria-hidden />
      {state.label}
    </span>
  );
}

function EntryView({ entry, onRevert }: { entry: ChatEntry; onRevert: (entryId: string, turnId: string) => void }) {
  const { t, lang } = useLocale();

  switch (entry.kind) {
    case 'user':
      return (
        <div className="flex justify-end">
          <div
            dir="auto"
            className="max-w-[88%] rounded-lg rounded-ee-sm bg-surface-3 px-3 py-2 text-[13px] leading-relaxed whitespace-pre-wrap text-fg"
          >
            {entry.text}
          </div>
        </div>
      );

    case 'assistant':
      return (
        <div className="flex gap-2.5">
          <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded bg-accent font-mono text-[9px] font-semibold text-white">
            AI
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            {entry.reasoning && <Reasoning text={entry.reasoning} live={entry.status === 'streaming' && !entry.text} />}
            {entry.text ? (
              <div dir="auto" className="text-[13px] leading-relaxed text-fg-muted">
                <Markdown text={entry.text} />
              </div>
            ) : (
              entry.status === 'streaming' &&
              !entry.reasoning && <TypingIndicator />
            )}
            {entry.status === 'stopped' && (
              <p className="text-[11px] text-fg-subtle">{t('تم الإيقاف', 'Stopped')}</p>
            )}
          </div>
        </div>
      );

    case 'changes':
      return (
        <div className="ms-7 rounded-lg border border-line bg-surface-2">
          <div className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5">
            <span className="text-xs font-medium text-fg">
              {entry.reverted
                ? t('تم التراجع عن التعديلات', 'Changes reverted')
                : t(`تم تطبيق ${entry.items.length} تعديل على السيرة`, `Applied ${entry.items.length} change${entry.items.length === 1 ? '' : 's'} to your CV`)}
            </span>
            {entry.revertible && (
              <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => onRevert(entry.id, entry.turnId)} className="-me-1.5 h-6">
                {t('تراجع', 'Revert')}
              </Button>
            )}
          </div>
          <ul className={cx('space-y-1 px-3 py-2', entry.reverted && 'opacity-50 line-through')}>
            {entry.items.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-fg-muted">
                <Check className="mt-0.5 size-3.5 shrink-0 text-success" strokeWidth={2} aria-hidden />
                <span>{item[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      );

    case 'error':
      return (
        <div className="ms-7 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-xs text-fg">
          <TriangleAlert className="mt-0.5 size-3.5 shrink-0 text-danger" aria-hidden />
          <div>
            <p className="font-medium">{errorTitle(entry.code, t)}</p>
            <p className="mt-0.5 text-fg-muted">{entry.message}</p>
          </div>
        </div>
      );
  }
}

function errorTitle(code: string, t: (ar: string, en: string) => string): string {
  switch (code) {
    case 'missing_api_key':
      return t('مفتاح DeepSeek غير مضبوط على الخادم', 'DeepSeek API key is not set on the server');
    case 'invalid_api_key':
      return t('مفتاح DeepSeek غير صالح', 'DeepSeek rejected the API key');
    case 'insufficient_balance':
      return t('رصيد حساب DeepSeek غير كافٍ', 'DeepSeek account balance is insufficient');
    case 'rate_limited':
      return t('طلبات كثيرة، حاول بعد قليل', 'Rate limited — try again shortly');
    case 'network_error':
      return t('تعذر الاتصال', 'Connection problem');
    default:
      return t('حدث خطأ', 'Something went wrong');
  }
}

function Reasoning({ text, live }: { text: string; live: boolean }) {
  const { t } = useLocale();
  return (
    <details className="group rounded-md border border-line bg-surface-2 text-xs" open={live}>
      <summary className="flex cursor-pointer list-none items-center gap-1.5 px-2.5 py-1.5 text-fg-subtle select-none hover:text-fg-muted">
        <ChevronRight className="size-3.5 transition-transform group-open:rotate-90 rtl:-scale-x-100 rtl:group-open:rotate-90" aria-hidden />
        {live ? t('يفكّر…', 'Thinking…') : t('خطوات التفكير', 'Reasoning')}
      </summary>
      <div dir="auto" className="max-h-48 overflow-y-auto border-t border-line px-2.5 py-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-fg-subtle scrollbar-thin">
        {text}
      </div>
    </details>
  );
}

function TypingIndicator() {
  return (
    <div className="flex h-5 items-center gap-1" aria-label="…">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-pulse rounded-full bg-fg-subtle"
          style={{ animationDelay: `${i * 150}ms` }}
        />
      ))}
    </div>
  );
}

function Starters({
  onSend,
  onPrefill,
  disabled,
}: {
  onSend: (text: string) => void;
  onPrefill: (text: string) => void;
  disabled: boolean;
}) {
  const { t } = useLocale();
  const starters: Array<{ icon: LucideIcon; title: string; hint: string; run: () => void }> = [
    {
      icon: FilePlus2,
      title: t('ابدأ سيرة جديدة', 'Start a new CV'),
      hint: t('مقابلة قصيرة خطوة بخطوة', 'A short, step-by-step interview'),
      run: () =>
        onSend(t('أريد إنشاء سيرة ذاتية جديدة. اسألني الأسئلة اللازمة خطوة بخطوة.', 'I want to create a new CV. Interview me step by step.')),
    },
    {
      icon: ClipboardPaste,
      title: t('استورد سيرتي الحالية', 'Import my existing CV'),
      hint: t('الصق نص سيرتك القديمة أو ملف LinkedIn', 'Paste text from an old CV or LinkedIn'),
      run: () =>
        onPrefill(t('هذه سيرتي الحالية، رتّبها وحسّنها داخل السيرة:\n\n', 'Here is my current CV. Organize and improve it in the editor:\n\n')),
    },
    {
      icon: Target,
      title: t('خصّص السيرة لوظيفة', 'Tailor to a job posting'),
      hint: t('مطابقة الكلمات المفتاحية للإعلان', 'Match the keywords of a job description'),
      run: () => onPrefill(t('خصّص سيرتي لهذا الإعلان الوظيفي:\n\n', 'Tailor my CV to this job description:\n\n')),
    },
    {
      icon: LayoutTemplate,
      title: t('اختر أفضل قالب', 'Choose the best template'),
      hint: t('حسب وظيفتك وطريقة التقديم', 'Based on your role and how you will apply'),
      run: () =>
        onSend(t('ما أفضل قالب لوظيفتي المستهدفة؟ اسألني عن طريقة التقديم إن احتجت.', 'Which template fits my target role best? Ask how I will apply if you need to.')),
    },
    {
      icon: ShieldCheck,
      title: t('راجع توافق ATS', 'Review for ATS'),
      hint: t('أهم الثغرات والنقاط الضعيفة', 'Top gaps and weak bullet points'),
      run: () =>
        onSend(t('راجع سيرتي من ناحية التوافق مع أنظمة ATS وأعطني أهم التحسينات.', 'Review my CV for ATS compatibility and give me the top fixes.')),
    },
  ];

  return (
    <div className="px-4 py-6">
      <h3 className="text-[15px] font-semibold text-fg">{t('كيف أساعدك في سيرتك؟', 'How can I help with your CV?')}</h3>
      <p className="mt-1 text-xs leading-relaxed text-fg-muted">
        {t(
          'أكتب المحتوى مباشرة في السيرة وأنت ترى النتيجة في المعاينة. يمكنك التراجع عن أي تعديل.',
          'I write straight into your CV while you watch the preview. Every change can be reverted.',
        )}
      </p>
      <div className="mt-5 overflow-hidden rounded-lg border border-line bg-surface">
        {starters.map(({ icon: Icon, title, hint, run }, i) => (
          <button
            key={title}
            type="button"
            disabled={disabled}
            onClick={run}
            className={cx(
              'group flex w-full items-center gap-3 px-3 py-2.5 text-start transition-colors hover:bg-surface-2 disabled:opacity-50',
              i > 0 && 'border-t border-line',
            )}
          >
            <Icon className="size-4 shrink-0 text-fg-subtle group-hover:text-accent" strokeWidth={1.75} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-fg">{title}</span>
              <span className="block text-[11px] text-fg-subtle">{hint}</span>
            </span>
            <ChevronRight className="size-3.5 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}

function SetupNotice({ unreachable, onRetry }: { unreachable: boolean; onRetry: () => void }) {
  const { t } = useLocale();
  return (
    <div className="px-4 py-6">
      <div className="flex size-8 items-center justify-center rounded-md bg-accent-soft text-accent-text">
        <KeyRound className="size-4" strokeWidth={1.75} aria-hidden />
      </div>
      <h3 className="mt-3 text-[15px] font-semibold text-fg">
        {unreachable ? t('خادم الـ API غير متاح', 'API server is not reachable') : t('اربط DeepSeek لتفعيل المساعد', 'Connect DeepSeek to enable the assistant')}
      </h3>
      {unreachable ? (
        <p className="mt-1 text-xs leading-relaxed text-fg-muted">
          {t('شغّل التطبيق عبر', 'Run the app with')} <code className="font-mono">npm run dev</code> {t('أو', 'or')}{' '}
          <code className="font-mono">npm start</code>.
        </p>
      ) : (
        <ol className="mt-3 space-y-3 text-xs leading-relaxed text-fg-muted">
          <li>
            <span className="font-medium text-fg">1. </span>
            {t('أنشئ مفتاح API من', 'Create an API key at')}{' '}
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noreferrer" className="text-accent-text underline underline-offset-2">
              platform.deepseek.com
            </a>
          </li>
          <li>
            <span className="font-medium text-fg">2. </span>
            {t('أنشئ ملف ‎.env‎ في مجلد المشروع:', 'Create a .env file in the project folder:')}
            <pre dir="ltr" className="mt-1.5 overflow-x-auto rounded-md border border-line bg-surface-2 px-2.5 py-2 font-mono text-[11px] text-fg">
              DEEPSEEK_API_KEY=sk-...
            </pre>
          </li>
          <li>
            <span className="font-medium text-fg">3. </span>
            {t('أعد تشغيل', 'Restart')} <code className="font-mono text-fg">npm run dev</code>
          </li>
        </ol>
      )}
      <p className="mt-4 text-[11px] text-fg-subtle">
        {t(
          'يبقى المفتاح على الخادم ولا يُرسل إلى المتصفح. يمكنك متابعة بناء سيرتك يدوياً من المحرر.',
          'The key stays on the server and never reaches the browser. You can keep building your CV in the Editor.',
        )}
      </p>
      <Button size="sm" icon={RefreshCw} onClick={onRetry} className="mt-4">
        {t('إعادة التحقق', 'Check again')}
      </Button>
    </div>
  );
}
