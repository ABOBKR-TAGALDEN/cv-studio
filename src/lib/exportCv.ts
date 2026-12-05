/**
 * Export helpers. All exports read from the off-screen, unscaled print root
 * (see PrintRoot) so the output never depends on the preview zoom level.
 *
 * - printCv: browser print dialog. "Save as PDF" produces a text-based PDF,
 *   which is what applicant tracking systems need.
 * - downloadPdfImage / downloadPng: rasterised output for quick sharing.
 *   Heavy libraries are loaded on demand to keep the initial bundle small.
 */

export const PRINT_ROOT_ID = 'cv-print-root';

function exportElement(): HTMLElement {
  const el = document.querySelector<HTMLElement>(`#${PRINT_ROOT_ID} .cv-doc`);
  if (!el) throw new Error('CV print root is not mounted');
  return el;
}

export function safeFileName(name: string, fallback = 'CV'): string {
  const cleaned = name.trim().replace(/[/\\?%*:|"<>]/g, '').replace(/\s+/g, '_');
  return cleaned || fallback;
}

export function printCv(): void {
  window.print();
}

export async function downloadPdfImage(fileName: string): Promise<void> {
  const { default: html2pdf } = await import('html2pdf.js');
  try {
    await html2pdf()
      .set({
        margin: 0,
        filename: `${safeFileName(fileName)}.pdf`,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      })
      .from(exportElement())
      .save();
  } finally {
    // html2pdf leaves a full-screen (invisible) overlay behind when it fails, which blocks all clicks.
    document.querySelectorAll('.html2pdf__overlay').forEach((node) => node.remove());
  }
}

export async function downloadPng(fileName: string): Promise<void> {
  const { default: html2canvas } = await import('html2canvas-pro');
  const canvas = await html2canvas(exportElement(), { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not encode PNG');
  downloadBlob(blob, `${safeFileName(fileName)}.png`);
}

export function downloadJson(data: unknown, fileName: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `${safeFileName(fileName, 'cv-backup')}.json`);
}

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
