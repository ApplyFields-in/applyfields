/**
 * The student's quiz answers. Kept on the phone (so matches show without an account) and, when
 * signed in, merged into their career profile so the website shows the same interests.
 */
import type { UserCareerProfile } from '@applyfields/types';
import * as SecureStore from 'expo-secure-store';

import { api } from './api';
import { INTERESTS, STAGES, type Stage } from './quiz';

export interface Answers {
  stage: Stage;
  interests: string[];
}

const KEY = 'applyfields.career.quiz';

export async function loadAnswers(): Promise<Answers | null> {
  const raw = await SecureStore.getItemAsync(KEY).catch(() => null);
  try {
    return raw ? (JSON.parse(raw) as Answers) : null;
  } catch {
    return null;
  }
}

export async function saveAnswers(answers: Answers, signedIn: boolean): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(answers)).catch(() => undefined);
  if (!signedIn) return;
  // POST replaces the whole profile, so start from what the website already saved.
  const { data: current, error } = await api.get<UserCareerProfile | null>('/career/profile/me');
  if (error) return; // unknown profile: saving now would wipe what the website has
  await api.post('/career/profile/me', {
    ...(current ?? {}),
    education_stage: 'school',
    current_qualification: STAGES.find((s) => s.value === answers.stage)?.label ?? null,
    interests: INTERESTS.filter((i) => answers.interests.includes(i.id)).map((i) => i.label),
  });
}
