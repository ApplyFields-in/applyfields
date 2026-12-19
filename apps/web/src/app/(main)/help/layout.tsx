import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/help' },
  title: 'Help & Support',
  description: 'Answers to common questions about ApplyFields, and a contact form to reach our support team.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
