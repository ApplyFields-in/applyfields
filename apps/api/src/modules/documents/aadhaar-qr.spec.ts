import { describe, it, expect, vi } from 'vitest';
import { createSign, generateKeyPairSync } from 'node:crypto';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument } from 'pdf-lib';
import QRCode from 'qrcode';
import { StorageService } from '../../common/storage.service.js';
import { VaultService } from '../../common/vault.service.js';
import { DocumentsService } from './documents.service.js';
import {
  buildUidaiSecureQrPayloadForTest,
  decodeQrFromImageBuffer,
  parseUidaiSecureQr,
} from './aadhaar-qr.js';

function createBlankPng(width = 200, height = 120): Buffer {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  return canvas.toBuffer('image/png');
}

async function createPhonePhotoJpgWithQr(qrText: string): Promise<Buffer> {
  // Simulates a 2200x1650 phone camera JPEG shot of an Aadhaar card under uneven lighting
  const width = 2200;
  const height = 1650;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Warm shadowed wooden desk background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#c8b29b');
  bgGrad.addColorStop(1, '#7d6954');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Card surface (occupying ~68% of the photo) with uneven lighting across it
  const cardX = 320;
  const cardY = 280;
  const cardW = 1520;
  const cardH = 960;
  const cardGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  cardGrad.addColorStop(0, '#ffffff');
  cardGrad.addColorStop(1, '#dcdcdc');
  ctx.fillStyle = cardGrad;
  ctx.fillRect(cardX, cardY, cardW, cardH);

  // Printed card header + full 12-digit number in two places (must never be stored)
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('Government of India', cardX + 70, cardY + 110);
  ctx.fillText('Anita Sharma', cardX + 70, cardY + 260);
  ctx.font = 'bold 54px sans-serif';
  ctx.fillText('5566 7788 4321', cardX + 70, cardY + 760);
  ctx.fillText('5566 7788 4321', cardX + 70, cardY + 860);

  // Embedded UIDAI Secure QR rendered at high density
  const qrCanvas = createCanvas(520, 520);
  await QRCode.toCanvas(qrCanvas as any, qrText, {
    width: 520,
    margin: 4,
    errorCorrectionLevel: 'L',
  });
  ctx.drawImage(qrCanvas, cardX + 910, cardY + 170);

  return canvas.toBuffer('image/jpeg', 88);
}

async function createEAadhaarPdf(qrText: string): Promise<Buffer> {
  // Simulates an A4 e-Aadhaar page (595x842 pt) with the Secure QR in the lower cutout
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const qrPng = await QRCode.toBuffer(qrText, {
    type: 'png',
    width: 480,
    margin: 4,
    errorCorrectionLevel: 'L',
  });
  const embeddedImg = await pdfDoc.embedPng(qrPng);
  page.drawText('Unique Identification Authority of India', { x: 48, y: 780, size: 14 });
  page.drawText('Your Aadhaar No. : 9876 5432 4321', { x: 48, y: 690, size: 14 });
  page.drawImage(embeddedImg, { x: 375, y: 80, width: 170, height: 170 });
  return Buffer.from(await pdfDoc.save());
}

