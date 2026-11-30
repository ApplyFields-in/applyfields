/**
 * Shrinks a scanned PDF in the browser: each page is drawn as a JPEG and the PDF is rebuilt with the
 * same page sizes. Text can't be selected afterwards, which is fine for scans (they're pictures anyway).
 * Browser only. Throws a user-readable Error.
 */
import { fitToSize, type Encode } from './image-resize';

export const PDF_PRESETS = [200, 300, 500, 1000, 2000].map((maxKB) => ({
  id: String(maxKB),
  label: maxKB < 1000 ? `Under ${maxKB} KB` : `Under ${maxKB / 1000} MB`,
  maxKB,
}));

export const MAX_PAGES = 50; // ponytail: pages render one at a time, but 50+ is slow on low-end phones
const RENDER_DPI = 150; // sharp enough to read and print; the size search lowers it when needed
const MIN_SCALE = 0.5; // never below ~75 DPI, where small print stops being readable
const MIN_QUALITY = 0.3; // below this text gets blotchy, so shrink the pixels instead
const MAX_SIDE = 2200;
// What pdf-lib adds around the JPEGs (measured ~0.5 KB/page and ~1 KB/file; kept generous)
const PAGE_OVERHEAD = 1024;
const FILE_OVERHEAD = 2048;

export async function compressPdf(
  file: Blob,
  maxKB: number,
  onProgress?: (page: number, total: number) => void,
): Promise<Blob> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

  let doc: Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>;
  try {
    doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (e) {
    if ((e as Error).name === 'PasswordException') throw new Error('This PDF has a password. Remove it, then try again.');
    throw new Error('Could not read this PDF. It may be damaged.');
  }

  try {
    const total = doc.numPages;
    if (total > MAX_PAGES) throw new Error(`This PDF has ${total} pages. Please split it into parts of ${MAX_PAGES} pages or fewer.`);
    const { PDFDocument } = await import('pdf-lib');
    const out = await PDFDocument.create();
    let remaining = maxKB * 1024 - FILE_OVERHEAD;

    for (let i = 1; i <= total; i++) {
      onProgress?.(i, total);
      const page = await doc.getPage(i);
      const size = page.getViewport({ scale: 1 }); // in PDF points, rotation applied
      const viewport = page.getViewport({ scale: Math.min(RENDER_DPI / 72, MAX_SIDE / Math.max(size.width, size.height)) });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise; // white background by default

      const encode: Encode = (quality, scale) => {
        let src = canvas;
        if (scale < 1) {
          src = document.createElement('canvas');
          src.width = Math.max(1, Math.round(canvas.width * scale));
          src.height = Math.max(1, Math.round(canvas.height * scale));
          const ctx = src.getContext('2d')!;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(canvas, 0, 0, src.width, src.height);
        }
        return new Promise((resolve, reject) =>
          src.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode a page.'))), 'image/jpeg', quality),
        );
      };

      // Share what's left evenly over the pages still to go: a blank page's savings go to the next ones
      const budget = remaining / (total - i + 1) - PAGE_OVERHEAD;
      const jpg = budget > 0 ? await fitToSize(encode, budget, { shrink: true, minScale: MIN_SCALE, minQuality: MIN_QUALITY }) : null;
      canvas.width = 0; // free the page's pixels now, not at the next GC
      page.cleanup();
      if (!jpg) {
        throw new Error(
          `This PDF can't go under ${maxKB} KB and stay readable. Pick a bigger limit${total > 1 ? ' or split it into fewer pages' : ''}.`,
        );
      }
      remaining -= jpg.size + PAGE_OVERHEAD;
      const image = await out.embedJpg(await jpg.arrayBuffer());
      out.addPage([size.width, size.height]).drawImage(image, { x: 0, y: 0, width: size.width, height: size.height });
    }

    const result = new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' });
    if (result.size > maxKB * 1024) throw new Error(`Could not get this PDF under ${maxKB} KB. Pick a bigger limit.`);
    return result;
  } finally {
    await doc.destroy();
  }
}
