import type { EducationLevel, ResumeBuilderData } from '@applyfields/types';
import { normalizeResumeDraft } from '@applyfields/types/src/resume';

// The draft helpers live in @applyfields/types so the mobile app's resume builder uses the same ones.
export {
  createBlankCertification,
  createBlankEducation,
  createBlankExperience,
  createBlankProject,
  createEmptyResume,
  getPdfFileName,
  hasResumeContent,
  isValidTemplateId,
  normalizeResumeDraft,
  prefillFromAccount,
  uid,
} from '@applyfields/types/src/resume';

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
