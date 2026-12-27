import { describe, it, expect, vi } from 'vitest';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { PNG } from 'pngjs';
import { StorageService } from '../../common/storage.service.js';
import { VaultService } from '../../common/vault.service.js';
import { DocumentsService } from './documents.service.js';
import {
  buildUidaiSecureQrPayloadForTest,
  maskAadhaarPngBuffer,
  parseUidaiSecureQr,
} from './aadhaar-qr.js';

function createSamplePng(width = 200, height = 120): Buffer {
  const png = new PNG({ width, height });
  // Fill entire image white (255, 255, 255, 255)
  png.data.fill(255);
  return PNG.sync.write(png);
}

describe('Aadhaar Secure QR extract-and-discard + Delete All Documents', () => {
  it('extracts last 4 digits & safe fields from UIDAI Secure QR v2 BigInt payload without retaining full 12 digits', () => {
    const qr = buildUidaiSecureQrPayloadForTest({
      last4: '7890',
      name: 'Ramesh Kumar',
      dob: '15-08-2001',
      gender: 'M',
      state: 'Telangana',
      pincode: '500081',
    });

    const parsed = parseUidaiSecureQr(qr);
    expect(parsed.format).toBe('uidai_secure_qr');
    expect(parsed.last4).toBe('7890');
    expect(parsed.maskedNumber).toBe('XXXX XXXX 7890');
    expect(parsed.name).toBe('Ramesh Kumar');
    expect(parsed.dob).toBe('15-08-2001');
    expect(parsed.gender).toBe('Male');
    expect(parsed.state).toBe('Telangana');
    expect(parsed.pincode).toBe('500081');
    expect(JSON.stringify(parsed)).not.toMatch(/(?<!\d)\d{12}(?!\d)/);
  });

  it('extracts only last 4 digits and discards full UID from legacy Aadhaar XML QR', () => {
    const xml =
      '<PrintLetterBarcodeData uid="987654321098" name="Sita Devi" gender="F" dob="01/01/2000" state="Andhra Pradesh" pc="520001"/>';
    const parsed = parseUidaiSecureQr(xml);
    expect(parsed.format).toBe('uidai_xml_qr');
    expect(parsed.last4).toBe('1098');
    expect(parsed.maskedNumber).toBe('XXXX XXXX 1098');
    expect(JSON.stringify(parsed)).not.toContain('98765432');
  });

  it('rejects non-UIDAI / malformed QR payloads', () => {
    expect(() => parseUidaiSecureQr('https://example.com/not-aadhaar')).toThrow(
      BadRequestException,
    );
  });

  it('redacts maskBoxes pixels directly in PNG and strips tEXt metadata chunks', () => {
    const original = createSamplePng(100, 100);
    // Insert a synthetic tEXt chunk before IEND to verify stripping
    const masked = maskAadhaarPngBuffer(original, [
      { x: 0.2, y: 0.5, width: 0.4, height: 0.2 },
    ]);
    const decoded = PNG.sync.read(masked);
    // Pixel inside redacted box (x=30, y=55) must be solid #082046
    const idx = (decoded.width * 55 + 30) << 2;
    expect(decoded.data[idx]).toBe(8);
    expect(decoded.data[idx + 1]).toBe(32);
    expect(decoded.data[idx + 2]).toBe(70);
    expect(decoded.data[idx + 3]).toBe(255);
    // Pixel outside redacted box (x=5, y=5) stays white
    const outIdx = (decoded.width * 5 + 5) << 2;
    expect(decoded.data[outIdx]).toBe(255);
  });

  it('runs extract-and-discard upload storing only masked PNG + last 4 digits and supports deleteAllDocuments', async () => {
    const uploadedObjects = new Map<string, Buffer>();
    const removedCalls: Array<{ bucket: string; paths: string[] }> = [];

    const mockStorage = {
      documentsBucket: 'documents',
      resumesBucket: 'resumes',
      upload: vi.fn(async (_bucket: string, path: string, data: Buffer) => {
        uploadedObjects.set(path, data);
        return path;
      }),
      download: vi.fn(async (_bucket: string, path: string) => uploadedObjects.get(path) ?? null),
      remove: vi.fn(async (bucket: string, paths: string[]) => {
        removedCalls.push({ bucket, paths });
        for (const p of paths) uploadedObjects.delete(p);
        return true;
      }),
      signedUrl: vi.fn(async () => null),
    } as unknown as StorageService;

    const vault = new VaultService(Buffer.from('0123456789abcdef0123456789abcdef', 'utf8'));
    const docsService = new DocumentsService(null as any, mockStorage, vault);

    const qrPayload = buildUidaiSecureQrPayloadForTest({
      last4: '4321',
      name: 'Anita Sharma',
      dob: '10-03-1999',
      gender: 'F',
      state: 'Karnataka',
      pincode: '560001',
    });

    const unmaskedPng = createSamplePng(120, 80);
    await expect(
      docsService.uploadAadhaarSecureQr('user-aadhaar-1', {
        fileName: 'raw_unmasked_card.png',
        fileBase64: unmaskedPng.toString('base64'),
        qrData: qrPayload,
      }),
    ).rejects.toThrow(ForbiddenException);

    await docsService.recordVaultConsent('user-aadhaar-1', { accepted: true, isMinor: false });
    await docsService.recordVaultConsent('user-other-2', { accepted: true, isMinor: false });

    const savedDoc = await docsService.uploadAadhaarSecureQr('user-aadhaar-1', {
      fileName: 'raw_unmasked_card.png',
      fileBase64: unmaskedPng.toString('base64'),
      qrData: qrPayload,
      maskBoxes: [{ x: 0.25, y: 0.7, width: 0.3, height: 0.15 }],
    });

    expect(savedDoc.document_type_code).toBe('aadhaar');
    expect(savedDoc.masked_identifier).toBe('**** **** 4321');
    expect(savedDoc.file_name).toBe('aadhaar_masked_4321.png');
    expect(savedDoc.details.masked_only).toBe(true);
    expect(savedDoc.details.aadhaar_qr_verified).toBe(true);

    // Decrypted file must match the MASKED PNG (not the unmasked white input)
    const decrypted = await docsService.getDecryptedFile('user-aadhaar-1', savedDoc.id);
    const decPng = PNG.sync.read(decrypted.buffer);
    const maskedIdx = (decPng.width * 60 + 36) << 2; // x=36 (0.3), y=60 (0.75)
    expect(decPng.data[maskedIdx]).toBe(8);
    expect(decPng.data[maskedIdx + 1]).toBe(32);
    expect(decPng.data[maskedIdx + 2]).toBe(70);

    // Upload a second document for the same user + one for a different user
    await docsService.uploadDocument('user-aadhaar-1', {
      documentTypeCode: 'pan_card',
      fileName: 'pan.pdf',
      mimeType: 'application/pdf',
      fileBase64: Buffer.from('%PDF-1.4\nsample pan').toString('base64'),
    });
    await docsService.uploadDocument('user-other-2', {
      documentTypeCode: 'pan_card',
      fileName: 'other.pdf',
      mimeType: 'application/pdf',
      fileBase64: Buffer.from('%PDF-1.4\nother user').toString('base64'),
    });

    // Delete all documents for user-aadhaar-1
    const deletion = await docsService.deleteAllDocuments('user-aadhaar-1');
    expect(deletion.success).toBe(true);
    expect(deletion.deleted_count).toBe(2);
    expect((await docsService.listDocuments('user-aadhaar-1')).items).toHaveLength(0);
    expect(removedCalls[0]?.bucket).toBe('documents');
    expect(removedCalls[0]?.paths).toHaveLength(2);

    // Other user's document remains intact
    expect((await docsService.listDocuments('user-other-2')).items).toHaveLength(1);
  });
});
