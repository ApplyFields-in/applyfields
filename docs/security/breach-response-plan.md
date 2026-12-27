# ApplyFields Document Vault & Platform Breach-Response Plan

**Last reviewed:** 2026-12-27  
**Compliance scope:** Digital Personal Data Protection (DPDP) Act 2023, CERT-In Cyber Security Directions (2022), UIDAI Aadhaar masking guidelines.

---

## 1. Scope & Severity Classification

| Severity | Examples | Initial Response Target |
| --- | --- | --- |
| **Critical (P0)** | Compromised `VAULT_MASTER_KEY`, leaked S3 / database admin credentials, unauthorized access to `user_documents`, `partner_documents`, or `service_requests` slips | **Immediate (< 30 mins)** |
| **High (P1)** | Compromised staff / admin session, malware bypass on upload, API authorization bypass, unexpected bulk reads | **< 1 hour** |
| **Medium (P2)** | Isolated brute-force attempts blocked by rate limits, single misconfigured bucket header or non-sensitive log exposure | **< 4 hours** |

---

## 2. Immediate Containment (0 – 1 Hour)

1. **Declare Incident & Assign Incident Commander** (Backend Lead / Super Admin + Security Lead).
2. **Stop Further Exposure**:
   - Rotate compromised secrets immediately in Render, Vercel, and S3/R2/Supabase (`VAULT_MASTER_KEY`, `S3_SECRET_ACCESS_KEY`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, database credentials).
   - Disable compromised staff accounts via `POST /api/v1/admin/users/:id/block` and revoke active sessions (`user_sessions.revoked_at = now()`).
   - Temporarily disable affected upload/download routes at edge/API if active exploitation is ongoing.
3. **Preserve Evidence**:
   - Do **not** alter or truncate `audit_logs` (append-only PostgreSQL table).
   - Snapshot Render API logs, S3/R2 access logs, Cloudflare/Vercel edge logs, and PostgreSQL connection logs with UTC timestamps.

---

## 3. Assessment & Data Impact Audit (1 – 4 Hours)

1. Identify exact records/objects accessed or exposed (`user_documents`, `consents`, `service_requests`, S3 bucket keys).
2. Verify encryption posture:
   - Citizen documents, partner verification docs, and booking slips use AES-256-GCM envelope encryption (`VaultService`). If S3/R2 storage was read **without** `VAULT_MASTER_KEY`, ciphertext remains unreadable; if `VAULT_MASTER_KEY` was also exposed, treat all encrypted vault objects as exposed.
   - Verify Aadhaar compliance: confirm only `**** **** <last4>` and masked images exist (never full 12-digit numbers).

---

## 4. Mandatory Notifications (<= 6 Hours)

1. **CERT-In Notification (within 6 hours)**:
   - Report cyber incidents covered under CERT-In Directions to `incident@cert-in.org.in` using the prescribed incident format (timeline, affected systems, IoCs, containment actions).
2. **Data Protection Board of India (DPBI) & Affected Citizens (DPDP Act 2023)**:
   - Notify the DPBI and every affected citizen **without delay** via verified email/SMS/in-app notice, stating cleanly in plain language:
     - Description and nature of the breach and approximate timing
     - Types of personal data affected (e.g., profile fields vs vault document metadata)
     - Recommended steps for users (e.g., re-upload documents, monitor portal filings)
     - Contact details of the ApplyFields Grievance Officer / Security Contact

---

## 5. Eradication, Key Rotation & Recovery

1. **Re-key the Vault**:
   - Provision a fresh `VAULT_MASTER_KEY`, decrypt affected DEKs/files in an isolated maintenance job, re-encrypt under the new key, and verify checksums + decryption tests.
2. **Purge Temporary Artifacts**:
   - Clean any stale local fallback files (`uploads/`) and revoke all pre-incident S3 pre-signed URLs by rotating S3 access keys.
3. **Verify & Resume**:
   - Run automated vault encryption/access tests, confirm normal streaming (`Cache-Control: no-store`), and monitor Sentry / audit logs for anomalies.

---

## 6. Post-Incident Review (Within 72 Hours)

- Publish an internal postmortem covering root cause, detection gap, timeline, regulatory filing references, and concrete preventive engineering tickets.
