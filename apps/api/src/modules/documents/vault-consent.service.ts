import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Optional,
} from '@nestjs/common';
import type { DocumentVaultConsentStatus } from '@applyfields/types';
import { PrismaService } from '../../prisma/prisma.service.js';

export const VAULT_CONSENT_POLICY_VERSION = '2026-12-19';

export interface RecordVaultConsentInput {
  accepted: boolean;
  dateOfBirth?: string;
  isMinor?: boolean;
  guardianAccepted?: boolean;
  guardianName?: string;
  guardianRelationship?: string;
  guardianContact?: string;
}

interface StoredConsentRecord {
  purpose: 'document_vault' | 'guardian_vault';
  policy_version: string;
  granted: boolean;
  granted_at: Date;
  withdrawn_at: Date | null;
  ip_address: string | null;
  guardian_name: string | null;
  guardian_relationship: string | null;
  guardian_contact: string | null;
}

function parseIsoDateOnly(value: string): { year: number; month: number; day: number; date: Date } | null {
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    year < 1900 ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day, date };
}

export function calculateAgeYearsFromIso(dobIso: string, now = new Date()): number | null {
  const parsed = parseIsoDateOnly(dobIso);
  if (!parsed) return null;
  let age = now.getUTCFullYear() - parsed.year;
  const currentMonth = now.getUTCMonth() + 1;
  const currentDay = now.getUTCDate();
  if (currentMonth < parsed.month || (currentMonth === parsed.month && currentDay < parsed.day)) {
    age--;
  }
  return age;
}

@Injectable()
export class VaultConsentService {
  private readonly inMemoryConsents = new Map<string, StoredConsentRecord[]>();
  private readonly inMemoryBirthDates = new Map<string, string>();

  constructor(@Optional() private readonly prisma?: PrismaService | null) {}

  private isPrismaUsable(): boolean {
    const p = this.prisma as Record<string, any> | null | undefined;
    if (!p || typeof p.consents?.findMany !== 'function') return false;
    if (p.__mockPrisma === true) return true;
    return process.env.NODE_ENV !== 'test' && !process.env.VITEST;
  }

  /** Allows tests/helpers to pre-populate a user's DOB when running in-memory. */
  setInMemoryDateOfBirth(userId: string, dobIso: string | null): void {
    if (dobIso) this.inMemoryBirthDates.set(userId, dobIso);
    else this.inMemoryBirthDates.delete(userId);
  }

  private async getUserDateOfBirthIso(userId: string): Promise<string | null> {
    if (this.isPrismaUsable()) {
      const profile = await this.prisma!.user_profiles.findUnique({
        where: { user_id: userId },
        select: { date_of_birth: true },
      });
      return profile?.date_of_birth
        ? profile.date_of_birth.toISOString().slice(0, 10)
        : null;
    }
    return this.inMemoryBirthDates.get(userId) ?? null;
  }

  private async saveUserDateOfBirthIfMissing(
    userId: string,
    dobIso: string,
  ): Promise<void> {
    if (this.isPrismaUsable()) {
      const dobDate = new Date(`${dobIso}T00:00:00.000Z`);
      await this.prisma!.user_profiles.upsert({
        where: { user_id: userId },
        create: { user_id: userId, date_of_birth: dobDate },
        update: { date_of_birth: dobDate },
      });
      return;
    }
    this.inMemoryBirthDates.set(userId, dobIso);
  }

  private async getActiveVaultConsents(userId: string): Promise<StoredConsentRecord[]> {
    if (this.isPrismaUsable()) {
      const rows = await this.prisma!.consents.findMany({
        where: {
          user_id: userId,
          purpose: { in: ['document_vault', 'guardian_vault'] },
          granted: true,
          withdrawn_at: null,
        },
        orderBy: { granted_at: 'desc' },
      });
      return rows.map((row) => ({
        purpose: row.purpose as 'document_vault' | 'guardian_vault',
        policy_version: row.policy_version,
        granted: row.granted,
        granted_at: row.granted_at,
        withdrawn_at: row.withdrawn_at,
        ip_address: row.ip_address,
        guardian_name: row.guardian_name ?? null,
        guardian_relationship: row.guardian_relationship ?? null,
        guardian_contact: row.guardian_contact ?? null,
      }));
    }

    const list = this.inMemoryConsents.get(userId) ?? [];
    return [...list]
      .filter((c) => c.granted && !c.withdrawn_at)
      .sort((a, b) => b.granted_at.getTime() - a.granted_at.getTime());
  }