describe('Aadhaar QR extract-and-discard, RSA verification, and Delete All Documents', () => {
  it('extracts last 4 digits & safe fields without storing full 12 digits or marking unverified payloads as verified', () => {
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
    expect(parsed.signatureVerified).toBe(false);
    expect(parsed.verificationStatus).toBe('unverified');
    expect(JSON.stringify(parsed)).not.toMatch(/(?<!\d)\d{12}(?!\d)/);
  });

  it('verifies trailing 256-byte RSA-SHA256 UIDAI signature only when a matching certificate is configured', async () => {
    const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
    const privatePem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
    const publicPem = publicKey.export({ type: 'spki', format: 'pem' }).toString();

    const unsignedQr = buildUidaiSecureQrPayloadForTest({
      last4: '2468',
      name: 'Kiran Rao',
      dob: '05-05-1998',
      gender: 'M',
      state: 'Andhra Pradesh',
      pincode: '530001',
    });

    // Inflate test payload to sign exact bytes, matching UIDAI trailing 256-byte RSA-SHA256 format
    const zlib = await import('node:zlib');
    let hex = BigInt(unsignedQr).toString(16);
    if (hex.length % 2 !== 0) hex = `0${hex}`;
    const rawTextBytes = zlib.inflateSync(Buffer.from(hex, 'hex'));

    const signer = createSign('RSA-SHA256');
    signer.update(rawTextBytes);
    signer.end();
    const sig = signer.sign(privatePem);
    expect(sig.length).toBe(256);

    const signedQr = buildUidaiSecureQrPayloadForTest(
      {
        last4: '2468',
        name: 'Kiran Rao',
        dob: '05-05-1998',
        gender: 'M',
        state: 'Andhra Pradesh',
        pincode: '530001',
      },
      { signature: sig },
    );

    // Without trusted certs configured -> unverified
    const withoutKeys = parseUidaiSecureQr(signedQr, { publicKeysPem: [] });
    expect(withoutKeys.signatureVerified).toBe(false);
    expect(withoutKeys.verificationStatus).toBe('unverified');

    // With matching public key -> verified
    const verified = parseUidaiSecureQr(signedQr, { publicKeysPem: [publicPem] });
    expect(verified.signatureVerified).toBe(true);
    expect(verified.verificationStatus).toBe('verified');

    // Tampered signature byte -> unverified
    const badSig = Buffer.from(sig);
    badSig[0] ^= 0xff;
    const tamperedQr = buildUidaiSecureQrPayloadForTest(
      {
        last4: '2468',
        name: 'Kiran Rao',
        dob: '05-05-1998',
        gender: 'M',
        state: 'Andhra Pradesh',
        pincode: '530001',
      },
      { signature: badSig },
    );
    const tampered = parseUidaiSecureQr(tamperedQr, { publicKeysPem: [publicPem] });
    expect(tampered.signatureVerified).toBe(false);
    expect(tampered.verificationStatus).toBe('unverified');
  });

  it('extracts only last 4 digits as unverified from legacy Aadhaar XML QR', () => {
    const xml =
      '<PrintLetterBarcodeData uid="987654321098" name="Sita Devi" gender="F" dob="01/01/2000" state="Andhra Pradesh" pc="520001"/>';
    const parsed = parseUidaiSecureQr(xml);
    expect(parsed.format).toBe('uidai_xml_qr');
    expect(parsed.last4).toBe('1098');
    expect(parsed.maskedNumber).toBe('XXXX XXXX 1098');
    expect(parsed.signatureVerified).toBe(false);
    expect(JSON.stringify(parsed)).not.toContain('98765432');
  });

  it('rejects non-UIDAI / malformed QR payloads', () => {
    expect(() => parseUidaiSecureQr('https://example.com/not-aadhaar')).toThrow(
      BadRequestException,
    );
  });

  it('decodes QR from shadowed JPEG phone photo, rotated 90° resized 12MP phone photo, A4 e-Aadhaar PDF, and rendered A4 e-Aadhaar PNG', async () => {
    const qrPayload = buildUidaiSecureQrPayloadForTest({
      last4: '4321',
      name: 'Anita Sharma',
      dob: '10-03-1999',
      gender: 'F',
      state: 'Karnataka',
      pincode: '560001',
    });

    // 1. Standard shadowed JPEG phone photo (2200x1650)
    const phoneJpg = await createPhonePhotoJpgWithQr(qrPayload);
    expect(phoneJpg.length).toBeLessThan(2 * 1024 * 1024);
    expect(await decodeQrFromImageBuffer(phoneJpg)).toBe(qrPayload);

    // 2. Rotated 90° phone photo simulation (1650x2200 JPEG)
    const rotCanvas = createCanvas(1650, 2200);
    const rotCtx = rotCanvas.getContext('2d');
    const srcImg = await (await import('@napi-rs/canvas')).loadImage(phoneJpg);
    rotCtx.translate(1650, 0);
    rotCtx.rotate(Math.PI / 2);
    rotCtx.drawImage(srcImg, 0, 0);
    const rotatedJpg = rotCanvas.toBuffer('image/jpeg', 90);
    expect(rotatedJpg.length).toBeLessThan(2 * 1024 * 1024);
    expect(await decodeQrFromImageBuffer(rotatedJpg)).toBe(qrPayload);

    // 3. Rendered A4 e-Aadhaar PNG page (1838x2600, small QR in lower-right cutout)
    const a4Canvas = createCanvas(1838, 2600);
    const a4Ctx = a4Canvas.getContext('2d');
    a4Ctx.fillStyle = '#ffffff';
    a4Ctx.fillRect(0, 0, 1838, 2600);
    a4Ctx.fillStyle = '#0f172a';
    a4Ctx.font = 'bold 36px sans-serif';
    a4Ctx.fillText('Unique Identification Authority of India', 120, 220);
    a4Ctx.fillText('Your Aadhaar No.: 9876 5432 4321', 120, 1450);
    const smallQrCanvas = createCanvas(460, 460);
    await QRCode.toCanvas(smallQrCanvas as any, qrPayload, {
      width: 460,
      margin: 4,
      errorCorrectionLevel: 'L',
    });
    a4Ctx.drawImage(smallQrCanvas, 1220, 1980);
    const renderedEAadhaarPng = a4Canvas.toBuffer('image/png');
    expect(renderedEAadhaarPng.length).toBeLessThan(2 * 1024 * 1024);
    expect(await decodeQrFromImageBuffer(renderedEAadhaarPng)).toBe(qrPayload);

    // 4. Direct A4 e-Aadhaar PDF document
    const eAadhaarPdf = await createEAadhaarPdf(qrPayload);
    expect(await decodeQrFromImageBuffer(eAadhaarPdf)).toBe(qrPayload);
  });

  it('stores ONLY last 4 digits + QR details (no image stored, no client qrData accepted, unverified by default)', async () => {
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
    const phonePhotoJpg = await createPhonePhotoJpgWithQr(qrPayload);

    // Requires vault consent first
    await expect(
      docsService.uploadAadhaarSecureQr('user-aadhaar-1', {
        fileName: 'aadhaar_phone_photo.jpg',
        fileBase64: phonePhotoJpg.toString('base64'),
      }),
    ).rejects.toThrow(ForbiddenException);

    await docsService.recordVaultConsent('user-aadhaar-1', { accepted: true, isMinor: false });
    await docsService.recordVaultConsent('user-other-2', { accepted: true, isMinor: false });

    // Blank PNG with no QR MUST fail even if an attacker tries passing qrData
    await expect(
      docsService.uploadAadhaarSecureQr('user-aadhaar-1', {
        fileName: 'blank.png',
        fileBase64: createBlankPng().toString('base64'),
        qrData: qrPayload,
      } as any),
    ).rejects.toThrow(BadRequestException);

    // Generic POST /documents rejects aadhaar so masking/discard cannot be bypassed
    await expect(
      docsService.uploadDocument('user-aadhaar-1', {
        documentTypeCode: 'aadhaar',
        fileName: 'raw.pdf',
        mimeType: 'application/pdf',
        fileBase64: Buffer.from('%PDF-1.4\n1234 5678 9012').toString('base64'),
      }),
    ).rejects.toThrow(BadRequestException);

    const savedDoc = await docsService.uploadAadhaarSecureQr('user-aadhaar-1', {
      fileName: 'aadhaar_phone_photo.jpg',
      fileBase64: phonePhotoJpg.toString('base64'),
    });

    expect(savedDoc.document_type_code).toBe('aadhaar');
    expect(savedDoc.masked_identifier).toBe('**** **** 4321');
    expect(savedDoc.file_name).toBeNull();
    expect(savedDoc.mime_type).toBeNull();
    expect(savedDoc.size_bytes).toBeNull();
    expect(savedDoc.details.no_file_stored).toBe(true);
    expect(savedDoc.details.masked_only).toBe(true);
    expect(savedDoc.details.aadhaar_qr_verified).toBe(false);
    expect(savedDoc.details.verification_status).toBe('unverified');
    expect(JSON.stringify(savedDoc)).not.toContain('5566');

    // Storage upload MUST NOT have been called at all for the Aadhaar picture
    expect(mockStorage.upload).not.toHaveBeenCalled();
    expect(uploadedObjects.size).toBe(0);

    // Attempting to fetch image file for details-only Aadhaar returns NotFoundException
    await expect(docsService.getDecryptedFile('user-aadhaar-1', savedDoc.id)).rejects.toThrow(
      NotFoundException,
    );

    // Upload a regular document for the same user + one for a different user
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

    // Delete all documents removes both DB entries and only deletes real storage objects (pan.pdf)
    const deletion = await docsService.deleteAllDocuments('user-aadhaar-1');
    expect(deletion.success).toBe(true);
    expect(deletion.deleted_count).toBe(2);
    expect((await docsService.listDocuments('user-aadhaar-1')).items).toHaveLength(0);
    expect(removedCalls[0]?.bucket).toBe('documents');
    expect(removedCalls[0]?.paths).toHaveLength(1);

    // Other user's document remains intact
    expect((await docsService.listDocuments('user-other-2')).items).toHaveLength(1);
  });
});
