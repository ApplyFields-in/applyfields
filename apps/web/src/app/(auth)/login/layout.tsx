import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to ApplyFields to save opportunities, check eligibility and get deadline reminders.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
