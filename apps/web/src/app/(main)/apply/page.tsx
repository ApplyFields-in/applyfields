import React from 'react';
import { ApplyExplorer } from '@/components/apply/apply-explorer';
import { canonicalUrl } from '@/lib/sites';

export const metadata = {
  title: 'Apply: Government Jobs, Exams & Scholarships',
  description: 'Find an opportunity, check eligibility and proceed to the official application route.',
  alternates: { canonical: canonicalUrl('/apply') },
};

export default function ApplyPage() {
  return <ApplyExplorer initialTab="all" />;
}
