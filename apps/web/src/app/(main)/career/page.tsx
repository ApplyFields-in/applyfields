import type { CareerCategory, CareerDetail, CareerSummary } from '@applyfields/types';
import { apiGetPublic } from '@/lib/server-api';
import { CareerClient } from './career-client';

export const metadata = { alternates: { canonical: '/career' } };

/** Career Mode home — first category, its careers and the first career's path, rendered on the server. */
export default async function Page() {
  const categories = await apiGetPublic<CareerCategory[]>('/career/categories', 3600);
  const first = categories?.[0]?.slug;
  const careers = await apiGetPublic<CareerSummary[]>(`/career${first ? `?category=${encodeURIComponent(first)}` : ''}`, 3600);
  const detail = careers?.[0] ? await apiGetPublic<CareerDetail>(`/career/${encodeURIComponent(careers[0].slug)}`, 3600) : null;
  return <CareerClient initial={{ categories, careers, detail }} />;
}
