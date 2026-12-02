import { Injectable, OnModuleInit, Optional } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type {
  UserCompetitiveExamScore,
  UserDataExport,
  UserEducation,
  UserProfile,
  UserSessionItem,
  UserSummary,
} from '@applyfields/types';
import { Prisma, PrismaService } from '../../prisma/prisma.service.js';
import type { PreferencesEntity, SavePreferencesInput } from './preferences.options.js';

const STORE_FILE_PATH = join(process.cwd(), '.data', 'users-store.json');

/** Turns a raw browser/app User-Agent header into a concise device label for Settings. */
export function parseDeviceName(userAgent?: string | null): string {
  if (!userAgent) return 'Web Browser';
  const ua = userAgent.trim();
  if (!ua) return 'Web Browser';
  const lower = ua.toLowerCase();
  if (lower.startsWith('curl/')) return 'CLI / curl';
  if (lower.includes('expo') || lower.includes('okhttp') || lower.includes('cfnetwork')) {
    if (lower.includes('android')) return 'ApplyFields App (Android)';
    if (lower.includes('iphone') || lower.includes('ipad') || lower.includes('darwin') || lower.includes('cfnetwork')) {
      return 'ApplyFields App (iOS)';
    }
    return 'ApplyFields Mobile App';
  }

  let browser = 'Web Browser';
  if (lower.includes('edg/')) browser = 'Edge';
  else if (lower.includes('opr/') || lower.includes('opera')) browser = 'Opera';
  else if (lower.includes('chrome/') && !lower.includes('chromium')) browser = 'Chrome';
  else if (lower.includes('firefox/')) browser = 'Firefox';
  else if (lower.includes('safari/') && !lower.includes('chrome')) browser = 'Safari';

  let os = '';
  if (lower.includes('windows')) os = 'Windows';
  else if (lower.includes('android')) os = 'Android';
  else if (lower.includes('iphone')) os = 'iPhone';
  else if (lower.includes('ipad')) os = 'iPad';
  else if (lower.includes('mac os x') || lower.includes('macintosh')) os = 'macOS';
  else if (lower.includes('linux')) os = 'Linux';

  return os ? `${browser} on ${os}` : browser;
}

function sessionLocationLabel(deviceLabel: string): string {
  if (deviceLabel.startsWith('ApplyFields')) return 'Mobile App';
  if (deviceLabel.startsWith('CLI')) return 'API Client';
  return 'Web Browser';
}

export interface UserDocumentEntity {
  id: string;
  user_id: string;
  document_type_code: string;
  title: string | null;
  storage_path: string;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  details: Record<string, any>;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserEntity {
  id: string;
  email: string | null;
  phone: string | null;
  password_hash: string;
  status: 'active' | 'suspended' | 'deleted';
  email_verified_at: string | null;
  phone_verified_at: string | null;
  mfa_enabled: boolean;
  last_login_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSessionEntity {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  device_name: string | null;
  user_agent: string | null;
  ip_address: string | null;
  last_used_at: string;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface OtpCodeEntity {
  id: string;
  user_id: string | null;
  target: string;
  purpose: 'verify_email' | 'verify_phone' | 'login' | 'reset_password';
  code_hash: string;
  attempts: number;
  expires_at: string;
  used_at: string | null;
  created_at: string;
}

/** One WebAuthn passkey: credential id + the PUBLIC key the device created (user_passkeys). */
export interface PasskeyEntity {
  id: string;
  user_id: string;
  credential_id: string;
  public_key: Uint8Array<ArrayBuffer>;
  counter: number;
  transports: string[];
  device_type: string | null;
  backed_up: boolean;
  name: string | null;
  last_used_at: string | null;
  created_at: string;
}

export interface ConsentEntity {
  id: string;
  user_id: string;
  purpose:
    'terms' | 'privacy' | 'sms' | 'whatsapp' | 'email_updates' | 'analytics';
  policy_version: string;
  granted: boolean;
  granted_at: string;
  withdrawn_at: string | null;
  ip_address: string | null;
}

@Injectable()
export class UsersStore implements OnModuleInit {
  // In-memory fallback (used when prisma is not provided or in unit tests)
  private users = new Map<string, UserEntity>();
  private sessions = new Map<string, UserSessionEntity>();
  private otps = new Map<string, OtpCodeEntity>();
  private consents: ConsentEntity[] = [];
  private profiles = new Map<string, UserProfile>();
  private educations = new Map<string, UserEducation>();
  private documents = new Map<string, UserDocumentEntity>();
  private examScores = new Map<string, UserCompetitiveExamScore>();
  private passkeys = new Map<string, PasskeyEntity>();
  private preferences = new Map<string, PreferencesEntity>();

  constructor(@Optional() private readonly prisma?: PrismaService) {
    if (!this.prisma || this.isTestEnv()) {
      this.loadFromDisk();
    }
  }

  async onModuleInit(): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      try {
        await this.prisma.document_types.upsert({
          where: { code: 'resume' },
          update: { name: 'Resume / Curriculum Vitae' },
          create: {
            code: 'resume',
            name: 'Resume / Curriculum Vitae',
            category: 'education',
            has_expiry: false,
            description: 'Candidate resume or CV document',
            sort_order: 1,
          },
        });
      } catch (err: any) {
        console.warn(
          '[UsersStore] Notice on document_types initialization:',
          err.message,
        );
      }
    }
  }

  private isTestEnv(): boolean {
    return process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);
  }

  private loadFromDisk(): void {
    if (this.isTestEnv()) return;
    try {
      if (existsSync(STORE_FILE_PATH)) {
        const raw = readFileSync(STORE_FILE_PATH, 'utf-8');
        const data = JSON.parse(raw);
        if (Array.isArray(data.users)) {
          for (const u of data.users) this.users.set(u.id, u);
        }
        if (Array.isArray(data.sessions)) {
          for (const s of data.sessions) this.sessions.set(s.id, s);
        }
        if (Array.isArray(data.otps)) {
          for (const o of data.otps) this.otps.set(o.id, o);
        }
        if (Array.isArray(data.consents)) {
          this.consents = data.consents;
        }
        if (Array.isArray(data.profiles)) {
          for (const p of data.profiles) this.profiles.set(p.user_id, p);
        }
        if (Array.isArray(data.educations)) {
          for (const e of data.educations) this.educations.set(e.id, e);
        }
        if (Array.isArray(data.documents)) {
          for (const d of data.documents) this.documents.set(d.id, d);
        }
        if (Array.isArray(data.examScores)) {
          for (const s of data.examScores) this.examScores.set(s.id, s);
        }
      }
    } catch (err) {
      console.warn(
        '[UsersStore] Could not load data from disk, using fresh store:',
        err,
      );
    }
  }

