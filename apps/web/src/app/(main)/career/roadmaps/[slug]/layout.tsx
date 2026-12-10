import { canonicalUrl } from '@/lib/sites';
import type { Metadata } from 'next';
import type { RoadmapDetail } from '@applyfields/types';
import { apiGetPublic } from '@/lib/server-api';

// The page is a client component, so its title and description live here.
export async function generateMetadata({ params }: LayoutProps<'/career/roadmaps/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const roadmap = await apiGetPublic<RoadmapDetail>(`/career/roadmaps/${encodeURIComponent(slug)}`, 60);
  if (!roadmap) return { title: 'Career Roadmap' };
  return {
    title: `${roadmap.title} - Career Roadmap`,
    description:
      roadmap.description ||
      `Step-by-step roadmap for ${roadmap.career_title || roadmap.title}: what to study, which exams to take and the skills to build.`,
    alternates: { canonical: canonicalUrl(`/career/roadmaps/${slug}`) },
  };
}

export default function Layout({ children }: LayoutProps<'/career/roadmaps/[slug]'>) {
  return children;
}
