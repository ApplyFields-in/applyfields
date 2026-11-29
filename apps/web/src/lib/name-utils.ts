import type { UserProfile } from '@applyfields/types';

export interface NameParts {
  surname: string;
  lastName: string;
  fullName: string;
  /** Used in greetings ("Good morning, <name>"). Uses Last Name when available, else fullName, never an email prefix. */
  greetingName: string;
}

/**
 * Extracts Surname, Last Name, Full Name, and Greeting Name from a citizen profile.
 * Explicit `surname:` / `lastname:` entries in `special_conditions` take precedence so
 * multi-word surnames or given names are preserved accurately; otherwise `full_name` is
 * split cleanly on whitespace without ever falling back to email addresses.
 */
export function extractNameParts(profile?: UserProfile | null): NameParts {
  const conditions = profile?.special_conditions || [];
  const storedSurname = conditions.find((c) => c.startsWith('surname:'))?.slice('surname:'.length).trim();
  const storedLastName = conditions.find((c) => c.startsWith('lastname:'))?.slice('lastname:'.length).trim();

  if (storedSurname !== undefined || storedLastName !== undefined) {
    const surname = storedSurname || '';
    const lastName = storedLastName || '';
    const combined = [surname, lastName].filter(Boolean).join(' ').trim();
    const fullName = combined || profile?.full_name?.trim() || '';
    const greetingName = lastName || fullName;
    return { surname, lastName, fullName, greetingName };
  }

  const rawFull = profile?.full_name?.trim() || '';
  if (!rawFull) {
    return { surname: '', lastName: '', fullName: '', greetingName: '' };
  }

  const parts = rawFull.split(/\s+/);
  if (parts.length === 1) {
    return { surname: '', lastName: parts[0], fullName: rawFull, greetingName: parts[0] };
  }

  const surname = parts[0];
  const lastName = parts.slice(1).join(' ');
  return {
    surname,
    lastName,
    fullName: rawFull,
    greetingName: lastName,
  };
}
