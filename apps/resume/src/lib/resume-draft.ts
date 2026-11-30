import type {
  EducationLevel,
  MeResponse,
  ResumeBuilderData,
  ResumeCertificationItem,
  ResumeEducationItem,
  ResumeExperienceItem,
  ResumeProjectItem,
  ResumeTemplateId,
} from '@applyfields/types';
import { RESUME_TEMPLATE_IDS } from '@applyfields/types/src/resume';

export const DRAFT_STORAGE_KEY = 'applyfields_resume_draft_v1';

export const EDUCATION_LEVEL_LABELS: Record<EducationLevel, string> = {
  '10th': '10th / Secondary (SSC)',
  '12th': '12th / Intermediate (HSC)',
  iti: 'ITI (Vocational Training)',
  diploma: 'Polytechnic Diploma',
  graduate: "Bachelor's Degree (Graduation)",
  post_graduate: "Master's Degree (Post-Graduation)",
  phd: 'Doctorate (Ph.D / M.Phil)',
};

export const INDIAN_STATES: { code: string; name: string }[] = [
  { code: 'AP', name: 'Andhra Pradesh' },
  { code: 'AR', name: 'Arunachal Pradesh' },
  { code: 'AS', name: 'Assam' },
  { code: 'BR', name: 'Bihar' },
  { code: 'CG', name: 'Chhattisgarh' },
  { code: 'GA', name: 'Goa' },
  { code: 'GJ', name: 'Gujarat' },
  { code: 'HR', name: 'Haryana' },
  { code: 'HP', name: 'Himachal Pradesh' },
  { code: 'JH', name: 'Jharkhand' },
  { code: 'KA', name: 'Karnataka' },
  { code: 'KL', name: 'Kerala' },
  { code: 'MP', name: 'Madhya Pradesh' },
  { code: 'MH', name: 'Maharashtra' },
  { code: 'MN', name: 'Manipur' },
  { code: 'ML', name: 'Meghalaya' },
  { code: 'MZ', name: 'Mizoram' },
  { code: 'NL', name: 'Nagaland' },
  { code: 'OD', name: 'Odisha' },
  { code: 'PB', name: 'Punjab' },
  { code: 'RJ', name: 'Rajasthan' },
  { code: 'SK', name: 'Sikkim' },
  { code: 'TN', name: 'Tamil Nadu' },
  { code: 'TS', name: 'Telangana' },
  { code: 'TR', name: 'Tripura' },
  { code: 'UP', name: 'Uttar Pradesh' },
  { code: 'UK', name: 'Uttarakhand' },
  { code: 'WB', name: 'West Bengal' },
  { code: 'AN', name: 'Andaman & Nicobar' },
  { code: 'CH', name: 'Chandigarh' },
  { code: 'DH', name: 'Dadra & Nagar Haveli and Daman & Diu' },
  { code: 'DL', name: 'Delhi' },
  { code: 'JK', name: 'Jammu & Kashmir' },
  { code: 'LA', name: 'Ladakh' },
  { code: 'LD', name: 'Lakshadweep' },
  { code: 'PY', name: 'Puducherry' },
];

export function isValidTemplateId(val: string | null | undefined): val is ResumeTemplateId {
  return Boolean(val && (RESUME_TEMPLATE_IDS as readonly string[]).includes(val));
}

export function uid(prefix = 'item'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createEmptyResume(template: ResumeTemplateId = 'classic'): ResumeBuilderData {
  return {
    version: 1,
    template,
    personal: {
      full_name: '',
      headline: '',
      email: '',
      phone: '',
      city: '',
      state_code: '',
      pin_code: '',
      date_of_birth: '',
      gender: '',
      linkedin: '',
      github: '',
      portfolio: '',
    },
    summary: '',
    experience: [],
    education: [],
    projects: [],
    certifications: [],
    skills: [],
    languages: [],
  };
}

export function createBlankExperience(): ResumeExperienceItem {
  return {
    id: uid('exp'),
    role: '',
    company: '',
    location: '',
    start_date: '',
    end_date: '',
    current: false,
    bullets: [''],
  };
}

export function createBlankEducation(level: EducationLevel = 'graduate'): ResumeEducationItem {
  return {
    id: uid('edu'),
    level,
    degree: '',
    stream: '',
    institution_name: '',
    board_or_university: '',
    year_of_passing: null,
    score: null,
    score_type: 'percentage',
    status: 'completed',
  };
}

export function createBlankProject(): ResumeProjectItem {
  return {
    id: uid('proj'),
    name: '',
    tech_stack: '',
    link: '',
    bullets: [''],
  };
}

export function createBlankCertification(): ResumeCertificationItem {
  return {
    id: uid('cert'),
    title: '',
    issuer: '',
    year: '',
    credential_id: '',
  };
}

export function normalizeResumeDraft(
  raw: Partial<ResumeBuilderData> | null | undefined,
  fallbackTemplate: ResumeTemplateId = 'classic',
): ResumeBuilderData {
  const base = createEmptyResume(
    isValidTemplateId(raw?.template) ? raw.template : fallbackTemplate,
  );
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    version: 1,
    template: isValidTemplateId(raw.template) ? raw.template : fallbackTemplate,
    personal: {
      ...base.personal,
      ...(raw.personal ?? {}),
    },
    summary: raw.summary ?? '',
    experience: Array.isArray(raw.experience) ? raw.experience : [],
    education: Array.isArray(raw.education) ? raw.education : [],
    projects: Array.isArray(raw.projects) ? raw.projects : [],
    certifications: Array.isArray(raw.certifications) ? raw.certifications : [],
    skills: Array.isArray(raw.skills) ? raw.skills : [],
    languages: Array.isArray(raw.languages) ? raw.languages : [],
  };
}

