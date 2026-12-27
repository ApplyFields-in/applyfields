import { INDIAN_STATES } from '@applyfields/types/src/india-locations';

/** Eligibility Check choices, shared by /eligibility and the home quick check (values the API's `edu`, `social`, `domicile` take). */
export const EDUCATION_LEVELS = [
  { id: '10th', label: 'Class 10th (Secondary)' },
  { id: '12th', label: 'Class 12th (Higher Secondary)' },
  { id: 'diploma', label: 'Polytechnic / Diploma' },
  { id: 'graduate', label: 'Graduate / Bachelor’s Degree' },
  { id: 'post_graduate', label: 'Post-Graduate / Master’s' },
];

export const CATEGORIES = [
  { id: 'GEN', label: 'General / Unreserved' },
  { id: 'OBC', label: 'OBC (Other Backward Classes)' },
  { id: 'SC', label: 'SC (Scheduled Caste)' },
  { id: 'ST', label: 'ST (Scheduled Tribe)' },
  { id: 'EWS', label: 'EWS (Economically Weaker Section)' },
];

export const STATES = [{ code: 'ALL', name: 'All India (Central)' }, ...INDIAN_STATES];
