/**
 * Shrinks a photo to fit an upload rule ("JPG, 200×230 px, 20–50 KB") entirely in the browser:
 * the file never leaves the device. Self-check: `node src/lib/image-resize.check.ts`.
 */

export interface ResizeTarget {
  /** Exact output size in px. Both set = centre-crop to that shape; unset = keep the shape. */
  width?: number;
  height?: number;
  minKB?: number;
  maxKB: number;
}

export interface Preset extends ResizeTarget {
  id: string;
  label: string;
  hint: string;
}

// Named by spec, not by exam: rules change every notification, so the user checks theirs.
export const PRESETS: Preset[] = [
  { id: 'photo', label: 'Passport photo', hint: '200×230 px · 20–50 KB', width: 200, height: 230, minKB: 20, maxKB: 50 },
  { id: 'sign', label: 'Signature', hint: '140×60 px · 10–20 KB', width: 140, height: 60, minKB: 10, maxKB: 20 },
  { id: 'thumb', label: 'Thumb impression', hint: '240×240 px · 20–50 KB', width: 240, height: 240, minKB: 20, maxKB: 50 },
  { id: '100', label: 'Under 100 KB', hint: 'Keeps the shape', maxKB: 100 },
  { id: '200', label: 'Under 200 KB', hint: 'Keeps the shape', maxKB: 200 },
  { id: '500', label: 'Under 500 KB', hint: 'Keeps the shape', maxKB: 500 },
  { id: '1000', label: 'Under 1 MB', hint: 'Good for your document vault', maxKB: 1000 },
];

/** Encodes the image as JPEG at `quality` (0–1) with its pixel size multiplied by `scale`. */
export type Encode = (quality: number, scale: number) => Promise<Blob>;

const MIN_QUALITY = 0.05;
const MAX_QUALITY = 0.95;

export interface FitOptions {
  /** Allow shrinking the pixels (false = the shape is fixed, quality only). */
  shrink: boolean;
  /** Smallest pixel scale allowed, so text stays readable. Default 0 = no floor. */
  minScale?: number;
  /** Lowest JPEG quality tried before shrinking the pixels instead. */
  minQuality?: number;
}

/**
 * Best-looking JPEG that is ≤ maxBytes: binary search on quality; if even the lowest quality is too
 * big and shrinking is allowed, shrink the pixels by 20% and search again. null = can't fit.
 */
export async function fitToSize(encode: Encode, maxBytes: number, opts: FitOptions): Promise<Blob | null> {
  const minQuality = opts.minQuality ?? MIN_QUALITY;
  for (let scale = 1, round = 0; round < 12 && scale >= (opts.minScale ?? 0); round++, scale *= 0.8) {
    const top = await encode(MAX_QUALITY, scale);
    if (top.size <= maxBytes) return top;
    let lo = minQuality;
    let hi = MAX_QUALITY;
    let best: Blob | null = null;
    const low = await encode(lo, scale);
    if (low.size <= maxBytes) {
      best = low;
      for (let i = 0; i < 7; i++) {
        const q = (lo + hi) / 2;
        const b = await encode(q, scale);
        if (b.size <= maxBytes) [best, lo] = [b, q];
        else hi = q;
      }
      return best;
    }
    if (!opts.shrink) return null;
  }
  return null;
}

/** 18 KB / 1.2 MB, for showing file sizes. */
export const formatSize = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/**
 * Portals reject files *under* their minimum. A JPEG comment segment (FF FE) adds bytes without
 * touching the picture, so a small file is padded up to minBytes.
 */
export async function padJpeg(blob: Blob, minBytes: number): Promise<Blob> {
  let missing = minBytes - blob.size;
  if (missing <= 0) return blob;
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const parts: Uint8Array[] = [bytes.subarray(0, 2)]; // SOI marker, comments go right after it
  while (missing > 0) {
    const data = Math.min(Math.max(missing - 4, 0), 65533); // segment length field caps at 65535
    const seg = new Uint8Array(4 + data);
    seg.set([0xff, 0xfe, (data + 2) >> 8, (data + 2) & 0xff]);
    parts.push(seg);
    missing -= seg.length;
  }
  parts.push(bytes.subarray(2));
  return new Blob(parts as BlobPart[], { type: 'image/jpeg' });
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
