'use client';

/** KYC files on the under-review pages: shows each document's status and lets the partner (re-)upload it. */
import { useState } from 'react';
import { CENTRE_KYC_DOCUMENTS, COLLEGE_KYC_DOCUMENTS } from '@applyfields/types/src/partner-documents';
import type { PartnerDetail } from '@applyfields/types';
import { FileCheck2, Upload } from 'lucide-react';
import { uploadPartnerFile } from '@/lib/api';
import { Spinner } from '@applyfields/ui';

const INSTITUTION_TYPES = new Set<string>(['college', 'university', 'training_institute']);

const STATUS = {
  pending: { label: 'Sent', cls: 'bg-amber-500/15 text-amber-800 border-amber-200' },
  verified: { label: 'Verified', cls: 'bg-[#18181b]/15 text-[#18181b] border-[#18181b]/30' },
  rejected: { label: 'Re-upload', cls: 'bg-rose-500/15 text-rose-700 border-rose-200' },
} as const;

export function KycDocuments({ partner, onUploaded }: { partner: PartnerDetail; onUploaded: () => Promise<void> | void }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const docs = INSTITUTION_TYPES.has(partner.type) ? COLLEGE_KYC_DOCUMENTS : CENTRE_KYC_DOCUMENTS;

  async function upload(kind: string, file: File | undefined) {
    if (!file) return;
    setError(null);
    setBusy(kind);
    try {
      const res = await uploadPartnerFile(kind, file);
      if (res.error) setError(res.error);
      else await onUploaded();
    } catch {
      setError('Could not read the file. Try another one.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mt-6 rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-5 space-y-3">
      <div>
        <div className="flex items-center gap-2 text-sm font-bold text-[#18181b]">
          <FileCheck2 className="h-4 w-4 text-[#18181b]" /> Verification documents
        </div>
        <p className="text-xs text-[#52525b] mt-1">Photo or PDF, up to 10 MB each. Clear files speed up approval.</p>
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}

      {docs.map((d) => {
        // API returns documents newest first, so find() gets the latest upload of each kind.
        const doc = partner.documents?.find((x) => x.document_kind === d.kind);
        const tag = doc ? STATUS[doc.status as keyof typeof STATUS] : null;
        const inputId = `kyc-${d.kind}`;
        return (
          <div key={d.kind} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#e4e4e7] bg-[#f5f5f5] p-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[#18181b]">{d.label}</span>
                {d.optional && <span className="text-[11px] text-[#71717a]">(optional)</span>}
                {tag && <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${tag.cls}`}>{tag.label}</span>}
              </div>
              <p className="text-xs text-[#71717a] mt-0.5">{d.hint}</p>
              {doc?.status === 'rejected' && doc.reviewer_note && (
                <p className="text-xs text-rose-700 mt-1">Reviewer: {doc.reviewer_note}</p>
              )}
            </div>
            {doc?.status !== 'verified' && (
              <label
                htmlFor={inputId}
                className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#d4d4d8] bg-[#f4f4f5] px-3 py-2 text-xs font-semibold text-[#18181b] hover:bg-[#e4e4e7] ${busy ? 'pointer-events-none opacity-50' : ''}`}
              >
                {busy === d.kind ? <Spinner size={14} /> : <Upload className="h-3.5 w-3.5" />}
                {busy === d.kind ? 'Uploading…' : doc ? 'Replace' : 'Upload'}
                <input
                  id={inputId}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="sr-only"
                  disabled={busy !== null}
                  onChange={(e) => {
                    void upload(d.kind, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
          </div>
        );
      })}
    </div>
  );
}
