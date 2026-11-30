import type { RoadmapDetail } from '@applyfields/types';
import { apiGetAsUser } from '@/lib/server-api';
import { RoadmapClient } from './roadmap-client';

/** Roadmap detail — rendered on the server; signed in, it includes the user's ticked steps. */
export default async function Page({ params }: PageProps<'/career/roadmaps/[slug]'>) {
  const { slug } = await params;
  const roadmap = await apiGetAsUser<RoadmapDetail>(`/career/roadmaps/${encodeURIComponent(slug)}`);
  return <RoadmapClient key={slug} slug={slug} roadmap={roadmap} />;
}
