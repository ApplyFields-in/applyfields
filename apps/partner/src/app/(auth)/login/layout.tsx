import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Partner Sign In',
  description: 'Sign in to your ApplyFields partner desk to manage bookings, services, slots and earnings.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
