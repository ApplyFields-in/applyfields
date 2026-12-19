import type { Metadata } from 'next';
import { getPartnerBySlug } from '@/lib/api';
import { VIZAG_SAMPLE_CENTRES } from '@/lib/sample-centres';

// The page is a client component, so its title and description live here.
export async function generateMetadata({ params }: LayoutProps<'/partner/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const sample = VIZAG_SAMPLE_CENTRES.find((c) => c.slug === slug);
  if (sample) return { title: sample.name, robots: { index: false } };
  const p = (await getPartnerBySlug(slug)).data;
  if (!p) return { title: 'Service Centre' };
  const place = [p.city, p.district].filter(Boolean).join(', ');
  return {
    title: place ? `${p.business_name}, ${place}` : p.business_name,
    description: `Book services at ${p.business_name}${place ? ` in ${place}` : ''} on ApplyFields: pick a time slot, share documents safely and skip the queue.`,
    alternates: { canonical: `/partner/${slug}` },
  };
}

export default function Layout({ children }: LayoutProps<'/partner/[slug]'>) {
  return children;
}
