// Run: node apps/web/scripts/parse-admissions.check.mjs
// Checks parseAdmissions against every college in the real data files.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAdmissions } from '../src/lib/parse-admissions.ts';

const load = (f) => JSON.parse(readFileSync(new URL(`../src/lib/${f}`, import.meta.url), 'utf8'));
const colleges = [...load('top-50-colleges.json'), ...load('top-50-medical-colleges.json')];

let structured = 0;
for (const c of colleges) {
  const text = c.accreditation?.admissions_details ?? c.admissions_details;
  if (!text) continue;
  const parsed = parseAdmissions(text);
  // Paragraphs / news-style updates have no "… Admissions 2027" header — they stay as text
  if (!text.split('\n').some((l) => /Admissions \d{4}$/.test(l.trim()))) {
    assert.equal(parsed, null, `${c.name}: non-block text must stay as text`);
    continue;
  }
  assert.ok(parsed, `${c.name}: block text should parse`);
  structured++;
  for (const p of parsed.programs) {
    for (const d of p.dates) assert.ok(d.event, `${c.name} / ${p.title}: date "${d.when}" lost its event`);
  }
}

const aiims = parseAdmissions(
  "AIIMS Delhi Admission & Application Process 2026\nMD Admissions 2027\n20 Courses\n3 years\nEligibility\nUndergraduate Degree with 55% aggregate\nAccepting Exams: INI CET\nImportant dates\nKeep Me Notified\nDates\tEvents\nSep '26-Oct '26\nINI CET 2026 November Application Dates\nOngoing\n1 Nov '26\nINI CET Nov 2026 Exam Date\nDownload dates\nAdmission Details for all courses",
);
assert.equal(aiims.intro, 'AIIMS Delhi Admission & Application Process 2026');
assert.deepEqual(aiims.programs[0], {
  title: 'MD Admissions 2027',
  courses: '20 Courses',
  duration: '3 years',
  eligibility: ['Undergraduate Degree with 55% aggregate'],
  exams: ['INI CET'],
  dates: [
    { when: "Sep '26-Oct '26", event: 'INI CET 2026 November Application Dates', status: 'Ongoing' },
    { when: "1 Nov '26", event: 'INI CET Nov 2026 Exam Date' },
  ],
});

console.log(`ok — ${structured} colleges parsed into structured admissions`);
