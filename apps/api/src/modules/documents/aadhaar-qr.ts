import { BadRequestException } from '@nestjs/common';
import { createVerify } from 'node:crypto';
import * as zlib from 'node:zlib';
import jsQRImport from 'jsqr';
import { PNG } from 'pngjs';
import type { ExtractedFieldItem } from '@applyfields/types';
import { maskAadhaarIn } from './document-fields.js';

type JsQrFn = (
  data: Uint8ClampedArray,
  width: number,
  height: number,
  options?: { inversionAttempts?: 'dontInvert' | 'onlyInvert' | 'attemptBoth' | 'invertFirst' },
) => { data: string } | null;

// Handle CJS/ESM interop cleanly under NodeNext
const jsQR: JsQrFn =
  typeof jsQRImport === 'function'
    ? (jsQRImport as unknown as JsQrFn)
    : (jsQRImport as unknown as { default: JsQrFn }).default;

export interface ParsedAadhaarQr {
  format: 'uidai_secure_qr' | 'uidai_xml_qr';
  last4: string;
  maskedNumber: string;
  name: string | null;
  dob: string | null;
  gender: string | null;
  state: string | null;
  pincode: string | null;
  signatureVerified: boolean;
  verificationStatus: 'verified' | 'unverified';
  extractedFields: ExtractedFieldItem[];
}

export interface RgbaFrame {
  data: Uint8ClampedArray;
  width: number;
  height: number;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46] as const; // %PDF

const MAX_QR_IMAGE_DIMENSION = 4500;
const MAX_QR_PIXELS = 20_000_000;
const RSA_2048_SIGNATURE_BYTES = 256;
const PEM_BLOCK_RE = /-----BEGIN [^-]+-----[\s\S]+?-----END [^-]+-----/g;
const UTF8_FATAL_DECODER = new TextDecoder('utf-8', { fatal: true });

export function isPngBuffer(buffer: Buffer): boolean {
  if (buffer.length < PNG_SIGNATURE.length) return false;
  return PNG_SIGNATURE.every((b, idx) => buffer[idx] === b);
}

export function isJpegBuffer(buffer: Buffer): boolean {
  if (buffer.length < JPEG_SIGNATURE.length) return false;
  return JPEG_SIGNATURE.every((b, idx) => buffer[idx] === b);
}

export function isPdfBuffer(buffer: Buffer): boolean {
  if (buffer.length < PDF_SIGNATURE.length) return false;
  return PDF_SIGNATURE.every((b, idx) => buffer[idx] === b);
}

/**
 * Reads trusted UIDAI public keys/certificates from `UIDAI_QR_PUBLIC_KEYS_PEM` (if configured).
 * Returns an empty array unless authentic UIDAI certificates are explicitly provided.
 */
export function getConfiguredUidaiPublicKeys(): string[] {
  const raw = process.env.UIDAI_QR_PUBLIC_KEYS_PEM;
  if (!raw || !raw.trim()) return [];
  const normalized = raw.replace(/\\n/g, '\n');
  return normalized.match(PEM_BLOCK_RE) ?? [];
}

/**
 * Verifies the trailing 256-byte RSA-SHA256 signature on an inflated UIDAI Secure QR byte stream
 * against configured trusted UIDAI public keys/certificates.
 */
export function verifyUidaiSecureQrSignature(
  decompressed: Buffer,
  publicKeysPem: readonly string[] = getConfiguredUidaiPublicKeys(),
): boolean {
  if (decompressed.length <= RSA_2048_SIGNATURE_BYTES || publicKeysPem.length === 0) {
    return false;
  }

  const signedPayload = decompressed.subarray(
    0,
    decompressed.length - RSA_2048_SIGNATURE_BYTES,
  );
  const signature = decompressed.subarray(
    decompressed.length - RSA_2048_SIGNATURE_BYTES,
  );

  for (const keyPem of publicKeysPem) {
    try {
      const verifier = createVerify('RSA-SHA256');
      verifier.update(signedPayload);
      verifier.end();
      if (verifier.verify(keyPem, signature)) {
        return true;
      }
    } catch {
      // Ignore invalid or mismatched certificates and test remaining configured keys
    }
  }

  return false;
}

function bigIntToBuffer(value: bigint): Buffer {
  let hex = value.toString(16);
  if (hex.length % 2 !== 0) hex = `0${hex}`;
  return Buffer.from(hex, 'hex');
}

