/**
 * Pure rules for editing a job on the phone. No React / Expo imports, so opportunity.check.ts runs them in Node.
 * PUT /admin/opportunities/:id needs every field. The phone edits only the quick-fix fields, so the rest is
 * copied unchanged from the saved draft: nothing the phone does not show is lost.
 */
import type { OpportunityInput, ReviewDetail, ReviewEligibility } from '@applyfields/types';

type Eligibility = Omit<ReviewEligibility, 'id' | 'post_id'>;

const NO_ELIGIBILITY: Eligibility = {
  age_min: null,
  age_max: null,
  age_as_on_date: null,
  age_relaxations: [],
  qualification_level: null,
  qualification_streams: [],
  min_percentage: null,
  final_year_allowed: null,
  gender: 'any',
  domicile_states: [],
  categories_allowed: [],
  income_max: null,
  other_conditions: [],
  official_text: null,
};

/** The saved draft as the PUT body, same fields the admin website's form sends. */
export function toInput(d: ReviewDetail): OpportunityInput {
  const main = d.eligibility.find((e) => e.post_id === null);
  let eligibility: Eligibility | null = null;
  if (main) {
    const { id: _id, post_id: _post, ...rest } = main;
    eligibility = rest;
  }
  return {
    title: d.title,
    type: d.type,
    category: d.category,
    organization_id: d.organization.id,
    notification_number: d.notification_number,
    summary: d.summary,
    state_codes: d.state_codes,
    districts: d.districts,
    vacancies_total: d.vacancies_total,
    fee_text: d.fee_text,
    application_start: d.application_start,
    application_end: d.application_end,
    notification_pdf_url: d.links.notification_pdf_url,
    official_page_url: d.links.official_page_url,
    apply_url: d.links.apply_url,
    official_website: d.links.official_website,
    source_url: d.source.url,
    field_status: d.field_status,
    eligibility,
    posts: d.posts.map(({ vacancies_by_category: _v, salary_min: _min, salary_max: _max, ...p }) => p),
    dates: d.dates,
  };
}

/** What the phone form holds: plain strings, as typed. */
export interface QuickEdit {
  title: string;
  organization_id: string;
  notification_number: string;
  summary: string;
  vacancies_total: string;
  fee_text: string;
  application_start: string;
  application_end: string;
  apply_url: string;
  official_page_url: string;
  notification_pdf_url: string;
  official_website: string;
  age_min: string;
  age_max: string;
}

export function toQuickEdit(i: OpportunityInput): QuickEdit {
  const s = (v: string | number | null | undefined) => (v == null ? '' : String(v));
  return {
    title: i.title,
    organization_id: i.organization_id,
    notification_number: s(i.notification_number),
    summary: s(i.summary),
    vacancies_total: s(i.vacancies_total),
    fee_text: s(i.fee_text),
    application_start: s(i.application_start),
    application_end: s(i.application_end),
    apply_url: s(i.apply_url),
    official_page_url: s(i.official_page_url),
    notification_pdf_url: s(i.notification_pdf_url),
    official_website: s(i.official_website),
    age_min: s(i.eligibility?.age_min),
    age_max: s(i.eligibility?.age_max),
  };
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const URL_RE = /^https?:\/\/\S+$/i;

/** The form on top of the saved draft, or the first problem to show. */
export function applyQuickEdit(base: OpportunityInput, e: QuickEdit): { input: OpportunityInput } | { error: string } {
  const text = (v: string) => v.trim() || null;
  const whole = (v: string, label: string): number | null | string => {
    if (!v.trim()) return null;
    return /^\d+$/.test(v.trim()) ? Number(v.trim()) : `${label} must be a whole number.`;
  };
  if (!e.title.trim()) return { error: 'Title is required.' };
  if (!e.organization_id) return { error: 'Pick the organisation.' };
  for (const [v, label] of [
    [e.application_start, 'Application start'],
    [e.application_end, 'Last date'],
  ] as const) {
    if (v.trim() && !DAY.test(v.trim())) return { error: `${label} must look like 2026-12-31.` };
  }
  for (const [v, label] of [
    [e.apply_url, 'Apply link'],
    [e.official_page_url, 'Official page'],
    [e.notification_pdf_url, 'Notification PDF'],
    [e.official_website, 'Official website'],
  ] as const) {
    if (v.trim() && !URL_RE.test(v.trim())) return { error: `${label} must start with https://` };
  }
  const vacancies = whole(e.vacancies_total, 'Vacancies');
  const ageMin = whole(e.age_min, 'Minimum age');
  const ageMax = whole(e.age_max, 'Maximum age');
  for (const n of [vacancies, ageMin, ageMax]) if (typeof n === 'string') return { error: n };
  if (typeof ageMin === 'number' && typeof ageMax === 'number' && ageMin > ageMax) {
    return { error: 'Minimum age is above maximum age.' };
  }

  const agesTouched = ageMin !== (base.eligibility?.age_min ?? null) || ageMax !== (base.eligibility?.age_max ?? null);
  return {
    input: {
      ...base,
      title: e.title.trim(),
      organization_id: e.organization_id,
      notification_number: text(e.notification_number),
      summary: text(e.summary),
      vacancies_total: vacancies as number | null,
      fee_text: text(e.fee_text),
      application_start: text(e.application_start),
      application_end: text(e.application_end),
      apply_url: text(e.apply_url),
      official_page_url: text(e.official_page_url),
      notification_pdf_url: text(e.notification_pdf_url),
      official_website: text(e.official_website),
      eligibility:
        base.eligibility || agesTouched
          ? { ...(base.eligibility ?? NO_ELIGIBILITY), age_min: ageMin as number | null, age_max: ageMax as number | null }
          : null,
    },
  };
}
