/**
 * Programs & seats form: text fields <-> the API body (PUT /career/colleges/partner/programs/:courseId).
 * Limits match the API's upsertInstitutionProgramSchema, so a bad number is caught before sending.
 */
import type { InstitutionProgram, UpsertInstitutionProgramInput } from '@applyfields/types';

export const MODES = ['regular', 'distance', 'online', 'part_time'] as const;
export type Mode = (typeof MODES)[number];
export const MODE_LABEL: Record<Mode, string> = {
  regular: 'Regular',
  distance: 'Distance',
  online: 'Online',
  part_time: 'Part time',
};

export type Draft = { seats: string; fee: string; feesText: string; months: string; admission: string; mode: Mode };

export function toDraft(p?: Pick<InstitutionProgram, 'seats' | 'fee_per_year' | 'fees_text' | 'duration_months' | 'admission_process' | 'mode'>): Draft {
  return {
    seats: p?.seats?.toString() ?? '',
    fee: p?.fee_per_year?.toString() ?? '',
    feesText: p?.fees_text ?? '',
    months: p?.duration_months?.toString() ?? '',
    admission: p?.admission_process ?? '',
    mode: (MODES as readonly string[]).includes(p?.mode ?? '') ? (p!.mode as Mode) : 'regular',
  };
}

/** Blank = null (not given). Otherwise a whole number in [min, max], or an error message. */
function whole(v: string, label: string, min: number, max: number): number | null | string {
  const t = v.replace(/[,\s]/g, '');
  if (!t) return null;
  if (!/^\d+$/.test(t)) return `${label}: whole numbers only.`;
  const n = Number(t);
  return n < min || n > max ? `${label} must be between ${min} and ${max.toLocaleString('en-IN')}.` : n;
}

export function toInput(d: Draft): { input: UpsertInstitutionProgramInput } | { error: string } {
  const seats = whole(d.seats, 'Seats', 0, 100_000);
  const fee = whole(d.fee, 'Fee per year', 0, 100_000_000);
  const months = whole(d.months, 'Duration', 1, 120);
  for (const v of [seats, fee, months]) if (typeof v === 'string') return { error: v };
  return {
    input: {
      seats: seats as number | null,
      fee_per_year: fee as number | null,
      duration_months: months as number | null,
      fees_text: d.feesText.trim() || null,
      admission_process: d.admission.trim() || null,
      mode: d.mode,
    },
  };
}

export const feeLabel = (n: number | null) => (n == null ? '—' : `₹${n.toLocaleString('en-IN')} / year`);
export const durationLabel = (m: number | null) =>
  m == null ? '—' : m % 12 === 0 ? `${m / 12} ${m === 12 ? 'year' : 'years'}` : `${m} months`;
