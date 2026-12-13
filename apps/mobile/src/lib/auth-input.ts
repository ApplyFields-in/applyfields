/** Checks for what people type into the sign-up / reset forms. Pure, so scripts/auth-input.test.mjs can run it. */

/** Same rules as the website's sign-up: 8+ characters with upper, lower, digit and symbol. */
export function passwordProblem(password: string): string | null {
  const missing = [
    password.length < 8 && '8 characters',
    !/[A-Z]/.test(password) && 'an uppercase letter',
    !/[a-z]/.test(password) && 'a lowercase letter',
    !/[0-9]/.test(password) && 'a number',
    !/[^A-Za-z0-9]/.test(password) && 'a symbol',
  ].filter(Boolean);
  return missing.length ? `Password needs ${missing.join(', ')}.` : null;
}

/**
 * Email (lower-cased) or Indian mobile number in the API's +91XXXXXXXXXX form.
 * A number typed with its own +country code is kept as typed. Returns null when it is neither.
 */
export function normalizeIdentifier(raw: string): string | null {
  const id = raw.trim();
  if (id.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(id) ? id.toLowerCase() : null;
  const digits = id.replace(/[\s()-]/g, '');
  if (/^\+[1-9][0-9]{7,14}$/.test(digits)) return digits;
  const national = digits.replace(/^(0|91)(?=[6-9][0-9]{9}$)/, '');
  return /^[6-9][0-9]{9}$/.test(national) ? `+91${national}` : null;
}
