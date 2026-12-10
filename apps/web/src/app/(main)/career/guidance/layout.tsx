import { canonicalUrl } from '@/lib/sites';
import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/career/guidance') },
  title: 'Career Guidance Assistant',
  description: 'Ask questions about careers, courses, colleges and entrance exams and get guidance based on your profile.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
