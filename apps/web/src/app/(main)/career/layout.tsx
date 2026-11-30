import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  // An object, not a string: a plain title here would drop the site's "%s · ApplyFields" for every /career page.
  title: {
    default: 'Career Guidance - Careers, Courses, Colleges & Roadmaps',
    template: '%s · ApplyFields',
  },
  description: 'Explore careers, find the right course and college, follow step-by-step roadmaps and link straight to the exams, scholarships and jobs for each path.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
