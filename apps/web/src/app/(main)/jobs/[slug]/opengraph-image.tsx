import type { OpportunityDetail } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { ogCard, ogDate, ogSize } from '@/lib/og-card';

export const alt = 'Government job on ApplyFields';
export const size = ogSize;
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = await apiGet<OpportunityDetail>(`/opportunities/${slug}`);
  const org = item?.organization.short_name || item?.organization.name;
  return ogCard({
    kicker: org ? `Govt job · ${org}` : 'Govt job',
    title: item?.title ?? 'Government job notification',
    facts: [
      item?.vacancies_total ? `${item.vacancies_total.toLocaleString('en-IN')} posts` : null,
      ogDate(item?.application_end) && `Last date ${ogDate(item?.application_end)}`,
    ],
  });
}
