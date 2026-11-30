import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Register Your Institution',
  description: 'List your college or university on ApplyFields and reach students looking for courses and admissions.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
