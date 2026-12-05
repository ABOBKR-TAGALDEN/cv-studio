import { useEffect, useState } from 'react';
import { Minus, Plus, Scan } from 'lucide-react';
import type { CVData, CVDesign } from '../../types/cv';
import { CVRenderer } from '../templates/CVRenderer';
import { IconButton, Badge } from '../ui/primitives';
import { useLocale } from '../../i18n/locale';
import { TEMPLATE_BY_ID } from '../../../shared/templateCatalog.ts';
import { useElementSize } from '../../lib/useElementSize';
import { atsLabel, pagesLabel } from '../../i18n/format';

/** A4 at 96 CSS px per inch. */
export const PAGE_WIDTH_PX = 793.7;
export const PAGE_HEIGHT_PX = 1122.5;

const MIN_ZOOM = 0.3;
const MAX_ZOOM = 1.6;
const GUTTER = 48;

interface Props {
  data: CVData;
  design: CVDesign;
  onPageCountChange?: (pages: number) => void;
}

export function PreviewCanvas({ data, design, onPageCountChange }: Props) {
  const { t, lang } = useLocale();
  const [viewportRef, viewport] = useElementSize<HTMLDivElement>();
  const [pageRef, page] = useElementSize<HTMLDivElement>();
  const [manualZoom, setManualZoom] = useState<number | null>(null);

  const fitZoom = viewport.width
    ? Math.min(1.1, Math.max(MIN_ZOOM, (viewport.width - GUTTER) / PAGE_WIDTH_PX))
    : 0.6;
  const zoom = manualZoom ?? fitZoom;
  const contentHeight = Math.max(page.height, PAGE_HEIGHT_PX);
  const pageCount = Math.max(1, Math.ceil((contentHeight - 2) / PAGE_HEIGHT_PX));

  useEffect(() => {
    onPageCountChange?.(pageCount);
  }, [pageCount, onPageCountChange]);

  const step = (delta: number) =>
    setManualZoom(Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom + delta)) * 10) / 10);

  const meta = TEMPLATE_BY_ID[design.template];

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-well">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface px-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate text-xs font-medium text-fg">{meta?.name[lang]}</span>
          {meta && (
            <Badge tone={meta.ats === 'high' ? 'success' : meta.ats === 'medium' ? 'warning' : 'neutral'}>
              {atsLabel(meta.ats, lang)}
            </Badge>
          )}
          <span className="hidden text-xs text-fg-subtle sm:inline">
            · {pagesLabel(pageCount, lang)}
          </span>
        </div>

        <div className="flex items-center gap-0.5" dir="ltr">
          <IconButton icon={Minus} size="sm" label={t('تصغير', 'Zoom out')} onClick={() => step(-0.1)} />
          <button
            type="button"
            onClick={() => setManualZoom(null)}
            title={t('ملاءمة العرض', 'Fit to width')}
            className="h-7 min-w-12 rounded-md px-1.5 font-mono text-[11px] text-fg-muted hover:bg-surface-2 hover:text-fg"
          >
            {Math.round(zoom * 100)}%
          </button>
          <IconButton icon={Plus} size="sm" label={t('تكبير', 'Zoom in')} onClick={() => step(0.1)} />
          <IconButton
            icon={Scan}
            size="sm"
            label={t('ملاءمة العرض', 'Fit to width')}
            active={manualZoom === null}
            onClick={() => setManualZoom(null)}
          />
        </div>
      </div>

      {/* dir=ltr keeps scroll origin and transform math predictable; the CV sets its own direction. */}
      <div ref={viewportRef} dir="ltr" className="scrollbar-thin min-h-0 flex-1 overflow-auto">
        <div className="flex min-w-fit justify-center px-6 py-6">
          <div className="relative shrink-0" style={{ width: PAGE_WIDTH_PX * zoom, height: contentHeight * zoom }}>
            <div
              ref={pageRef}
              className="absolute top-0 left-0 origin-top-left bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08),0_8px_24px_rgba(15,23,42,0.08)] ring-1 ring-black/5"
              style={{ width: PAGE_WIDTH_PX, transform: `scale(${zoom})` }}
            >
              <CVRenderer data={data} design={design} />
              {Array.from({ length: pageCount - 1 }, (_, i) => (
                <PageBreak key={i} top={(i + 1) * PAGE_HEIGHT_PX} label={`${t('صفحة', 'Page')} ${i + 2}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PageBreak({ top, label }: { top: number; label: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-sky-400/70" style={{ top }}>
      <span className="absolute end-2 -top-2.5 rounded bg-sky-500 px-1.5 py-px font-sans text-[10px] font-medium text-white">
        {label}
      </span>
    </div>
  );
}
