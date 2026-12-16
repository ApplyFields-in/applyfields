import { canonicalUrl } from '@/lib/urls';
import type { CareerCategory, CareerDetail, CareerSummary } from '@applyfields/types';
import { apiGetPublic } from '@/lib/server-api';
import { CareerClient } from '../career-client';

export const metadata = { title: 'Explore careers', alternates: { canonical: canonicalUrl('/explore') } };

/** The careers explorer: the chosen (or first) category, its careers and the first career's path, rendered on the server. */
export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const categories = await apiGetPublic<CareerCategory[]>('/career/categories', 60);
  const first = categories?.find((c) => c.slug === category)?.slug ?? categories?.[0]?.slug;
  const careers = await apiGetPublic<CareerSummary[]>(`/career${first ? `?category=${encodeURIComponent(first)}` : ''}`, 60);
  const detail = careers?.[0] ? await apiGetPublic<CareerDetail>(`/career/${encodeURIComponent(careers[0].slug)}`, 60) : null;
  return <CareerClient initial={{ categories, category: first, careers, detail }} />;
}
