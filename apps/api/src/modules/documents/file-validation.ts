import { BadRequestException } from '@nestjs/common';

export const ALLOWED_DOCUMENT_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const);

export type AllowedDocumentMimeType =
  | 'application/pdf'
  | 'image/png'
  | 'image/jpeg'
  | 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const MIME_LABELS: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/png': 'PNG',
  'image/jpeg': 'JPG',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
};

const EXPECTED_MIME_BY_EXTENSION: Record<string, AllowedDocumentMimeType> = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;
const PDF_MAGIC = [0x25, 0x50, 0x44, 0x46] as const; // %PDF
const JPEG_MAGIC = [0xff, 0xd8, 0xff] as const;
const ZIP_LOCAL_MAGIC = [0x50, 0x4b, 0x03, 0x04] as const; // PK\x03\x04

function startsWithMagic(buffer: Buffer, magic: readonly number[]): boolean {
  if (buffer.length < magic.length) return false;
  for (let i = 0; i < magic.length; i++) {
    if (buffer[i] !== magic[i]) return false;
  }
  return true;
}

/**
 * Collects ZIP entry filenames safely from EOCD/central directory and falls back
 * to scanning local file headers so generic .zip files cannot pose as .docx.
 */
function extractZipEntryNames(buffer: Buffer): string[] {
  const names: string[] = [];
  const eocdSig = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
  const eocd = buffer.lastIndexOf(eocdSig);

  if (eocd >= 0 && eocd + 22 <= buffer.length) {
    const count = Math.min(buffer.readUInt16LE(eocd + 10), 2048);
    let offset = buffer.readUInt32LE(eocd + 16);
    for (let i = 0; i < count && offset + 46 <= buffer.length; i++) {
      if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
      const nameLen = buffer.readUInt16LE(offset + 28);
      const extraLen = buffer.readUInt16LE(offset + 30);
      const commentLen = buffer.readUInt16LE(offset + 32);
      const nameStart = offset + 46;
      const nameEnd = nameStart + nameLen;
      if (nameEnd > buffer.length) break;
      names.push(buffer.toString('utf8', nameStart, nameEnd));
      offset = nameEnd + extraLen + commentLen;
    }
    if (names.length > 0) return names;
  }

  // Fallback for streamed/minimal local headers without central directory
  let pos = 0;
  let seen = 0;
  while (pos + 30 <= buffer.length && seen < 2048) {
    if (buffer.readUInt32LE(pos) !== 0x04034b50) break;
    const compressedSize = buffer.readUInt32LE(pos + 18);
    const nameLen = buffer.readUInt16LE(pos + 26);
    const extraLen = buffer.readUInt16LE(pos + 28);
    const nameStart = pos + 30;
    const nameEnd = nameStart + nameLen;
    if (nameEnd > buffer.length) break;
    names.push(buffer.toString('utf8', nameStart, nameEnd));
    seen++;
    const next = nameEnd + extraLen + compressedSize;
    if (next <= pos || next > buffer.length) break;
    pos = next;
  }

  return names;
}

function isDocxBuffer(buffer: Buffer): boolean {
  if (!startsWithMagic(buffer, ZIP_LOCAL_MAGIC)) return false;
  const entries = extractZipEntryNames(buffer);
  const hasContentTypes = entries.some((name) => name === '[Content_Types].xml');
  const hasWordDir = entries.some((name) => name.startsWith('word/'));
  return hasContentTypes && hasWordDir;
}

/**
 * Inspects actual file bytes (magic numbers + OOXML ZIP structure for DOCX)
 * to identify the true file type rather than trusting client-sent MIME headers.
 */
export function detectDocumentMimeType(buffer: Buffer): AllowedDocumentMimeType | null {
  if (startsWithMagic(buffer, PDF_MAGIC)) {
    return 'application/pdf';
  }
  if (startsWithMagic(buffer, PNG_MAGIC)) {
    return 'image/png';
  }
  if (startsWithMagic(buffer, JPEG_MAGIC)) {
    return 'image/jpeg';
  }
  if (isDocxBuffer(buffer)) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  return null;
}

/**
 * Validates that an uploaded document buffer is non-empty, uses an allowed MIME type,
 * matches its real magic-number signature, and matches its filename extension (if present).
 */
export function validateUploadedDocumentFile(params: {
  buffer: Buffer;
  declaredMimeType: string;
  fileName?: string | null;
}): AllowedDocumentMimeType {
  const { buffer, declaredMimeType, fileName } = params;

  if (!ALLOWED_DOCUMENT_MIME_TYPES.has(declaredMimeType as AllowedDocumentMimeType)) {
    throw new BadRequestException(
      'Unsupported file format. Please upload PDF, PNG, JPG, or DOCX.',
    );
  }

  if (buffer.length === 0) {
    throw new BadRequestException('Document file is empty.');
  }

  const detectedMimeType = detectDocumentMimeType(buffer);
  if (!detectedMimeType) {
    throw new BadRequestException(
      'File contents do not match a valid PDF, PNG, JPG, or DOCX file. Renamed or unrecognized files are rejected.',
    );
  }

  if (detectedMimeType !== declaredMimeType) {
    const detectedLabel = MIME_LABELS[detectedMimeType] ?? detectedMimeType;
    const declaredLabel = MIME_LABELS[declaredMimeType] ?? declaredMimeType;
    throw new BadRequestException(
      `File content (${detectedLabel}) does not match the declared file type (${declaredLabel}). Please upload the original PDF, PNG, JPG, or DOCX file.`,
    );
  }

  const trimmedName = fileName?.trim() ?? '';
  const lastDot = trimmedName.lastIndexOf('.');
  if (lastDot > 0 && lastDot < trimmedName.length - 1) {
    const ext = trimmedName.slice(lastDot + 1).toLowerCase();
    const expectedFromExt = EXPECTED_MIME_BY_EXTENSION[ext];
    if (!expectedFromExt || expectedFromExt !== detectedMimeType) {
      const detectedLabel = MIME_LABELS[detectedMimeType] ?? detectedMimeType;
      throw new BadRequestException(
        `File extension ".${ext}" does not match the detected ${detectedLabel} content.`,
      );
    }
  }

  return detectedMimeType;
}