function splitByteDelimiter(buf: Buffer, delimiter = 0xff, maxFields = 24): Buffer[] {
  const parts: Buffer[] = [];
  let start = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === delimiter) {
      parts.push(buf.subarray(start, i));
      start = i + 1;
      if (parts.length >= maxFields) break;
    }
  }
  if (parts.length < maxFields && start <= buf.length) {
    parts.push(buf.subarray(start));
  }
  return parts;
}

function decodeFieldBytes(raw: Buffer): string {
  try {
    return UTF8_FATAL_DECODER.decode(raw);
  } catch {
    return raw.toString('latin1');
  }
}

function cleanField(raw: Buffer | undefined): string | null {
  if (!raw || raw.length === 0) return null;
  const text = maskAadhaarIn(decodeFieldBytes(raw).replace(/\0/g, '').trim());
  return text.length > 0 ? text : null;
}

function normalizeGender(val: string | null): string | null {
  if (!val) return null;
  const upper = val.trim().toUpperCase();
  if (upper === 'M' || upper === 'MALE') return 'Male';
  if (upper === 'F' || upper === 'FEMALE') return 'Female';
  if (upper === 'T' || upper === 'TRANSGENDER') return 'Transgender';
  return val.trim();
}

function parseXmlAttr(xml: string, attr: string): string | null {
  const match = xml.match(new RegExp(`${attr}\\s*=\\s*"([^"]*)"`, 'i'));
  return match?.[1] ? maskAadhaarIn(match[1].trim()) : null;
}

function inflateQrPayload(compressed: Buffer): Buffer {
  try {
    return zlib.inflateSync(compressed, { maxOutputLength: 512 * 1024 });
  } catch {
    return zlib.inflateRawSync(compressed, { maxOutputLength: 512 * 1024 });
  }
}

/**
 * Decodes official UIDAI Secure QR numeric payloads (BigInt -> zlib DEFLATE -> 0xFF delimited fields)
 * as well as legacy Aadhaar XML QR codes, returning ONLY the last 4 digits and safe metadata.
 * Sets `signatureVerified: true` ONLY when a trusted UIDAI certificate verifies the trailing
 * 256-byte RSA-SHA256 signature; legacy XML QRs and unverified QRs are marked `unverified`.
 */
export function parseUidaiSecureQr(
  qrText: string,
  options?: { publicKeysPem?: readonly string[] },
): ParsedAadhaarQr {
  const trimmed = qrText.trim();

  // 1. Legacy XML QR (<PrintLetterBarcodeData uid="123456789012" ... />) — unsigned format
  if (trimmed.startsWith('<') && /PrintLetterBarcodeData/i.test(trimmed)) {
    const uidMatch = trimmed.match(/uid\s*=\s*"([^"]+)"/i);
    const digits = uidMatch?.[1]?.replace(/\D/g, '') ?? '';
    if (digits.length < 4) {
      throw new BadRequestException('Aadhaar QR does not contain a valid Aadhaar reference.');
    }
    const last4 = digits.slice(-4);
    const name = parseXmlAttr(trimmed, 'name');
    const dob = parseXmlAttr(trimmed, 'dob') ?? parseXmlAttr(trimmed, 'yob');
    const gender = normalizeGender(parseXmlAttr(trimmed, 'gender'));
    const state = parseXmlAttr(trimmed, 'state');
    const pincode = parseXmlAttr(trimmed, 'pc');
    return buildParsedResult('uidai_xml_qr', last4, false, { name, dob, gender, state, pincode });
  }

  // 2. Official UIDAI Secure QR v2+: decimal BigInt string representing zlib-compressed byte stream
  if (!/^\d{20,}$/.test(trimmed)) {
    throw new BadRequestException('QR code is not a valid UIDAI Secure QR payload.');
  }

  let decompressed: Buffer;
  try {
    const compressed = bigIntToBuffer(BigInt(trimmed));
    decompressed = inflateQrPayload(compressed);
  } catch {
    throw new BadRequestException('Could not decode UIDAI Secure QR compressed payload.');
  }

  const signatureVerified = verifyUidaiSecureQrSignature(
    decompressed,
    options?.publicKeysPem,
  );

  const fields = splitByteDelimiter(decompressed, 0xff, 20);
  if (fields.length < 5) {
    throw new BadRequestException('Incomplete UIDAI Secure QR payload.');
  }

  const first = cleanField(fields[0]) ?? '';
  const hasVersionPrefix = /^V\d+$/i.test(first);
  let refOffset: number;
  if (hasVersionPrefix) {
    const second = cleanField(fields[1]) ?? '';
    if (['0', '1', '2', '3', '4', '5'].includes(second)) {
      refOffset = 2;
    } else if (/^\d{4,}$/.test(second.replace(/\D/g, ''))) {
      refOffset = 1;
    } else {
      throw new BadRequestException('Unrecognized UIDAI Secure QR indicator.');
    }
  } else if (['0', '1', '2', '3', '4', '5'].includes(first)) {
    refOffset = 1;
  } else {
    throw new BadRequestException('Unrecognized UIDAI Secure QR indicator.');
  }

  // UIDAI Secure QR stores referenceId starting with the last 4 digits of Aadhaar + timestamp.
  const referenceId = (cleanField(fields[refOffset]) ?? '').replace(/\D/g, '');
  if (referenceId.length < 4) {
    throw new BadRequestException('Missing Aadhaar last-4 reference in UIDAI Secure QR.');
  }
  const last4 = referenceId.slice(0, 4);

  const name = cleanField(fields[refOffset + 1]);
  const dob = cleanField(fields[refOffset + 2]);
  const gender = normalizeGender(cleanField(fields[refOffset + 3]));

  const primaryPin = cleanField(fields[refOffset + 9]);
  let pincode = primaryPin && /^\d{6}$/.test(primaryPin) ? primaryPin : null;
  if (!pincode) {
    for (let idx = refOffset + 8; idx <= refOffset + 11; idx++) {
      const candidate = cleanField(fields[idx]);
      if (candidate && /^[1-9]\d{5}$/.test(candidate)) {
        pincode = candidate;
        break;
      }
    }
  }
  const state = cleanField(fields[refOffset + 11]);

  return buildParsedResult('uidai_secure_qr', last4, signatureVerified, {
    name,
    dob,
    gender,
    state,
    pincode,
  });
}

