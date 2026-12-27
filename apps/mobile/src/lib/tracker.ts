/** Application tracker stages (same pipeline as the website's /applications). */
import type { ApplicationTrackerStatus } from '@applyfields/types';

export const STAGES: { value: ApplicationTrackerStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'planning', label: 'Planning' },
  { value: 'applied', label: 'Applied' },
  { value: 'exam_interview', label: 'Exam / Interview' },
  { value: 'selected', label: 'Selected' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'completed', label: 'Completed' },
];

export const STAGE_LABEL = Object.fromEntries(STAGES.map((s) => [s.value, s.label])) as Record<
  ApplicationTrackerStatus,
  string
>;

/** The one-tap "move on" step. Selected, rejected and completed are the end. */
export function nextStage(status: ApplicationTrackerStatus): ApplicationTrackerStatus | null {
  const order: ApplicationTrackerStatus[] = ['saved', 'planning', 'applied', 'exam_interview', 'selected'];
  const i = order.indexOf(status);
  return i >= 0 && i < order.length - 1 ? order[i + 1] : null;
}

/** Empty is fine (field left blank); otherwise a real calendar date as YYYY-MM-DD. */
export function validDate(value: string): boolean {
  const v = value.trim();
  if (!v) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v);
}
