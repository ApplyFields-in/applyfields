'use client';

import { useState } from 'react';
import type { DocumentVaultConsentStatus } from '@applyfields/types';
import { ShieldCheck, UserCheck, Lock, X, ArrowRight, ArrowLeft } from 'lucide-react';
import { apiPost } from '@/lib/api';

interface VaultConsentModalProps {
  isOpen: boolean;
  initialStatus: DocumentVaultConsentStatus | null;
  onClose: () => void;
  onConsented: (status: DocumentVaultConsentStatus) => void;
}

function calculateAgeFromIso(dobIso: string): number | null {
  const m = dobIso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const now = new Date();
  let age = now.getUTCFullYear() - y;
  const mDiff = now.getUTCMonth() + 1 - mo;
  if (mDiff < 0 || (mDiff === 0 && now.getUTCDate() < d)) {
    age--;
  }
  return age;
}

function VaultConsentDialogContent({
  initialStatus,
  onClose,
  onConsented,
}: Omit<VaultConsentModalProps, 'isOpen'>) {
  const profileDob = initialStatus?.date_of_birth ?? null;

  const [step, setStep] = useState<'citizen' | 'guardian'>(() =>
    initialStatus?.is_minor && initialStatus.vault_consented ? 'guardian' : 'citizen',
  );
  const [accepted, setAccepted] = useState(() => Boolean(initialStatus?.vault_consented));
  const [dateOfBirth, setDateOfBirth] = useState(() => profileDob ?? '');
  const [ageSelection, setAgeSelection] = useState<'adult' | 'minor' | ''>(() =>
    initialStatus?.is_minor === true
      ? 'minor'
      : initialStatus?.is_minor === false
        ? 'adult'
        : '',
  );
  const [guardianName, setGuardianName] = useState(() => initialStatus?.guardian_name ?? '');
  const [guardianRelationship, setGuardianRelationship] = useState(
    () => initialStatus?.guardian_relationship ?? 'Parent',
  );
  const [guardianContact, setGuardianContact] = useState('');
  const [guardianAccepted, setGuardianAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveDob = profileDob || dateOfBirth.trim();
  const computedAge = effectiveDob ? calculateAgeFromIso(effectiveDob) : null;
  const resolvedIsMinor: boolean | null =
    computedAge !== null
      ? computedAge < 18
      : ageSelection === 'minor'
        ? true
        : ageSelection === 'adult'
          ? false
          : null;

  const todayIso = new Date().toISOString().slice(0, 10);

  async function submitConsent() {
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        accepted: true,
        ...(!profileDob && dateOfBirth.trim() ? { dateOfBirth: dateOfBirth.trim() } : {}),
        ...(resolvedIsMinor !== null ? { isMinor: resolvedIsMinor } : {}),
        ...(resolvedIsMinor
          ? {
              guardianAccepted,
              guardianName: guardianName.trim(),
              guardianRelationship: guardianRelationship.trim(),
              ...(guardianContact.trim() ? { guardianContact: guardianContact.trim() } : {}),
            }
          : {}),
      };

      const res = await apiPost<DocumentVaultConsentStatus>('/documents/consent', payload);
      if (res.error || !res.data) {
        setError(res.error || 'Could not record consent. Please try again.');
        return;
      }
      onConsented(res.data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save consent.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleContinueFromCitizenStep(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!accepted) {
      setError('Please tick the agreement checkbox to continue.');
      return;
    }
    if (resolvedIsMinor === null) {
      setError('Please enter your date of birth or select whether you are under 18.');
      return;
    }

    if (resolvedIsMinor) {
      setStep('guardian');
      return;
    }

    void submitConsent();
  }

  function handleGuardianSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (guardianName.trim().length < 2) {
      setError('Please enter the parent or legal guardian full name.');
      return;
    }
    if (!guardianAccepted) {
      setError('Please confirm parent or legal guardian consent to continue.');
      return;
    }

    void submitConsent();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vault-consent-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#c4d2e3] bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#c4d2e3]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#0e7bf4]/10 p-2.5 text-[#0e7bf4]">
              {step === 'guardian' ? (
                <UserCheck className="size-5" />
              ) : (
                <ShieldCheck className="size-5" />
              )}
            </div>
            <div>
              <h2 id="vault-consent-title" className="text-base font-bold text-[#082046]">
                {step === 'guardian'
                  ? 'Parent / Guardian Consent (Under 18)'
                  : 'Document Vault Storage Consent'}
              </h2>
              <p className="text-xs text-[#536780]">
                {resolvedIsMinor
                  ? `Step ${step === 'citizen' ? '1' : '2'} of 2 · Saved with a timestamp`
                  : 'Required once before your first upload'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close consent dialog"
            className="rounded-lg p-1 text-[#536780] hover:bg-[#F0F4F8] hover:text-[#082046]"
          >
            <X className="size-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {step === 'citizen' ? (
          <form onSubmit={handleContinueFromCitizenStep} className="mt-4 space-y-4">
            <div className="space-y-2 rounded-xl border border-[#c4d2e3]/80 bg-[#F8FBFF] p-3.5 text-xs text-[#082046]">
              <div className="flex items-center gap-2 font-bold text-[#082046]">
                <Lock className="size-3.5 text-emerald-600" />
                How ApplyFields protects your documents
              </div>
              <ul className="list-disc space-y-1 pl-4 text-[#536780]">
                <li>
                  Your files are checked for file-type authenticity, scanned for malware, and encrypted with AES-256-GCM before storage.
                </li>
                <li>
                  Stored documents are used only for your vault, eligibility checks, and applications you initiate.
                </li>
                <li>
                  You can preview, download, or permanently delete your documents at any time.
                </li>
              </ul>
            </div>

            {profileDob ? (
              <div className="flex items-center justify-between rounded-xl border border-[#c4d2e3]/70 bg-slate-50 px-3.5 py-2.5 text-xs text-[#082046]">
                <span>
                  Date of birth on file: <span className="font-mono font-semibold">{profileDob}</span>
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    resolvedIsMinor
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {resolvedIsMinor ? 'Under 18 (Guardian step next)' : '18 or older'}
                </span>
              </div>
            ) : (
              <div className="space-y-3 rounded-xl border border-[#c4d2e3]/70 p-3.5">
                <div>
                  <label htmlFor="vault-consent-dob" className="block text-xs font-bold text-[#082046]">
                    Date of Birth (for age verification)
                  </label>
                  <input
                    id="vault-consent-dob"
                    type="date"
                    max={todayIso}
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-white px-3 py-2 text-xs text-[#082046] outline-none focus:border-[#0e7bf4]"
                  />
                  <p className="mt-1 text-[11px] text-[#536780]">
                    Users under 18 require parent or legal guardian consent before uploading.
                  </p>
                </div>

                {!dateOfBirth && (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setAgeSelection('adult')}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        ageSelection === 'adult'
                          ? 'border-[#0e7bf4] bg-[#0e7bf4]/10 text-[#082046]'
                          : 'border-[#c4d2e3] bg-white text-[#536780] hover:bg-[#F8FBFF]'
                      }`}
                    >
                      I am 18 years or older
                    </button>
                    <button
                      type="button"
                      onClick={() => setAgeSelection('minor')}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        ageSelection === 'minor'
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-[#c4d2e3] bg-white text-[#536780] hover:bg-[#F8FBFF]'
                      }`}
                    >
                      I am under 18 years old
                    </button>
                  </div>
                )}
              </div>
            )}

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#c4d2e3]/70 bg-white p-3 text-xs text-[#082046] hover:bg-[#F8FBFF]">
              <input
                type="checkbox"
                checked={accepted}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-0.5 size-4 rounded border-[#c4d2e3] text-[#0e7bf4] focus:ring-[#0e7bf4]"
              />
              <span>
                I agree to ApplyFields storing and processing my uploaded documents in the encrypted Document Vault under our Privacy & DPDP terms.
              </span>
            </label>

            <div className="flex items-center justify-end gap-2 border-t border-[#c4d2e3]/60 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#c4d2e3] px-4 py-2 text-xs font-semibold text-[#536780] hover:bg-[#F0F4F8]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#082046] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#061835] disabled:opacity-50"
              >
                {submitting ? (
                  'Saving Consent...'
                ) : resolvedIsMinor ? (
                  <>
                    Continue to Guardian Consent
                    <ArrowRight className="size-3.5" />
                  </>
                ) : (
                  'Agree & Continue to Upload'
                )}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleGuardianSubmit} className="mt-4 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              Because the account holder is under 18, India&apos;s DPDP Act requires verifiable parent or legal guardian consent before uploading documents.
            </div>

            <div>
              <label htmlFor="guardian-name" className="block text-xs font-bold text-[#082046]">
                Parent / Legal Guardian Full Name *
              </label>
              <input
                id="guardian-name"
                type="text"
                required
                value={guardianName}
                onChange={(e) => setGuardianName(e.target.value)}
                placeholder="e.g. Srinivas Rao"
                className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-white px-3 py-2 text-xs text-[#082046] outline-none focus:border-[#0e7bf4]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="guardian-rel" className="block text-xs font-bold text-[#082046]">
                  Relationship *
                </label>
                <select
                  id="guardian-rel"
                  value={guardianRelationship}
                  onChange={(e) => setGuardianRelationship(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-white px-3 py-2 text-xs text-[#082046] outline-none focus:border-[#0e7bf4]"
                >
                  <option value="Parent">Parent</option>
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Legal Guardian">Legal Guardian</option>
                </select>
              </div>
              <div>
                <label htmlFor="guardian-contact" className="block text-xs font-bold text-[#082046]">
                  Guardian Phone or Email
                </label>
                <input
                  id="guardian-contact"
                  type="text"
                  value={guardianContact}
                  onChange={(e) => setGuardianContact(e.target.value)}
                  placeholder="Optional phone or email"
                  className="mt-1 w-full rounded-xl border border-[#c4d2e3] bg-white px-3 py-2 text-xs text-[#082046] outline-none focus:border-[#0e7bf4]"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#c4d2e3]/70 bg-white p-3 text-xs text-[#082046] hover:bg-[#F8FBFF]">
              <input
                type="checkbox"
                checked={guardianAccepted}
                onChange={(e) => setGuardianAccepted(e.target.checked)}
                className="mt-0.5 size-4 rounded border-[#c4d2e3] text-[#0e7bf4] focus:ring-[#0e7bf4]"
              />
              <span>
                I confirm that I am the parent or legal guardian named above, and I consent to ApplyFields encrypting and storing this minor user&apos;s documents.
              </span>
            </label>

            <div className="flex items-center justify-between gap-2 border-t border-[#c4d2e3]/60 pt-4">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep('citizen');
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#c4d2e3] px-3.5 py-2 text-xs font-semibold text-[#536780] hover:bg-[#F0F4F8]"
              >
                <ArrowLeft className="size-3.5" />
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#082046] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#061835] disabled:opacity-50"
              >
                {submitting ? 'Saving Consent...' : 'Confirm Guardian Consent'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export function VaultConsentModal({
  isOpen,
  initialStatus,
  onClose,
  onConsented,
}: VaultConsentModalProps) {
  if (!isOpen) return null;
  return (
    <VaultConsentDialogContent
      initialStatus={initialStatus}
      onClose={onClose}
      onConsented={onConsented}
    />
  );
}
