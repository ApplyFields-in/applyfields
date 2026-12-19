import type { OpportunityDetail } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { ogCard, ogDate, ogSize } from '@/lib/og-card';

export const alt = 'Exam on ApplyFields';
export const size = ogSize;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await apiGet<OpportunityDetail>(`/opportunities/${slug}`);
  const org = item?.organization.short_name || item?.organization.name;
  return ogCard({
    kicker: org ? `Exam · ${org}` : 'Exam',
    title: item?.title ?? 'Exam details',
    facts: [ogDate(item?.application_end) && `Apply by ${ogDate(item?.application_end)}`],
  });
}
