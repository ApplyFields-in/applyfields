export const MAX_AADHAAR_BINARY_BYTES = 2.5 * 1024 * 1024;
export const MAX_AADHAAR_IMAGE_SIDE = 2200;
export const MAX_AADHAAR_PDF_SIDE = 2600;
export const MAX_LOCAL_PICKED_FILE_BYTES = 25 * 1024 * 1024;

export class PdfPasswordRequiredError extends Error {
  readonly invalidPassword: boolean;

  constructor(message: string, invalidPassword = false) {
    super(message);
    this.name = 'PdfPasswordRequiredError';
    this.invalidPassword = invalidPassword;
  }
}

export interface PreparedAadhaarUpload {
  dataUrl: string;
  mimeType: 'image/png' | 'image/jpeg';
  byteLength: number;
  width: number;
  height: number;
}

export function isPdfFile(file: { type?: string; name?: string }): boolean {
  const mime = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();
  return mime === 'application/pdf' || name.endsWith('.pdf');
}

export function computeTargetDimensions(
  width: number,
  height: number,
  maxSide: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) {
    return { width: 800, height: 600 };
  }
  const longest = Math.max(width, height);
  if (longest <= maxSide) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const scale = maxSide / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: 'image/png' | 'image/jpeg',
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Browser could not encode the selected image.'));
      },
      mimeType,
      quality,
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Failed to encode image payload.'));
    };
    reader.onerror = () => reject(new Error('Failed to read prepared image.'));
    reader.readAsDataURL(blob);
  });
}

function drawScaledCanvas(
  source: HTMLCanvasElement,
  scale: number,
): HTMLCanvasElement {
  if (scale >= 0.999) return source;
  const scaled = document.createElement('canvas');
  scaled.width = Math.max(1, Math.round(source.width * scale));
  scaled.height = Math.max(1, Math.round(source.height * scale));
  const ctx = scaled.getContext('2d');
  if (!ctx) throw new Error('Browser canvas unavailable.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, scaled.width, scaled.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, scaled.width, scaled.height);
  return scaled;
}

async function renderPdfPageOneToCanvas(
  file: Blob,
  password?: string,
): Promise<HTMLCanvasElement> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  let doc: Awaited<ReturnType<typeof pdfjs.getDocument>['promise']>;
  try {
    doc = await pdfjs.getDocument({
      data: new Uint8Array(await file.arrayBuffer()),
      password: password || undefined,
    }).promise;
  } catch (err: unknown) {
    const e = err as { name?: string; code?: number };
    if (e?.name === 'PasswordException') {
      const wrongPassword = e.code === 2;
      throw new PdfPasswordRequiredError(
        wrongPassword
          ? 'Incorrect e-Aadhaar PDF password. Usually it is the first 4 CAPITAL letters of your name + birth year (e.g. RAME1998).'
          : 'This e-Aadhaar PDF is password-protected. Enter the PDF password to read the QR code.',
        wrongPassword,
      );
    }
    throw new Error('Could not open this PDF. It may be corrupted.');
  }

  try {
    const page = await doc.getPage(1);
    const baseViewport = page.getViewport({ scale: 1 });
    const target = computeTargetDimensions(
      baseViewport.width,
      baseViewport.height,
      MAX_AADHAAR_PDF_SIDE,
    );
    const scale = target.width / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(viewport.width));
    canvas.height = Math.max(1, Math.round(viewport.height));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser canvas unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    page.cleanup();
    return canvas;
  } finally {
    await doc.destroy();
  }
}

async function renderBitmapToCanvas(file: Blob): Promise<HTMLCanvasElement> {
  let bitmap: ImageBitmap;
  try {
    // Applies mobile camera EXIF orientation automatically and strips camera metadata
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Could not load image. Please select a clear PNG, JPG, WebP, or PDF Aadhaar file.');
  }

  try {
    const target = computeTargetDimensions(
      bitmap.width,
      bitmap.height,
      MAX_AADHAAR_IMAGE_SIDE,
    );
    const canvas = document.createElement('canvas');
    canvas.width = target.width;
    canvas.height = target.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Browser canvas unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, target.width, target.height);
    return canvas;
  } finally {
    bitmap.close();
  }
}

/**
 * Resizes and compresses a phone photo or e-Aadhaar PDF page in-browser so it never bloats into a
 * >10 MB PNG while retaining sharp enough pixels for server-side UIDAI QR decoding.
 */
export async function prepareAadhaarUpload(
  file: File,
  options?: { pdfPassword?: string },
): Promise<PreparedAadhaarUpload> {
  if (file.size === 0) {
    throw new Error('Selected file is empty.');
  }
  if (file.size > MAX_LOCAL_PICKED_FILE_BYTES) {
    throw new Error('File is too large (over 25 MB). Please choose a smaller photo or PDF.');
  }

  const pdfMode = isPdfFile(file);
  const canvas = pdfMode
    ? await renderPdfPageOneToCanvas(file, options?.pdfPassword)
    : await renderBitmapToCanvas(file);

  const tryLosslessPngFirst = pdfMode || file.type === 'image/png';

  try {
    if (tryLosslessPngFirst) {
      const pngBlob = await canvasToBlob(canvas, 'image/png');
      if (pngBlob.size <= MAX_AADHAAR_BINARY_BYTES) {
        return {
          dataUrl: await blobToDataUrl(pngBlob),
          mimeType: 'image/png',
          byteLength: pngBlob.size,
          width: canvas.width,
          height: canvas.height,
        };
      }
    }

    const attempts: ReadonlyArray<{ scale: number; quality: number }> = [
      { scale: 1.0, quality: 0.92 },
      { scale: 1.0, quality: 0.85 },
      { scale: 0.84, quality: 0.84 },
      { scale: 0.7, quality: 0.8 },
      { scale: 0.56, quality: 0.76 },
    ];

    let bestBlob: Blob | null = null;
    let bestWidth = canvas.width;
    let bestHeight = canvas.height;

    for (const attempt of attempts) {
      const targetCanvas = drawScaledCanvas(canvas, attempt.scale);
      const jpegBlob = await canvasToBlob(targetCanvas, 'image/jpeg', attempt.quality);
      bestBlob = jpegBlob;
      bestWidth = targetCanvas.width;
      bestHeight = targetCanvas.height;
      if (targetCanvas !== canvas) {
        targetCanvas.width = 0;
        targetCanvas.height = 0;
      }
      if (jpegBlob.size <= MAX_AADHAAR_BINARY_BYTES) {
        break;
      }
    }

    if (!bestBlob || bestBlob.size > 8 * 1024 * 1024) {
      throw new Error('Could not shrink this image under the upload limit. Please crop closer to the Aadhaar card.');
    }

    return {
      dataUrl: await blobToDataUrl(bestBlob),
      mimeType: 'image/jpeg',
      byteLength: bestBlob.size,
      width: bestWidth,
      height: bestHeight,
    };
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
