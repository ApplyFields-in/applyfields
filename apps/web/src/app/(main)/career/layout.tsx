import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Career Guidance - Careers, Courses, Colleges & Roadmaps',
  description: 'Explore careers, find the right course and college, follow step-by-step roadmaps and link straight to the exams, scholarships and jobs for each path.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