function buildParsedResult(
  format: 'uidai_secure_qr' | 'uidai_xml_qr',
  last4: string,
  signatureVerified: boolean,
  meta: {
    name: string | null;
    dob: string | null;
    gender: string | null;
    state: string | null;
    pincode: string | null;
  },
): ParsedAadhaarQr {
  const maskedNumber = `XXXX XXXX ${last4}`;
  const extractedFields: ExtractedFieldItem[] = [
    {
      key: 'aadhaar_last4',
      label: 'Aadhaar Number (Masked)',
      value: maskedNumber,
      isSensitive: true,
      category: 'identity',
    },
  ];

  if (meta.name) {
    extractedFields.push({
      key: 'full_name',
      label: 'Full Name (Aadhaar QR)',
      value: meta.name,
      category: 'personal',
    });
  }
  if (meta.dob) {
    extractedFields.push({
      key: 'dob',
      label: 'Date of Birth (Aadhaar QR)',
      value: meta.dob,
      category: 'personal',
    });
  }
  if (meta.gender) {
    extractedFields.push({
      key: 'gender',
      label: 'Gender (Aadhaar QR)',
      value: meta.gender,
      category: 'personal',
    });
  }
  if (meta.state) {
    extractedFields.push({
      key: 'state',
      label: 'State (Aadhaar QR)',
      value: meta.state,
      category: 'general',
    });
  }
  if (meta.pincode) {
    extractedFields.push({
      key: 'pincode',
      label: 'PIN Code (Aadhaar QR)',
      value: meta.pincode,
      category: 'general',
    });
  }

  return {
    format,
    last4,
    maskedNumber,
    name: meta.name,
    dob: meta.dob,
    gender: meta.gender,
    state: meta.state,
    pincode: meta.pincode,
    signatureVerified,
    verificationStatus: signatureVerified ? 'verified' : 'unverified',
    extractedFields,
  };
}

