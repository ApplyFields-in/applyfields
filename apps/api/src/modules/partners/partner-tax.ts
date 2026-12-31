// Runtime copy of packages/types/src/partner-tax.ts (the API can't import values from @applyfields/types at
// runtime). partner-tax.spec.ts fails if the two files drift.
/**
 * PAN, GST and bank details a centre gives at sign-up (settlements: GST on commission, TCS, TDS, payout).
 * The API keeps a runtime copy in apps/api/src/modules/partners/partner-tax.ts; its spec fails if they drift.
 */
export interface PartnerTaxInput {
  pan: string;
  gst_registered: boolean;
  /** Needed when gst_registered. */
  gstin?: string;
  account_holder: string;
  ifsc: string;
  /** Leave out on an update to keep the saved account number. */
  bank_account?: string;
}

export interface PartnerTaxDetails {
  pan: string;
  gst_registered: boolean;
  gstin: string | null;
  account_holder: string;
  ifsc: string;
  bank_account_last4: string;
  updated_at: string;
  /** Full number: only in the admin answer, and only for the admin role (they make the payouts). */
  bank_account?: string;
}

/** GET /partners/me/tax and /admin/partners/:id/tax. null = not given yet. */
export interface PartnerTaxResponse {
  details: PartnerTaxDetails | null;
}

/** 4th letter = holder type (P person, H HUF, C company, F firm…). TDS rules differ by it, so we don't ask separately. */
export const PAN_RE = /^[A-Z]{3}[ABCFGHJLPT][A-Z][0-9]{4}[A-Z]$/;
export const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
export const BANK_ACCOUNT_RE = /^[0-9]{9,18}$/;

/** GSTIN = state code + PAN + entity number + Z + check character (mod 36). */
export function gstinValid(gstin: string): boolean {
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return false;
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const n = chars.indexOf(gstin[i]) * (i % 2 ? 2 : 1);
    sum += Math.floor(n / 36) + (n % 36);
  }
  return chars[(36 - (sum % 36)) % 36] === gstin[14];
}

/** Typed text → stored form: capitals, no spaces. */
export function cleanPartnerTax(t: PartnerTaxInput): PartnerTaxInput {
  const code = (s: string) => s.replace(/[\s-]/g, '').toUpperCase();
  const account = t.bank_account ? code(t.bank_account) : '';
  return {
    pan: code(t.pan),
    gst_registered: t.gst_registered,
    gstin: t.gst_registered && t.gstin ? code(t.gstin) : undefined,
    account_holder: t.account_holder.trim(),
    ifsc: code(t.ifsc),
    bank_account: account || undefined,
  };
}

/** The first thing wrong with (cleaned) details, in plain words. null = fine. */
export function partnerTaxProblem(t: PartnerTaxInput, hasSavedAccount = false): string | null {
  if (!PAN_RE.test(t.pan)) return 'Enter a valid PAN, like ABCPE1234F.';
  if (t.gst_registered) {
    if (!t.gstin || !gstinValid(t.gstin)) return 'Enter the 15-character GSTIN exactly as on your GST certificate.';
    if (t.gstin.slice(2, 12) !== t.pan) return 'This GSTIN belongs to a different PAN. Check both numbers.';
  }
  if (t.account_holder.length < 2 || t.account_holder.length > 120) return 'Enter the account holder name as in the bank passbook.';
  if (!t.bank_account && !hasSavedAccount) return 'Enter the bank account number.';
  if (t.bank_account && !BANK_ACCOUNT_RE.test(t.bank_account)) return 'The bank account number should be 9 to 18 digits.';
  if (!IFSC_RE.test(t.ifsc)) return 'Enter the 11-character IFSC code, like SBIN0001234.';
  return null;
}

/** PIN codes a centre can list besides its own. */
export const MAX_SERVED_PINS = 30;

/** "500016, 500038 500072" → the PIN codes in it, once each. null = something in it is not a PIN code. */
export function parsePinCodes(text: string): string[] | null {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  return parts.every((p) => /^[1-9][0-9]{5}$/.test(p)) ? [...new Set(parts)] : null;
}
