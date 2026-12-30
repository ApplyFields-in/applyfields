import { canonicalUrl } from '@/lib/urls';
import type { Metadata } from 'next';
import type { RoadmapDetail } from '@applyfields/types';
import { apiGetPublic } from '@/lib/server-api';
import { fitDescription, fitTitle } from '@applyfields/types/src/seo';

// The page is a client component, so its title and description live here.
export async function generateMetadata({ params }: LayoutProps<'/roadmaps/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const roadmap = await apiGetPublic<RoadmapDetail>(`/career/roadmaps/${encodeURIComponent(slug)}`, 60);
  if (!roadmap) return { title: 'Career Roadmap' };
  return {
    // Most names already end in "Roadmap".
    title: /roadmap/i.test(roadmap.title) ? roadmap.title : fitTitle(roadmap.title, 'Career Roadmap', 'ApplyFields Career'),
    description: fitDescription(
      roadmap.description ||
        `Step-by-step roadmap for ${roadmap.career_title || roadmap.title}: what to study, which exams to take and the skills to build.`,
    ),
    alternates: { canonical: canonicalUrl(`/roadmaps/${slug}`) },
  };
}

export default function Layout({ children }: LayoutProps<'/roadmaps/[slug]'>) {
  return children;
}
