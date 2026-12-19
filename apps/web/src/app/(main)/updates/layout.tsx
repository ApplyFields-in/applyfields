import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/updates' },
  title: 'Latest Updates - Results, Admit Cards & Answer Keys',
  description: 'Latest government job, exam and scholarship updates: results, admit cards, answer keys and date changes from official sources.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
