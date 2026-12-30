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
      title: 'Exam Not Found',
      description: 'The requested examination could not be found.',
    };
  }

  const title = fitTitle(item.title, 'Dates, Eligibility & Syllabus');
  const description = fitDescription(
    item.summary ||
      `Complete details for ${item.title} conducted by ${item.organization.name}. Check exam dates, application window, eligibility, pattern, admit card, and results.`,
  );

  return {
    title,
    description,
    alternates: {
      canonical: `/exams/${slug}`,
    },
    openGraph: {
      title,
      description,
      url: `/exams/${slug}`,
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

  if (!item || item.type !== 'exam') {
    notFound();
  }

  return <OpportunityDetailView item={item} />;
}
