import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/eligibility' },
  title: 'Eligibility Checker',
  description: 'Check which government jobs, exams and scholarships you are eligible for, based on your age, education, category and state.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
