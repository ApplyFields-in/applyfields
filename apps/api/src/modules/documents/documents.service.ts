import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  Optional,
} from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type {
  DocumentReadinessCheck,
  DocumentVaultConsentStatus,
  UpdateDocumentDetailsInput,
  UploadDocumentInput,
  UserDocumentListResponse,
  UserDocumentSummary,
} from '@applyfields/types';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StorageService } from '../../common/storage.service.js';
import { VaultService } from '../../common/vault.service.js';
import { VirusScanService } from '../../common/virus-scan.service.js';
import { sanitizeFields } from './document-fields.js';
import {
  decodeQrFromImageBuffer,
  parseUidaiSecureQr,
  type ParsedAadhaarQr,
} from './aadhaar-qr.js';
import { validateUploadedDocumentFile } from './file-validation.js';
import {
  type RecordVaultConsentInput,
  VaultConsentService,
} from './vault-consent.service.js';

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  tenth_marksheet: '10th Marksheet / Matriculation Certificate',
  marksheet_10th: '10th Marksheet / Matriculation Certificate',
  intermediate_certificate: 'Intermediate / 12th Class Marksheet',
  degree_certificate: 'Degree Certificate / Graduation Memo',
  transcripts: 'Academic Transcripts / Grade Sheets',
  caste_certificate: 'Category / Caste Certificate (OBC/SC/ST/EWS)',
  photo: 'Recent Passport Photograph',
  signature: 'Applicant Signature Specimen',
  resume: 'Resume / Curriculum Vitae',
  aadhaar: 'Aadhaar Card',
  pan_card: 'PAN Card',
  identity_proof: 'Other Photo ID (Voter ID / Passport / Driving Licence)',
  id_proof: 'Government ID Proof (Aadhaar / Voter ID / PAN)',
  other: 'Other Document',
};

/** Custom documents the person names themselves: any number allowed, never replace each other. */
export const CUSTOM_DOCUMENT_CODE = 'other';

/** Readiness: which uploaded document codes satisfy a requirement, by its name. Order = preference. */
export function codesForRequirement(name: string): string[] {
  const n = name.toLowerCase();
  // Education first: "transcripts" contains "sc" and "class xii" contains "class x"
  if (/12th|intermediate|class xii|higher secondary|\+2/.test(n)) return ['intermediate_certificate'];
  if (/10th|matric|class x\b|sslc/.test(n)) return ['tenth_marksheet', 'marksheet_10th'];
  if (/transcript|grade sheet/.test(n)) return ['transcripts'];
  if (/degree|graduat|diploma|memo/.test(n)) return ['degree_certificate'];
  if (/aadhaa?r/.test(n)) return ['aadhaar', 'identity_proof', 'id_proof'];
  if (/\bpan\b/.test(n)) return ['pan_card', 'identity_proof', 'id_proof'];
  if (/identity|\bid\b|photo id|voter/.test(n)) return ['aadhaar', 'pan_card', 'identity_proof', 'id_proof'];
  if (/caste|category|obc|\bsc\b|\bst\b|ews/.test(n)) return ['caste_certificate'];
  if (/photo/.test(n)) return ['photo'];
  if (/sign/.test(n)) return ['signature'];
  if (/resume|\bcv\b/.test(n)) return ['resume'];
  return [];
}

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024; // 10 MB

export function maskSensitiveIdentifier(input?: string | null): string | null {
  if (!input) return null;
  const cleaned = input.trim().replace(/\s+/g, '');
  if (cleaned.length < 4) return '****';

  // Check 12-digit Aadhaar format: **** **** 1234
  if (/^\d{12}$/.test(cleaned)) {
    return `**** **** ${cleaned.slice(-4)}`;
  }

  // Check 10-char PAN format: *****1234A
  if (/^[A-Z]{5}\d{4}[A-Z]$/i.test(cleaned)) {
    return `*****${cleaned.slice(5)}`;
  }

  // General fallback: mask all except last 4
  const last4 = cleaned.slice(-4);
  return `**** **** ${last4}`;
}

