// No runtime imports here: scripts/stages.test.mjs loads this file straight into node --test.
import type { RoadmapDetail, RoadmapSummary } from '@applyfields/types';

export type StageKey = 'school' | 'college' | 'working';

/** The three "Where are you now?" stages. Roadmaps are only tagged school/college; working uses each roadmap's early_career steps. */
export const STAGES: Record<
  StageKey,
  { path: string; label: string; sub: string; title: string; intro: string; apiStage: string; photo: string }
> = {
  school: {
    path: '/school',
    label: 'In school',
    sub: 'Class 9–12',
    title: 'Careers you can start from school',
    intro: 'Roadmaps that begin in Class 11–12: the stream to pick, the entrance exams and what comes after.',
    apiStage: 'school',
    photo: '/home/stage-school.webp',
  },
  college: {
    path: '/college',
    label: 'In college',
    sub: 'Any degree',
    title: 'Careers to build while you’re in college',
    intro: 'Roadmaps that start during your degree: the skills, projects and exams that lead to the first job.',
    apiStage: 'college',
    photo: '/home/stage-college.webp',
  },
  working: {
    path: '/working',
    label: 'Started working',
    sub: 'Your first job',
    title: 'Your first job in each career',
    intro: 'The first-job step from every roadmap, so you can see where each path starts at work.',
    apiStage: 'early_career',
    photo: '/home/stage-working.webp',
  },
};

export function stageRoadmaps<T extends Pick<RoadmapSummary, 'for_stage'>>(list: T[], stage: StageKey): T[] {
  return stage === 'working' ? list : list.filter((r) => (r.for_stage ?? '').toLowerCase() === stage);
}

export function firstStepTitle(
  detail: { steps: Pick<RoadmapDetail['steps'][number], 'stage' | 'sort_order' | 'title'>[] } | null,
  stage: StageKey,
): string | null {
  const steps = (detail?.steps ?? []).filter((s) => s.stage === STAGES[stage].apiStage);
  if (!steps.length) return null;
  return steps.reduce((a, b) => (b.sort_order < a.sort_order ? b : a)).title;
}

export function groupByField<T extends { category_name?: string | null }>(items: T[]): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const name = item.category_name || 'Other';
    groups.set(name, [...(groups.get(name) ?? []), item]);
  }
  return [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
}
