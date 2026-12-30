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
      title: 'Scholarship Not Found',
      description: 'The requested scholarship could not be found.',
    };
  }

  const title = fitTitle(item.title, 'Eligibility & Last Date');
  const description = fitDescription(
    item.summary ||
      `Apply for ${item.title} offered by ${item.organization.name}. Check income criteria, qualification requirements, benefits, and the official application portal.`,
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/scholarships/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/scholarships/${slug}`,
      type: 'article',
      siteName: 'ApplyFields',
      locale: 'en_IN',
      // A page-level openGraph replaces the root one, so the shared card must be named here.
      images: '/opengraph-image',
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

  if (!item || item.type !== 'scholarship') {
    notFound();
  }

  return <OpportunityDetailView item={item} />;
}