@Injectable()
export class DocumentsService {
  private readonly logger = new Logger(DocumentsService.name);
  private readonly scanner: VirusScanService;
  private readonly vaultConsent: VaultConsentService;

  // In-memory fallback map for unit tests and local mock storage
  private inMemoryDocs = new Map<string, UserDocumentSummary & { storage_path: string; encrypted_key?: Buffer | null }>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    private readonly vaultService: VaultService,
    @Optional() virusScanService?: VirusScanService,
    @Optional() vaultConsentService?: VaultConsentService,
  ) {
    this.scanner = virusScanService ?? new VirusScanService();
    this.vaultConsent = vaultConsentService ?? new VaultConsentService(prisma);
  }

  private isPrismaUsable(): boolean {
    return Boolean(this.prisma && process.env.NODE_ENV !== 'test');
  }

  async listDocuments(userId: string): Promise<UserDocumentListResponse> {
    if (this.isPrismaUsable()) {
      try {
        const rows = await this.prisma.user_documents.findMany({
          where: {
            user_id: userId,
            deleted_at: null,
          },
          orderBy: { created_at: 'desc' },
        });

        const items: UserDocumentSummary[] = rows.map((r) => ({
          id: r.id,
          user_id: r.user_id,
          document_type_code: r.document_type_code,
          document_type_name:
            DOCUMENT_TYPE_LABELS[r.document_type_code] || r.document_type_code,
          title: r.title,
          file_name: r.file_name,
          mime_type: r.mime_type,
          size_bytes: r.size_bytes,
          issued_on: r.issued_on ? r.issued_on.toISOString().split('T')[0] : null,
          expires_on: r.expires_on ? r.expires_on.toISOString().split('T')[0] : null,
          issuing_authority: r.issuing_authority,
          masked_identifier:
            (r.details as Record<string, any>)?.masked_identifier || null,
          details: (r.details as Record<string, any>) || {},
          source: 'upload',
          created_at: r.created_at.toISOString(),
          updated_at: r.updated_at.toISOString(),
        }));

        return { total: items.length, items };
      } catch (err) {
        this.logger.warn(`Failed to list documents from DB: ${(err as Error).message}`);
      }
    }

    const items = Array.from(this.inMemoryDocs.values())
      .filter((d) => d.user_id === userId)
      .map(({ storage_path: _, ...d }) => d);

    return { total: items.length, items };
  }

  async uploadDocument(
    userId: string,
    dto: UploadDocumentInput,
  ): Promise<UserDocumentSummary> {
    if (!dto.documentTypeCode) {
      throw new BadRequestException('Document type code is required.');
    }
    if (dto.documentTypeCode === 'aadhaar') {
      throw new BadRequestException(
        'Aadhaar must be uploaded via the Aadhaar QR flow so full numbers and card images are never stored.',
      );
    }

    await this.vaultConsent.assertConsented(userId);

    const base64Data = dto.fileBase64.includes(';base64,')
      ? dto.fileBase64.split(';base64,')[1]
      : dto.fileBase64;
    const buffer = Buffer.from(base64Data, 'base64');

    if (buffer.length > MAX_DOCUMENT_BYTES) {
      throw new BadRequestException('Document file exceeds the 10 MB maximum limit.');
    }

    const verifiedMimeType = validateUploadedDocumentFile({
      buffer,
      declaredMimeType: dto.mimeType,
      fileName: dto.fileName,
    });

    await this.scanner.scanOrThrow(buffer, {
      fileName: dto.fileName,
      userId,
    });

    return this.saveDocumentRecord(userId, {
      documentTypeCode: dto.documentTypeCode,
      title: dto.title,
      fileName: dto.fileName,
      mimeType: verifiedMimeType,
      buffer,
      issuedOn: dto.issuedOn,
      expiresOn: dto.expiresOn,
      issuingAuthority: dto.issuingAuthority,
      identifierNumber: dto.identifierNumber,
      details: dto.details,
    });
  }

  async saveDocumentRecord(
    userId: string,
    params: {
      documentTypeCode: string;
      title?: string;
      fileName: string;
      mimeType: string;
      buffer: Buffer;
      issuedOn?: string;
      expiresOn?: string;
      issuingAuthority?: string;
      identifierNumber?: string;
      details?: Record<string, any>;
    },
  ): Promise<UserDocumentSummary> {
    const safeName = (params.fileName || 'document.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectName = `${Date.now()}_${safeName}`;
    const remotePath = `documents/${userId}/${params.documentTypeCode}/${objectName}`;

    // Encrypt file buffer with AES-256-GCM via VaultService
    const { data: encryptedData, encryptedKey } = this.vaultService.encrypt(params.buffer);

    // Upload encrypted bytes to Supabase Storage; fallback to local disk for dev
    const uploadedPath = await this.storageService.upload(
      this.storageService.documentsBucket,
      remotePath,
      encryptedData,
      params.mimeType,
    );

    let storagePath: string;
    if (uploadedPath) {
      storagePath = remotePath;
    } else {
      const uploadDir = join(
        process.cwd(),
        'uploads',
        'documents',
        userId,
        params.documentTypeCode,
      );
      if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true });
      storagePath = join(uploadDir, objectName);
      writeFileSync(storagePath, encryptedData);
    }

    const maskedId = maskSensitiveIdentifier(params.identifierNumber);
    // Only details the person typed; nothing is invented from the file.
    const extractedFields = sanitizeFields(params.details?.extracted_fields);

    const details = {
      ...(params.details || {}),
      masked_identifier: maskedId,
      extracted_fields: extractedFields,
      uploaded_at: new Date().toISOString(),
    };

    const docId = randomUUID();
    const typeLabel =
      DOCUMENT_TYPE_LABELS[params.documentTypeCode] || params.documentTypeCode;
    const title = params.title?.trim() || `${typeLabel} - ${params.fileName}`;

    if (this.isPrismaUsable()) {
      try {
        // Soft-delete any existing document of this type for clean replacement (one per slot);
        // custom named documents are kept side by side.
        if (params.documentTypeCode !== CUSTOM_DOCUMENT_CODE) {
          await this.prisma.user_documents.updateMany({
            where: {
              user_id: userId,
              document_type_code: params.documentTypeCode,
              deleted_at: null,
            },
            data: { deleted_at: new Date() },
          });
        }

        // Ensure document_types entry exists
        await this.prisma.document_types.upsert({
          where: { code: params.documentTypeCode },
          create: {
            code: params.documentTypeCode,
            name: typeLabel,
            category: 'citizen_identity',
          },
          update: {},
        });

        const created = await this.prisma.user_documents.create({
          data: {
            id: docId,
            user_id: userId,
            document_type_code: params.documentTypeCode,
            title,
            storage_path: storagePath,
            encrypted_key: new Uint8Array(encryptedKey),
            file_name: params.fileName,
            mime_type: params.mimeType,
            size_bytes: params.buffer.length,
            issued_on: params.issuedOn ? new Date(params.issuedOn) : null,
            expires_on: params.expiresOn ? new Date(params.expiresOn) : null,
            issuing_authority: params.issuingAuthority || null,
            details: details as any,
          },
        });

        return {
          id: created.id,
          user_id: created.user_id,
          document_type_code: created.document_type_code,
          document_type_name: typeLabel,
          title: created.title,
          file_name: created.file_name,
          mime_type: created.mime_type,
          size_bytes: created.size_bytes,
          issued_on: created.issued_on
            ? created.issued_on.toISOString().split('T')[0]
            : null,
          expires_on: created.expires_on
            ? created.expires_on.toISOString().split('T')[0]
            : null,
          issuing_authority: created.issuing_authority,
          masked_identifier: maskedId,
          details,
          source: 'upload',
          created_at: created.created_at.toISOString(),
          updated_at: created.updated_at.toISOString(),
        };
      } catch (err) {
        this.logger.warn(`Failed to store document in DB: ${(err as Error).message}`);
      }
    }

    // In-memory fallback
    const now = new Date().toISOString();
    const docSummary: UserDocumentSummary & { storage_path: string } = {
      id: docId,
      user_id: userId,
      document_type_code: params.documentTypeCode,
      document_type_name: typeLabel,
      title,
      file_name: params.fileName,
      mime_type: params.mimeType,
      size_bytes: params.buffer.length,
      issued_on: params.issuedOn || null,
      expires_on: params.expiresOn || null,
      issuing_authority: params.issuingAuthority || null,
      masked_identifier: maskedId,
      details,
      source: 'upload',
      created_at: now,
      updated_at: now,
      storage_path: storagePath,
    };

    // Remove any previous of same type (custom named documents are kept side by side)
    for (const [key, val] of this.inMemoryDocs.entries()) {
      if (
        params.documentTypeCode !== CUSTOM_DOCUMENT_CODE &&
        val.user_id === userId &&
        val.document_type_code === params.documentTypeCode
      ) {
        this.inMemoryDocs.delete(key);
      }
    }

    this.inMemoryDocs.set(docId, { ...docSummary, encrypted_key: encryptedKey });
    const { storage_path: _, ...resSummary } = docSummary;
    return resSummary;
  }

  async getDocumentById(
    userId: string,
    docId: string,
  ): Promise<UserDocumentSummary> {
    if (this.isPrismaUsable()) {
      try {
        const doc = await this.prisma.user_documents.findFirst({
          where: { id: docId, user_id: userId, deleted_at: null },
        });
        if (doc) {
          return {
            id: doc.id,
            user_id: doc.user_id,
            document_type_code: doc.document_type_code,
            document_type_name:
              DOCUMENT_TYPE_LABELS[doc.document_type_code] ||
              doc.document_type_code,
            title: doc.title,
            file_name: doc.file_name,
            mime_type: doc.mime_type,
            size_bytes: doc.size_bytes,
            issued_on: doc.issued_on
              ? doc.issued_on.toISOString().split('T')[0]
              : null,
            expires_on: doc.expires_on
              ? doc.expires_on.toISOString().split('T')[0]
              : null,
            issuing_authority: doc.issuing_authority,
            masked_identifier:
              (doc.details as Record<string, any>)?.masked_identifier || null,
            details: (doc.details as Record<string, any>) || {},
            source: 'upload',
            created_at: doc.created_at.toISOString(),
            updated_at: doc.updated_at.toISOString(),
          };
        }
      } catch (err) {
        this.logger.warn(`Failed to fetch document from DB: ${(err as Error).message}`);
      }
    }

    const doc = this.inMemoryDocs.get(docId);
    if (!doc || doc.user_id !== userId) {
      throw new NotFoundException('Document not found or access denied.');
    }
    const { storage_path: _, ...resSummary } = doc;
    return resSummary;
  }

  /**
   * Retrieves, decrypts in memory, and returns the citizen document file.
   * If the file was uploaded prior to vault encryption (encrypted_key is NULL),
   * returns the original plain bytes unchanged.
   * Writes a document_access_logs entry on every access.
   */
  async getDecryptedFile(
    userId: string,
    docId: string,
  ): Promise<{
    buffer: Buffer;
    fileName: string;
    mimeType: string;
  }> {
    let storagePath: string | undefined;
    let fileName = 'document.pdf';
    let mimeType = 'application/pdf';
    let encryptedKey: Buffer | null = null;
    let foundDocId: string | undefined;
    let isDetailsOnly = false;

    if (this.isPrismaUsable()) {
      try {
        const doc = await this.prisma.user_documents.findFirst({
          where: { id: docId, user_id: userId, deleted_at: null },
        });
        if (doc) {
          storagePath = doc.storage_path;
          fileName = doc.file_name || fileName;
          mimeType = doc.mime_type || mimeType;
          encryptedKey = doc.encrypted_key ? Buffer.from(doc.encrypted_key) : null;
          foundDocId = doc.id;
          isDetailsOnly =
            !doc.storage_path || Boolean((doc.details as Record<string, any>)?.no_file_stored);
        }
      } catch (err) {
        this.logger.warn(`Failed to find document from DB: ${(err as Error).message}`);
      }
    }

    if (!foundDocId) {
      const memDoc = this.inMemoryDocs.get(docId);
      if (memDoc && memDoc.user_id === userId) {
        storagePath = memDoc.storage_path;
        fileName = memDoc.file_name || fileName;
        mimeType = memDoc.mime_type || mimeType;
        encryptedKey = memDoc.encrypted_key || null;
        foundDocId = memDoc.id;
        isDetailsOnly = !memDoc.storage_path || Boolean(memDoc.details?.no_file_stored);
      }
    }

    if (foundDocId && isDetailsOnly) {
      throw new NotFoundException(
        'No image file is stored for this Aadhaar record (only last 4 digits and QR details are kept).',
      );
    }

    if (!storagePath) {
      throw new NotFoundException('Document not found.');
    }

    let rawBytes: Buffer | null = null;

    if (existsSync(storagePath)) {
      rawBytes = readFileSync(storagePath);
    } else {
      rawBytes = await this.storageService.download(
        this.storageService.documentsBucket,
        storagePath,
      );
    }

    if (!rawBytes) {
      throw new NotFoundException('Document file not found in storage.');
    }

    // Decrypt in memory (if encrypted_key is null, vaultService.decrypt returns rawBytes directly)
    const decryptedBuffer = this.vaultService.decrypt(rawBytes, encryptedKey);

    // Record document access log
    if (this.isPrismaUsable() && foundDocId) {
      await this.prisma.document_access_logs
        .create({
          data: {
            document_id: foundDocId,
            actor_user_id: userId,
            action: 'view',
          },
        })
        .catch(() => null);
    }

    return {
      buffer: decryptedBuffer,
      fileName,
      mimeType,
    };
  }

  async updateDocumentDetails(
    userId: string,
    docId: string,
    input: UpdateDocumentDetailsInput,
  ): Promise<UserDocumentSummary> {
    const maskedId = input.identifierNumber
      ? maskSensitiveIdentifier(input.identifierNumber)
      : undefined;

    if (this.isPrismaUsable()) {
      try {
        const existing = await this.prisma.user_documents.findFirst({
          where: { id: docId, user_id: userId, deleted_at: null },
        });

        if (!existing) {
          throw new NotFoundException('Document not found or access denied.');
        }

        const mergedDetails = {
          ...((existing.details as Record<string, any>) || {}),
          ...input.details,
          ...(input.details?.extracted_fields !== undefined
            ? { extracted_fields: sanitizeFields(input.details.extracted_fields) }
            : {}),
          ...(maskedId !== undefined ? { masked_identifier: maskedId } : {}),
          updated_at: new Date().toISOString(),
        };

        const updated = await this.prisma.user_documents.update({
          where: { id: docId },
          data: {
            title: input.title ? input.title.trim() : existing.title,
            details: mergedDetails as any,
            updated_at: new Date(),
          },
        });

        const typeLabel =
          DOCUMENT_TYPE_LABELS[updated.document_type_code] ||
          updated.document_type_code;

        return {
          id: updated.id,
          user_id: updated.user_id,
          document_type_code: updated.document_type_code,
          document_type_name: typeLabel,
          title: updated.title,
          file_name: updated.file_name,
          mime_type: updated.mime_type,
          size_bytes: updated.size_bytes,
          issued_on: updated.issued_on
            ? updated.issued_on.toISOString().split('T')[0]
            : null,
          expires_on: updated.expires_on
            ? updated.expires_on.toISOString().split('T')[0]
            : null,
          issuing_authority: updated.issuing_authority,
          masked_identifier:
            (updated.details as Record<string, any>)?.masked_identifier || null,
          details: (updated.details as Record<string, any>) || {},
          source: (updated.source as any) || 'upload',
          created_at: updated.created_at.toISOString(),
          updated_at: updated.updated_at.toISOString(),
        };
      } catch (err) {
        if (err instanceof NotFoundException) throw err;
        this.logger.warn(`Failed to update document details in DB: ${(err as Error).message}`);
      }
    }

    const doc = this.inMemoryDocs.get(docId);
    if (!doc || doc.user_id !== userId) {
      throw new NotFoundException('Document not found or access denied.');
    }

    const updatedDetails = {
      ...(doc.details || {}),
      ...input.details,
      ...(input.details?.extracted_fields !== undefined
        ? { extracted_fields: sanitizeFields(input.details.extracted_fields) }
        : {}),
      ...(maskedId !== undefined ? { masked_identifier: maskedId } : {}),
      updated_at: new Date().toISOString(),
    };

    doc.details = updatedDetails;
    if (input.title) doc.title = input.title.trim();
    if (maskedId !== undefined) doc.masked_identifier = maskedId;
    doc.updated_at = new Date().toISOString();

    this.inMemoryDocs.set(docId, doc);
    const { storage_path: _, ...resSummary } = doc;
    return resSummary;
  }

  async deleteDocument(
    userId: string,
    docId: string,
  ): Promise<{ success: boolean }> {
    if (this.isPrismaUsable()) {
      try {
        const updated = await this.prisma.user_documents.updateMany({
          where: { id: docId, user_id: userId },
          data: { deleted_at: new Date() },
        });
        if (updated.count > 0) return { success: true };
      } catch (err) {
        this.logger.warn(`Failed to soft-delete document: ${(err as Error).message}`);
      }
    }

    const doc = this.inMemoryDocs.get(docId);
    if (!doc || doc.user_id !== userId) {
      throw new NotFoundException('Document not found');
    }
    this.inMemoryDocs.delete(docId);
    return { success: true };
  }

  /**
   * Permanently deletes every uploaded document & resume in the user's vault
   * (database records, encrypted object storage files, and local disk fallbacks)
   * while keeping their ApplyFields account intact.
   */
  async deleteAllDocuments(
    userId: string,
  ): Promise<{ success: true; deleted_count: number }> {
    const pathsToDelete: string[] = [];
    let deletedCount = 0;

    if (this.isPrismaUsable()) {
      const docs = await this.prisma.user_documents.findMany({
        where: { user_id: userId, deleted_at: null },
        select: { id: true, storage_path: true },
      });

      deletedCount = docs.length;
      for (const d of docs) {
        if (d.storage_path) pathsToDelete.push(d.storage_path);
      }

      if (docs.length > 0) {
        await this.prisma.$transaction([
          this.prisma.user_documents.updateMany({
            where: { user_id: userId, deleted_at: null },
            data: { deleted_at: new Date(), encrypted_key: null },
          }),
          this.prisma.audit_logs.create({
            data: {
              actor_id: userId,
              action: 'user.delete_all_documents',
              target_type: 'user',
              target_id: userId,
              details: { deleted_count: docs.length },
            },
          }),
        ]);
      }
    }

    for (const [id, doc] of this.inMemoryDocs.entries()) {
      if (doc.user_id === userId) {
        if (doc.storage_path) pathsToDelete.push(doc.storage_path);
        this.inMemoryDocs.delete(id);
        deletedCount++;
      }
    }

    const uniquePaths = Array.from(new Set(pathsToDelete));
    const resumePaths = uniquePaths.filter((p) => p.startsWith('resumes/'));
    const docPaths = uniquePaths.filter(
      (p) => !p.startsWith('resumes/') && !existsSync(p),
    );

    await Promise.all([
      resumePaths.length > 0
        ? this.storageService.remove(this.storageService.resumesBucket, resumePaths)
        : Promise.resolve(false),
      docPaths.length > 0
        ? this.storageService.remove(this.storageService.documentsBucket, docPaths)
        : Promise.resolve(false),
    ]);

    for (const localPath of uniquePaths) {
      if (existsSync(localPath)) {
        try {
          unlinkSync(localPath);
        } catch {
          // best-effort cleanup
        }
      }
    }

    return { success: true, deleted_count: deletedCount };
  }

  /**
   * Aadhaar extract-and-discard flow using UIDAI QR:
   * decodes the QR directly from the uploaded image/PDF buffer on the server (never accepting
   * client-supplied QR text), extracts ONLY the last 4 Aadhaar digits + safe metadata, checks any
   * configured UIDAI signing certificates without falsely marking unverified payloads as verified,
   * discards the image buffer immediately, and saves NO picture anywhere in storage or disk.
   */
  async uploadAadhaarSecureQr(
    userId: string,
    dto: {
      fileBase64: string;
      fileName?: string;
    },
  ): Promise<UserDocumentSummary> {
    await this.vaultConsent.assertConsented(userId);

    const base64Data = dto.fileBase64.includes(';base64,')
      ? dto.fileBase64.split(';base64,')[1]
      : dto.fileBase64;
    let rawBuffer: Buffer | null = Buffer.from(base64Data, 'base64');

    if (rawBuffer.length === 0) {
      throw new BadRequestException('Aadhaar image file is empty.');
    }
    if (rawBuffer.length > MAX_DOCUMENT_BYTES) {
      throw new BadRequestException('Document file exceeds the 10 MB maximum limit.');
    }

    await this.scanner.scanOrThrow(rawBuffer, {
      fileName: dto.fileName ?? 'aadhaar-qr',
      userId,
    });

    let qrPayload: string | null;
    try {
      qrPayload = await decodeQrFromImageBuffer(rawBuffer);
    } finally {
      // Discard the uploaded image bytes immediately; nothing touches storage or disk.
      rawBuffer = null;
    }

    if (!qrPayload) {
      throw new BadRequestException(
        'Could not detect a UIDAI QR code on the uploaded Aadhaar image. Please upload a clearer, well-lit photo or e-Aadhaar page showing the QR code.',
      );
    }

    const extracted = parseUidaiSecureQr(qrPayload);
    return this.saveAadhaarDetailsRecord(userId, extracted);
  }

  private async saveAadhaarDetailsRecord(
    userId: string,
    extracted: ParsedAadhaarQr,
  ): Promise<UserDocumentSummary> {
    const docId = randomUUID();
    const typeCode = 'aadhaar';
    const typeLabel = DOCUMENT_TYPE_LABELS[typeCode] || typeCode;
    const title = `Aadhaar Card (Details only · **** **** ${extracted.last4})`;
    const maskedId = `**** **** ${extracted.last4}`;
    const issuingAuthority = 'Unique Identification Authority of India (UIDAI)';
    const extractedFields = sanitizeFields(extracted.extractedFields);

    const details: Record<string, any> = {
      aadhaar_qr_verified: extracted.signatureVerified,
      qr_signature_verified: extracted.signatureVerified,
      verification_status: extracted.verificationStatus,
      qr_format: extracted.format,
      masked_only: true,
      no_file_stored: true,
      last4: extracted.last4,
      masked_identifier: maskedId,
      extracted_fields: extractedFields,
      uploaded_at: new Date().toISOString(),
    };

    if (this.isPrismaUsable()) {
      try {
        await this.prisma.user_documents.updateMany({
          where: {
            user_id: userId,
            document_type_code: typeCode,
            deleted_at: null,
          },
          data: { deleted_at: new Date() },
        });

        await this.prisma.document_types.upsert({
          where: { code: typeCode },
          create: {
            code: typeCode,
            name: typeLabel,
            category: 'citizen_identity',
          },
          update: {},
        });

        const created = await this.prisma.user_documents.create({
          data: {
            id: docId,
            user_id: userId,
            document_type_code: typeCode,
            title,
            storage_path: '',
            encrypted_key: null,
            file_name: null,
            mime_type: null,
            size_bytes: null,
            issuing_authority: issuingAuthority,
            details: details as any,
          },
        });

        return {
          id: created.id,
          user_id: created.user_id,
          document_type_code: created.document_type_code,
          document_type_name: typeLabel,
          title: created.title,
          file_name: null,
          mime_type: null,
          size_bytes: null,
          issued_on: null,
          expires_on: null,
          issuing_authority: created.issuing_authority,
          masked_identifier: maskedId,
          details,
          source: 'upload',
          created_at: created.created_at.toISOString(),
          updated_at: created.updated_at.toISOString(),
        };
      } catch (err) {
        this.logger.warn(`Failed to store Aadhaar details in DB: ${(err as Error).message}`);
      }
    }

    const now = new Date().toISOString();
    const docSummary: UserDocumentSummary & { storage_path: string } = {
      id: docId,
      user_id: userId,
      document_type_code: typeCode,
      document_type_name: typeLabel,
      title,
      file_name: null,
      mime_type: null,
      size_bytes: null,
      issued_on: null,
      expires_on: null,
      issuing_authority: issuingAuthority,
      masked_identifier: maskedId,
      details,
      source: 'upload',
      created_at: now,
      updated_at: now,
      storage_path: '',
    };

    for (const [key, val] of this.inMemoryDocs.entries()) {
      if (val.user_id === userId && val.document_type_code === typeCode) {
        this.inMemoryDocs.delete(key);
      }
    }
    this.inMemoryDocs.set(docId, { ...docSummary, encrypted_key: null });

    const { storage_path: _, ...resSummary } = docSummary;
    return resSummary;
  }

  async checkReadiness(
    userId: string,
    opportunitySlug: string,
  ): Promise<DocumentReadinessCheck> {
    const userDocs = await this.listDocuments(userId);
    const userTypes = new Set(userDocs.items.map((d) => d.document_type_code));

    let oppTitle = 'Opportunity';
    let oppReqDocs: Array<{ name: string; mandatory: boolean; spec: string | null }> = [];

    if (this.isPrismaUsable()) {
      try {
        const opp = await this.prisma.opportunities.findFirst({
          where: { slug: opportunitySlug },
          select: { id: true, title: true, required_documents: true },
        });
        if (opp) {
          oppTitle = opp.title;
          oppReqDocs = Array.isArray(opp.required_documents)
            ? (opp.required_documents as any)
            : [];
        }
      } catch {
        // fallback
      }
    }

    // Default required documents if none specified in DB
    if (!oppReqDocs || oppReqDocs.length === 0) {
      oppReqDocs = [
        { name: '10th Marksheet / Matriculation Certificate', mandatory: true, spec: 'Class X proof of age' },
        { name: 'Degree / Graduation Certificate', mandatory: true, spec: 'Recognized university memo' },
        { name: 'Category / Caste Certificate', mandatory: false, spec: 'If claiming OBC/SC/ST/EWS reservation' },
        { name: 'Recent Passport Photograph', mandatory: true, spec: 'Clear front-facing photo' },
        { name: 'Applicant Signature', mandatory: true, spec: 'Black ink signature' },
      ];
    }

    // Match document requirements against user's documents
    const mapped = oppReqDocs.map((req) => {
      // Each requirement accepts every code that satisfies it (e.g. the web's tenth_marksheet and
      // the older marksheet_10th), in order of preference.
      const matchedDoc = codesForRequirement(req.name)
        .map((code) => userDocs.items.find((d) => d.document_type_code === code))
        .find(Boolean);

      return {
        name: req.name,
        mandatory: req.mandatory,
        spec: req.spec,
        matched: Boolean(matchedDoc),
        matched_document: matchedDoc || null,
      };
    });

    const readyCount = mapped.filter((m) => m.matched).length;
    const totalCount = mapped.length;
    const percentage = totalCount > 0 ? Math.round((readyCount / totalCount) * 100) : 100;
    const isFullyReady = mapped.filter((m) => m.mandatory).every((m) => m.matched);

    return {
      opportunity_title: oppTitle,
      required_count: totalCount,
      ready_count: readyCount,
      percentage,
      is_fully_ready: isFullyReady,
      required_documents: mapped,
    };
  }

  getVaultConsentStatus(userId: string): Promise<DocumentVaultConsentStatus> {
    return this.vaultConsent.getStatus(userId);
  }

  recordVaultConsent(
    userId: string,
    input: RecordVaultConsentInput,
    ipAddress?: string | null,
  ): Promise<DocumentVaultConsentStatus> {
    return this.vaultConsent.recordConsent(userId, input, ipAddress);
  }
}
