import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CVData } from './types/cv';
import { defaultArabicCV, defaultEnglishCV, emptyCV } from './data/initialData';
import { LocaleProvider } from './i18n/LocaleProvider';
import { useLocale } from './i18n/locale';
import { ToastProvider } from './components/ui/Toast';
import { useToast } from './components/ui/useToast';
import { useCvStore } from './state/useCvStore';
import { useTheme } from './state/useTheme';
import { normalizeCV, normalizeDesign } from './lib/normalize';
import { downloadJson, downloadPdfImage, downloadPng, printCv } from './lib/exportCv';
import { calculateCVScore } from './utils/scoreCalculator';
import { cx } from './lib/cx';
import { TopBar, type DataAction, type ExportKind } from './components/shell/TopBar';
import { ActivityRail, MobileTabBar, type PanelView } from './components/shell/ActivityBar';
import { StatusBar } from './components/shell/StatusBar';
import { EditorPanel, type EditorSection } from './components/editor/EditorPanel';
import { TemplatesPanel } from './components/templates-gallery/TemplatesPanel';
import { StylePanel } from './components/style/StylePanel';
import { ReviewPanel } from './components/review/ReviewPanel';
import { PreviewCanvas } from './components/preview/PreviewCanvas';
import { PrintRoot } from './components/preview/PrintRoot';
import { AssistantPanel } from './features/assistant/AssistantPanel';
import { useAssistant } from './features/assistant/useAssistant';

export function App() {
  return (
    <LocaleProvider>
      <ToastProvider>
        <Studio />
      </ToastProvider>
    </LocaleProvider>
  );
}

