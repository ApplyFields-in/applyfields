import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  alternates: { canonical: '/tools/photo-resizer' },
  title: 'Photo & Signature Resizer',
  description:
    'Resize your photo, signature or thumb impression to the exact KB and pixel size an application form asks for. Free, and your file never leaves your device.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
