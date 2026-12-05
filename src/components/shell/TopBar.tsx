import { useRef } from 'react';
import {
  ChevronDown,
  Download,
  Eraser,
  FileDown,
  FileImage,
  FileText,
  Loader2,
  Moon,
  MoreHorizontal,
  Printer,
  Redo2,
  Sun,
  Undo2,
  Upload,
  UserRound,
} from 'lucide-react';
import { Button, IconButton, Segmented } from '../ui/primitives';
import { Menu } from '../ui/Menu';
import { useLocale, type Lang } from '../../i18n/locale';
import type { SaveState } from '../../state/useCvStore';
import type { Theme } from '../../state/useTheme';
import { cx } from '../../lib/cx';

export type ExportKind = 'print' | 'pdf-image' | 'png';
export type DataAction = 'backup' | 'sample-ar' | 'sample-en' | 'blank';

interface Props {
  documentName: string;
  saveState: SaveState;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  exporting: ExportKind | null;
  onExport: (kind: ExportKind) => void;
  onDataAction: (action: DataAction) => void;
  onRestore: (file: File) => void;
}

export function TopBar(props: Props) {
  const { t, lang, setLang } = useLocale();
  const fileRef = useRef<HTMLInputElement>(null);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);
  const mod = isMac ? '⌘' : 'Ctrl+';

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-line bg-surface px-3">
      <div className="flex min-w-0 items-center gap-2.5">
        <Logo />
        <span className="hidden text-[13px] font-semibold tracking-tight text-fg sm:inline">CV Studio</span>
        <span className="hidden h-4 w-px bg-line md:block" aria-hidden />
        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <span dir="auto" className="truncate text-[13px] text-fg-muted">
            {props.documentName || t('سيرة بدون عنوان', 'Untitled CV')}
          </span>
          <SaveIndicator state={props.saveState} />
        </div>
      </div>

      <div className="ms-auto flex items-center gap-1">
        <div className="hidden items-center sm:flex">
          <IconButton icon={Undo2} label={`${t('تراجع', 'Undo')} (${mod}Z)`} onClick={props.onUndo} disabled={!props.canUndo} />
          <IconButton icon={Redo2} label={`${t('إعادة', 'Redo')} (${mod}Shift+Z)`} onClick={props.onRedo} disabled={!props.canRedo} />
          <span className="mx-1.5 h-4 w-px bg-line" aria-hidden />
        </div>

        <Segmented<Lang>
          size="sm"
          value={lang}
          onChange={setLang}
          ariaLabel={t('لغة الواجهة', 'Interface language')}
          options={[
            { value: 'ar', label: 'ع' },
            { value: 'en', label: 'EN' },
          ]}
        />
        <IconButton
          icon={props.theme === 'dark' ? Sun : Moon}
          label={props.theme === 'dark' ? t('الوضع الفاتح', 'Light mode') : t('الوضع الداكن', 'Dark mode')}
          onClick={props.onToggleTheme}
        />

        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) props.onRestore(file);
          }}
        />
        <Menu
          width="w-60"
          trigger={({ open, toggle, id }) => (
            <IconButton icon={MoreHorizontal} label={t('المزيد', 'More')} onClick={toggle} aria-expanded={open} aria-controls={id} active={open} />
          )}
          items={[
            { heading: t('البيانات', 'Data') },
            { id: 'backup', label: t('تنزيل نسخة احتياطية', 'Download backup'), description: '.json', icon: Download, onSelect: () => props.onDataAction('backup') },
            { id: 'restore', label: t('استعادة من نسخة…', 'Restore from backup…'), icon: Upload, onSelect: () => fileRef.current?.click() },
            'separator',
            { heading: t('أمثلة', 'Samples') },
            { id: 'sample-ar', label: t('مثال عربي', 'Arabic sample'), icon: UserRound, onSelect: () => props.onDataAction('sample-ar') },
            { id: 'sample-en', label: t('مثال إنجليزي', 'English sample'), icon: UserRound, onSelect: () => props.onDataAction('sample-en') },
            'separator',
            { id: 'blank', label: t('البدء من صفحة فارغة', 'Start from blank'), icon: Eraser, danger: true, onSelect: () => props.onDataAction('blank') },
          ]}
        />

        <Menu
          width="w-72"
          trigger={({ open, toggle, id }) => (
            <Button
              variant="primary"
              onClick={toggle}
              aria-expanded={open}
              aria-controls={id}
              disabled={props.exporting !== null}
              className="ms-1"
            >
              {props.exporting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileDown className="size-4" strokeWidth={1.75} aria-hidden />}
              <span className="hidden sm:inline">{t('تصدير', 'Export')}</span>
              <ChevronDown className="size-3.5 opacity-80" aria-hidden />
            </Button>
          )}
          items={[
            {
              id: 'print',
              label: t('PDF نصي — متوافق مع ATS', 'PDF (text) — ATS-safe'),
              description: t('يفتح نافذة الطباعة: اختر "حفظ كـ PDF"', 'Opens print dialog: choose "Save as PDF"'),
              icon: Printer,
              shortcut: `${mod}P`,
              onSelect: () => props.onExport('print'),
            },
            {
              id: 'pdf-image',
              label: t('PDF كصورة — تنزيل سريع', 'PDF (image) — quick download'),
              description: t('مطابق للمعاينة لكن النص غير قابل للقراءة آلياً', 'Pixel-exact, but text is not machine-readable'),
              icon: FileText,
              onSelect: () => props.onExport('pdf-image'),
            },
            {
              id: 'png',
              label: t('صورة PNG', 'PNG image'),
              description: t('للمشاركة السريعة', 'For quick sharing'),
              icon: FileImage,
              onSelect: () => props.onExport('png'),
            },
          ]}
        />
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="7" className="fill-accent" />
      <path d="M10 9.5h8.5L22 13v9.5a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z" fill="#fff" />
      <path d="M12 16h8M12 19h8M12 13h4" className="stroke-accent" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const { t } = useLocale();
  const map = {
    saved: { dot: 'bg-success', label: t('محفوظ محلياً', 'Saved locally') },
    pending: { dot: 'bg-fg-subtle', label: t('جارٍ الحفظ…', 'Saving…') },
    error: { dot: 'bg-danger', label: t('تعذّر الحفظ — المساحة ممتلئة', 'Not saved — storage full') },
  } as const;
  const { dot, label } = map[state];
  return (
    <span className="flex shrink-0 items-center gap-1.5 text-[11px] text-fg-subtle" role="status">
      <span className={cx('size-1.5 rounded-full', dot)} aria-hidden />
      {label}
    </span>
  );
}
