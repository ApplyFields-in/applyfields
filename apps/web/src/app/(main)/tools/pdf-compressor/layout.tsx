import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/tools/pdf-compressor' },
  title: 'Scanned PDF Compressor',
  description:
    'Shrink a scanned certificate, marksheet or ID PDF under 200 KB, 300 KB, 500 KB or 1 MB for an application form. Free, and your file never leaves your device.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
