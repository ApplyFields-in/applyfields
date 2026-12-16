import type { InstitutionDetail } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { ogCard, ogSize } from '@/lib/og-card';

export const alt = 'College on ApplyFields';
export const size = ogSize;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Same fallback as the page: the static top-50 list when the API has no row.
  let college = await apiGet<InstitutionDetail>(`/career/colleges/${slug}`);
  if (!college) college = (await import('@/lib/top-50-colleges-data')).getTop50CollegeBySlug(slug) || null;
  return ogCard({
    kicker: 'College',
    title: college?.name ?? 'College details',
    facts: [
      [college?.city, college?.state_code].filter(Boolean).join(', ') || null,
      college?.established_year ? `Est. ${college.established_year}` : null,
    ],
  });
}