/** Encodes (and optionally RSA-signs) a UIDAI Secure QR v2 payload string for tests. */
export function buildUidaiSecureQrPayloadForTest(
  params: {
    last4: string;
    name: string;
    dob: string;
    gender: string;
    state: string;
    pincode: string;
  },
  options?: { signature?: Buffer },
): string {
  const refId = `${params.last4}20261227120000123`;
  const parts = [
    'V2',
    '0',
    refId,
    params.name,
    params.dob,
    params.gender,
    'S/O Test',
    'Hyderabad',
    '',
    '1-2-3',
    'Madhapur',
    params.pincode,
    'Madhapur SO',
    params.state,
    'Main Rd',
    'Serilingampally',
    'Hyderabad',
  ];
  const textBytes = Buffer.concat(
    parts.flatMap((part, idx) =>
      idx < parts.length - 1
        ? [Buffer.from(part, 'latin1'), Buffer.from([0xff])]
        : [Buffer.from(part, 'latin1')],
    ),
  );
  const fullPayload = options?.signature
    ? Buffer.concat([textBytes, options.signature])
    : textBytes;
  const deflated = zlib.deflateSync(fullPayload);
  return BigInt(`0x${deflated.toString('hex')}`).toString(10);
}

/** Checks PNG IHDR dimensions without decompressing oversized/corrupt chunks. */
function assertPngHeaderBounds(pngBuffer: Buffer): void {
  if (pngBuffer.length < 24 || pngBuffer.toString('ascii', 12, 16) !== 'IHDR') {
    throw new BadRequestException('Aadhaar PNG image appears corrupted or unreadable.');
  }
  const width = pngBuffer.readUInt32BE(16);
  const height = pngBuffer.readUInt32BE(20);
  if (
    width <= 0 ||
    height <= 0 ||
    width > MAX_QR_IMAGE_DIMENSION ||
    height > MAX_QR_IMAGE_DIMENSION ||
    width * height > MAX_QR_PIXELS
  ) {
    throw new BadRequestException('Aadhaar image dimensions exceed supported bounds.');
  }
}

function readPngFrame(pngBuffer: Buffer): RgbaFrame {
  assertPngHeaderBounds(pngBuffer);
  let png: PNG;
  try {
    png = PNG.sync.read(pngBuffer);
  } catch {
    throw new BadRequestException('Aadhaar PNG image appears corrupted or unreadable.');
  }
  return {
    data: new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.byteLength),
    width: png.width,
    height: png.height,
  };
}

async function readBitmapViaCanvas(imageBuffer: Buffer): Promise<RgbaFrame> {
  const { createCanvas, loadImage } = await import('@napi-rs/canvas');
  let img: Awaited<ReturnType<typeof loadImage>>;
  try {
    img = await loadImage(imageBuffer);
  } catch {
    throw new BadRequestException('Aadhaar image appears corrupted or unreadable.');
  }
  if (img.width <= 0 || img.height <= 0) {
    throw new BadRequestException('Aadhaar image dimensions are invalid.');
  }

  // Downscale oversized raw images cleanly within MAX_QR_IMAGE_DIMENSION
  const scale = Math.min(1, MAX_QR_IMAGE_DIMENSION / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));
  if (width * height > MAX_QR_PIXELS) {
    throw new BadRequestException('Aadhaar image dimensions exceed supported bounds.');
  }

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  const imageData = ctx.getImageData(0, 0, width, height);
  return {
    data: imageData.data,
    width,
    height,
  };
}

function toRgbaFrame(
  rawData: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  channels: number,
): RgbaFrame {
  const out = new Uint8ClampedArray(width * height * 4);
  if (channels === 4) {
    out.set(rawData);
  } else if (channels === 3) {
    for (let src = 0, dst = 0; dst < out.length; src += 3, dst += 4) {
      out[dst] = rawData[src];
      out[dst + 1] = rawData[src + 1];
      out[dst + 2] = rawData[src + 2];
      out[dst + 3] = 255;
    }
  } else if (channels === 1) {
    for (let src = 0, dst = 0; dst < out.length; src++, dst += 4) {
      const v = rawData[src];
      out[dst] = v;
      out[dst + 1] = v;
      out[dst + 2] = v;
      out[dst + 3] = 255;
    }
  }
  return { data: out, width, height };
}

