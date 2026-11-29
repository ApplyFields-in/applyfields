/**
 * Turns the scraped "admissions_details" text of a college into structured programs.
 * Only reshapes what the text already says — nothing is added. Returns null when the text
 * isn't in the scraped block format (e.g. a plain paragraph), so callers show it as-is.
 *
 * Block format, repeated per program:
 *   MD Admissions 2027 / 20 Courses / 3 years / Eligibility / <text> / Accepting Exams: A, B /
 *   Important dates / [Keep Me Notified] / Dates[\tEvents] / (<date> / <event> / [Ongoing|Tentative])… / Download dates
 */

export interface AdmissionDate {
  when: string;
  event: string;
  status?: string;
}

export interface AdmissionProgram {
  title: string;
  courses?: string;
  duration?: string;
  /** One or more lines, e.g. ["Undergraduate Degree with 60% aggregate", "10+2 with 75% aggregate"] */
  eligibility: string[];
  exams: string[];
  dates: AdmissionDate[];
}

// Buttons/headers/icon labels copied from the source page — not information.
const JUNK = /^(Important dates|Keep Me Notified|Download dates|Dates(\s+Events)?|Admission Details for all courses)$|\bIcon( V\d+)?$/i;
const PROGRAM = /Admissions \d{4}$/;
const DATE = /^(\d{1,2} )?[A-Z][a-z]{2} '\d{2}/; // "Sep '26-Oct '26", "1 Nov '26", "4 Nov '26 - 29 Nov '26"
const STATUS = /^(Ongoing|Tentative)$/i;

export function parseAdmissions(text: string): { intro?: string; programs: AdmissionProgram[] } | null {
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l && !JUNK.test(l));
  const programs: AdmissionProgram[] = [];
  let intro: string | undefined;
  let cur: AdmissionProgram | null = null;
  let wantEligibility = false;

  for (const line of lines) {
    if (PROGRAM.test(line)) {
      cur = { title: line, eligibility: [], exams: [], dates: [] };
      programs.push(cur);
      wantEligibility = false;
      continue;
    }
    if (!cur) {
      intro ??= line;
      continue;
    }
    const last = cur.dates[cur.dates.length - 1];
    if (/^\d+ Courses?$/i.test(line)) cur.courses = line;
    else if (line === 'Eligibility') wantEligibility = true;
    else if (/^Accepting Exams:/i.test(line)) {
      cur.exams = line.replace(/^Accepting Exams:\s*/i, '').split(',').map((e) => e.trim()).filter(Boolean);
      wantEligibility = false;
    } else if (DATE.test(line)) cur.dates.push({ when: line, event: '' });
    else if (last && !last.event) last.event = line;
    else if (last && STATUS.test(line)) last.status = line;
    else if (wantEligibility) cur.eligibility.push(line); // runs until "Accepting Exams:"
    else if (!cur.duration && /\b(years?|months?)\b/i.test(line)) cur.duration = line;
    else return null; // unknown shape — let the caller show the original text
  }

  return programs.length ? { intro, programs } : null;
}
