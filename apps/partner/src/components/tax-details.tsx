'use client';

/** PAN, GST and bank details: the fields (sign-up step 4) and the saved card (settings, under review). */
import { useEffect, useState } from 'react';
import type { PartnerTaxDetails, PartnerTaxInput } from '@applyfields/types';
import { cleanPartnerTax, partnerTaxProblem } from '@applyfields/types/src/partner-tax';
import { Landmark } from 'lucide-react';
import { getMyTax, saveMyTax } from '@/lib/api';

export const EMPTY_TAX: PartnerTaxInput = {
  pan: '',
  gst_registered: false,
  gstin: '',
  account_holder: '',
  ifsc: '',
  bank_account: '',
};

const input =
  'mt-1 block w-full rounded-xl border border-[#d4d4d8] bg-white px-4 py-2.5 text-sm text-[#18181b] placeholder-[#71717a] focus:border-[#18181b] focus:outline-none focus:ring-1 focus:ring-[#18181b]/20';
const label = 'block text-xs font-semibold text-[#3f3f46]';

export function TaxFields({
  value: t,
  onChange,
  savedLast4,
}: {
  value: PartnerTaxInput;
  onChange: (next: PartnerTaxInput) => void;
  /** An account is already saved: leaving the number empty keeps it. */
  savedLast4?: string;
}) {
  const set = (patch: Partial<PartnerTaxInput>) => onChange({ ...t, ...patch });
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <label className={label}>
        PAN of the owner or business *
        <input
          value={t.pan}
          onChange={(e) => set({ pan: e.target.value.toUpperCase() })}
          placeholder="ABCPE1234F"
          maxLength={10}
          autoComplete="off"
          className={`${input} font-mono`}
        />
      </label>

      <fieldset>
        <legend className={label}>Is the business registered for GST? *</legend>
        <div className="mt-1 flex gap-2">
          {([[false, 'Not registered'], [true, 'Registered']] as const).map(([v, text]) => (
            <label
              key={text}
              className={`flex-1 cursor-pointer rounded-xl border px-3 py-2.5 text-center text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#18181b]/40 ${
                t.gst_registered === v ? 'border-[#18181b] bg-[#18181b] font-semibold text-white' : 'border-[#d4d4d8] bg-white text-[#3f3f46]'
              }`}
            >
              <input
                type="radio"
                name="gst_registered"
                className="sr-only"
                checked={t.gst_registered === v}
                onChange={() => set({ gst_registered: v })}
              />
              {text}
            </label>
          ))}
        </div>
      </fieldset>

      {t.gst_registered && (
        <label className={`${label} sm:col-span-2`}>
          GSTIN *
          <input
            value={t.gstin ?? ''}
            onChange={(e) => set({ gstin: e.target.value.toUpperCase() })}
            placeholder="15 characters, from your GST certificate"
            maxLength={15}
            autoComplete="off"
            className={`${input} font-mono`}
          />
        </label>
      )}

      <label className={`${label} sm:col-span-2`}>
        Bank account holder name *
        <input
          value={t.account_holder}
          onChange={(e) => set({ account_holder: e.target.value })}
          placeholder="As printed in the passbook"
          maxLength={120}
          autoComplete="off"
          className={input}
        />
      </label>

      <label className={label}>
        Bank account number {savedLast4 ? '' : '*'}
        <input
          value={t.bank_account ?? ''}
          onChange={(e) => set({ bank_account: e.target.value })}
          placeholder={savedLast4 ? `Saved, ends in ${savedLast4}. Type to change it` : '9 to 18 digits'}
          inputMode="numeric"
          maxLength={24}
          autoComplete="off"
          className={`${input} font-mono`}
        />
      </label>

      <label className={label}>
        IFSC code *
        <input
          value={t.ifsc}
          onChange={(e) => set({ ifsc: e.target.value.toUpperCase() })}
          placeholder="SBIN0001234"
          maxLength={11}
          autoComplete="off"
          className={`${input} font-mono`}
        />
      </label>
    </div>
  );
}

export function TaxDetailsCard() {
  const [saved, setSaved] = useState<PartnerTaxDetails | null>(null);
  const [form, setForm] = useState<PartnerTaxInput>(EMPTY_TAX);
  const [state, setState] = useState<'loading' | 'failed' | 'ready' | 'saving' | 'saved'>('loading');
  const [error, setError] = useState<string | null>(null);

  function show(d: PartnerTaxDetails | null) {
    setSaved(d);
    if (d) setForm({ ...EMPTY_TAX, pan: d.pan, gst_registered: d.gst_registered, gstin: d.gstin ?? '', account_holder: d.account_holder, ifsc: d.ifsc });
  }

  useEffect(() => {
    void getMyTax().then((res) => {
      if (res.data) show(res.data.details);
      else setError(res.error);
      setState(res.data ? 'ready' : 'failed');
    });
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const clean = cleanPartnerTax(form);
    const problem = partnerTaxProblem(clean, !!saved);
    setError(problem);
    if (problem) return;
    setState('saving');
    const res = await saveMyTax(clean);
    if (res.data) show(res.data.details);
    else setError(res.error ?? 'Could not save. Please try again.');
    setState(res.data ? 'saved' : 'ready');
  }

  return (
    <form
      id="tax"
      onSubmit={save}
      onChange={() => state === 'saved' && setState('ready')}
      className="scroll-mt-24 space-y-4 rounded-2xl border border-[#e4e4e7] bg-white p-6"
    >
      <div>
        <h2 className="flex items-center gap-2 text-sm font-bold text-[#18181b]">
          <Landmark className="h-4 w-4" /> Tax and bank details
        </h2>
        <p className="mt-1 text-xs text-[#52525b]">
          Used to work out tax and pay you. Citizens never see this. Your account number is stored encrypted.
        </p>
      </div>
      {state === 'loading' ? (
        <p className="text-xs text-[#52525b]">Loading…</p>
      ) : (
        state !== 'failed' && (
          <>
            <TaxFields value={form} onChange={setForm} savedLast4={saved?.bank_account_last4} />
            <button
              type="submit"
              disabled={state === 'saving'}
              className="rounded-xl bg-[#18181b] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#3f3f46] disabled:opacity-50"
            >
              {state === 'saving' ? 'Saving…' : 'Save tax and bank details'}
            </button>
          </>
        )
      )}
      <p role="status" className="text-xs font-semibold text-[#18181b] empty:hidden">
        {state === 'saved' ? 'Saved.' : ''}
      </p>
      {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}
    </form>
  );
}
