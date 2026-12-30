// Self-check for page titles and descriptions: node packages/types/src/seo.check.ts
import assert from 'node:assert/strict';
import { fitDescription, fitTitle, hasOwnDetails } from './seo.ts';

assert.equal(fitTitle('CUET (PG) 2027', 'Dates, Eligibility & Syllabus'), 'CUET (PG) 2027 — Dates, Eligibility & Syllabus');
const long = 'TGCET 2027: Telangana Gurukul Admission Test (Class 5, and Class 6 to 9 vacancies)';
assert.equal(fitTitle(long, 'Dates & Eligibility'), long);
assert.equal(fitDescription('  Two\n lines '), 'Two lines');
const cut = fitDescription('word '.repeat(60));
assert.ok(cut.length <= 159 && cut.endsWith('word…'), cut);
assert.equal(hasOwnDetails({ fees_text: null, placement_stats: {}, accreditation: { aicte: 'Approved' } as object }), false);
assert.equal(hasOwnDetails({ fees_text: 'INR 8 L' }), true);
assert.equal(hasOwnDetails({ accreditation: { cutoff_details: 'Round 5' } }), true);
console.log('seo ok');