async function readPdfFrames(pdfBuffer: Buffer): Promise<RgbaFrame[]> {
  const frames: RgbaFrame[] = [];
  const { extractImages, renderPageAsImage } = await import('unpdf');
  const canvasImport = () => import('@napi-rs/canvas');

  // 1. Scan discrete raster images embedded on page 1 (if the QR is a crisp XObject in e-Aadhaar)
  try {
    const embedded = await extractImages(new Uint8Array(pdfBuffer), 1);
    for (const img of embedded) {
      if (
        img.width >= 100 &&
        img.height >= 100 &&
        img.width <= MAX_QR_IMAGE_DIMENSION &&
        img.height <= MAX_QR_IMAGE_DIMENSION
      ) {
        frames.push(toRgbaFrame(img.data, img.width, img.height, img.channels));
      }
    }
  } catch {
    // Continue to full-page rendering fallback
  }

  // 2. Render page 1 at high width (2400px) in case QR is vector-drawn or masked in PDF paths
  try {
    const renderedArrayBuffer = await renderPageAsImage(new Uint8Array(pdfBuffer), 1, {
      width: 2400,
      canvasImport,
    });
    frames.push(readPngFrame(Buffer.from(renderedArrayBuffer)));
  } catch {
    if (frames.length === 0) {
      throw new BadRequestException(
        'Could not open this PDF. If your e-Aadhaar PDF is password-protected, please upload a screenshot or unlock it first.',
      );
    }
  }

  return frames;
}

/**
 * Integral-image adaptive thresholding (Bradley-Roth): turns unevenly lit or shadowed phone
 * camera photos into crisp black/white RGBA pixels for jsQR.
 */
function adaptiveThresholdRgba(frame: RgbaFrame, sensitivity: number): RgbaFrame {
  const { data, width, height } = frame;
  const total = width * height;
  const lum = new Uint8Array(total);
  const stride = width + 1;
  // Float64Array avoids 32-bit int overflow when width * height > ~8.4 MP
  const integral = new Float64Array(stride * (height + 1));

  for (let y = 0; y < height; y++) {
    let rowSum = 0;
    const yOff = y * width;
    const curRow = (y + 1) * stride;
    const prevRow = y * stride;
    for (let x = 0; x < width; x++) {
      const p = (yOff + x) << 2;
      const gray = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
      lum[yOff + x] = gray;
      rowSum += gray;
      integral[curRow + x + 1] = integral[prevRow + x + 1] + rowSum;
    }
  }

  const radius = Math.max(8, Math.floor(Math.min(width, height) / 36));
  const thresholdFactor = 1 - sensitivity;
  const out = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    const y1 = Math.max(0, y - radius);
    const y2 = Math.min(height - 1, y + radius);
    const topOff = y1 * stride;
    const botOff = (y2 + 1) * stride;
    const yOff = y * width;

    for (let x = 0; x < width; x++) {
      const x1 = Math.max(0, x - radius);
      const x2 = Math.min(width - 1, x + radius);
      const count = (x2 - x1 + 1) * (y2 - y1 + 1);
      const sum =
        integral[botOff + x2 + 1] -
        integral[topOff + x2 + 1] -
        integral[botOff + x1] +
        integral[topOff + x1];
      const val = lum[yOff + x] * count < sum * thresholdFactor ? 0 : 255;
      const p = (yOff + x) << 2;
      out[p] = val;
      out[p + 1] = val;
      out[p + 2] = val;
      out[p + 3] = 255;
    }
  }

  return { data: out, width, height };
}

function cropRgba(
  frame: RgbaFrame,
  region: { x: number; y: number; w: number; h: number },
): RgbaFrame {
  const x0 = Math.max(0, Math.floor(frame.width * region.x));
  const y0 = Math.max(0, Math.floor(frame.height * region.y));
  const w = Math.max(1, Math.min(frame.width - x0, Math.ceil(frame.width * region.w)));
  const h = Math.max(1, Math.min(frame.height - y0, Math.ceil(frame.height * region.h)));
  const out = new Uint8ClampedArray(w * h * 4);

  for (let row = 0; row < h; row++) {
    const srcStart = ((y0 + row) * frame.width + x0) << 2;
    const srcEnd = srcStart + (w << 2);
    out.set(frame.data.subarray(srcStart, srcEnd), row * (w << 2));
  }

  return { data: out, width: w, height: h };
}

function upscaleRgba2x(frame: RgbaFrame): RgbaFrame {
  const w2 = frame.width * 2;
  const h2 = frame.height * 2;
  const out = new Uint8ClampedArray(w2 * h2 * 4);
  const src = frame.data;
  const sw = frame.width;
  const sh = frame.height;

  for (let y = 0; y < h2; y++) {
    const sy = Math.min(sh - 1, y >> 1);
    const dstRow = y * w2;
    const srcRow = sy * sw;
    for (let x = 0; x < w2; x++) {
      const sx = Math.min(sw - 1, x >> 1);
      const sp = (srcRow + sx) << 2;
      const dp = (dstRow + x) << 2;
      out[dp] = src[sp];
      out[dp + 1] = src[sp + 1];
      out[dp + 2] = src[sp + 2];
      out[dp + 3] = 255;
    }
  }

  return { data: out, width: w2, height: h2 };
}

