import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Become a Partner',
  description: 'Register your MeeSeva, CSC, Xerox or typing centre on ApplyFields, get verified and start taking online bookings.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
