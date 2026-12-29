import { describe, expect, it } from 'vitest';
import { PREP_GUIDES, prepGuideFor, toPrepareGuide } from './prep-guides.js';

const slug = (title: string, organization: string, type = 'govt_job') =>
  prepGuideFor({ type, title, organization })?.slug ?? null;

const SSC = 'Staff Selection Commission (SSC)';
const UPSC = 'Union Public Service Commission (UPSC)';
const RRB = 'Railway Recruitment Board (RRB)';
const IBPS = 'Institute of Banking Personnel Selection (IBPS)';
const SBI = 'State Bank of India (SBI)';
const NTA = 'National Testing Agency (NTA)';

describe('prepGuideFor', () => {
  it.each([
    ['UPSC Civil Services Examination 2027', UPSC, 'upsc-civil-services'],
    ['Indian Forest Service Examination, 2027', UPSC, 'indian-forest-service'],
    ['Combined Graduate Level Examination, 2026', SSC, 'ssc-cgl'],
    ['SSC CHSL 2026 (10+2)', SSC, 'ssc-chsl'],
    ['RRB NTPC Graduate Level CEN 05/2026', RRB, 'rrb-ntpc'],
    ['Non-Technical Popular Categories (Under Graduate)', RRB, 'rrb-ntpc'],
    ['Junior Engineer (JE), DMS and CMA', RRB, 'rrb-je'],
    ['CRP PO/MT-XVI Probationary Officers', IBPS, 'ibps-po'],
    ['CRP CSA-XVI Customer Service Associates', IBPS, 'ibps-clerk'],
    ['Recruitment of Probationary Officers', SBI, 'sbi-po'],
    ['Officers in Grade ‘B’ (DR) General', 'Reserve Bank of India (RBI)', 'rbi-grade-b'],
    ['Group-II Services Recruitment', 'Telangana Public Service Commission (TGPSC)', 'state-psc-groups'],
    ['APPSC Group 1 Notification', 'Andhra Pradesh Public Service Commission', 'state-psc-groups'],
    ['National Defence Academy & Naval Academy Examination (I), 2027', UPSC, 'nda'],
    ['Combined Defence Services Examination (I), 2027', UPSC, 'cds'],
    ['Agniveer General Duty Rally', 'Indian Army', 'army-agniveer'],
    ['SCT Sub Inspector of Police (Civil)', 'AP State Level Police Recruitment Board', 'police-sub-inspector'],
    ['Press Note regarding Recruitment for SCT SIs,Scientific Assistants, PCs, Firemen & Warders', 'AP State Level Police Recruitment Board (AP Police)', 'police-sub-inspector'],
    ['Sub Inspector, Platoon Commander and other uniformed posts, Uttarakhand', 'Uttarakhand Subordinate Service Selection Commission (UKSSSC)', 'police-sub-inspector'],
    ['CTET February 2027', 'Central Board of Secondary Education (CBSE)', 'ctet'],
    ['UGC - NET June 2027', 'National Testing Agency (NTA)', 'ugc-net'],
    ['CUET (PG) 2027', NTA, 'cuet-pg'],
    ['Common University Entrance Test (Postgraduate) 2027', NTA, 'cuet-pg'],
  ])('%s → %s', (title, org, expected) => {
    expect(slug(title, org)).toBe(expected);
    expect(slug(title, org, 'exam')).toBe(expected);
  });

  it.each([
    ['Engineering Executive Trainee', 'NTPC Limited (NTPC)'],
    ['NTPC Limited Assistant Officer', 'NTPC Limited'],
    ['Junior Associates (Clerk)', SBI],
    ['CRP RRB Officer Scale I (PO)', IBPS],
    ['Multi Tasking Staff (MTS)', SSC],
    ['JSSC CGL 2026', 'Jharkhand Staff Selection Commission (JSSC)'],
    ['Junior Engineer (Civil)', 'Delhi Metro Rail Corporation'],
    ['Group C Lower Division Clerk, National Defence Academy', 'National Defence Academy, Pune'],
    ['Agniveer Vayu Intake', 'Indian Air Force'],
    ['Sub Inspector (Motor Mechanic)', 'Indo-Tibetan Border Police Force (ITBP)'],
    ['Joint CSIR-UGC NET', 'National Testing Agency (NTA)'],
    ['Assistant Professor', 'University of Hyderabad'],
    ['Polytechnic Lecturers', 'Andhra Pradesh Public Service Commission (APPSC)'],
    ['Officers in Grade A', 'Reserve Bank of India (RBI)'],
    ['CUET (UG) 2027', NTA],
    ['Common University Entrance Test (Undergraduate) 2027', NTA],
    ['Sub Inspector (Excise)', 'Uttarakhand Subordinate Service Selection Commission (UKSSSC)'],
    ['Platoon Commander', 'Home Guards Department'],
    ['SCT SIs (Communications)', 'AP State Level Police Recruitment Board'],
    ['Sub-Inspector (Confidential) and Assistant Sub-Inspector (Clerk, Accounts) 2026, UP Police', 'Uttar Pradesh Police Recruitment and Promotion Board (UPPRPB)'],
  ])('no guide for %s (%s)', (title, org) => {
    expect(slug(title, org)).toBeNull();
  });

  it('only jobs and exams get a guide', () => {
    expect(slug('SSC CGL 2026', SSC, 'scholarship')).toBeNull();
    expect(slug('SSC CGL 2026', SSC, 'admission')).toBeNull();
  });
});

describe('guide content', () => {
  it.each(PREP_GUIDES.map((g) => [g.slug, g] as const))('%s is complete', (_slug, g) => {
    expect(g.topics.length).toBeGreaterThan(2);
    expect(g.books.length).toBeGreaterThan(1);
    expect(g.channels.length).toBeGreaterThan(1);
    expect(new Set(g.books.map((b) => b.title)).size).toBe(g.books.length);
    expect(new Set(g.channels.map((c) => c.url)).size).toBe(g.channels.length);
    for (const c of g.channels) expect(c.url).toMatch(/^https:\/\/www\.youtube\.com\/@[\w-]+$/);
    // Weeks run on without gaps.
    let next = 1;
    for (const w of g.plan) {
      expect(w.from).toBe(next);
      expect(w.to).toBeGreaterThanOrEqual(w.from);
      next = w.to + 1;
    }
    expect(g.checked_on).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe('toPrepareGuide', () => {
  it.each(PREP_GUIDES.map((g) => [g.slug, g] as const))('%s: nothing locked reaches a free user', (_slug, g) => {
    const free = toPrepareGuide(g, false);
    expect(free.more).toBeNull();
    expect(free.locked).toEqual({ books: g.books.length - 1, channels: g.channels.length - 1, plan_weeks: g.plan.at(-1)!.to });
    const json = JSON.stringify(free);
    for (const b of g.books.slice(1)) expect(json).not.toContain(JSON.stringify(b.title));
    for (const c of g.channels.slice(1)) expect(json).not.toContain(c.url);
    for (const w of g.plan) expect(json).not.toContain(w.focus);
  });

  it('Plus members get the whole list', () => {
    const g = PREP_GUIDES[0];
    const plus = toPrepareGuide(g, true);
    expect([plus.book, ...plus.more!.books]).toEqual(g.books);
    expect([plus.channel, ...plus.more!.channels]).toEqual(g.channels);
    expect(plus.more!.plan).toEqual(g.plan);
  });
});
