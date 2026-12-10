import { canonicalUrl } from '@/lib/sites';
import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: canonicalUrl('/career/colleges/compare') },
  title: 'Compare Colleges',
  description: 'Compare colleges side by side on courses, fees, placements and admission routes.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
