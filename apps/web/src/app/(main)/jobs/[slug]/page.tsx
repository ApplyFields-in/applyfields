import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import type { OpportunityDetail } from '@applyfields/types';
import { OpportunityDetailView } from '@/components/opportunity-detail-view';
import { apiGetItem } from '@/lib/api';
import { fitDescription, fitTitle } from '@applyfields/types/src/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await apiGetItem<OpportunityDetail>(`/opportunities/${slug}`);

  if (!item) {
    return {
      title: 'Job Not Found',
      description: 'The requested government job notification could not be found.',
    };
  }

  const title = fitTitle(item.title, `${item.organization.short_name || item.organization.name} Recruitment`);
  const description = fitDescription(
    item.summary ||
      `Apply for ${item.title} conducted by ${item.organization.name}. Check eligibility, age limits, vacancy breakdown, syllabus, and official apply link.`,
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/jobs/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/jobs/${slug}`,
      type: 'article',
      siteName: 'ApplyFields',
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const item = await apiGetItem<OpportunityDetail>(`/opportunities/${slug}`);

  if (!item || item.type !== 'govt_job') {
    notFound();
  }

  return <OpportunityDetailView item={item} />;
}
