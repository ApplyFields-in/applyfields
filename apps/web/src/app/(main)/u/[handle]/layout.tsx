import type { Metadata } from 'next';
import type { PublicProfileResponse } from '@applyfields/types';
import { apiGetPublic } from '@/lib/server-api';

// The page is a client component, so its title and description live here.
export async function generateMetadata({ params }: LayoutProps<'/u/[handle]'>): Promise<Metadata> {
  const { handle } = await params;
  const p = await apiGetPublic<PublicProfileResponse>(`/users/public/${encodeURIComponent(handle)}`, 300);
  if (!p) return { title: 'Profile' };
  const about = [p.highestDegree && p.stream ? `${p.highestDegree} in ${p.stream}` : p.highestDegree, p.institution, p.district || p.stateName]
    .filter(Boolean)
    .join(' · ');
  return {
    title: `${p.fullName} (@${p.handle})`,
    alternates: { canonical: `/u/${p.handle}` },
    description: about ? `${p.fullName} on ApplyFields: ${about}.` : `${p.fullName}'s profile on ApplyFields.`,
  };
}

export default function Layout({ children }: LayoutProps<'/u/[handle]'>) {
  return children;
}
