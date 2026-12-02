import { describe, expect, it, vi, beforeEach } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { createHash } from 'node:crypto';
import * as shared from '@applyfields/types';
import { UsersService } from './users.service.js';
import { UsersStore } from './users.store.js';
import type { StorageService } from '../../common/storage.service.js';
import {
  RESUME_EDUCATION_LEVELS,
  RESUME_TEMPLATE_IDS,
} from './dto/resume.dto.js';

describe('UsersService', () => {
  let service: UsersService;
  let mockStore: Record<string, ReturnType<typeof vi.fn>>;
  let mockStorageService: Record<string, any>;

  beforeEach(() => {
    mockStore = {
      findUserById: vi.fn(),
      getProfile: vi.fn(),
      getUserEducation: vi.fn(),
      listSessionsForUser: vi.fn(),
      revokeSession: vi.fn(),
      revokeOtherSessionsForUser: vi.fn(),
      getSavedItems: vi.fn(),
      getApplications: vi.fn(),
      getUserDocuments: vi.fn(),
      findLatestValidOtp: vi.fn(),
      markOtpUsed: vi.fn(),
      incrementOtpAttempt: vi.fn(),
      deleteUserAccount: vi.fn(),
      findPublicProfileByHandle: vi.fn(),
      getExamScores: vi.fn(),
      createExamScore: vi.fn(),
      updateExamScore: vi.fn(),
      deleteExamScore: vi.fn(),
      findUserByEmail: vi.fn(),
      findUserByPhone: vi.fn(),
      saveOtp: vi.fn(),
      updateUser: vi.fn(),
      exportUserData: vi.fn(),
      saveUserResumeDocument: vi.fn(),
      getUserResumeDocument: vi.fn(),
    };

    mockStorageService = {
      getPublicUrl: vi.fn(),
      upload: vi.fn(),
      remove: vi.fn(),
      resumesBucket: 'resumes',
      documentsBucket: 'documents',
    };

    service = new UsersService(
      mockStore as unknown as UsersStore,
      mockStorageService as unknown as StorageService,
    );
  });

  describe('Sessions Management', () => {
    it('lists user sessions with current session flagged', async () => {
      mockStore.listSessionsForUser.mockResolvedValue([
        { id: 'sess-1', user_id: 'u-1', user_agent: 'Chrome', ip_address: '1.1.1.1', created_at: new Date().toISOString(), last_active_at: new Date().toISOString(), isCurrent: true },
        { id: 'sess-2', user_id: 'u-1', user_agent: 'Safari', ip_address: '2.2.2.2', created_at: new Date().toISOString(), last_active_at: new Date().toISOString(), isCurrent: false },
      ]);

      const result = await service.listSessions('u-1', 'sess-1');
      expect(result).toHaveLength(2);
      expect(result[0].isCurrent).toBe(true);
      expect(result[1].isCurrent).toBe(false);
      expect(mockStore.listSessionsForUser).toHaveBeenCalledWith('u-1', 'sess-1');
    });

    it('revokes a single session', async () => {
      mockStore.revokeSession.mockResolvedValue(true);
      const res = await service.revokeSession('sess-2');
      expect(res).toEqual({ success: true });
      expect(mockStore.revokeSession).toHaveBeenCalledWith('sess-2');
    });

    it('logs out all other sessions', async () => {
      mockStore.revokeOtherSessionsForUser.mockResolvedValue(true);
      const res = await service.revokeOtherSessions('u-1', 'sess-1');
      expect(res).toEqual({ success: true });
      expect(mockStore.revokeOtherSessionsForUser).toHaveBeenCalledWith('u-1', 'sess-1');
    });
  });

  describe('Data Export (DPDP compliance)', () => {
    it('returns structured personal data export from store', async () => {
      const mockExport = {
        platform: 'applyfields',
        exported_at: new Date().toISOString(),
        compliance: 'DPDP Act 2023',
        account: {
          id: 'u-1',
          email: 'test@example.com',
          phone: '9999999999',
          status: 'active',
          created_at: new Date().toISOString(),
        },
        profile: { id: 'u-1', full_name: 'Karthik Rao' },
        education: [{ id: 'edu-1', degree: 'B.Tech' }],
        saved_items: [{ id: 'save-1', item_id: 'job-1' }],
        applications: [{ id: 'app-1', status: 'submitted' }],
        documents: [{ id: 'doc-1', document_type: 'resume' }],
        exam_scores: [{ id: 'score-1', exam_name: 'GATE' }],
      };
      mockStore.exportUserData.mockResolvedValue(mockExport);

      const res = await service.exportUserData('u-1');
      expect(res.account.email).toBe('test@example.com');
      expect(res.profile?.full_name).toBe('Karthik Rao');
      expect(res.education).toHaveLength(1);
      expect(res.saved_items).toHaveLength(1);
      expect(res.applications).toHaveLength(1);
      expect(res.documents).toHaveLength(1);
      expect(res.exam_scores).toHaveLength(1);
      expect(res.exported_at).toBeDefined();
    });
  });

  describe('Account Erasure', () => {
    it('verifies password and erases account', async () => {
      const hashed = await argon2.hash('SecretPass123!');
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', password_hash: hashed, email: 'user@example.com' });
      mockStore.deleteUserAccount.mockResolvedValue(['resumes/u-1/a.pdf', 'documents/u-1/marks/b.pdf']);

      const res = await service.deleteUserAccount('u-1', {
        password: 'SecretPass123!',
        reason: 'too_many_notifications',
        feedback: 'Got 5 alerts a day',
      });
      expect(res.success).toBe(true);
      // The optional leaving reason reaches the deletion audit entry
      expect(mockStore.deleteUserAccount).toHaveBeenCalledWith('u-1', null, {
        reason: 'too_many_notifications',
        feedback: 'Got 5 alerts a day',
      });
      expect(mockStorageService.remove).toHaveBeenCalledWith('resumes', ['resumes/u-1/a.pdf']);
      expect(mockStorageService.remove).toHaveBeenCalledWith('documents', ['documents/u-1/marks/b.pdf']);
    });

    it('rejects deletion on incorrect password', async () => {
      const hashed = await argon2.hash('SecretPass123!');
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', password_hash: hashed });

      await expect(
        service.deleteUserAccount('u-1', { password: 'WrongPassword' }),
      ).rejects.toThrow(BadRequestException);
    });

    it('verifies OTP code when code is supplied', async () => {
      const codeHash = createHash('sha256').update('123456').digest('hex');
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', password_hash: 'hash', email: 'otp@example.com' });
      mockStore.findLatestValidOtp.mockResolvedValue({ id: 'otp-1', code_hash: codeHash });
      mockStore.deleteUserAccount.mockResolvedValue([]);

      const res = await service.deleteUserAccount('u-1', { code: '123456' });
      expect(res.success).toBe(true);
      expect(mockStore.markOtpUsed).toHaveBeenCalledWith('otp-1');
      // No reason given: deletion still goes ahead
      expect(mockStore.deleteUserAccount).toHaveBeenCalledWith('u-1', null, { reason: undefined, feedback: undefined });
    });
  });

  describe('Public Profile', () => {
    it('throws NotFoundException if handle does not exist or is private', async () => {
      mockStore.findPublicProfileByHandle.mockResolvedValue(null);
      await expect(service.getPublicProfile('nobody')).rejects.toThrow(NotFoundException);
    });

    it('returns filtered public profile data for a public handle', async () => {
      mockStore.findPublicProfileByHandle.mockResolvedValue({
        profile: {
          id: 'u-1',
          full_name: 'Suresh Kumar',
          handle: 'suresh',
          is_public: true,
          avatar_url: null,
          target_role: 'Civil Engineer',
          special_conditions: ['AutoCAD', 'STAAD.Pro'],
        },
        education: [
          { id: 'ed-1', degree: 'B.Tech Civil', institution_name: 'IIT Hyderabad' },
        ],
        examScores: [
          { id: 'sc-1', exam_name: 'GATE 2024', score: '780', percentile: '99.1' },
        ],
        user: { created_at: new Date('2024-01-01'), email_verified_at: '2024-01-01T00:00:00Z' },
      });

      const res = await service.getPublicProfile('suresh');
      expect(res.handle).toBe('suresh');
      expect(res.fullName).toBe('Suresh Kumar');
      expect(res.examScores).toHaveLength(1);
      expect(res.highestDegree).toBe('B.Tech Civil');
      expect(res.isVerified).toBe(true);
    });
  });

  describe('Competitive Exam Scores', () => {
    it('creates a new exam score', async () => {
      mockStore.createExamScore.mockResolvedValue({
        id: 'score-1',
        user_id: 'u-1',
        exam_type: 'upsc_cse',
        exam_name: 'UPSC CSE',
        year: 2026,
        score: '112',
      });

      const res = await service.addExamScore('u-1', {
        exam_type: 'upsc_cse',
        exam_name: 'UPSC CSE',
        year: 2026,
        score: '112',
      });
      expect(res.id).toBe('score-1');
      expect(mockStore.createExamScore).toHaveBeenCalledWith('u-1', {
        exam_type: 'upsc_cse',
        exam_name: 'UPSC CSE',
        year: 2026,
        score: '112',
      });
    });

    it('updates an existing exam score', async () => {
      mockStore.updateExamScore.mockResolvedValue({ id: 'score-1', user_id: 'u-1', exam_name: 'GATE', score: '125' });

      const res = await service.updateExamScore('score-1', 'u-1', { score: '125' });
      expect(res.score).toBe('125');
    });

    it('throws NotFoundException when update returns null', async () => {
      mockStore.updateExamScore.mockResolvedValue(null);
      await expect(
        service.updateExamScore('score-1', 'u-1', { score: '125' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('Change Contact Flow (Email / Phone)', () => {
    it('disallows starting change to an email already registered', async () => {
      mockStore.findUserByEmail.mockResolvedValue({ id: 'u-2', email: 'taken@example.com' });
      await expect(
        service.startChangeContact('u-1', { type: 'email', value: 'taken@example.com' }),
      ).rejects.toThrow('This email is already registered to another account.');
    });

    it('generates and stores OTP for a new email', async () => {
      mockStore.findUserByEmail.mockResolvedValue(null);
      mockStore.saveOtp.mockResolvedValue(true);

      const res = await service.startChangeContact('u-1', { type: 'email', value: 'new@example.com' });
      expect(res.success).toBe(true);
      expect(mockStore.saveOtp).toHaveBeenCalled();
    });

    it('verifies OTP and updates contact', async () => {
      const codeHash = createHash('sha256').update('123456').digest('hex');
      mockStore.findLatestValidOtp.mockResolvedValue({ id: 'otp-1', code_hash: codeHash });
      mockStore.updateUser.mockResolvedValue({ id: 'u-1', email: 'new@example.com' });

      const res = await service.verifyChangeContact('u-1', {
        type: 'email',
        value: 'new@example.com',
        code: '123456',
      });

      expect(res.success).toBe(true);
      expect(mockStore.markOtpUsed).toHaveBeenCalledWith('otp-1');
      expect(mockStore.updateUser).toHaveBeenCalledWith('u-1', expect.objectContaining({
        email: 'new@example.com',
      }));
    });
  });

  describe('Resume Upload & Builder Persistence', () => {
    const validBuilder: shared.ResumeBuilderData = {
      version: 1,
      template: 'classic',
      personal: {
        full_name: 'Karthik Rao',
        headline: 'B.Tech CSE Graduate',
        email: 'karthik@example.com',
        phone: '+919876543210',
        city: 'Hyderabad',
        state_code: 'TS',
        pin_code: '500016',
        date_of_birth: '2001-05-10',
        gender: 'male',
        linkedin: 'https://linkedin.com/in/karthik',
        github: '',
        portfolio: '',
      },
      summary: 'Final year CS student targeting PSU and software roles.',
      experience: [],
      education: [
        {
          id: 'edu-1',
          level: 'graduate',
          degree: 'B.Tech',
          stream: 'Computer Science',
          institution_name: 'JNTU Hyderabad',
          board_or_university: 'JNTUH',
          year_of_passing: 2025,
          score: 8.6,
          score_type: 'cgpa',
          status: 'completed',
        },
      ],
      projects: [],
      certifications: [],
      skills: ['TypeScript', 'SQL'],
      languages: ['English', 'Telugu'],
    };

    it('keeps API resume template IDs matching @applyfields/types', () => {
      expect([...RESUME_TEMPLATE_IDS]).toEqual([...shared.RESUME_TEMPLATE_IDS]);
      expect(RESUME_EDUCATION_LEVELS).toContain('graduate');
    });

    it('stores and returns builder JSON when uploaded with valid builder data', async () => {
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', email: 'karthik@example.com' });
      mockStorageService.upload.mockResolvedValue('resumes/u-1/Karthik_Rao_Resume.pdf');
      mockStore.saveUserResumeDocument.mockImplementation(async (_uid: string, payload: any) => ({
        id: 'doc-res-1',
        user_id: 'u-1',
        document_type_code: 'resume',
        ...payload,
        created_at: '2026-11-30T10:00:00Z',
        updated_at: '2026-11-30T10:00:00Z',
      }));

      const pdfBytes = Buffer.from('%PDF-1.7 sample').toString('base64');
      const res = await service.uploadAndExtractResume('u-1', {
        fileName: 'Karthik_Rao_Resume.pdf',
        mimeType: 'application/pdf',
        fileBase64: `data:application/pdf;base64,${pdfBytes}`,
        builder: validBuilder,
      });

      expect(res.success).toBe(true);
      expect(res.builder).toEqual(validBuilder);
      expect(res.resume?.details?.builder).toEqual(validBuilder);
      expect(res.qualifications).toHaveLength(1);
      expect(res.qualifications?.[0].level).toBe('graduate');
      expect(res.profile?.full_name).toBe('Karthik Rao');
      expect(mockStore.saveUserResumeDocument).toHaveBeenCalledWith(
        'u-1',
        expect.objectContaining({
          details: expect.objectContaining({
            builder: validBuilder,
          }),
        }),
      );

      mockStore.getUserResumeDocument.mockResolvedValue({
        id: 'doc-res-1',
        user_id: 'u-1',
        document_type_code: 'resume',
        title: 'Resume - Karthik_Rao_Resume.pdf',
        file_name: 'Karthik_Rao_Resume.pdf',
        storage_path: 'resumes/u-1/Karthik_Rao_Resume.pdf',
        mime_type: 'application/pdf',
        size_bytes: 15,
        details: { builder: validBuilder },
        created_at: '2026-11-30T10:00:00Z',
        updated_at: '2026-11-30T10:00:00Z',
      });
      const fetched = await service.getResume('u-1');
      expect(fetched?.details?.builder).toEqual(validBuilder);
    });

    it('uploads and parses plain resume normally without builder', async () => {
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', email: 'karthik@example.com' });
      mockStorageService.upload.mockResolvedValue('resumes/u-1/plain.txt');
      mockStore.saveUserResumeDocument.mockImplementation(async (_uid: string, payload: any) => ({
        id: 'doc-res-2',
        user_id: 'u-1',
        document_type_code: 'resume',
        ...payload,
        created_at: '2026-11-30T10:00:00Z',
        updated_at: '2026-11-30T10:00:00Z',
      }));

      const plain = 'Karthik Rao\nB.Tech Computer Science 2024 85%\nSkills: Python, SQL';
      const res = await service.uploadAndExtractResume('u-1', {
        fileName: 'plain.txt',
        mimeType: 'text/plain',
        fileBase64: Buffer.from(plain).toString('base64'),
      });

      expect(res.success).toBe(true);
      expect(res.builder).toBeNull();
      expect(res.resume?.details?.builder).toBeUndefined();
    });

    it('rejects invalid builder payloads before uploading', async () => {
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', email: 'karthik@example.com' });

      await expect(
        service.uploadAndExtractResume('u-1', {
          fileName: 'bad.pdf',
          mimeType: 'application/pdf',
          fileBase64: Buffer.from('%PDF-1.7').toString('base64'),
          builder: { ...validBuilder, template: 'unknown_template' as any },
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockStorageService.upload).not.toHaveBeenCalled();
      expect(mockStore.saveUserResumeDocument).not.toHaveBeenCalled();
    });

    it('rejects builder payloads exceeding 100 KB before uploading', async () => {
      mockStore.findUserById.mockResolvedValue({ id: 'u-1', email: 'karthik@example.com' });
      const oversized: shared.ResumeBuilderData = {
        ...validBuilder,
        summary: 'a'.repeat(110 * 1024),
      };

      await expect(
        service.uploadAndExtractResume('u-1', {
          fileName: 'huge.pdf',
          mimeType: 'application/pdf',
          fileBase64: Buffer.from('%PDF-1.7').toString('base64'),
          builder: oversized,
        }),
      ).rejects.toThrow('100 KB');

      expect(mockStorageService.upload).not.toHaveBeenCalled();
      expect(mockStore.saveUserResumeDocument).not.toHaveBeenCalled();
    });
  });
});

describe('UsersStore session management & deduplication', () => {
  it('collapses duplicate sessions for the same device+IP, preserves currentSessionId, and revokes siblings safely', async () => {
    const store = new UsersStore();
    const future = new Date(Date.now() + 86_400_000).toISOString();

    await store.createSession({
      id: 'sess-win-old',
      user_id: 'u-dedupe',
      refresh_token_hash: 'h1',
      expires_at: future,
      user_agent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      ip_address: '10.0.0.1',
    });
    await store.createSession({
      id: 'sess-win-curr',
      user_id: 'u-dedupe',
      refresh_token_hash: 'h2',
      expires_at: future,
      user_agent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      ip_address: '10.0.0.1',
    });
    await store.createSession({
      id: 'sess-mobile',
      user_id: 'u-dedupe',
      refresh_token_hash: 'h3',
      expires_at: future,
      user_agent: 'Expo/1.0.0 Android okhttp/4.12.0',
      ip_address: '10.0.0.2',
    });

    const visibleBefore = await store.listSessionsForUser('u-dedupe', 'sess-win-curr');
    expect(visibleBefore).toHaveLength(2);
    expect(visibleBefore[0]).toMatchObject({
      id: 'sess-win-curr',
      device: 'Chrome on Windows',
      location: 'Web Browser',
      ip: '10.0.0.1',
      isCurrent: true,
    });
    expect(visibleBefore[1]).toMatchObject({
      id: 'sess-mobile',
      device: 'ApplyFields App (Android)',
      location: 'Mobile App',
      ip: '10.0.0.2',
      isCurrent: false,
    });

    // Ownership guard prevents another user from revoking a session
    await store.revokeSession('sess-mobile', 'other-user');
    expect(await store.findActiveSessionByTokenHash('h3')).toBeTruthy();

    // Revoking current device session also revokes duplicate sibling rows on same device+IP
    await store.revokeSession('sess-win-curr', 'u-dedupe');
    expect(await store.findActiveSessionByTokenHash('h1')).toBeFalsy();
    expect(await store.findActiveSessionByTokenHash('h2')).toBeFalsy();
    expect(await store.findActiveSessionByTokenHash('h3')).toBeTruthy();
  });

  it('revokeDuplicateDeviceSessions cleans up older sessions for same device+IP on login', async () => {
    const store = new UsersStore();
    const future = new Date(Date.now() + 86_400_000).toISOString();

    await store.createSession({
      id: 's1',
      user_id: 'u-login',
      refresh_token_hash: 'tok1',
      expires_at: future,
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/121.0.0.0 Safari/537.36',
      ip_address: '192.168.1.5',
    });
    await store.createSession({
      id: 's2',
      user_id: 'u-login',
      refresh_token_hash: 'tok2',
      expires_at: future,
      user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/121.0.0.0 Safari/537.36',
      ip_address: '192.168.1.5',
    });
    await store.createSession({
      id: 's3',
      user_id: 'u-login',
      refresh_token_hash: 'tok3',
      expires_at: future,
      user_agent: 'curl/8.14.1',
      ip_address: '192.168.1.5',
    });

    await store.revokeDuplicateDeviceSessions('u-login', 'Chrome on Windows', '192.168.1.5', 's2');
    expect(await store.findActiveSessionByTokenHash('tok1')).toBeFalsy();
    expect(await store.findActiveSessionByTokenHash('tok2')).toBeTruthy();
    expect(await store.findActiveSessionByTokenHash('tok3')).toBeTruthy();
  });
});
