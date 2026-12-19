import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Citizen Profile — ApplyFields Services Hub',
  description: 'Manage your citizen details, saved pickup/service addresses, and booking preferences.',
  robots: { index: false, follow: false },
};

export default function ServiceProfileLayout({ children }: { children: React.ReactNode }) {
  return children;
}
