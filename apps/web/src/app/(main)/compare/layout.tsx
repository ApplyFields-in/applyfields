import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/compare' },
  title: 'Compare Opportunities',
  description: 'Compare jobs, exams and scholarships side by side on eligibility, fees, dates and posts.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
