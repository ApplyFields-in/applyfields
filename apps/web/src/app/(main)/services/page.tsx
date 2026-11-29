import type { Metadata } from 'next';
import type { GovServiceList } from '@applyfields/types';
import { connection } from 'next/server';
import { apiGet } from '@/lib/api';
import { getMockGovServices } from '@/lib/mock-data';
import { ApplyExplorer } from '@/components/apply/apply-explorer';

export const metadata: Metadata = {
  title: 'Public Services in India — PAN, Passport, Certificates',
  description:
    'Find authoritative information and step-by-step guides for Indian citizen services: PAN card, passport, caste & income certificates, driving licenses, and Aadhaar updates with official application links.',
  alternates: {
    canonical: '/services',
  },
};

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; state?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const q = sp.q?.trim() || '';
  const category = sp.category?.trim() || '';
  const state = sp.state?.trim() || '';

  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (category) query.set('category', category);
  if (state) query.set('state', state);

  const data = await apiGet<GovServiceList>(`/services${query.size ? `?${query}` : ''}`);
  const displayData = data && data.total > 0 ? data : getMockGovServices({ q, category, state });

  return (
    <ApplyExplorer
      initialTab="service"
      initialQuery={q}
      initialServiceCategory={category || 'Any'}
      initialLocation={state || 'Any'}
      initialServices={displayData}
    />
  );
}
