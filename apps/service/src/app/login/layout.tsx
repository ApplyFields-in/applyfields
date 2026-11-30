import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in with your ApplyFields account to book MeeSeva, CSC, PAN, Aadhaar and Xerox services at verified centres near you.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
