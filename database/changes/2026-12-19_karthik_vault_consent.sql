-- Why: Record explicit citizen consent before first Document Vault upload, plus verifiable
-- parent/guardian consent for users under 18 (DPDP Act).
-- Additive and safe to re-run (ALTER TYPE ... ADD VALUE cannot run inside a transaction block on old Postgres).
alter type consent_purpose add value if not exists 'document_vault';
alter type consent_purpose add value if not exists 'guardian_vault';

alter table consents add column if not exists guardian_name text;
alter table consents add column if not exists guardian_relationship text;
alter table consents add column if not exists guardian_contact text;
