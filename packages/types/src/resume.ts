import type {
  EducationLevel,
  EducationStatus,
  ScoreType,
  UserGender,
} from './auth.js';
import type { MeResponse } from './auth.js';

export const RESUME_TEMPLATE_IDS = [
  'classic',
  'modern',
  'fresher',
  'two-column',
  'minimal',
  'compact',
] as const;

export type ResumeTemplateId = (typeof RESUME_TEMPLATE_IDS)[number];

export interface ResumePersonalInfo {
  full_name: string;
  headline: string;
  email: string;
  phone: string;
  city: string;
  state_code: string;
  pin_code: string;
  date_of_birth: string; // YYYY-MM-DD or ''
  gender: UserGender | '';
  linkedin: string;
  github: string;
  portfolio: string;
}

export interface ResumeExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  start_date: string;
  end_date: string;
  current: boolean;
  bullets: string[];
}

export interface ResumeEducationItem {
  id: string;
  level: EducationLevel;
  degree: string;
  stream: string;
  institution_name: string;
  board_or_university: string;
  year_of_passing: number | null;
  score: number | null;
  score_type: ScoreType;
  status: EducationStatus;
}

export interface ResumeProjectItem {
  id: string;
  name: string;
  tech_stack: string;
  link: string;
  bullets: string[];
}

export interface ResumeCertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  credential_id: string;
}

export interface ResumeBuilderData {
  version: 1;
  template: ResumeTemplateId;
  personal: ResumePersonalInfo;
  summary: string;
  experience: ResumeExperienceItem[];
  education: ResumeEducationItem[];
  projects: ResumeProjectItem[];
  certifications: ResumeCertificationItem[];
  skills: string[];
  languages: string[];
  updated_at?: string;
}

export interface ResumeTemplateMeta {
  id: ResumeTemplateId;
  name: string;
  tag: string;
  description: string;
  recommendedFor: string;
}

export const RESUME_TEMPLATES: ResumeTemplateMeta[] = [
  {
    id: 'classic',
    name: 'Classic',
    tag: 'Govt / Bank',
    description: 'Traditional single-column serif layout trusted by PSU, banking, and civil service panels.',
    recommendedFor: 'Govt Exams, Banks & PSUs',
  },
  {
    id: 'modern',
    name: 'Modern',
    tag: 'Popular',
    description: 'Clean Azure accent bar with crisp section headers and strong visual hierarchy.',
    recommendedFor: 'Software, Ops & Analyst Roles',
  },
  {
    id: 'fresher',
    name: 'Fresher',
    tag: 'Students',
    description: 'Highlights education, academic scores, and college projects ahead of work history.',
    recommendedFor: 'Graduates, Internships & First Jobs',
  },
  {
    id: 'two-column',
    name: 'Two-column',
    tag: 'Balanced',
    description: 'Left sidebar for contact, skills, languages & certs; main column for experience & education.',
    recommendedFor: 'Tech, Design & Product',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    tag: 'ATS Safe',
    description: 'Ultra-clean typography with generous breathing room and zero visual clutter.',
    recommendedFor: 'ATS Portals & Research Roles',
  },
  {
    id: 'compact',
    name: 'Compact',
    tag: '1-Page Fit',
    description: 'Tight vertical rhythm tailored to pack rich experience and multiple credentials onto 1 A4 page.',
    recommendedFor: 'Experienced Candidates',
  },
];

// ---------- Draft helpers (website and mobile resume builders) ----------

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

/**
 * Prefill only empty fields from the user's ApplyFields account (/me + /me/education).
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