export function loadLocalDraft(): ResumeBuilderData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ResumeBuilderData>;
    return normalizeResumeDraft(parsed);
  } catch {
    return null;
  }
}

export function saveLocalDraft(data: ResumeBuilderData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({ ...data, updated_at: new Date().toISOString() }),
    );
  } catch {}
}

export function clearLocalDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {}
}

/**
 * Prefill only empty fields from the user's ApplyFields account (/me + /me/education).
 * Never overwrites edits the user has already typed, and never invents data.
 */
export function prefillFromAccount(draft: ResumeBuilderData, me: MeResponse | null): ResumeBuilderData {
  if (!me) return draft;
  const p = me.profile;
  const conds = p?.special_conditions ?? [];
  const prefixed = (prefix: string) =>
    conds.filter((c) => c.startsWith(prefix)).map((c) => c.slice(prefix.length).trim()).filter(Boolean);

  const nextPersonal = { ...draft.personal };
  if (!nextPersonal.full_name && p?.full_name) nextPersonal.full_name = p.full_name.trim();
  if (!nextPersonal.email && me.user?.email) nextPersonal.email = me.user.email.trim();
  if (!nextPersonal.phone && me.user?.phone) nextPersonal.phone = me.user.phone.trim();
  if (!nextPersonal.city && p?.district) nextPersonal.city = p.district.trim();
  if (!nextPersonal.state_code && p?.state_code) nextPersonal.state_code = p.state_code.trim();
  if (!nextPersonal.pin_code) {
    const pin = prefixed('pincode:')[0];
    if (pin) nextPersonal.pin_code = pin;
  }
  if (!nextPersonal.date_of_birth && p?.date_of_birth) {
    nextPersonal.date_of_birth = p.date_of_birth.slice(0, 10);
  }
  if (!nextPersonal.gender && p?.gender) {
    nextPersonal.gender = p.gender;
  }

  const nextEducation: ResumeEducationItem[] =
    draft.education.length > 0
      ? draft.education
      : (me.education ?? []).map((e) => ({
          id: e.id || uid('edu'),
          level: e.level,
          degree: e.degree || '',
          stream: e.stream || '',
          institution_name: e.institution_name || '',
          board_or_university: e.board_or_university || '',
          year_of_passing: e.year_of_passing ?? null,
          score: e.score ?? null,
          score_type: e.score_type ?? 'percentage',
          status: e.status ?? 'completed',
        }));

  const nextSkills = draft.skills.length > 0 ? draft.skills : prefixed('skill:');
  const nextLanguages = draft.languages.length > 0 ? draft.languages : prefixed('lang:');

  let nextCerts = draft.certifications;
  if (nextCerts.length === 0) {
    const parsedCerts: ResumeCertificationItem[] = [];
    for (const rawCert of prefixed('cert:')) {
      try {
        const obj = JSON.parse(rawCert) as { id?: string; title?: string; issuer?: string; year?: string; credentialId?: string };
        if (obj?.title) {
          parsedCerts.push({
            id: obj.id || uid('cert'),
            title: obj.title,
            issuer: obj.issuer || '',
            year: obj.year || '',
            credential_id: obj.credentialId || '',
          });
        }
      } catch {
        if (rawCert) {
          parsedCerts.push({ id: uid('cert'), title: rawCert, issuer: '', year: '', credential_id: '' });
        }
      }
    }
    nextCerts = parsedCerts;
  }

  return {
    ...draft,
    personal: nextPersonal,
    education: nextEducation,
    skills: nextSkills,
    languages: nextLanguages,
    certifications: nextCerts,
  };
}

export function hasResumeContent(draft: ResumeBuilderData): boolean {
  const p = draft.personal;
  return Boolean(
    p.full_name.trim() ||
      p.headline.trim() ||
      p.email.trim() ||
      p.phone.trim() ||
      p.city.trim() ||
      draft.summary.trim() ||
      draft.experience.length > 0 ||
      draft.education.length > 0 ||
      draft.projects.length > 0 ||
      draft.certifications.length > 0 ||
      draft.skills.length > 0 ||
      draft.languages.length > 0,
  );
}

export function getPdfFileName(draft: ResumeBuilderData): string {
  const cleaned = draft.personal.full_name
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '_');
  return cleaned ? `${cleaned}_Resume.pdf` : 'My_Resume.pdf';
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const nextIdx = index + direction;
  if (nextIdx < 0 || nextIdx >= items.length) return items;
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIdx, 0, moved);
  return copy;
}

export function formatLocationLine(personal: ResumeBuilderData['personal']): string {
  const stateName = INDIAN_STATES.find((s) => s.code === personal.state_code)?.name || personal.state_code;
  return [personal.city.trim(), stateName.trim(), personal.pin_code.trim()].filter(Boolean).join(', ');
}