  async getStatus(userId: string): Promise<DocumentVaultConsentStatus> {
    const [dobIso, rows] = await Promise.all([
      this.getUserDateOfBirthIso(userId),
      this.getActiveVaultConsents(userId),
    ]);

    const age = dobIso ? calculateAgeYearsFromIso(dobIso) : null;
    const isMinor = age !== null ? age < 18 : null;

    const vaultConsent = rows.find((r) => r.purpose === 'document_vault') ?? null;
    const guardianConsent = rows.find((r) => r.purpose === 'guardian_vault') ?? null;

    const requiresGuardian = isMinor === true;
    const vaultConsented = Boolean(vaultConsent);
    const guardianConsented = Boolean(guardianConsent);
    const consented = vaultConsented && (!requiresGuardian || guardianConsented);

    return {
      consented,
      vault_consented: vaultConsented,
      guardian_consented: guardianConsented,
      is_minor: isMinor,
      requires_guardian: requiresGuardian,
      date_of_birth: dobIso,
      policy_version: vaultConsent?.policy_version ?? VAULT_CONSENT_POLICY_VERSION,
      consented_at: vaultConsent ? vaultConsent.granted_at.toISOString() : null,
      guardian_consented_at: guardianConsent
        ? guardianConsent.granted_at.toISOString()
        : null,
      guardian_name: guardianConsent?.guardian_name ?? null,
      guardian_relationship: guardianConsent?.guardian_relationship ?? null,
    };
  }

  async recordConsent(
    userId: string,
    input: RecordVaultConsentInput,
    ipAddress?: string | null,
  ): Promise<DocumentVaultConsentStatus> {
    if (!input.accepted) {
      throw new BadRequestException(
        'You must agree to Document Vault storage before uploading documents.',
      );
    }

    const existingDobIso = await this.getUserDateOfBirthIso(userId);
    let validatedInputDob: string | null = null;

    if (input.dateOfBirth) {
      const parsed = parseIsoDateOnly(input.dateOfBirth);
      if (!parsed || parsed.date.getTime() > Date.now()) {
        throw new BadRequestException('Please provide a valid date of birth.');
      }
      validatedInputDob = input.dateOfBirth.trim();
    }

    const effectiveDobIso = existingDobIso ?? validatedInputDob;
    const computedAge = effectiveDobIso
      ? calculateAgeYearsFromIso(effectiveDobIso)
      : null;

    let isMinor: boolean;
    if (computedAge !== null) {
      isMinor = computedAge < 18;
    } else if (typeof input.isMinor === 'boolean') {
      isMinor = input.isMinor;
    } else {
      throw new BadRequestException(
        'Please provide your date of birth or confirm whether you are under 18.',
      );
    }

    const guardianName = input.guardianName?.trim() || null;
    const guardianRelationship =
      input.guardianRelationship?.trim() || 'Parent / Legal Guardian';
    const guardianContact = input.guardianContact?.trim() || null;

    if (isMinor) {
      if (!input.guardianAccepted) {
        throw new BadRequestException(
          'Parent or legal guardian consent confirmation is required for users under 18.',
        );
      }
      if (!guardianName || guardianName.length < 2) {
        throw new BadRequestException(
          'Please enter the parent or legal guardian full name.',
        );
      }
      if (guardianContact && guardianContact.length < 6) {
        throw new BadRequestException(
          'Please enter a valid parent or guardian phone number or email.',
        );
      }
    }

    if (!existingDobIso && validatedInputDob) {
      await this.saveUserDateOfBirthIfMissing(userId, validatedInputDob);
    }

    const now = new Date();
    const toInsert: StoredConsentRecord[] = [
      {
        purpose: 'document_vault',
        policy_version: VAULT_CONSENT_POLICY_VERSION,
        granted: true,
        granted_at: now,
        withdrawn_at: null,
        ip_address: ipAddress ?? null,
        guardian_name: null,
        guardian_relationship: null,
        guardian_contact: null,
      },
    ];

    if (isMinor) {
      toInsert.push({
        purpose: 'guardian_vault',
        policy_version: VAULT_CONSENT_POLICY_VERSION,
        granted: true,
        granted_at: now,
        withdrawn_at: null,
        ip_address: ipAddress ?? null,
        guardian_name: guardianName,
        guardian_relationship: guardianRelationship,
        guardian_contact: guardianContact,
      });
    }

    if (this.isPrismaUsable()) {
      for (const record of toInsert) {
        await this.prisma!.consents.create({
          data: {
            user_id: userId,
            purpose: record.purpose,
            policy_version: record.policy_version,
            granted: record.granted,
            granted_at: record.granted_at,
            ip_address: record.ip_address,
            guardian_name: record.guardian_name,
            guardian_relationship: record.guardian_relationship,
            guardian_contact: record.guardian_contact,
          },
        });
      }
    } else {
      const existing = this.inMemoryConsents.get(userId) ?? [];
      this.inMemoryConsents.set(userId, [...existing, ...toInsert]);
    }

    return this.getStatus(userId);
  }

  /** Ensures vault storage consent (and guardian consent for minors) is on file before upload. */
  async assertConsented(userId: string): Promise<void> {
    const status = await this.getStatus(userId);
    if (!status.vault_consented) {
      throw new ForbiddenException(
        'Document Vault storage consent is required before uploading your first document.',
      );
    }
    if (status.requires_guardian && !status.guardian_consented) {
      throw new ForbiddenException(
        'Parent or legal guardian consent is required before users under 18 can upload documents.',
      );
    }
  }
}
