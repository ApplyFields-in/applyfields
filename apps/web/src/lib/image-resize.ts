/**
 * Shrinks a photo to fit an upload rule ("JPG, 200×230 px, 20–50 KB") entirely in the browser:
 * the file never leaves the device. Self-check: `node packages/types/src/image-fit.check.ts`.
 */

import type { Encode as SharedEncode, ResizeTarget } from '@applyfields/types';
import { fitToSize, padJpegBytes } from '@applyfields/types/src/image-fit';

// Presets, the size search and the padding are shared with the mobile app. Runtime imports use the
// file path: the package index re-exports with .js names (for the API) that Turbopack can't resolve.
export { PRESETS, fitToSize, formatSize, type FitOptions, type Preset, type ResizeTarget } from '@applyfields/types/src/image-fit';
export type Encode = SharedEncode<Blob>;

/** Pads a JPEG up to minBytes (see padJpegBytes). */
export async function padJpeg(blob: Blob, minBytes: number): Promise<Blob> {
  if (blob.size >= minBytes) return blob;
  return new Blob([padJpegBytes(new Uint8Array(await blob.arrayBuffer()), minBytes) as BlobPart], { type: 'image/jpeg' });
}

/** Longest side when the shape is kept: plenty for any form, and keeps big phone photos fast. */
const MAX_SIDE = 2000;

export interface ResizeResult {
  blob: Blob;
  width: number;
  height: number;
}

/** Browser only. Throws a user-readable Error when the image can't be read or can't fit. */
export async function resizeImage(file: Blob, t: ResizeTarget): Promise<ResizeResult> {
  let img: ImageBitmap;
  try {
    img = await createImageBitmap(file); // applies EXIF rotation, so phone photos stay upright
  } catch {
    throw new Error('Could not read this image. Please use a JPG, PNG or WebP file.');
  }
  const fixed = !!(t.width && t.height);
  const fit = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));

  const encode: Encode = (quality, scale) => {
    const w = Math.max(1, Math.round((fixed ? t.width! : img.width * fit * scale)));
    const h = Math.max(1, Math.round((fixed ? t.height! : img.height * fit * scale)));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff'; // transparent PNG areas would turn black in a JPEG
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    if (fixed) {
      // Centre-crop ("cover") so the face/signature isn't squashed
      const s = Math.max(w / img.width, h / img.height);
      const sw = w / s;
      const sh = h / s;
      ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
    } else {
      ctx.drawImage(img, 0, 0, w, h);
    }
    return new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode the image.'))), 'image/jpeg', quality),
    );
  };

  const blob = await fitToSize(encode, t.maxKB * 1024, { shrink: !fixed });
  img.close();
  if (!blob) throw new Error(`This image can't be made smaller than ${t.maxKB} KB at this size.`);
  // Read the real size: the last encode tried is not always the one returned
  const out = await createImageBitmap(blob);
  const result = { width: out.width, height: out.height };
  out.close();
  return { blob: t.minKB ? await padJpeg(blob, t.minKB * 1024) : blob, ...result };
}
