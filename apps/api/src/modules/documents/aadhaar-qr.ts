import { BadRequestException } from '@nestjs/common';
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

export interface MaskBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ParsedAadhaarQr {
  format: 'uidai_secure_qr' | 'uidai_xml_qr';
  last4: string;
  maskedNumber: string;
  name: string | null;
  dob: string | null;
  gender: string | null;
  state: string | null;
  pincode: string | null;
  extractedFields: ExtractedFieldItem[];
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const MAX_QR_IMAGE_DIMENSION = 4500;

export function isPngBuffer(buffer: Buffer): boolean {
  if (buffer.length < PNG_SIGNATURE.length) return false;
  return PNG_SIGNATURE.every((b, idx) => buffer[idx] === b);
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

function cleanField(raw: Buffer | undefined): string | null {
  if (!raw || raw.length === 0) return null;
  const text = maskAadhaarIn(raw.toString('latin1').replace(/\0/g, '').trim());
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

/**
 * Decodes official UIDAI Secure QR numeric payloads (BigInt -> zlib DEFLATE -> 0xFF delimited fields)
 * as well as legacy Aadhaar XML QR codes, returning ONLY the last 4 digits and safe metadata.
 * Raw 12-digit numbers, photos, email/mobile hashes, and cryptographic blobs are discarded immediately.
 */
export function parseUidaiSecureQr(qrText: string): ParsedAadhaarQr {
  const trimmed = qrText.trim();

  // 1. Legacy XML QR (<PrintLetterBarcodeData uid="123456789012" ... />)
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
    return buildParsedResult('uidai_xml_qr', last4, { name, dob, gender, state, pincode });
  }

  // 2. Official UIDAI Secure QR v2+: decimal BigInt string representing zlib-compressed byte stream
  if (!/^\d{20,}$/.test(trimmed)) {
    throw new BadRequestException(
      'QR code is not a valid UIDAI Secure QR payload.',
    );
  }

  let compressed: Buffer;
  let decompressed: Buffer;
  try {
    compressed = bigIntToBuffer(BigInt(trimmed));
    decompressed = zlib.inflateSync(compressed, { maxOutputLength: 512 * 1024 });
  } catch {
    throw new BadRequestException(
      'Could not decode UIDAI Secure QR compressed payload.',
    );
  }

  const fields = splitByteDelimiter(decompressed, 0xff, 20);
  if (fields.length < 5) {
    throw new BadRequestException('Incomplete UIDAI Secure QR payload.');
  }

  const first = cleanField(fields[0]) ?? '';
  const hasVersionPrefix = /^V\d+$/i.test(first);
  const flagIndex = hasVersionPrefix ? 1 : 0;
  const flag = cleanField(fields[flagIndex]) ?? '';
  if (!['0', '1', '2', '3', '4', '5'].includes(flag)) {
    throw new BadRequestException('Unrecognized UIDAI Secure QR indicator.');
  }

  // UIDAI Secure QR stores referenceId starting with the last 4 digits of Aadhaar + timestamp.
  const refOffset = flagIndex + 1;
  const referenceId = (cleanField(fields[refOffset]) ?? '').replace(/\D/g, '');
  if (referenceId.length < 4) {
    throw new BadRequestException('Missing Aadhaar last-4 reference in UIDAI Secure QR.');
  }
  const last4 = referenceId.slice(0, 4);

  const name = cleanField(fields[refOffset + 1]);
  const dob = cleanField(fields[refOffset + 2]);
  const gender = normalizeGender(cleanField(fields[refOffset + 3]));
  const pinRaw = cleanField(fields[refOffset + 9]);
  const pincode = pinRaw && /^\d{6}$/.test(pinRaw) ? pinRaw : null;
  const state = cleanField(fields[refOffset + 11]);

  return buildParsedResult('uidai_secure_qr', last4, {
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
      label: 'Full Name (UIDAI QR)',
      value: meta.name,
      category: 'personal',
    });
  }
  if (meta.dob) {
    extractedFields.push({
      key: 'dob',
      label: 'Date of Birth (UIDAI QR)',
      value: meta.dob,
      category: 'personal',
    });
  }
  if (meta.gender) {
    extractedFields.push({
      key: 'gender',
      label: 'Gender (UIDAI QR)',
      value: meta.gender,
      category: 'personal',
    });
  }
  if (meta.state) {
    extractedFields.push({
      key: 'state',
      label: 'State (UIDAI QR)',
      value: meta.state,
      category: 'general',
    });
  }
  if (meta.pincode) {
    extractedFields.push({
      key: 'pincode',
      label: 'PIN Code (UIDAI QR)',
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
    extractedFields,
  };
}

/** Encodes a UIDAI Secure QR v2 payload string from fields (primarily for unit tests). */
export function buildUidaiSecureQrPayloadForTest(params: {
  last4: string;
  name: string;
  dob: string;
  gender: string;
  state: string;
  pincode: string;
}): string {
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
  const joined = Buffer.concat(
    parts.flatMap((part, idx) =>
      idx < parts.length - 1
        ? [Buffer.from(part, 'latin1'), Buffer.from([0xff])]
        : [Buffer.from(part, 'latin1')],
    ),
  );
  const deflated = zlib.deflateSync(joined);
  return BigInt(`0x${deflated.toString('hex')}`).toString(10);
}

/** Attempts to scan a QR code inside a PNG buffer on the server using pngjs + jsQR. */
export function decodeQrFromPngBuffer(pngBuffer: Buffer): string | null {
  if (!isPngBuffer(pngBuffer)) {
    throw new BadRequestException('Aadhaar image must be a valid PNG file.');
  }
  let png: PNG;
  try {
    png = PNG.sync.read(pngBuffer);
  } catch {
    throw new BadRequestException('Aadhaar PNG image appears corrupted or unreadable.');
  }
  if (
    png.width <= 0 ||
    png.height <= 0 ||
    png.width > MAX_QR_IMAGE_DIMENSION ||
    png.height > MAX_QR_IMAGE_DIMENSION
  ) {
    throw new BadRequestException('Aadhaar image dimensions exceed supported bounds.');
  }

  const clamped = new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.data.byteLength);
  const decoded = jsQR(clamped, png.width, png.height, { inversionAttempts: 'attemptBoth' });
  return decoded?.data ?? null;
}

const DEFAULT_AADHAAR_MASK_BOXES: readonly MaskBox[] = [
  // Standard Aadhaar card lower printed UID band (first ~8 digits left of last 4 digits)
  { x: 0.24, y: 0.72, width: 0.34, height: 0.14 },
  // Vertical VID / enrolment strip fallback when present on e-Aadhaar cutouts
  { x: 0.24, y: 0.48, width: 0.32, height: 0.1 },
];

/**
 * Redacts the first 8 digits directly on RGBA pixels and re-encodes a clean PNG buffer,
 * stripping original image metadata chunks before storage encryption.
 */
export function maskAadhaarPngBuffer(
  pngBuffer: Buffer,
  maskBoxes?: readonly MaskBox[],
): Buffer {
  if (!isPngBuffer(pngBuffer)) {
    throw new BadRequestException('Aadhaar image must be a valid PNG file.');
  }
  const png = PNG.sync.read(pngBuffer);
  const boxes = maskBoxes && maskBoxes.length > 0 ? maskBoxes : DEFAULT_AADHAAR_MASK_BOXES;

  for (const box of boxes) {
    const xStart = Math.max(0, Math.floor(box.x * png.width));
    const yStart = Math.max(0, Math.floor(box.y * png.height));
    const xEnd = Math.min(png.width, Math.ceil((box.x + box.width) * png.width));
    const yEnd = Math.min(png.height, Math.ceil((box.y + box.height) * png.height));

    for (let y = yStart; y < yEnd; y++) {
      for (let x = xStart; x < xEnd; x++) {
        const idx = (png.width * y + x) << 2;
        png.data[idx] = 8; // #082046 navy solid redaction bar
        png.data[idx + 1] = 32;
        png.data[idx + 2] = 70;
        png.data[idx + 3] = 255;
      }
    }
  }

  return PNG.sync.write(png);
}