  private saveToDisk(): void {
    if (this.isTestEnv() || this.prisma) return;
    try {
      const dir = dirname(STORE_FILE_PATH);
      if (!existsSync(dir)) {
        mkdirSync(dir, { recursive: true });
      }
      const data = {
        users: Array.from(this.users.values()),
        sessions: Array.from(this.sessions.values()),
        otps: Array.from(this.otps.values()),
        consents: this.consents,
        profiles: Array.from(this.profiles.values()),
        educations: Array.from(this.educations.values()),
        documents: Array.from(this.documents.values()),
        examScores: Array.from(this.examScores.values()),
      };
      writeFileSync(STORE_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    } catch (err) {
      console.warn('[UsersStore] Could not save data to disk:', err);
    }
  }

  // --- Mappers ---
  private mapDbUserToEntity(u: any): UserEntity {
    return {
      id: u.id,
      email: u.email ?? null,
      phone: u.phone ?? null,
      password_hash: u.password_hash ?? '',
      status: u.status,
      email_verified_at: u.email_verified_at
        ? u.email_verified_at.toISOString()
        : null,
      phone_verified_at: u.phone_verified_at
        ? u.phone_verified_at.toISOString()
        : null,
      mfa_enabled: Boolean(u.mfa_enabled),
      last_login_at: u.last_login_at ? u.last_login_at.toISOString() : null,
      deleted_at: u.deleted_at ? u.deleted_at.toISOString() : null,
      created_at: u.created_at
        ? u.created_at.toISOString()
        : new Date().toISOString(),
      updated_at: u.updated_at
        ? u.updated_at.toISOString()
        : new Date().toISOString(),
    };
  }

  private mapDbProfileToDomain(p: any): UserProfile {
    return {
      user_id: p.user_id,
      full_name: p.full_name ?? null,
      date_of_birth: p.date_of_birth
        ? p.date_of_birth.toISOString().split('T')[0]
        : null,
      gender: p.gender ?? null,
      category: p.category ?? null,
      is_pwbd: Boolean(p.is_pwbd),
      pwbd_type: p.pwbd_type ?? null,
      is_ex_serviceman: Boolean(p.is_ex_serviceman),
      is_minority: Boolean(p.is_minority),
      special_conditions: Array.isArray(p.special_conditions)
        ? p.special_conditions
        : [],
      annual_family_income:
        p.annual_family_income != null ? Number(p.annual_family_income) : null,
      state_code: p.state_code ?? null,
      district: p.district ?? null,
      domicile_state_code: p.domicile_state_code ?? null,
      preferred_language: p.preferred_language ?? 'en',
      avatar_url: p.avatar_url ?? null,
      is_public: Boolean(p.is_public),
      handle: p.handle ?? null,
      updated_at: p.updated_at
        ? p.updated_at.toISOString()
        : new Date().toISOString(),
    };
  }

  private mapDbExamScoreToDomain(s: any): UserCompetitiveExamScore {
    return {
      id: s.id,
      user_id: s.user_id,
      exam_type: s.exam_type,
      exam_name: s.exam_name,
      year: Number(s.year),
      roll_number: s.roll_number ?? null,
      registration_number: s.registration_number ?? null,
      discipline_or_paper: s.discipline_or_paper ?? null,
      score: s.score ?? null,
      marks: s.marks ?? null,
      percentile: s.percentile ?? null,
      all_india_rank: s.all_india_rank ?? null,
      category_rank: s.category_rank ?? null,
      award_or_status: s.award_or_status ?? null,
      verified: Boolean(s.verified),
      created_at: s.created_at
        ? s.created_at.toISOString()
        : new Date().toISOString(),
      updated_at: s.updated_at
        ? s.updated_at.toISOString()
        : new Date().toISOString(),
    };
  }

  private mapDbEducationToDomain(e: any): UserEducation {
    return {
      id: e.id,
      user_id: e.user_id,
      level: e.level,
      degree: e.degree ?? null,
      stream: e.stream ?? null,
      board_or_university: e.board_or_university ?? null,
      institution_name: e.institution_name ?? null,
      year_of_passing:
        e.year_of_passing != null ? Number(e.year_of_passing) : null,
      score: e.score != null ? Number(e.score) : null,
      score_type: e.score_type ?? null,
      status: e.status ?? 'completed',
      created_at: e.created_at
        ? e.created_at.toISOString()
        : new Date().toISOString(),
      updated_at: e.updated_at
        ? e.updated_at.toISOString()
        : new Date().toISOString(),
    };
  }

  private mapDbDocumentToEntity(d: any): UserDocumentEntity {
    return {
      id: d.id,
      user_id: d.user_id,
      document_type_code: d.document_type_code,
      title: d.title ?? null,
      storage_path: d.storage_path,
      file_name: d.file_name ?? null,
      mime_type: d.mime_type ?? null,
      size_bytes: d.size_bytes != null ? Number(d.size_bytes) : null,
      details:
        typeof d.details === 'object' && d.details !== null ? d.details : {},
      deleted_at: d.deleted_at ? d.deleted_at.toISOString() : null,
      created_at: d.created_at
        ? d.created_at.toISOString()
        : new Date().toISOString(),
      updated_at: d.updated_at
        ? d.updated_at.toISOString()
        : new Date().toISOString(),
    };
  }

  // --- Users ---
  async createUser(data: {
    email?: string;
    phone?: string;
    password_hash: string;
  }): Promise<UserEntity> {
    const email = data.email ? data.email.toLowerCase().trim() : null;
    const phone = data.phone ? data.phone.trim() : null;

    if (this.prisma && !this.isTestEnv()) {
      const dbUser = await this.prisma.users.create({
        data: {
          email,
          phone,
          password_hash: data.password_hash,
          status: 'active',
          user_profiles: {
            create: {
              preferred_language: 'en',
              is_pwbd: false,
              is_ex_serviceman: false,
              is_minority: false,
              special_conditions: [],
            },
          },
        },
      });
      return this.mapDbUserToEntity(dbUser);
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const user: UserEntity = {
      id,
      email,
      phone,
      password_hash: data.password_hash,
      status: 'active',
      email_verified_at: null,
      phone_verified_at: null,
      mfa_enabled: false,
      last_login_at: null,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };
    this.users.set(id, user);

    this.profiles.set(id, {
      user_id: id,
      full_name: null,
      date_of_birth: null,
      gender: null,
      category: null,
      is_pwbd: false,
      pwbd_type: null,
      is_ex_serviceman: false,
      is_minority: false,
      special_conditions: [],
      annual_family_income: null,
      state_code: null,
      district: null,
      domicile_state_code: null,
      preferred_language: 'en',
      avatar_url: null,
      updated_at: now,
    });

    this.saveToDisk();
    return user;
  }

  async findUserById(id: string): Promise<UserEntity | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const u = await this.prisma.users.findUnique({ where: { id } });
      return u ? this.mapDbUserToEntity(u) : undefined;
    }
    return this.users.get(id);
  }

  async findUserByEmail(email: string): Promise<UserEntity | undefined> {
    const lower = email.toLowerCase().trim();
    if (this.prisma && !this.isTestEnv()) {
      const u = await this.prisma.users.findUnique({ where: { email: lower } });
      return u ? this.mapDbUserToEntity(u) : undefined;
    }
    return Array.from(this.users.values()).find((u) => u.email === lower);
  }

  async findUserByPhone(phone: string): Promise<UserEntity | undefined> {
    const trimmed = phone.trim();
    if (this.prisma && !this.isTestEnv()) {
      let u = await this.prisma.users.findUnique({ where: { phone: trimmed } });
      if (!u) {
        const digitsOnly = trimmed.replace(/\D/g, '');
        if (digitsOnly.length >= 7) {
          u = await this.prisma.users.findFirst({
            where: {
              phone: {
                endsWith: digitsOnly,
              },
            },
          });
        }
      }
      return u ? this.mapDbUserToEntity(u) : undefined;
    }

    // Exact match
    const exact = Array.from(this.users.values()).find(
      (u) => u.phone === trimmed,
    );
    if (exact) return exact;

    // Normalized digit matching
    const digitsOnly = trimmed.replace(/\D/g, '');
    if (digitsOnly.length >= 7) {
      return Array.from(this.users.values()).find((u) => {
        if (!u.phone) return false;
        const uDigits = u.phone.replace(/\D/g, '');
        return (
          uDigits === digitsOnly ||
          uDigits.endsWith(digitsOnly) ||
          digitsOnly.endsWith(uDigits)
        );
      });
    }

    return undefined;
  }

