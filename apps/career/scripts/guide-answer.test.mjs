// The guide's answers are markdown with links written by the API and an AI model: show them as real headings,
// lists and links, and never follow a link that is not one of our own pages.
// Run: pnpm --filter @applyfields/career test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guideLink, parseAnswer } from '../src/lib/guide-answer.ts';

test('career pages open here, without the old /career prefix', () => {
  assert.deepEqual(guideLink('/career/courses/ba-llb-honours'), { site: 'career', href: '/courses/ba-llb-honours' });
  assert.deepEqual(guideLink('/roadmaps/ias'), { site: 'career', href: '/roadmaps/ias' });
  assert.deepEqual(guideLink('/career'), { site: 'career', href: '/' });
});

test('jobs, exams, scholarships, admissions and services open on the citizen site', () => {
  for (const path of ['/jobs/ap-police-1', '/exams/x', '/scholarships/nsp', '/admissions/ignou', '/services/pan', '/jobs'])
    assert.deepEqual(guideLink(path), { site: 'main', href: path });
});

test('anything that is not our own page is not a link', () => {
  for (const url of ['https://evil.example', '//evil.example', '/\\evil.example', 'javascript:alert(1)', 'courses/x', ''])
    assert.equal(guideLink(url), null, url);
});

test('headings, bullets, steps and text', () => {
  const blocks = parseAnswer('### Your path\n\nStart **now**.\n1. **Study**: maths\n   - algebra\n---\n');
  assert.deepEqual(blocks.map((b) => [b.kind, b.n]), [['heading', undefined], ['text', undefined], ['step', '1'], ['bullet', undefined]]);
  assert.deepEqual(blocks[1].parts, [{ text: 'Start ' }, { text: 'now', bold: true }, { text: '.' }]);
  assert.deepEqual(blocks[2].parts, [{ text: 'Study', bold: true }, { text: ': maths' }]);
});

test('a bold link keeps both', () => {
  assert.deepEqual(parseAnswer('- **[B.Tech](/courses/btech)** (course)')[0].parts, [
    { text: 'B.Tech', bold: true, url: '/courses/btech' },
    { text: ' (course)' },
  ]);
});

const plain = (md) => parseAnswer(md).map((b) => [b.kind, b.parts.map((p) => p.text).join('')]);

test('a comparison table becomes one titled list per row, so it fits a phone', () => {
  assert.deepEqual(plain('| Aspect | **IIT** | BITS |\n|---|:---:|---|\n| **Fees** | 2 lakh<br>a year | 5 lakh |\n| Exam | JEE | |'), [
    ['text', 'Fees'],
    ['bullet', 'IIT: 2 lakh a year'],
    ['bullet', 'BITS: 5 lakh'],
    ['text', 'Exam'],
    ['bullet', 'IIT: JEE'],
  ]);
});

test('a two-column table becomes one line per row', () => {
  assert.deepEqual(plain('| Rule | Value |\n|---|---|\n| Age | 21 to 32 |'), [['text', 'Age: 21 to 32']]);
});

test('quotes lose their mark, and an answer cut off in the middle of bold shows no stars', () => {
  assert.deepEqual(plain('> **Tip:** start early\n- **BITS'), [['text', 'Tip: start early'], ['bullet', 'BITS']]);
});