function Studio() {
  const store = useCvStore();
  const { cv, design, setCv, setDesign, replaceDocument, getDocument, undo, redo } = store;
  const { theme, toggleTheme } = useTheme();
  const { t, lang } = useLocale();
  const notify = useToast();

  const [view, setView] = useState<PanelView>('assistant');
  const [mobilePreview, setMobilePreview] = useState(false);
  const [editorSection, setEditorSection] = useState<EditorSection>('personal');
  const [pageCount, setPageCount] = useState(1);
  const [exporting, setExporting] = useState<ExportKind | null>(null);

  const score = useMemo(() => calculateCVScore(cv), [cv]);
  const assistant = useAssistant({ getDocument, applyDocument: replaceDocument, uiLanguage: lang });

  const openView = useCallback((next: PanelView) => {
    setView(next);
    setMobilePreview(false);
  }, []);

  const { prefill } = assistant;
  const askAssistant = useCallback(
    (prompt: string) => {
      openView('assistant');
      prefill(prompt);
    },
    [openView, prefill],
  );

  // Document-level undo/redo. Text fields keep their native undo while focused.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  const fileName = cv.personalInfo.fullName || t('سيرتي', 'CV');

  const handleExport = async (kind: ExportKind) => {
    if (kind === 'print') {
      notify(t('في نافذة الطباعة اختر "حفظ كـ PDF" كوجهة.', 'In the print dialog, choose "Save as PDF" as the destination.'), 'info');
      window.setTimeout(printCv, 150);
      return;
    }
    setExporting(kind);
    try {
      if (kind === 'pdf-image') await downloadPdfImage(fileName);
      else await downloadPng(fileName);
      notify(t('تم التنزيل.', 'Downloaded.'));
    } catch (err) {
      console.error('[export]', err);
      notify(t('تعذّر التصدير. جرّب "PDF نصي" من قائمة التصدير.', 'Export failed. Try "PDF (text)" from the Export menu.'), 'error');
    } finally {
      setExporting(null);
    }
  };

  const loadCv = (next: CVData, direction: 'rtl' | 'ltr', message: string) => {
    replaceDocument({
      cv: next,
      design: { ...design, direction, fontFamily: direction === 'rtl' ? 'cairo' : 'inter' },
    });
    notify(message, 'info');
  };

  const handleDataAction = (action: DataAction) => {
    const undoHint = t('للتراجع اضغط Ctrl+Z', 'Press Ctrl+Z to undo');
    switch (action) {
      case 'backup':
        downloadJson({ format: 'cv-studio', version: 2, cv, design }, `${fileName}-backup`);
        break;
      case 'sample-ar':
        loadCv(defaultArabicCV, 'rtl', `${t('تم تحميل المثال العربي.', 'Arabic sample loaded.')} ${undoHint}`);
        break;
      case 'sample-en':
        loadCv(defaultEnglishCV, 'ltr', `${t('تم تحميل المثال الإنجليزي.', 'English sample loaded.')} ${undoHint}`);
        break;
      case 'blank':
        replaceDocument({ cv: emptyCV, design });
        notify(`${t('تم تفريغ السيرة.', 'CV cleared.')} ${undoHint}`, 'info');
        break;
    }
  };

  const handleRestore = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      // v2 backups wrap { cv, design }; v1 backups are the bare CV object.
      const wrapped = typeof parsed === 'object' && parsed !== null && 'cv' in parsed;
      const nextCv = normalizeCV(wrapped ? (parsed as { cv: unknown }).cv : parsed);
      if (!nextCv) throw new Error('not a CV');
      const nextDesign = wrapped ? normalizeDesign((parsed as { design?: unknown }).design, design) : design;
      replaceDocument({ cv: nextCv, design: nextDesign });
      notify(t('تمت الاستعادة من النسخة الاحتياطية.', 'Backup restored.'));
    } catch {
      notify(t('الملف ليس نسخة احتياطية صالحة لسيرة ذاتية.', 'That file is not a valid CV backup.'), 'error');
    }
  };

  const fixSection = (section: EditorSection) => {
    setEditorSection(section);
    openView('editor');
  };

  return (
    <div className="flex h-dvh flex-col bg-canvas text-fg">
      <TopBar
        documentName={cv.personalInfo.fullName}
        saveState={store.saveState}
        canUndo={store.canUndo}
        canRedo={store.canRedo}
        onUndo={undo}
        onRedo={redo}
        theme={theme}
        onToggleTheme={toggleTheme}
        exporting={exporting}
        onExport={(kind) => void handleExport(kind)}
        onDataAction={handleDataAction}
        onRestore={(file) => void handleRestore(file)}
      />

      <div className="flex min-h-0 flex-1">
        <ActivityRail view={view} onChange={openView} reviewScore={score.score} />

        <aside
          className={cx(
            'min-h-0 w-full shrink-0 flex-col border-e border-line bg-surface md:flex md:w-[380px] lg:w-[420px] xl:w-[460px]',
            mobilePreview ? 'hidden' : 'flex',
          )}
        >
          {view === 'assistant' && <AssistantPanel assistant={assistant} />}
          {view === 'editor' && (
            <EditorPanel
              cv={cv}
              design={design}
              section={editorSection}
              onSectionChange={setEditorSection}
              onChange={setCv}
              onAskAssistant={askAssistant}
            />
          )}
          {view === 'templates' && <TemplatesPanel cv={cv} design={design} onSelect={(template) => setDesign({ template })} />}
          {view === 'style' && <StylePanel design={design} onChange={setDesign} />}
          {view === 'review' && (
            <ReviewPanel
              result={score}
              design={design}
              onFix={fixSection}
              onSwitchTemplate={(template) => setDesign({ template })}
              onAskAssistant={askAssistant}
            />
          )}
        </aside>

        <main className={cx('min-w-0 flex-1 md:flex', mobilePreview ? 'flex' : 'hidden')}>
          <PreviewCanvas data={cv} design={design} onPageCountChange={setPageCount} />
        </main>
      </div>

      <StatusBar
        design={design}
        pageCount={pageCount}
        score={score.score}
        health={assistant.health}
        prefs={assistant.prefs}
        onOpenReview={() => openView('review')}
        onOpenAssistant={() => openView('assistant')}
      />
      <MobileTabBar view={view} onChange={openView} previewActive={mobilePreview} onPreview={() => setMobilePreview(true)} />

      <PrintRoot data={cv} design={design} />
    </div>
  );
}

export default App;
