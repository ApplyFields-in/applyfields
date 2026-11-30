import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Application Under Review',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
