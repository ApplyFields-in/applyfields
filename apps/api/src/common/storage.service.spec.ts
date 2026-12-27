import { describe, it, expect, vi } from 'vitest';
import { StorageService, type S3Transport } from './storage.service.js';
import { VaultService } from './vault.service.js';

function createMemoryS3Transport(): {
  transport: S3Transport;
  objects: Map<string, { body: Buffer; contentType?: string }>;
  lastSignedInput: Array<{ bucket: string; key: string; disposition?: string; expiresIn: number }>;
} {
  const objects = new Map<string, { body: Buffer; contentType?: string }>();
  const lastSignedInput: Array<{
    bucket: string;
    key: string;
    disposition?: string;
    expiresIn: number;
  }> = [];

  const transport: S3Transport = {
    async putObject(input) {
      const buf = Buffer.isBuffer(input.Body)
        ? input.Body
        : Buffer.from(input.Body as Uint8Array);
      objects.set(`${input.Bucket}/${input.Key}`, {
        body: buf,
        contentType: input.ContentType,
      });
    },
    async getObject(input) {
      const found = objects.get(`${input.Bucket}/${input.Key}`);
      if (!found) {
        const err = new Error('The specified key does not exist.') as Error & { name: string };
        err.name = 'NoSuchKey';
        throw err;
      }
      return found.body;
    },
    async headObject(bucket, key) {
      return objects.has(`${bucket}/${key}`);
    },
    async deleteObjects(input) {
      for (const obj of input.Delete?.Objects ?? []) {
        if (obj.Key) objects.delete(`${input.Bucket}/${obj.Key}`);
      }
    },
    async getSignedGetUrl(input, expiresIn) {
      lastSignedInput.push({
        bucket: String(input.Bucket),
        key: String(input.Key),
        disposition: input.ResponseContentDisposition,
        expiresIn,
      });
      return `https://s3.example.test/${input.Bucket}/${input.Key}?X-Amz-Expires=${expiresIn}`;
    },
  };

  return { transport, objects, lastSignedInput };
}

describe('StorageService (S3-compatible provider + vault streaming)', () => {
  it('uploads, downloads, signs with attachment disposition, and deletes in multi-bucket S3 mode', async () => {
    const { transport, objects, lastSignedInput } = createMemoryS3Transport();
    const storage = StorageService.createForTesting({ s3Transport: transport });

    const vault = new VaultService(Buffer.from('0123456789abcdef0123456789abcdef', 'utf8'));
    const rawPdf = Buffer.from('%PDF-1.4\nSensitive Aadhaar Vault File');
    const encrypted = vault.encrypt(rawPdf);

    const path = 'documents/u-1/aadhaar/1700_card.pdf';
    const stored = await storage.upload(
      storage.documentsBucket,
      path,
      encrypted.data,
      'application/pdf',
    );
    expect(stored).toBe(path);
    expect(objects.get(`documents/${path}`)?.body.equals(encrypted.data)).toBe(true);

    // Streaming download returns exact ciphertext, which VaultService decrypts back to original bytes
    const fetchedCipher = await storage.download(storage.documentsBucket, path);
    expect(fetchedCipher).not.toBeNull();
    expect(vault.decrypt(fetchedCipher!, encrypted.encryptedKey).equals(rawPdf)).toBe(true);

    const url = await storage.signedUrl(storage.documentsBucket, path, 300, 'ఆధార్.pdf');
    expect(url).toContain('https://s3.example.test/documents/');
    expect(lastSignedInput[0]?.disposition).toContain('attachment;');

    const deleted = await storage.remove(storage.documentsBucket, [path]);
    expect(deleted).toBe(true);
    expect(objects.has(`documents/${path}`)).toBe(false);
  });

  it('supports single-bucket S3_BUCKET prefix routing (e.g. Cloudflare R2 / MinIO)', async () => {
    const { transport, objects } = createMemoryS3Transport();
    const storage = StorageService.createForTesting({
      s3Transport: transport,
      s3Bucket: 'applyfields-prod',
    });

    await storage.upload('notifications', 'ssc/notice.pdf', Buffer.from('%PDF-notice'), 'application/pdf');
    await storage.upload('documents', 'documents/u-2/memo.pdf', Buffer.from('%PDF-memo'), 'application/pdf');

    expect(objects.has('applyfields-prod/notifications/ssc/notice.pdf')).toBe(true);
    // Keys already prefixed with logical bucket name should not double-prefix
    expect(objects.has('applyfields-prod/documents/u-2/memo.pdf')).toBe(true);

    const downloaded = await storage.download('notifications', 'ssc/notice.pdf');
    expect(downloaded?.toString('utf8')).toBe('%PDF-notice');

    expect(await storage.remove('notifications', ['ssc/notice.pdf'])).toBe(true);
    expect(objects.has('applyfields-prod/notifications/ssc/notice.pdf')).toBe(false);
  });

  it('falls back to legacy Supabase Storage on download when an un-migrated key is missing from S3', async () => {
    const { transport } = createMemoryS3Transport();
    const storage = StorageService.createForTesting({
      s3Transport: transport,
      supabaseUrl: 'https://legacy.supabase.co',
      supabaseKey: 'service-role-key',
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(Buffer.from('legacy-encrypted-bytes'), { status: 200 }),
    ) as typeof fetch;

    try {
      const bytes = await storage.download('documents', 'documents/u-legacy/old.pdf');
      expect(bytes?.toString('utf8')).toBe('legacy-encrypted-bytes');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('returns null/false safely when neither S3 nor Supabase is configured (dev local disk fallback)', async () => {
    const storage = StorageService.createForTesting({
      s3Transport: null,
      supabaseUrl: '',
      supabaseKey: '',
    });

    expect(await storage.upload('documents', 'a.pdf', Buffer.from('abc'), 'application/pdf')).toBeNull();
    expect(await storage.download('documents', 'a.pdf')).toBeNull();
    expect(await storage.signedUrl('documents', 'a.pdf')).toBeNull();
    expect(await storage.remove('documents', ['a.pdf'])).toBe(false);
  });
});
