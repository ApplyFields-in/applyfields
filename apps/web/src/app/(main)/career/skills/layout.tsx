import { canonicalUrl } from '@/lib/sites';
import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/career/skills') },
  title: 'Skills for Your Career',
  description: 'Find the skills each career needs, what to learn first and free ways to build them.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
