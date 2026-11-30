import type {
  EducationLevel,
  EducationStatus,
  ScoreType,
  UserGender,
} from './auth.js';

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
