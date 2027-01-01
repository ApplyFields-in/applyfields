import type { MetadataRoute } from 'next';
import type { CareerSummary, CourseSummary, RoadmapSummary } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { SKILL_GUIDES } from '@/lib/skill-guides';
import { SITE_URL } from '@/lib/urls';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const page = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'weekly') => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency,
    priority,
  });

  const [careers, courses, roadmaps, colleges] = await Promise.all([
    apiGet<CareerSummary[]>('/career'),
    apiGet<CourseSummary[]>('/career/courses'),
    apiGet<RoadmapSummary[]>('/career/roadmaps'),
    apiGet<string[]>('/career/colleges/slugs'),
  ]);

  return [
    page('/', 1),
    ...['/school', '/college', '/working', '/explore'].map((p) => page(p, 0.9)),
    ...['/courses', '/colleges', '/roadmaps', '/skills', '/trajectories'].map((p) => page(p, 0.8)),
    page('/faq', 0.5, 'monthly'),
    ...SKILL_GUIDES.map((g) => page(`/skills/${g.slug}`, 0.7, 'monthly')),
    ...(careers ?? []).map((c) => page(`/${c.slug}`, 0.7)),
    ...(courses ?? []).map((c) => page(`/courses/${c.slug}`, 0.7)),
    ...(roadmaps ?? []).map((r) => page(`/roadmaps/${r.slug}`, 0.7)),
    ...(colleges ?? []).map((slug) => page(`/colleges/${slug}`, 0.7)),
  ];
}
