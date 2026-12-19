import * as net from 'node:net';
import {
  BadRequestException,
  ForbiddenException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { VaultService } from '../../common/vault.service.js';
import { VirusScanService } from '../../common/virus-scan.service.js';
import { initApiSentry } from '../../instrument.js';
import { DocumentsService } from './documents.service.js';
import {
  detectDocumentMimeType,
  validateUploadedDocumentFile,
} from './file-validation.js';
import { VaultConsentService } from './vault-consent.service.js';

function buildStoredZip(
  entries: Array<{ name: string; content: string }>,
): Buffer {
  const localChunks: Buffer[] = [];
  const cdChunks: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const dataBuf = Buffer.from(entry.content, 'utf8');

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8); // store method
    local.writeUInt32LE(dataBuf.length, 18);
    local.writeUInt32LE(dataBuf.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    localChunks.push(local, nameBuf, dataBuf);

    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);
    cd.writeUInt16LE(20, 4);
    cd.writeUInt16LE(20, 6);
    cd.writeUInt16LE(0, 10);
    cd.writeUInt32LE(dataBuf.length, 20);
    cd.writeUInt32LE(dataBuf.length, 24);
    cd.writeUInt16LE(nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);
    cd.writeUInt16LE(0, 32);
    cd.writeUInt32LE(offset, 42);
    cdChunks.push(cd, nameBuf);

    offset += local.length + nameBuf.length + dataBuf.length;
  }

  const cdBuf = Buffer.concat(cdChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, cdBuf, eocd]);
}

function makePdfBuffer(body = 'Sample PDF content'): Buffer {
  return Buffer.from(`%PDF-1.4\n% ${body}\n%%EOF`, 'utf8');
}

function makePngBuffer(): Buffer {
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    Buffer.from('IHDR_FAKE_BODY'),
  ]);
}

function makeJpgBuffer(): Buffer {
  return Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
    Buffer.from('JFIF_FAKE_BODY'),
  ]);
}

function makeDocxBuffer(): Buffer {
  return buildStoredZip([
    { name: '[Content_Types].xml', content: '<Types></Types>' },
    { name: 'word/document.xml', content: '<w:document/>' },
  ]);
}

