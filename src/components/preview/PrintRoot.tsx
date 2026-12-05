import { createPortal } from 'react-dom';
import type { CVData, CVDesign } from '../../types/cv';
import { CVRenderer } from '../templates/CVRenderer';
import { PRINT_ROOT_ID } from '../../lib/exportCv';

/**
 * An unscaled A4 copy of the CV mounted directly under <body>. It is positioned
 * off-screen normally and becomes the only visible element when printing, so the
 * printed output is independent of the app layout and preview zoom.
 */
export function PrintRoot({ data, design }: { data: CVData; design: CVDesign }) {
  return createPortal(
    <div id={PRINT_ROOT_ID} className="cv-print-root" aria-hidden="true">
      <CVRenderer data={data} design={design} />
    </div>,
    document.body,
  );
}
