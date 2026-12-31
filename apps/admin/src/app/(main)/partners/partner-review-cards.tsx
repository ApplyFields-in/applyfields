'use client';

/** Review parts shared by the partner drawer and the split view: each service, and tax / bank details. */
import { useEffect, useState } from 'react';
import type { AdminPartnerServiceVerifyInput, PartnerServiceDetail, PartnerTaxResponse } from '@applyfields/types';
import { buttonClass, cn } from '@applyfields/ui';
import { apiGetWithStatus, apiPatch } from '@/lib/api';

const STATUS = {
  pending: { label: 'To check', cls: 'border-amber-300 bg-amber-50 text-amber-800' },
  verified: { label: 'Approved', cls: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
  rejected: { label: 'Rejected', cls: 'border-rose-300 bg-rose-50 text-rose-700' },
} as const;

export function ServicesReview({
  partnerId,
  services,
  onChange,
}: {
  partnerId: string;
  services: PartnerServiceDetail[];
  onChange: (next: PartnerServiceDetail[]) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState<{ id: string; note: string } | null>(null);
  const pending = services.filter((s) => s.approval_status === 'pending');

  async function review(input: AdminPartnerServiceVerifyInput) {
    setBusy(true);
    setError(null);
    const res = await apiPatch<PartnerServiceDetail[], AdminPartnerServiceVerifyInput>(
      `/admin/partners/${partnerId}/services/verify`,
      input,
    );
    setBusy(false);
    if (!res.ok || !res.data) return setError(res.error || 'Could not save. Try again.');
    setRejecting(null);
    onChange(res.data);
  }

  if (!services.length) return <p className="text-xs text-teal/70">This centre has not added any services yet.</p>;

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-teal/70">Citizens see and book only approved services.</p>
        {pending.length > 1 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => void review({ service_ids: pending.map((s) => s.id), status: 'verified' })}
            className={buttonClass({ variant: 'primary', size: 'sm', className: 'text-xs' })}
          >
            Approve all {pending.length} waiting
          </button>
        )}
      </div>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-700">{error}</p>}

      <ul className="divide-y divide-teal/10 rounded-2xl border border-teal/15">
        {services.map((s) => {
          const tag = STATUS[s.approval_status];
          return (
            <li key={s.id} className="space-y-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-teal">{s.name}</div>
                  <div className="text-teal/70">
                    {[
                      s.charge_paise != null ? `₹${(s.charge_paise / 100).toFixed(2)}` : s.charge_text || 'No price set',
                      s.estimated_time_text,
                      s.is_active ? null : 'Paused by the centre',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {s.description && <p className="mt-1 text-teal/70">{s.description}</p>}
                  {s.approval_note && <p className="mt-1 text-rose-700">Reason given: {s.approval_note}</p>}
                </div>
                <span className={cn('shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold', tag.cls)}>{tag.label}</span>
              </div>

              {rejecting?.id === s.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void review({ service_ids: [s.id], status: 'rejected', note: rejecting.note.trim() });
                  }}
                  className="flex flex-wrap gap-2"
                >
                  <input
                    autoFocus
                    required
                    maxLength={500}
                    aria-label={`Why ${s.name} is rejected`}
                    value={rejecting.note}
                    onChange={(e) => setRejecting({ id: s.id, note: e.target.value })}
                    placeholder="Why? The centre sees this."
                    className="min-w-0 flex-1 rounded-lg border border-teal/20 bg-canvas px-2.5 py-1.5 text-teal focus:border-teal focus:outline-none"
                  />
                  <button type="submit" disabled={busy || !rejecting.note.trim()} className={buttonClass({ variant: 'primary', size: 'sm', className: 'text-xs' })}>
                    Reject
                  </button>
                  <button type="button" onClick={() => setRejecting(null)} className={buttonClass({ variant: 'ghost', size: 'sm', className: 'text-xs' })}>
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex gap-2">
                  {s.approval_status !== 'verified' && (
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Approve ${s.name}`}
                      onClick={() => void review({ service_ids: [s.id], status: 'verified' })}
                      className={buttonClass({ variant: 'secondary', size: 'sm', className: 'text-xs' })}
                    >
                      Approve
                    </button>
                  )}
                  {s.approval_status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busy}
                      aria-label={`Reject ${s.name}`}
                      onClick={() => setRejecting({ id: s.id, note: '' })}
                      className={buttonClass({ variant: 'ghost', size: 'sm', className: 'text-xs text-rose-700' })}
                    >
                      Reject
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TaxReview({ partnerId }: { partnerId: string }) {
  const [res, setRes] = useState<{ data: PartnerTaxResponse | null; error: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    void apiGetWithStatus<PartnerTaxResponse>(`/admin/partners/${partnerId}/tax`).then((r) => {
      if (live) setRes({ data: r.data, error: r.error ?? null });
    });
    return () => {
      live = false;
    };
  }, [partnerId]);

  if (!res) return <p className="text-xs text-teal/70">Loading…</p>;
  if (!res.data) return <p className="text-xs text-rose-700">{res.error || 'Could not load tax and bank details.'}</p>;
  const d = res.data.details;
  if (!d) {
    return (
      <p className="text-xs text-amber-800">
        Not given yet. Ask the centre to add PAN, GST and bank details in its settings: tax and payouts need them.
      </p>
    );
  }
  const rows: [string, string][] = [
    ['PAN', d.pan],
    ['GST', d.gst_registered ? `Registered, ${d.gstin}` : 'Not registered'],
    ['Account holder', d.account_holder],
    ['Account number', d.bank_account ?? `Ends in ${d.bank_account_last4}`],
    ['IFSC', d.ifsc],
    ['Last changed', new Date(d.updated_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })],
  ];
  return (
    <dl className="space-y-2 text-xs">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-4">
          <dt className="text-teal/70">{k}</dt>
          <dd className="text-right font-semibold text-teal">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