function rotateRgbaClockwise90(frame: RgbaFrame): RgbaFrame {
  const { data, width, height } = frame;
  const out = new Uint8ClampedArray(data.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sp = (y * width + x) << 2;
      const nx = height - 1 - y;
      const ny = x;
      const dp = (ny * height + nx) << 2;
      out[dp] = data[sp];
      out[dp + 1] = data[sp + 1];
      out[dp + 2] = data[sp + 2];
      out[dp + 3] = data[sp + 3];
    }
  }
  return { data: out, width: height, height: width };
}

function tryJsQr(frame: RgbaFrame): string | null {
  return (
    jsQR(frame.data, frame.width, frame.height, { inversionAttempts: 'attemptBoth' })?.data ?? null
  );
}

const CROP_REGIONS: ReadonlyArray<{ x: number; y: number; w: number; h: number }> = [
  { x: 0, y: 0.42, w: 1, h: 0.58 }, // bottom half (e-Aadhaar cutout & back side)
  { x: 0.42, y: 0.42, w: 0.58, h: 0.58 }, // lower-right quadrant
  { x: 0, y: 0.42, w: 0.58, h: 0.58 }, // lower-left quadrant
  { x: 0.42, y: 0, w: 0.58, h: 0.58 }, // upper-right quadrant (letter/card portrait)
  { x: 0, y: 0, w: 1, h: 0.58 }, // top half
  { x: 0.15, y: 0.15, w: 0.7, h: 0.7 }, // center band
  { x: 0.45, y: 0.25, w: 0.55, h: 0.55 }, // right middle band
];

function decodeQrFromRgbaFrame(frame: RgbaFrame): string | null {
  // Pass 1: Direct scan (fast path)
  const direct = tryJsQr(frame);
  if (direct) return direct;

  // Pass 2: Adaptive thresholding on full image (recovers shadowed/glare phone photos)
  const thresh14 = adaptiveThresholdRgba(frame, 0.14);
  const adapted = tryJsQr(thresh14);
  if (adapted) return adapted;

  const thresh06 = adaptiveThresholdRgba(frame, 0.06);
  const adaptedSoft = tryJsQr(thresh06);
  if (adaptedSoft) return adaptedSoft;

  // Pass 3: Overlapping region crops + 2x upscale for small QRs on A4 e-Aadhaar pages or wide shots
  for (const region of CROP_REGIONS) {
    const cropped = cropRgba(frame, region);
    const candidate = Math.max(cropped.width, cropped.height) < 1400 ? upscaleRgba2x(cropped) : cropped;
    const hit = tryJsQr(candidate) ?? tryJsQr(adaptiveThresholdRgba(candidate, 0.12));
    if (hit) return hit;
  }

  // Pass 4: 90° and 270° rotated passes (sideways phone photos)
  const rot90 = rotateRgbaClockwise90(thresh14);
  const hit90 = tryJsQr(rot90);
  if (hit90) return hit90;

  const rot270 = rotateRgbaClockwise90(rotateRgbaClockwise90(rot90));
  return tryJsQr(rot270);
}

/**
 * Decodes a UIDAI QR payload from an uploaded PNG, JPEG, or PDF buffer on the server,
 * running adaptive lighting normalization and multi-region/upscaled scans for phone photos and
 * e-Aadhaar pages. Discards all image pixel buffers on return.
 */
export async function decodeQrFromImageBuffer(buffer: Buffer): Promise<string | null> {
  if (isPngBuffer(buffer)) {
    return decodeQrFromRgbaFrame(readPngFrame(buffer));
  }
  if (isJpegBuffer(buffer)) {
    return decodeQrFromRgbaFrame(await readBitmapViaCanvas(buffer));
  }
  if (isPdfBuffer(buffer)) {
    const frames = await readPdfFrames(buffer);
    for (const frame of frames) {
      const hit = decodeQrFromRgbaFrame(frame);
      if (hit) return hit;
    }
    return null;
  }
  throw new BadRequestException(
    'Aadhaar file must be a PNG, JPEG, or PDF showing the UIDAI QR code.',
  );
}
