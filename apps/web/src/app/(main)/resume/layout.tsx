import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Resume Maker for Freshers & Job Applications',
  description: 'Make a resume online: pick a template, fill in your details and download it as a PDF.',
  alternates: { canonical: '/resume' },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
