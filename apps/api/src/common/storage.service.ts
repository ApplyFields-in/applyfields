import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
  type DeleteObjectsCommandInput,
  type GetObjectCommandInput,
  type PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Injectable, Logger } from '@nestjs/common';
import { contentDisposition } from './content-disposition.js';

export interface S3Transport {
  putObject(input: PutObjectCommandInput): Promise<void>;
  getObject(input: GetObjectCommandInput): Promise<Buffer | null>;
  headObject(bucket: string, key: string): Promise<boolean>;
  deleteObjects(input: DeleteObjectsCommandInput): Promise<void>;
  getSignedGetUrl(input: GetObjectCommandInput, expiresIn: number): Promise<string>;
}

export interface StorageRuntimeOptions {
  s3Transport?: S3Transport | null;
  s3Bucket?: string;
  supabaseUrl?: string;
  supabaseKey?: string;
}

const MAX_S3_DELETE_BATCH = 1000;

function isNotFoundError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; Code?: string; $metadata?: { httpStatusCode?: number } };
  const status = e.$metadata?.httpStatusCode;
  return (
    status === 404 ||
    e.name === 'NoSuchKey' ||
    e.name === 'NotFound' ||
    e.Code === 'NoSuchKey'
  );
}

async function bodyToBuffer(body: unknown): Promise<Buffer | null> {
  if (!body) return null;
  if (Buffer.isBuffer(body)) return body;
  if (body instanceof Uint8Array) return Buffer.from(body);
  if (typeof (body as { transformToByteArray?: unknown }).transformToByteArray === 'function') {
    const bytes = await (body as { transformToByteArray: () => Promise<Uint8Array> }).transformToByteArray();
    return Buffer.from(bytes);
  }
  if (Symbol.asyncIterator in Object(body)) {
    const chunks: Buffer[] = [];
    for await (const chunk of body as AsyncIterable<Uint8Array | Buffer | string>) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
  return null;
}

function createS3TransportFromEnv(): { transport: S3Transport; singleBucket: string } | null {
  const accessKeyId = process.env.S3_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY?.trim();
  const endpoint = process.env.S3_ENDPOINT?.trim().replace(/\/$/, '');
  const region =
    process.env.S3_REGION?.trim() || (endpoint ? 'auto' : 'ap-south-1');

  if (!accessKeyId || !secretAccessKey || (!endpoint && !process.env.S3_REGION?.trim())) {
    return null;
  }

  const forcePathStyleEnv = process.env.S3_FORCE_PATH_STYLE?.trim().toLowerCase();
  const forcePathStyle =
    forcePathStyleEnv === 'true'
      ? true
      : forcePathStyleEnv === 'false'
        ? false
        : Boolean(endpoint);

  const client = new S3Client({
    region,
    ...(endpoint ? { endpoint } : {}),
    forcePathStyle,
    credentials: { accessKeyId, secretAccessKey },
  });

  const singleBucket = process.env.S3_BUCKET?.trim() ?? '';

  const transport: S3Transport = {
    async putObject(input) {
      await client.send(new PutObjectCommand(input), {
        abortSignal: AbortSignal.timeout(30000),
      });
    },
    async getObject(input) {
      const res = await client.send(new GetObjectCommand(input), {
        abortSignal: AbortSignal.timeout(30000),
      });
      return bodyToBuffer(res.Body);
    },
    async headObject(bucket, key) {
      try {
        await client.send(
          new HeadObjectCommand({ Bucket: bucket, Key: key }),
          { abortSignal: AbortSignal.timeout(5000) },
        );
        return true;
      } catch (err) {
        if (isNotFoundError(err)) return false;
        throw err;
      }
    },
    async deleteObjects(input) {
      await client.send(new DeleteObjectsCommand(input), {
        abortSignal: AbortSignal.timeout(15000),
      });
    },
    async getSignedGetUrl(input, expiresIn) {
      return getSignedUrl(client, new GetObjectCommand(input), { expiresIn });
    },
  };

  return { transport, singleBucket };
}

/**
 * Server-side object storage abstraction (S3-compatible primary with optional legacy
 * Supabase Storage fallback during migration, and local disk fallback in dev when unconfigured).
 * Vault documents are always encrypted before upload and streamed decrypted through the API.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3TransportOverride?: S3Transport | null;
  private readonly singleBucketOverride?: string;
  private readonly supabaseUrlOverride?: string;
  private readonly supabaseKeyOverride?: string;
  private cachedEnvS3?: { transport: S3Transport; singleBucket: string } | null;

  /** Bucket where the scraper keeps downloaded notification PDFs (apps/ingestion STORAGE_BUCKET). */
  readonly notificationsBucket = process.env.STORAGE_BUCKET ?? 'notifications';
  /** Bucket for user-uploaded resume files. */
  readonly resumesBucket = process.env.RESUMES_BUCKET ?? 'resumes';
  /** Bucket for user-uploaded applicant documents (10th marksheet, degree, caste, photo, etc.). */
  readonly documentsBucket = process.env.DOCUMENTS_BUCKET ?? 'documents';

  constructor() {}

  /** Test helper that bypasses Nest DI without extra constructor parameters. */
  static createForTesting(options: StorageRuntimeOptions): StorageService {
    const instance = new StorageService();
    Object.assign(instance, {
      s3TransportOverride: options.s3Transport ?? null,
      singleBucketOverride: options.s3Bucket ?? '',
      supabaseUrlOverride: options.supabaseUrl ?? '',
      supabaseKeyOverride: options.supabaseKey ?? '',
    });
    return instance;
  }

  private resolveS3(): { transport: S3Transport; singleBucket: string } | null {
    if (this.s3TransportOverride !== undefined) {
      if (!this.s3TransportOverride) return null;
      return {
        transport: this.s3TransportOverride,
        singleBucket: this.singleBucketOverride ?? '',
      };
    }
    if (this.cachedEnvS3 === undefined) {
      this.cachedEnvS3 = createS3TransportFromEnv();
    }
    return this.cachedEnvS3;
  }

  private resolveTarget(
    logicalBucket: string,
    path: string,
    singleBucket: string,
  ): { bucket: string; key: string } {
    const cleanKey = path.replace(/^\/+/, '');
    if (!singleBucket) {
      return { bucket: logicalBucket, key: cleanKey };
    }
    const prefix = `${logicalBucket}/`;
    const key = cleanKey.startsWith(prefix) ? cleanKey : `${prefix}${cleanKey}`;
    return { bucket: singleBucket, key };
  }

  private resolveSupabase(): { base: string; key: string } | null {
    const base = (
      this.supabaseUrlOverride !== undefined
        ? this.supabaseUrlOverride
        : process.env.SUPABASE_URL ?? ''
    )
      .trim()
      .replace(/\/$/, '');
    const key = (
      this.supabaseKeyOverride !== undefined
        ? this.supabaseKeyOverride
        : process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''
    ).trim();
    if (!base || !key) return null;
    return { base, key };
  }

  /**
   * Upload a buffer to object storage. Returns the stored logical path on success, or null if
   * storage isn't configured or the upload failed (caller may fall back to local disk).
   */
  async upload(
    bucket: string,
    path: string,
    buffer: Buffer,
    mimeType: string,
  ): Promise<string | null> {
    const s3 = this.resolveS3();
    if (s3) {
      const target = this.resolveTarget(bucket, path, s3.singleBucket);
      try {
        await s3.transport.putObject({
          Bucket: target.bucket,
          Key: target.key,
          Body: buffer,
          ContentType: mimeType || 'application/octet-stream',
        });
        return path;
      } catch (err) {
        this.logger.warn(
          `S3 upload failed ${target.bucket}/${target.key}: ${(err as Error).message}`,
        );
        return null;
      }
    }

    const legacy = this.resolveSupabase();
    if (!legacy) return null;

    const encoded = path.split('/').map(encodeURIComponent).join('/');
    try {
      const res = await fetch(`${legacy.base}/storage/v1/object/${bucket}/${encoded}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${legacy.key}`,
          apikey: legacy.key,
          'Content-Type': mimeType,
          'x-upsert': 'true',
        },
        body: new Uint8Array(buffer),
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) {
        this.logger.warn(`Upload failed ${bucket}/${path}: HTTP ${res.status}`);
        return null;
      }
      return path;
    } catch (err) {
      this.logger.warn(`Upload failed ${bucket}/${path}: ${(err as Error).message}`);
      return null;
    }
  }

  /** Delete objects by exact key. Returns false if Storage isn't configured or the call failed. */
  async remove(bucket: string, paths: string[]): Promise<boolean> {
    if (paths.length === 0) return false;

    const s3 = this.resolveS3();
    const legacy = this.resolveSupabase();
    let s3Success: boolean | null = null;

    if (s3) {
      try {
        const grouped = new Map<string, string[]>();
        for (const p of paths) {
          const target = this.resolveTarget(bucket, p, s3.singleBucket);
          const list = grouped.get(target.bucket) ?? [];
          list.push(target.key);
          grouped.set(target.bucket, list);
        }

        for (const [targetBucket, keys] of grouped) {
          for (let i = 0; i < keys.length; i += MAX_S3_DELETE_BATCH) {
            const batch = keys.slice(i, i + MAX_S3_DELETE_BATCH);
            await s3.transport.deleteObjects({
              Bucket: targetBucket,
              Delete: {
                Objects: batch.map((Key) => ({ Key })),
                Quiet: true,
              },
            });
          }
        }
        s3Success = true;
      } catch (err) {
        this.logger.warn(
          `S3 delete failed in ${bucket} (${paths.length} files): ${(err as Error).message}`,
        );
        s3Success = false;
      }
    }

    if (legacy) {
      try {
        const res = await fetch(`${legacy.base}/storage/v1/object/${bucket}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${legacy.key}`,
            apikey: legacy.key,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefixes: paths }),
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok && s3Success === null) {
          this.logger.warn(
            `Delete failed in ${bucket} (${paths.length} files): HTTP ${res.status}`,
          );
        }
        return s3Success !== null ? s3Success : res.ok;
      } catch (err) {
        if (s3Success === null) {
          this.logger.warn(`Delete failed in ${bucket}: ${(err as Error).message}`);
          return false;
        }
      }
    }

    return s3Success ?? false;
  }

  /**
   * Download a private object's bytes from Storage so vault files stream decrypted through the API.
   * Reads from S3 when configured, falling back to legacy Supabase Storage for pre-migration objects.
   */
  async download(bucket: string, path: string): Promise<Buffer | null> {
    const objectPath = path.replace(/^\/+/, '');
    const s3 = this.resolveS3();

    if (s3) {
      const target = this.resolveTarget(bucket, objectPath, s3.singleBucket);
      try {
        const data = await s3.transport.getObject({
          Bucket: target.bucket,
          Key: target.key,
        });
        if (data) return data;
      } catch (err) {
        if (!isNotFoundError(err)) {
          this.logger.warn(
            `S3 download failed for ${target.bucket}/${target.key}: ${(err as Error).message}`,
          );
        }
      }
    }

    const legacy = this.resolveSupabase();
    if (!legacy) return null;

    const encoded = objectPath.split('/').map(encodeURIComponent).join('/');

    // 1. Authenticated direct storage API download
    try {
      const res = await fetch(
        `${legacy.base}/storage/v1/object/authenticated/${bucket}/${encoded}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${legacy.key}`,
            apikey: legacy.key,
          },
          signal: AbortSignal.timeout(30000),
        },
      );
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        return Buffer.from(arrayBuffer);
      }
    } catch (err) {
      this.logger.debug(
        `Authenticated direct download failed: ${(err as Error).message}`,
      );
    }

    // 2. Fallback via signed URL
    try {
      const signed = await this.signedSupabaseUrl(legacy, bucket, objectPath, 60);
      if (!signed) return null;
      const res = await fetch(signed, { signal: AbortSignal.timeout(30000) });
      if (res.ok) {
        const arrayBuffer = await res.arrayBuffer();
        return Buffer.from(arrayBuffer);
      }
      return null;
    } catch (err) {
      this.logger.warn(
        `Download failed for ${bucket}/${objectPath}: ${(err as Error).message}`,
      );
      return null;
    }
  }

  /**
   * Short-lived link to a private object (used for notification PDFs and legacy unencrypted downloads).
   * Encrypted vault documents must use `download()` and stream decrypted through the API instead.
   */
  async signedUrl(
    bucket: string,
    path: string,
    expiresInSeconds = 600,
    download?: string,
  ): Promise<string | null> {
    const objectPath = path.replace(/^\/+/, '');
    const s3 = this.resolveS3();

    if (s3) {
      const target = this.resolveTarget(bucket, objectPath, s3.singleBucket);
      try {
        const exists = await s3.transport.headObject(target.bucket, target.key);
        if (exists) {
          return await s3.transport.getSignedGetUrl(
            {
              Bucket: target.bucket,
              Key: target.key,
              ...(download
                ? { ResponseContentDisposition: contentDisposition('attachment', download) }
                : {}),
            },
            expiresInSeconds,
          );
        }
      } catch (err) {
        this.logger.warn(
          `Could not sign S3 object ${target.bucket}/${target.key}: ${(err as Error).message}`,
        );
      }
    }

    const legacy = this.resolveSupabase();
    if (!legacy) return null;
    return this.signedSupabaseUrl(legacy, bucket, objectPath, expiresInSeconds, download);
  }

  private async signedSupabaseUrl(
    legacy: { base: string; key: string },
    bucket: string,
    objectPath: string,
    expiresInSeconds: number,
    download?: string,
  ): Promise<string | null> {
    const encoded = objectPath.split('/').map(encodeURIComponent).join('/');
    const body: Record<string, unknown> = { expiresIn: expiresInSeconds };
    if (download) body.download = download;
    try {
      const res = await fetch(
        `${legacy.base}/storage/v1/object/sign/${bucket}/${encoded}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${legacy.key}`,
            apikey: legacy.key,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(5000),
        },
      );
      if (!res.ok) {
        this.logger.warn(
          `Could not sign ${bucket}/${objectPath}: HTTP ${res.status}`,
        );
        return null;
      }
      const { signedURL } = (await res.json()) as { signedURL?: string };
      return signedURL ? `${legacy.base}/storage/v1${signedURL}` : null;
    } catch (err) {
      this.logger.warn(
        `Could not sign ${bucket}/${objectPath}: ${(err as Error).message}`,
      );
      return null;
    }
  }
}