  async findUserByIdentifier(
    identifier: string,
  ): Promise<UserEntity | undefined> {
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
      return this.findUserByEmail(trimmed);
    }
    return this.findUserByPhone(trimmed);
  }

  async updateUser(
    id: string,
    partial: Partial<UserEntity>,
  ): Promise<UserEntity | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const data: Prisma.usersUpdateInput = {
        updated_at: new Date(),
      };
      if (partial.email !== undefined) data.email = partial.email;
      if (partial.phone !== undefined) data.phone = partial.phone;
      if (partial.password_hash !== undefined)
        data.password_hash = partial.password_hash;
      if (partial.status !== undefined) data.status = partial.status as any;
      if (partial.email_verified_at !== undefined) {
        data.email_verified_at = partial.email_verified_at
          ? new Date(partial.email_verified_at)
          : null;
      }
      if (partial.phone_verified_at !== undefined) {
        data.phone_verified_at = partial.phone_verified_at
          ? new Date(partial.phone_verified_at)
          : null;
      }
      if (partial.mfa_enabled !== undefined)
        data.mfa_enabled = partial.mfa_enabled;
      if (partial.last_login_at !== undefined) {
        data.last_login_at = partial.last_login_at
          ? new Date(partial.last_login_at)
          : null;
      }
      if (partial.deleted_at !== undefined) {
        data.deleted_at = partial.deleted_at
          ? new Date(partial.deleted_at)
          : null;
      }

      const updated = await this.prisma.users.update({
        where: { id },
        data,
      });
      return this.mapDbUserToEntity(updated);
    }

    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = {
      ...user,
      ...partial,
      updated_at: new Date().toISOString(),
    };
    this.users.set(id, updated);
    this.saveToDisk();
    return updated;
  }

  toUserSummary(user: UserEntity): UserSummary {
    return {
      id: user.id,
      email: user.email,
      phone: user.phone,
      status: user.status,
      email_verified: Boolean(user.email_verified_at),
      phone_verified: Boolean(user.phone_verified_at),
      has_passkey: Boolean(user.mfa_enabled),
      created_at: user.created_at,
    };
  }

  // --- Consents ---
  async addConsent(
    data: Omit<ConsentEntity, 'id' | 'granted_at' | 'withdrawn_at'>,
  ): Promise<ConsentEntity> {
    if (this.prisma && !this.isTestEnv()) {
      const created = await this.prisma.consents.create({
        data: {
          user_id: data.user_id,
          purpose: data.purpose as any,
          policy_version: data.policy_version,
          granted: data.granted,
          ip_address: data.ip_address ?? null,
        },
      });
      return {
        id: created.id,
        user_id: created.user_id,
        purpose: created.purpose as any,
        policy_version: created.policy_version,
        granted: created.granted,
        granted_at: created.granted_at.toISOString(),
        withdrawn_at: created.withdrawn_at
          ? created.withdrawn_at.toISOString()
          : null,
        ip_address: created.ip_address,
      };
    }

    const consent: ConsentEntity = {
      id: randomUUID(),
      ...data,
      granted_at: new Date().toISOString(),
      withdrawn_at: null,
    };
    this.consents.push(consent);
    this.saveToDisk();
    return consent;
  }

  async getConsentsForUser(userId: string): Promise<ConsentEntity[]> {
    if (this.prisma && !this.isTestEnv()) {
      const list = await this.prisma.consents.findMany({
        where: { user_id: userId },
      });
      return list.map((c) => ({
        id: c.id,
        user_id: c.user_id,
        purpose: c.purpose as any,
        policy_version: c.policy_version,
        granted: c.granted,
        granted_at: c.granted_at.toISOString(),
        withdrawn_at: c.withdrawn_at ? c.withdrawn_at.toISOString() : null,
        ip_address: c.ip_address,
      }));
    }
    return this.consents.filter((c) => c.user_id === userId);
  }

  // --- Sessions ---
  async createSession(data: {
    id?: string;
    user_id: string;
    refresh_token_hash: string;
    expires_at: string;
    device_name?: string | null;
    user_agent?: string | null;
    ip_address?: string | null;
  }): Promise<UserSessionEntity> {
    const resolvedDevice = data.device_name || parseDeviceName(data.user_agent);
    if (this.prisma && !this.isTestEnv()) {
      const created = await this.prisma.user_sessions.create({
        data: {
          ...(data.id ? { id: data.id } : {}),
          user_id: data.user_id,
          refresh_token_hash: data.refresh_token_hash,
          device_name: resolvedDevice,
          user_agent: data.user_agent ?? null,
          ip_address: data.ip_address ?? null,
          last_used_at: new Date(),
          expires_at: new Date(data.expires_at),
        },
      });
      return {
        id: created.id,
        user_id: created.user_id,
        refresh_token_hash: created.refresh_token_hash,
        device_name: created.device_name,
        user_agent: created.user_agent,
        ip_address: created.ip_address,
        last_used_at: created.last_used_at
          ? created.last_used_at.toISOString()
          : new Date().toISOString(),
        expires_at: created.expires_at.toISOString(),
        revoked_at: created.revoked_at
          ? created.revoked_at.toISOString()
          : null,
        created_at: created.created_at.toISOString(),
      };
    }

    const session: UserSessionEntity = {
      id: data.id || randomUUID(),
      user_id: data.user_id,
      refresh_token_hash: data.refresh_token_hash,
      device_name: resolvedDevice,
      user_agent: data.user_agent ?? null,
      ip_address: data.ip_address ?? null,
      last_used_at: new Date().toISOString(),
      expires_at: data.expires_at,
      revoked_at: null,
      created_at: new Date().toISOString(),
    };
    this.sessions.set(session.id, session);
    this.saveToDisk();
    return session;
  }

  /** Revokes older active sessions from the exact same device+IP when issuing a new direct login. */
  async revokeDuplicateDeviceSessions(
    userId: string,
    deviceName: string,
    ipAddress?: string | null,
    keepSessionId?: string,
  ): Promise<void> {
    if (!ipAddress) return;
    if (this.prisma && !this.isTestEnv()) {
      const candidates = await this.prisma.user_sessions.findMany({
        where: {
          user_id: userId,
          revoked_at: null,
          ip_address: ipAddress,
          ...(keepSessionId ? { id: { not: keepSessionId } } : {}),
        },
        select: { id: true, device_name: true, user_agent: true },
      });
      const matchingIds = candidates
        .filter((s) => (s.device_name || parseDeviceName(s.user_agent)) === deviceName)
        .map((s) => s.id);
      if (matchingIds.length > 0) {
        await this.prisma.user_sessions.updateMany({
          where: { id: { in: matchingIds } },
          data: { revoked_at: new Date() },
        });
      }
      return;
    }

    const now = new Date().toISOString();
    let changed = false;
    for (const [id, session] of this.sessions.entries()) {
      if (
        session.user_id === userId &&
        !session.revoked_at &&
        id !== keepSessionId &&
        session.ip_address === ipAddress &&
        (session.device_name || parseDeviceName(session.user_agent)) === deviceName
      ) {
        session.revoked_at = now;
        this.sessions.set(id, session);
        changed = true;
      }
    }
    if (changed) this.saveToDisk();
  }

  async findActiveSessionByTokenHash(
    tokenHash: string,
  ): Promise<UserSessionEntity | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const now = new Date();
      const s = await this.prisma.user_sessions.findFirst({
        where: {
          refresh_token_hash: tokenHash,
          revoked_at: null,
          expires_at: { gt: now },
        },
      });
      if (!s) return undefined;
      return {
        id: s.id,
        user_id: s.user_id,
        refresh_token_hash: s.refresh_token_hash,
        device_name: s.device_name,
        user_agent: s.user_agent,
        ip_address: s.ip_address,
        last_used_at: s.last_used_at
          ? s.last_used_at.toISOString()
          : new Date().toISOString(),
        expires_at: s.expires_at.toISOString(),
        revoked_at: null,
        created_at: s.created_at.toISOString(),
      };
    }

    const now = new Date().toISOString();
    return Array.from(this.sessions.values()).find(
      (s) =>
        s.refresh_token_hash === tokenHash &&
        !s.revoked_at &&
        s.expires_at > now,
    );
  }

  async revokeSession(id: string, userId?: string): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      const target = await this.prisma.user_sessions.findFirst({
        where: { id, ...(userId ? { user_id: userId } : {}) },
      });
      if (!target) return;

      const targetDevice = target.device_name || parseDeviceName(target.user_agent);
      const now = new Date();
      await this.prisma.user_sessions.updateMany({
        where: {
          user_id: target.user_id,
          revoked_at: null,
          id: target.id,
        },
        data: { revoked_at: now },
      });

      // Also clear any duplicate ghost sessions from that exact same device & IP
      if (target.ip_address) {
        const siblings = await this.prisma.user_sessions.findMany({
          where: {
            user_id: target.user_id,
            revoked_at: null,
            ip_address: target.ip_address,
          },
          select: { id: true, device_name: true, user_agent: true },
        });
        const dupIds = siblings
          .filter((s) => (s.device_name || parseDeviceName(s.user_agent)) === targetDevice)
          .map((s) => s.id);
        if (dupIds.length > 0) {
          await this.prisma.user_sessions.updateMany({
            where: { id: { in: dupIds } },
            data: { revoked_at: now },
          });
        }
      }
      return;
    }

    const target = this.sessions.get(id);
    if (target && (!userId || target.user_id === userId)) {
      const now = new Date().toISOString();
      const targetDevice = target.device_name || parseDeviceName(target.user_agent);
      target.revoked_at = now;
      this.sessions.set(id, target);
      if (target.ip_address) {
        for (const [sid, s] of this.sessions.entries()) {
          if (
            s.user_id === target.user_id &&
            !s.revoked_at &&
            s.ip_address === target.ip_address &&
            (s.device_name || parseDeviceName(s.user_agent)) === targetDevice
          ) {
            s.revoked_at = now;
            this.sessions.set(sid, s);
          }
        }
      }
      this.saveToDisk();
    }
  }

  async revokeAllSessionsForUser(userId: string): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      await this.prisma.user_sessions.updateMany({
        where: { user_id: userId, revoked_at: null },
        data: { revoked_at: new Date() },
      });
      return;
    }

    const now = new Date().toISOString();
    for (const [id, session] of this.sessions.entries()) {
      if (session.user_id === userId && !session.revoked_at) {
        session.revoked_at = now;
        this.sessions.set(id, session);
      }
    }
    this.saveToDisk();
  }

  async listSessionsForUser(
    userId: string,
    currentSessionId?: string,
  ): Promise<UserSessionItem[]> {
    const rawRows =
      this.prisma && !this.isTestEnv()
        ? (
            await this.prisma.user_sessions.findMany({
              where: {
                user_id: userId,
                revoked_at: null,
                expires_at: { gt: new Date() },
              },
              orderBy: { last_used_at: 'desc' },
            })
          ).map((s) => ({
            id: s.id,
            device: s.device_name || parseDeviceName(s.user_agent),
            ip: s.ip_address || 'Unknown IP',
            lastUsedAt: s.last_used_at ? s.last_used_at.toISOString() : s.created_at.toISOString(),
            createdAt: s.created_at.toISOString(),
          }))
        : Array.from(this.sessions.values())
            .filter(
              (s) =>
                s.user_id === userId &&
                !s.revoked_at &&
                s.expires_at > new Date().toISOString(),
            )
            .sort((a, b) =>
              (b.last_used_at || b.created_at).localeCompare(
                a.last_used_at || a.created_at,
              ),
            )
            .map((s) => ({
              id: s.id,
              device: s.device_name || parseDeviceName(s.user_agent),
              ip: s.ip_address || 'Unknown IP',
              lastUsedAt: s.last_used_at || s.created_at,
              createdAt: s.created_at,
            }));

    // Keep the current session first, then collapse historical duplicates from the same device+IP
    const prioritized = currentSessionId
      ? [
          ...rawRows.filter((r) => r.id === currentSessionId),
          ...rawRows.filter((r) => r.id !== currentSessionId),
        ]
      : rawRows;

    const deduped: typeof rawRows = [];
    const seen = new Set<string>();
    for (const row of prioritized) {
      const key = `${row.device}|${row.ip}`;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(row);
    }

    return deduped.map((s, idx) => {
      const isCurrent = currentSessionId ? s.id === currentSessionId : idx === 0;
      return {
        id: s.id,
        device: s.device,
        location: sessionLocationLabel(s.device),
        ip: s.ip,
        lastActive: isCurrent ? 'Active Now' : s.lastUsedAt,
        isCurrent,
        createdAt: s.createdAt,
      };
    });
  }

  async revokeOtherSessionsForUser(
    userId: string,
    keepSessionId?: string,
  ): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      let safeKeepId = keepSessionId;
      if (!safeKeepId) {
        const newest = await this.prisma.user_sessions.findFirst({
          where: { user_id: userId, revoked_at: null, expires_at: { gt: new Date() } },
          orderBy: { last_used_at: 'desc' },
          select: { id: true },
        });
        safeKeepId = newest?.id;
      }
      await this.prisma.user_sessions.updateMany({
        where: {
          user_id: userId,
          revoked_at: null,
          ...(safeKeepId ? { id: { not: safeKeepId } } : {}),
        },
        data: { revoked_at: new Date() },
      });
      return;
    }

    const now = new Date().toISOString();
    let safeKeepId = keepSessionId;
    if (!safeKeepId) {
      const active = Array.from(this.sessions.values())
        .filter((s) => s.user_id === userId && !s.revoked_at && s.expires_at > now)
        .sort((a, b) =>
          (b.last_used_at || b.created_at).localeCompare(a.last_used_at || a.created_at),
        );
      safeKeepId = active[0]?.id;
    }
    for (const [id, session] of this.sessions.entries()) {
      if (
        session.user_id === userId &&
        !session.revoked_at &&
        id !== safeKeepId
      ) {
        session.revoked_at = now;
        this.sessions.set(id, session);
      }
    }
    this.saveToDisk();
  }

  // --- OTPs ---
  async saveOtp(data: {
    user_id?: string | null;
    target: string;
    purpose: 'verify_email' | 'verify_phone' | 'login' | 'reset_password';
    code_hash: string;
    expires_at: string;
  }): Promise<OtpCodeEntity> {
    if (this.prisma && !this.isTestEnv()) {
      const created = await this.prisma.otp_codes.create({
        data: {
          user_id: data.user_id ?? null,
          target: data.target.trim().toLowerCase(),
          purpose: data.purpose as any,
          code_hash: data.code_hash,
          attempts: 0,
          expires_at: new Date(data.expires_at),
        },
      });
      return {
        id: created.id,
        user_id: created.user_id,
        target: created.target,
        purpose: created.purpose as any,
        code_hash: created.code_hash,
        attempts: created.attempts,
        expires_at: created.expires_at.toISOString(),
        used_at: created.used_at ? created.used_at.toISOString() : null,
        created_at: created.created_at.toISOString(),
      };
    }

    const otp: OtpCodeEntity = {
      id: randomUUID(),
      user_id: data.user_id ?? null,
      target: data.target.trim().toLowerCase(),
      purpose: data.purpose,
      code_hash: data.code_hash,
      attempts: 0,
      expires_at: data.expires_at,
      used_at: null,
      created_at: new Date().toISOString(),
    };
    this.otps.set(otp.id, otp);
    this.saveToDisk();
    return otp;
  }

  // ---------- Passkeys (user_passkeys) ----------

  private mapPasskey(r: {
    id: string; user_id: string; credential_id: string; public_key: Uint8Array; counter: bigint;
    transports: string[]; device_type: string | null; backed_up: boolean; name: string | null;
    last_used_at: Date | null; created_at: Date;
  }): PasskeyEntity {
    return {
      ...r,
      public_key: new Uint8Array(r.public_key),
      counter: Number(r.counter),
      last_used_at: r.last_used_at?.toISOString() ?? null,
      created_at: r.created_at.toISOString(),
    };
  }

  async addPasskey(
    data: Omit<PasskeyEntity, 'id' | 'last_used_at' | 'created_at'>,
  ): Promise<PasskeyEntity> {
    if (this.prisma && !this.isTestEnv()) {
      const row = await this.prisma.user_passkeys.create({
        data: { ...data, public_key: Buffer.from(data.public_key), counter: BigInt(data.counter) },
      });
      return this.mapPasskey(row);
    }
    if ([...this.passkeys.values()].some((p) => p.credential_id === data.credential_id)) {
      throw new Error('duplicate credential_id');
    }
    const pk: PasskeyEntity = { ...data, id: randomUUID(), last_used_at: null, created_at: new Date().toISOString() };
    this.passkeys.set(pk.id, pk);
    return pk;
  }

  async findPasskeyByCredentialId(credentialId: string): Promise<PasskeyEntity | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const row = await this.prisma.user_passkeys.findUnique({ where: { credential_id: credentialId } });
      return row ? this.mapPasskey(row) : undefined;
    }
    return [...this.passkeys.values()].find((p) => p.credential_id === credentialId);
  }

  async listPasskeys(userId: string): Promise<PasskeyEntity[]> {
    if (this.prisma && !this.isTestEnv()) {
      const rows = await this.prisma.user_passkeys.findMany({ where: { user_id: userId }, orderBy: { created_at: 'asc' } });
      return rows.map((r) => this.mapPasskey(r));
    }
    return [...this.passkeys.values()].filter((p) => p.user_id === userId);
  }

  async touchPasskey(id: string, counter: number): Promise<void> {
    const now = new Date();
    if (this.prisma && !this.isTestEnv()) {
      await this.prisma.user_passkeys.update({ where: { id }, data: { counter: BigInt(counter), last_used_at: now } });
      return;
    }
    const pk = this.passkeys.get(id);
    if (pk) Object.assign(pk, { counter, last_used_at: now.toISOString() });
  }

  /** Deletes only when the passkey belongs to this user. */
  async deletePasskey(userId: string, id: string): Promise<boolean> {
    if (this.prisma && !this.isTestEnv()) {
      const res = await this.prisma.user_passkeys.deleteMany({ where: { id, user_id: userId } });
      return res.count > 0;
    }
    const pk = this.passkeys.get(id);
    if (!pk || pk.user_id !== userId) return false;
    return this.passkeys.delete(id);
  }

  /** First-sign-in setup answers; null until setup is finished or skipped. */
  async getPreferences(userId: string): Promise<PreferencesEntity | null> {
    if (this.prisma && !this.isTestEnv()) {
      const row = await this.prisma.user_preferences.findUnique({ where: { user_id: userId } });
      return row ? this.mapPreferences(row) : null;
    }
    return this.preferences.get(userId) ?? null;
  }

  /** Saves the answers and marks setup done (finish and skip both count). */
  async savePreferences(userId: string, input: SavePreferencesInput): Promise<PreferencesEntity> {
    const now = new Date();
    const data = {
      personas: [...new Set(input.personas)],
      interests: [...new Set(input.interests)],
      location_scope: input.location_scope ?? null,
      skipped: input.skipped ?? false,
      onboarded_at: now,
      updated_at: now,
    };
    if (this.prisma && !this.isTestEnv()) {
      const row = await this.prisma.user_preferences.upsert({
        where: { user_id: userId },
        create: { user_id: userId, ...data },
        update: data,
      });
      return this.mapPreferences(row);
    }
    const entity = this.mapPreferences(data);
    this.preferences.set(userId, entity);
    return entity;
  }

  private mapPreferences(r: {
    personas: string[];
    interests: string[];
    location_scope: string | null;
    skipped: boolean;
    onboarded_at: Date | null;
  }): PreferencesEntity {
    return {
      personas: r.personas as PreferencesEntity['personas'],
      interests: r.interests as PreferencesEntity['interests'],
      location_scope: r.location_scope as PreferencesEntity['location_scope'],
      skipped: r.skipped,
      onboarded_at: r.onboarded_at ? r.onboarded_at.toISOString() : null,
    };
  }

  /** How many OTPs were issued to this target since `since` (send rate limit). */
  async countOtpsSince(target: string, since: Date): Promise<number> {
    const normalized = target.trim().toLowerCase();
    if (this.prisma && !this.isTestEnv()) {
      return this.prisma.otp_codes.count({
        where: { target: normalized, created_at: { gt: since } },
      });
    }
    const sinceIso = since.toISOString();
    return Array.from(this.otps.values()).filter(
      (o) => o.target === normalized && o.created_at > sinceIso,
    ).length;
  }

  async findLatestValidOtp(
    target: string,
    purpose: 'verify_email' | 'verify_phone' | 'login' | 'reset_password',
  ): Promise<OtpCodeEntity | undefined> {
    const normalized = target.trim().toLowerCase();
    const now = new Date().toISOString();
    const isEmail = normalized.includes('@');
    const targetDigits = !isEmail ? normalized.replace(/\D/g, '') : '';

    if (this.prisma && !this.isTestEnv()) {
      const otps = await this.prisma.otp_codes.findMany({
        where: {
          purpose: purpose as any,
          used_at: null,
          expires_at: { gt: new Date(now) },
          attempts: { lt: 5 },
        },
        orderBy: { created_at: 'desc' },
        take: 20,
      });

      const matched = otps.find((o) => {
        if (o.target === normalized) return true;
        if (!isEmail && !o.target.includes('@') && targetDigits.length >= 7) {
          const oDigits = o.target.replace(/\D/g, '');
          return (
            oDigits === targetDigits ||
            oDigits.endsWith(targetDigits) ||
            targetDigits.endsWith(oDigits)
          );
        }
        return false;
      });

      if (!matched) return undefined;
      return {
        id: matched.id,
        user_id: matched.user_id,
        target: matched.target,
        purpose: matched.purpose as any,
        code_hash: matched.code_hash,
        attempts: matched.attempts,
        expires_at: matched.expires_at.toISOString(),
        used_at: null,
        created_at: matched.created_at.toISOString(),
      };
    }

    const matches = Array.from(this.otps.values())
      .filter((o) => {
        if (
          o.purpose !== purpose ||
          o.used_at ||
          o.expires_at <= now ||
          o.attempts >= 5
        ) {
          return false;
        }
        if (o.target === normalized) return true;
        if (!isEmail && !o.target.includes('@') && targetDigits.length >= 7) {
          const oDigits = o.target.replace(/\D/g, '');
          return (
            oDigits === targetDigits ||
            oDigits.endsWith(targetDigits) ||
            targetDigits.endsWith(oDigits)
          );
        }
        return false;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    return matches[0];
  }

  async incrementOtpAttempt(otpId: string): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      await this.prisma.otp_codes.update({
        where: { id: otpId },
        data: { attempts: { increment: 1 } },
      });
      return;
    }

    const otp = this.otps.get(otpId);
    if (otp) {
      otp.attempts += 1;
      this.otps.set(otpId, otp);
      this.saveToDisk();
    }
  }

  async markOtpUsed(otpId: string): Promise<void> {
    if (this.prisma && !this.isTestEnv()) {
      await this.prisma.otp_codes.update({
        where: { id: otpId },
        data: { used_at: new Date() },
      });
      return;
    }

    const otp = this.otps.get(otpId);
    if (otp) {
      otp.used_at = new Date().toISOString();
      this.otps.set(otpId, otp);
      this.saveToDisk();
    }
  }

  // --- Profiles ---
  async getProfile(userId: string): Promise<UserProfile | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const p = await this.prisma.user_profiles.findUnique({
        where: { user_id: userId },
      });
      return p ? this.mapDbProfileToDomain(p) : undefined;
    }
    return this.profiles.get(userId);
  }

  async updateProfile(
    userId: string,
    partial: Partial<UserProfile>,
  ): Promise<UserProfile> {
    if (this.prisma && !this.isTestEnv()) {
      const dataToUpdate: Prisma.user_profilesUpdateInput = {
        updated_at: new Date(),
      };
      if (partial.full_name !== undefined)
        dataToUpdate.full_name = partial.full_name;
      if (partial.date_of_birth !== undefined) {
        dataToUpdate.date_of_birth = partial.date_of_birth
          ? new Date(partial.date_of_birth + 'T00:00:00Z')
          : null;
      }
      if (partial.gender !== undefined)
        dataToUpdate.gender = partial.gender as any;
      if (partial.category !== undefined)
        dataToUpdate.category = partial.category as any;
      if (partial.is_pwbd !== undefined) dataToUpdate.is_pwbd = partial.is_pwbd;
      if (partial.pwbd_type !== undefined)
        dataToUpdate.pwbd_type = partial.pwbd_type;
      if (partial.is_ex_serviceman !== undefined)
        dataToUpdate.is_ex_serviceman = partial.is_ex_serviceman;
      if (partial.is_minority !== undefined)
        dataToUpdate.is_minority = partial.is_minority;
      if (partial.special_conditions !== undefined)
        dataToUpdate.special_conditions = partial.special_conditions;
      if (partial.annual_family_income !== undefined)
        dataToUpdate.annual_family_income = partial.annual_family_income;
      if (partial.state_code !== undefined)
        dataToUpdate.state_code = partial.state_code;
      if (partial.district !== undefined)
        dataToUpdate.district = partial.district;
      if (partial.domicile_state_code !== undefined)
        dataToUpdate.domicile_state_code = partial.domicile_state_code;
      if (partial.preferred_language !== undefined)
        dataToUpdate.preferred_language = partial.preferred_language;
      if (partial.avatar_url !== undefined)
        dataToUpdate.avatar_url = partial.avatar_url;
      if (partial.is_public !== undefined)
        dataToUpdate.is_public = partial.is_public;
      if (partial.handle !== undefined)
        dataToUpdate.handle = partial.handle
          ? partial.handle.toLowerCase().trim()
          : null;

      const upserted = await this.prisma.user_profiles.upsert({
        where: { user_id: userId },
        create: {
          user_id: userId,
          full_name: partial.full_name ?? null,
          date_of_birth: partial.date_of_birth
            ? new Date(partial.date_of_birth + 'T00:00:00Z')
            : null,
          gender: partial.gender as any,
          category: partial.category as any,
          is_pwbd: partial.is_pwbd ?? false,
          pwbd_type: partial.pwbd_type ?? null,
          is_ex_serviceman: partial.is_ex_serviceman ?? false,
          is_minority: partial.is_minority ?? false,
          special_conditions: partial.special_conditions ?? [],
          annual_family_income: partial.annual_family_income ?? null,
          state_code: partial.state_code ?? null,
          district: partial.district ?? null,
          domicile_state_code: partial.domicile_state_code ?? null,
          preferred_language: partial.preferred_language ?? 'en',
          avatar_url: partial.avatar_url ?? null,
          is_public: partial.is_public ?? false,
          handle: partial.handle ? partial.handle.toLowerCase().trim() : null,
        },
        update: dataToUpdate,
      });
      return this.mapDbProfileToDomain(upserted);
    }

    const existing = this.profiles.get(userId) ?? {
      user_id: userId,
      full_name: null,
      date_of_birth: null,
      gender: null,
      category: null,
      is_pwbd: false,
      pwbd_type: null,
      is_ex_serviceman: false,
      is_minority: false,
      special_conditions: [],
      annual_family_income: null,
      state_code: null,
      district: null,
      domicile_state_code: null,
      preferred_language: 'en',
      avatar_url: null,
      is_public: false,
      handle: null,
      updated_at: new Date().toISOString(),
    };

    const updated: UserProfile = {
      ...existing,
      ...partial,
      updated_at: new Date().toISOString(),
    };
    this.profiles.set(userId, updated);
    this.saveToDisk();
    return updated;
  }

  // --- Education ---
  async getUserEducation(userId: string): Promise<UserEducation[]> {
    if (this.prisma && !this.isTestEnv()) {
      const list = await this.prisma.user_education.findMany({
        where: { user_id: userId },
        orderBy: { created_at: 'desc' },
      });
      return list.map((e) => this.mapDbEducationToDomain(e));
    }
    return Array.from(this.educations.values()).filter(
      (e) => e.user_id === userId,
    );
  }

  async addEducation(
    userId: string,
    data: Omit<UserEducation, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
  ): Promise<UserEducation> {
    if (this.prisma && !this.isTestEnv()) {
      const created = await this.prisma.user_education.create({
        data: {
          user_id: userId,
          level: data.level,
          degree: data.degree ?? null,
          stream: data.stream ?? null,
          board_or_university: data.board_or_university ?? null,
          institution_name: data.institution_name ?? null,
          year_of_passing: data.year_of_passing ?? null,
          score: data.score != null ? new Prisma.Decimal(data.score) : null,
          score_type: data.score_type as any,
          status: (data.status ?? 'completed') as any,
        },
      });
      return this.mapDbEducationToDomain(created);
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const entry: UserEducation = {
      id,
      user_id: userId,
      level: data.level,
      degree: data.degree ?? null,
      stream: data.stream ?? null,
      board_or_university: data.board_or_university ?? null,
      institution_name: data.institution_name ?? null,
      year_of_passing: data.year_of_passing ?? null,
      score: data.score ?? null,
      score_type: data.score_type ?? null,
      status: data.status ?? 'completed',
      created_at: now,
      updated_at: now,
    };
    this.educations.set(id, entry);
    this.saveToDisk();
    return entry;
  }

  async updateEducation(
    id: string,
    userId: string,
    partial: Partial<UserEducation>,
  ): Promise<UserEducation | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const existing = await this.prisma.user_education.findFirst({
        where: { id, user_id: userId },
      });
      if (!existing) return undefined;

      const dataToUpdate: Prisma.user_educationUpdateInput = {
        updated_at: new Date(),
      };
      if (partial.level !== undefined) dataToUpdate.level = partial.level;
      if (partial.degree !== undefined) dataToUpdate.degree = partial.degree;
      if (partial.stream !== undefined) dataToUpdate.stream = partial.stream;
      if (partial.board_or_university !== undefined)
        dataToUpdate.board_or_university = partial.board_or_university;
      if (partial.institution_name !== undefined)
        dataToUpdate.institution_name = partial.institution_name;
      if (partial.year_of_passing !== undefined)
        dataToUpdate.year_of_passing = partial.year_of_passing;
      if (partial.score !== undefined) {
        dataToUpdate.score =
          partial.score != null ? new Prisma.Decimal(partial.score) : null;
      }
      if (partial.score_type !== undefined)
        dataToUpdate.score_type = partial.score_type as any;
      if (partial.status !== undefined)
        dataToUpdate.status = partial.status as any;

      const updated = await this.prisma.user_education.update({
        where: { id },
        data: dataToUpdate,
      });
      return this.mapDbEducationToDomain(updated);
    }

    const entry = this.educations.get(id);
    if (!entry || entry.user_id !== userId) return undefined;
    const updated: UserEducation = {
      ...entry,
      ...partial,
      updated_at: new Date().toISOString(),
    };
    this.educations.set(id, updated);
    this.saveToDisk();
    return updated;
  }

  async deleteEducation(id: string, userId: string): Promise<boolean> {
    if (this.prisma && !this.isTestEnv()) {
      const existing = await this.prisma.user_education.findFirst({
        where: { id, user_id: userId },
      });
      if (!existing) return false;

      await this.prisma.user_education.delete({
        where: { id },
      });
      return true;
    }

    const entry = this.educations.get(id);
    if (!entry || entry.user_id !== userId) return false;
    const res = this.educations.delete(id);
    this.saveToDisk();
    return res;
  }

  // --- Resume Documents ---
  async saveUserResumeDocument(
    userId: string,
    data: {
      title: string;
      file_name: string;
      storage_path: string;
      mime_type: string;
      size_bytes: number;
      details: Record<string, any>;
    },
  ): Promise<UserDocumentEntity> {
    if (this.prisma && !this.isTestEnv()) {
      try {
        await this.prisma.document_types.upsert({
          where: { code: 'resume' },
          update: { name: 'Resume / Curriculum Vitae' },
          create: {
            code: 'resume',
            name: 'Resume / Curriculum Vitae',
            category: 'education',
            has_expiry: false,
            description: 'Candidate resume or CV document',
            sort_order: 1,
          },
        });
      } catch {}

      const existing = await this.prisma.user_documents.findFirst({
        where: {
          user_id: userId,
          document_type_code: 'resume',
          deleted_at: null,
        },
      });

      if (existing) {
        const updated = await this.prisma.user_documents.update({
          where: { id: existing.id },
          data: {
            title: data.title,
            file_name: data.file_name,
            storage_path: data.storage_path,
            mime_type: data.mime_type,
            size_bytes: data.size_bytes,
            details: data.details,
            updated_at: new Date(),
          },
        });
        return this.mapDbDocumentToEntity(updated);
      }

      const created = await this.prisma.user_documents.create({
        data: {
          user_id: userId,
          document_type_code: 'resume',
          title: data.title,
          file_name: data.file_name,
          storage_path: data.storage_path,
          mime_type: data.mime_type,
          size_bytes: data.size_bytes,
          details: data.details,
        },
      });
      return this.mapDbDocumentToEntity(created);
    }

    const existing = Array.from(this.documents.values()).find(
      (d) =>
        d.user_id === userId &&
        d.document_type_code === 'resume' &&
        !d.deleted_at,
    );
    const now = new Date().toISOString();
    if (existing) {
      const updated: UserDocumentEntity = {
        ...existing,
        title: data.title,
        file_name: data.file_name,
        storage_path: data.storage_path,
        mime_type: data.mime_type,
        size_bytes: data.size_bytes,
        details: data.details,
        updated_at: now,
      };
      this.documents.set(existing.id, updated);
      this.saveToDisk();
      return updated;
    }

    const id = randomUUID();
    const doc: UserDocumentEntity = {
      id,
      user_id: userId,
      document_type_code: 'resume',
      title: data.title,
      file_name: data.file_name,
      storage_path: data.storage_path,
      mime_type: data.mime_type,
      size_bytes: data.size_bytes,
      details: data.details,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    };
    this.documents.set(id, doc);
    this.saveToDisk();
    return doc;
  }

  async getUserResumeDocument(
    userId: string,
  ): Promise<UserDocumentEntity | null> {
    if (this.prisma && !this.isTestEnv()) {
      const doc = await this.prisma.user_documents.findFirst({
        where: {
          user_id: userId,
          document_type_code: 'resume',
          deleted_at: null,
        },
        orderBy: { updated_at: 'desc' },
      });
      return doc ? this.mapDbDocumentToEntity(doc) : null;
    }

    const doc = Array.from(this.documents.values()).find(
      (d) =>
        d.user_id === userId &&
        d.document_type_code === 'resume' &&
        !d.deleted_at,
    );
    return doc ?? null;
  }

  async deleteUserResumeDocument(userId: string): Promise<boolean> {
    if (this.prisma && !this.isTestEnv()) {
      await this.prisma.user_documents.updateMany({
        where: {
          user_id: userId,
          document_type_code: 'resume',
          deleted_at: null,
        },
        data: {
          deleted_at: new Date(),
        },
      });
      return true;
    }

    for (const [id, doc] of this.documents.entries()) {
      if (
        doc.user_id === userId &&
        doc.document_type_code === 'resume' &&
        !doc.deleted_at
      ) {
        this.documents.set(id, {
          ...doc,
          deleted_at: new Date().toISOString(),
        });
      }
    }
    this.saveToDisk();
    return true;
  }

  // --- Competitive Exam Scores ---
  async createExamScore(
    userId: string,
    data: Partial<UserCompetitiveExamScore>,
  ): Promise<UserCompetitiveExamScore> {
    if (this.prisma && !this.isTestEnv()) {
      const created = await (this.prisma as any).user_competitive_exam_scores.create({
        data: {
          user_id: userId,
          exam_type: data.exam_type || 'OTHER',
          exam_name: data.exam_name || 'Competitive Exam',
          year: Number(data.year) || new Date().getFullYear(),
          roll_number: data.roll_number || null,
          registration_number: data.registration_number || null,
          discipline_or_paper: data.discipline_or_paper || null,
          score: data.score || null,
          marks: data.marks || null,
          percentile: data.percentile || null,
          all_india_rank: data.all_india_rank || null,
          category_rank: data.category_rank || null,
          award_or_status: data.award_or_status || null,
          verified: Boolean(data.verified),
        },
      });
      return this.mapDbExamScoreToDomain(created);
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const item: UserCompetitiveExamScore = {
      id,
      user_id: userId,
      exam_type: data.exam_type || 'OTHER',
      exam_name: data.exam_name || 'Competitive Exam',
      year: Number(data.year) || new Date().getFullYear(),
      roll_number: data.roll_number ?? null,
      registration_number: data.registration_number ?? null,
      discipline_or_paper: data.discipline_or_paper ?? null,
      score: data.score ?? null,
      marks: data.marks ?? null,
      percentile: data.percentile ?? null,
      all_india_rank: data.all_india_rank ?? null,
      category_rank: data.category_rank ?? null,
      award_or_status: data.award_or_status ?? null,
      verified: Boolean(data.verified),
      created_at: now,
      updated_at: now,
    };
    this.examScores.set(id, item);
    this.saveToDisk();
    return item;
  }

  async getExamScores(userId: string): Promise<UserCompetitiveExamScore[]> {
    if (this.prisma && !this.isTestEnv()) {
      const list = await (this.prisma as any).user_competitive_exam_scores.findMany({
        where: { user_id: userId },
        orderBy: { year: 'desc' },
      });
      return list.map((i: any) => this.mapDbExamScoreToDomain(i));
    }

    return Array.from(this.examScores.values())
      .filter((i) => i.user_id === userId)
      .sort((a, b) => b.year - a.year);
  }

  async updateExamScore(
    id: string,
    userId: string,
    data: Partial<UserCompetitiveExamScore>,
  ): Promise<UserCompetitiveExamScore | undefined> {
    if (this.prisma && !this.isTestEnv()) {
      const existing = await (this.prisma as any).user_competitive_exam_scores.findFirst({
        where: { id, user_id: userId },
      });
      if (!existing) return undefined;

      const updated = await (this.prisma as any).user_competitive_exam_scores.update({
        where: { id },
        data: {
          ...(data.exam_type ? { exam_type: data.exam_type } : {}),
          ...(data.exam_name ? { exam_name: data.exam_name } : {}),
          ...(data.year ? { year: Number(data.year) } : {}),
          roll_number: data.roll_number !== undefined ? data.roll_number : undefined,
          registration_number: data.registration_number !== undefined ? data.registration_number : undefined,
          discipline_or_paper: data.discipline_or_paper !== undefined ? data.discipline_or_paper : undefined,
          score: data.score !== undefined ? data.score : undefined,
          marks: data.marks !== undefined ? data.marks : undefined,
          percentile: data.percentile !== undefined ? data.percentile : undefined,
          all_india_rank: data.all_india_rank !== undefined ? data.all_india_rank : undefined,
          category_rank: data.category_rank !== undefined ? data.category_rank : undefined,
          award_or_status: data.award_or_status !== undefined ? data.award_or_status : undefined,
          updated_at: new Date(),
        },
      });
      return this.mapDbExamScoreToDomain(updated);
    }

    const existing = this.examScores.get(id);
    if (!existing || existing.user_id !== userId) return undefined;
    const updated: UserCompetitiveExamScore = {
      ...existing,
      ...data,
      updated_at: new Date().toISOString(),
    };
    this.examScores.set(id, updated);
    this.saveToDisk();
    return updated;
  }

  async deleteExamScore(id: string, userId: string): Promise<boolean> {
    if (this.prisma && !this.isTestEnv()) {
      const existing = await (this.prisma as any).user_competitive_exam_scores.findFirst({
        where: { id, user_id: userId },
      });
      if (!existing) return false;

      await (this.prisma as any).user_competitive_exam_scores.delete({
        where: { id },
      });
      return true;
    }

    const existing = this.examScores.get(id);
    if (!existing || existing.user_id !== userId) return false;
    this.examScores.delete(id);
    this.saveToDisk();
    return true;
  }

  // --- Public Profile ---
  async findPublicProfileByHandle(handle: string): Promise<{
    profile: UserProfile;
    user: UserEntity;
    education: UserEducation[];
    examScores: UserCompetitiveExamScore[];
  } | null> {
    const cleanHandle = handle.trim().toLowerCase();
    if (this.prisma && !this.isTestEnv()) {
      const p = await this.prisma.user_profiles.findFirst({
        where: {
          handle: { equals: cleanHandle, mode: 'insensitive' },
          is_public: true,
        },
        include: {
          users: {
            include: {
              user_education: true,
              user_competitive_exam_scores: true,
            },
          },
        },
      });
      if (!p || !p.users || p.users.status === 'deleted') return null;
      return {
        profile: this.mapDbProfileToDomain(p),
        user: this.mapDbUserToEntity(p.users),
        education: p.users.user_education.map((e) =>
          this.mapDbEducationToDomain(e),
        ),
        examScores: (p.users.user_competitive_exam_scores || []).map((s) =>
          this.mapDbExamScoreToDomain(s),
        ),
      };
    }

    for (const p of this.profiles.values()) {
      if (p.handle?.toLowerCase() === cleanHandle && p.is_public) {
        const u = this.users.get(p.user_id);
        if (!u || u.status === 'deleted') return null;
        const edu = Array.from(this.educations.values()).filter(
          (e) => e.user_id === p.user_id,
        );
        const scores = Array.from(this.examScores.values()).filter(
          (s) => s.user_id === p.user_id,
        );
        return { profile: p, user: u, education: edu, examScores: scores };
      }
    }
    return null;
  }

  // --- Account Data Export (DPDP) ---
  async exportUserData(userId: string): Promise<UserDataExport> {
    const profile = await this.getProfile(userId);
    const user = await this.findUserById(userId);
    const education = await this.getUserEducation(userId);
    const examScores = await this.getExamScores(userId);

    let savedItems: Array<{ id: string; opportunity_id: string; title?: string; created_at: string }> = [];
    let applications: Array<{ id: string; title: string; organization: string; status: string; created_at: string }> = [];
    let documents: Array<{ id: string; title: string | null; file_name: string | null; mime_type: string | null; size_bytes: number | null; created_at: string }> = [];

    if (this.prisma && !this.isTestEnv()) {
      const dbSaved = await this.prisma.saved_items.findMany({
        where: { user_id: userId },
      });
      savedItems = dbSaved.map((s) => ({
        id: s.id,
        opportunity_id: s.item_id,
        title: s.note ?? undefined,
        created_at: s.created_at.toISOString(),
      }));

      const dbApps = await this.prisma.applications.findMany({
        where: { user_id: userId },
        include: { opportunities: { select: { title: true, organization: true } } },
      });
      applications = dbApps.map((a) => ({
        id: a.id,
        title: a.opportunities?.title || 'Application',
        organization: a.opportunities?.organization || 'Recruitment Commission',
        status: a.status,
        created_at: a.created_at.toISOString(),
      }));

      const dbDocs = await this.prisma.user_documents.findMany({
        where: { user_id: userId, deleted_at: null },
      });
      documents = dbDocs.map((d) => ({
        id: d.id,
        title: d.title,
        file_name: d.file_name,
        mime_type: d.mime_type,
        size_bytes: d.size_bytes != null ? Number(d.size_bytes) : null,
        created_at: d.created_at.toISOString(),
      }));
    }

    return {
      platform: 'ApplyFields National Opportunity Portal',
      exported_at: new Date().toISOString(),
      compliance: 'Indian Digital Personal Data Protection (DPDP) Act 2023',
      account: {
        id: user?.id || userId,
        email: user?.email || null,
        phone: user?.phone || null,
        status: user?.status || 'active',
        created_at: user?.created_at || new Date().toISOString(),
      },
      profile: profile || null,
      education: education || [],
      exam_scores: examScores || [],
      saved_items: savedItems,
      applications: applications,
      documents: documents,
    };
  }

  // --- Account Deletion (DPDP) ---
  /**
   * Hard delete: removes the users row. Every FK to users is ON DELETE CASCADE (personal data:
   * profile, education, sessions, documents, saved, notifications…) or SET NULL (shared records
   * like bookings/audit logs keep the row, lose the link). Returns the Storage keys of the user's
   * files so the caller can delete the objects too.
   */
  async deleteUserAccount(
    userId: string,
    actorId: string | null = null,
    why?: { reason?: string; feedback?: string },
  ): Promise<string[]> {
    if (this.prisma && !this.isTestEnv()) {
      const docs = await this.prisma.user_documents.findMany({
        where: { user_id: userId },
        select: { storage_path: true },
      });
      // Proof of erasure (DPDP): id + time only, no personal data. target_id has no FK, so it survives.
      // Plus the optional leaving reason / comment the person chose to give on the deletion form.
      const reason = why?.reason?.trim();
      const feedback = why?.feedback?.trim();
      await this.prisma.$transaction([
        this.prisma.audit_logs.create({
          data: {
            actor_id: actorId,
            action: actorId ? 'user.admin_delete' : 'user.self_delete',
            target_type: 'user',
            target_id: userId,
            details: { files: docs.length, ...(reason && { reason }), ...(feedback && { feedback }) },
          },
        }),
        this.prisma.users.delete({ where: { id: userId } }),
      ]);
      return docs.map((d) => d.storage_path);
    }

    const paths = Array.from(this.documents.values())
      .filter((d) => d.user_id === userId)
      .map((d) => d.storage_path);
    for (const [id, d] of this.documents.entries()) {
      if (d.user_id === userId) this.documents.delete(id);
    }
    this.users.delete(userId);
    this.profiles.delete(userId);
    for (const [id, e] of this.educations.entries()) {
      if (e.user_id === userId) this.educations.delete(id);
    }
    for (const [id, s] of this.examScores.entries()) {
      if (s.user_id === userId) this.examScores.delete(id);
    }
    for (const [id, s] of this.sessions.entries()) {
      if (s.user_id === userId) this.sessions.delete(id);
    }
    this.saveToDisk();
    return paths;
  }
}