async function startMockClamdServer(
  replyLine: string,
): Promise<{ port: number; receivedChunks: Buffer[]; close: () => Promise<void> }> {
  const receivedChunks: Buffer[] = [];
  const server = net.createServer((socket) => {
    const incoming: Buffer[] = [];
    socket.on('data', (chunk) => incoming.push(chunk));
    socket.on('end', () => {
      receivedChunks.push(Buffer.concat(incoming));
      socket.end(`${replyLine}\0`);
    });
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const address = server.address() as net.AddressInfo;

  return {
    port: address.port,
    receivedChunks,
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      ),
  };
}

describe('Vault hardening (consent, magic bytes, virus scan, Sentry)', () => {
  const mockStorage = {
    documentsBucket: 'documents',
    upload: async () => null,
    signedUrl: async () => null,
    download: async () => null,
  } as any;

  function createService(scanner?: VirusScanService) {
    const vault = new VaultService(Buffer.from('0123456789abcdef0123456789abcdef', 'utf8'));
    const consent = new VaultConsentService(null);
    const scan = scanner ?? new VirusScanService({ host: '', failClosed: false });
    const service = new DocumentsService(null as any, mockStorage, vault, scan, consent);
    return { service, consent };
  }

  describe('Magic-byte file validation', () => {
    it('detects authentic PDF, PNG, JPG, and DOCX signatures', () => {
      expect(detectDocumentMimeType(makePdfBuffer())).toBe('application/pdf');
      expect(detectDocumentMimeType(makePngBuffer())).toBe('image/png');
      expect(detectDocumentMimeType(makeJpgBuffer())).toBe('image/jpeg');
      expect(detectDocumentMimeType(makeDocxBuffer())).toBe(
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      );
    });

    it('rejects executables, HTML, plain text, and renamed images posing as PDF', () => {
      expect(() =>
        validateUploadedDocumentFile({
          buffer: Buffer.from('MZ\x90\x00\x03\x00fake-exe'),
          declaredMimeType: 'application/pdf',
          fileName: 'certificate.pdf',
        }),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedDocumentFile({
          buffer: Buffer.from('<html><script>alert(1)</script></html>'),
          declaredMimeType: 'application/pdf',
          fileName: 'page.pdf',
        }),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedDocumentFile({
          buffer: makePngBuffer(),
          declaredMimeType: 'application/pdf',
          fileName: 'photo_renamed.pdf',
        }),
      ).toThrow(BadRequestException);
    });

    it('rejects generic ZIP archives renamed as DOCX and extension mismatches', () => {
      const fakeZipDocx = buildStoredZip([
        { name: 'payload/run.exe', content: 'MZ...' },
      ]);
      expect(detectDocumentMimeType(fakeZipDocx)).toBeNull();
      expect(() =>
        validateUploadedDocumentFile({
          buffer: fakeZipDocx,
          declaredMimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          fileName: 'resume.docx',
        }),
      ).toThrow(BadRequestException);

      expect(() =>
        validateUploadedDocumentFile({
          buffer: makePdfBuffer(),
          declaredMimeType: 'application/pdf',
          fileName: 'script.exe',
        }),
      ).toThrow(BadRequestException);
    });
  });

  describe('Consent & under-18 guardian enforcement', () => {
    it('blocks document upload before consent and permits it once timestamped consent is saved', async () => {
      const { service } = createService();
      const userId = 'citizen-adult-1';

      const before = await service.getVaultConsentStatus(userId);
      expect(before.consented).toBe(false);
      expect(before.consented_at).toBeNull();

      await expect(
        service.uploadDocument(userId, {
          documentTypeCode: 'tenth_marksheet',
          fileName: '10th.pdf',
          mimeType: 'application/pdf',
          fileBase64: makePdfBuffer().toString('base64'),
        }),
      ).rejects.toThrow(ForbiddenException);

      const saved = await service.recordVaultConsent(
        userId,
        { accepted: true, dateOfBirth: '1999-04-12' },
        '127.0.0.1',
      );
      expect(saved.consented).toBe(true);
      expect(saved.is_minor).toBe(false);
      expect(saved.requires_guardian).toBe(false);
      expect(saved.consented_at).toBeTruthy();
      expect(Number.isNaN(Date.parse(saved.consented_at!))).toBe(false);

      const doc = await service.uploadDocument(userId, {
        documentTypeCode: 'tenth_marksheet',
        fileName: '10th.pdf',
        mimeType: 'application/pdf',
        fileBase64: makePdfBuffer().toString('base64'),
      });
      expect(doc.mime_type).toBe('application/pdf');
    });

    it('requires parent/guardian consent for users under 18', async () => {
      const { service, consent } = createService();
      const minorUserId = 'citizen-minor-1';

      const currentYear = new Date().getUTCFullYear();
      const minorDob = `${currentYear - 16}-05-15`;
      consent.setInMemoryDateOfBirth(minorUserId, minorDob);

      const status = await service.getVaultConsentStatus(minorUserId);
      expect(status.is_minor).toBe(true);
      expect(status.requires_guardian).toBe(true);
      expect(status.consented).toBe(false);

      await expect(
        service.recordVaultConsent(minorUserId, { accepted: true }),
      ).rejects.toThrow(BadRequestException);

      const saved = await service.recordVaultConsent(minorUserId, {
        accepted: true,
        guardianAccepted: true,
        guardianName: 'Lakshmi Devi',
        guardianRelationship: 'Mother',
        guardianContact: '+919876543210',
      });
      expect(saved.consented).toBe(true);
      expect(saved.guardian_consented).toBe(true);
      expect(saved.guardian_name).toBe('Lakshmi Devi');
      expect(saved.guardian_consented_at).toBeTruthy();

      const uploaded = await service.uploadDocument(minorUserId, {
        documentTypeCode: 'photo',
        fileName: 'avatar.png',
        mimeType: 'image/png',
        fileBase64: makePngBuffer().toString('base64'),
      });
      expect(uploaded.mime_type).toBe('image/png');
    });
  });

  describe('Virus scan before saving', () => {
    it('blocks EICAR test virus embedded inside a valid PDF before storage/encryption', async () => {
      const { service } = createService();
      const userId = 'citizen-scan-1';
      await service.recordVaultConsent(userId, { accepted: true, isMinor: false });

      const eicarPdf = Buffer.concat([
        Buffer.from('%PDF-1.4\n'),
        Buffer.from('X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'),
      ]);

      await expect(
        service.uploadDocument(userId, {
          documentTypeCode: 'tenth_marksheet',
          fileName: 'infected.pdf',
          mimeType: 'application/pdf',
          fileBase64: eicarPdf.toString('base64'),
        }),
      ).rejects.toThrow(/security scan detected malicious content/i);

      const list = await service.listDocuments(userId);
      expect(list.items).toHaveLength(0);
    });

    it('streams uploads to clamd over zINSTREAM and blocks FOUND signatures', async () => {
      const infectedClamd = await startMockClamdServer('stream: Win.Test.EICAR_HDB-1 FOUND');
      try {
        const scanner = new VirusScanService({
          host: '127.0.0.1',
          port: infectedClamd.port,
          failClosed: true,
        });
        const { service } = createService(scanner);
        const userId = 'citizen-clamd-1';
        await service.recordVaultConsent(userId, { accepted: true, isMinor: false });

        await expect(
          service.uploadDocument(userId, {
            documentTypeCode: 'caste_certificate',
            fileName: 'cert.jpg',
            mimeType: 'image/jpeg',
            fileBase64: makeJpgBuffer().toString('base64'),
          }),
        ).rejects.toThrow(/Win\.Test\.EICAR_HDB-1/);

        expect(infectedClamd.receivedChunks[0]?.subarray(0, 10).toString('ascii')).toBe(
          'zINSTREAM\0',
        );
      } finally {
        await infectedClamd.close();
      }

      const cleanClamd = await startMockClamdServer('stream: OK');
      try {
        const scanner = new VirusScanService({
          host: '127.0.0.1',
          port: cleanClamd.port,
          failClosed: true,
        });
        const { service } = createService(scanner);
        const userId = 'citizen-clamd-2';
        await service.recordVaultConsent(userId, { accepted: true, isMinor: false });

        const doc = await service.uploadDocument(userId, {
          documentTypeCode: 'degree_certificate',
          fileName: 'degree.docx',
          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          fileBase64: makeDocxBuffer().toString('base64'),
        });
        expect(doc.file_name).toBe('degree.docx');
      } finally {
        await cleanClamd.close();
      }
    });

    it('fails closed when failClosed is enabled and clamd is unreachable', async () => {
      const scanner = new VirusScanService({
        host: '127.0.0.1',
        port: 1,
        timeoutMs: 500,
        failClosed: true,
      });
      await expect(scanner.scanOrThrow(makePdfBuffer())).rejects.toThrow(
        ServiceUnavailableException,
      );
    });
  });

  describe('Sentry initialization guard', () => {
    it('stays inactive without throwing when SENTRY_DSN is unset', () => {
      const prev = process.env.SENTRY_DSN;
      delete process.env.SENTRY_DSN;
      try {
        expect(initApiSentry()).toBe(false);
      } finally {
        if (prev !== undefined) process.env.SENTRY_DSN = prev;
      }
    });
  });
});
