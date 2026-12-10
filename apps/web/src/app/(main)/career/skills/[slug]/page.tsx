import { canonicalUrl } from '@/lib/sites';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SKILL_GUIDES, getSkillGuide } from '@/lib/skill-guides';
import { SkillGuideClient } from './skill-guide-client';

export function generateStaticParams() {
  return SKILL_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getSkillGuide(slug);
  if (!guide) {
    return { title: 'Skill Guide Not Found' };
  }
  return {
    title: `${guide.name} — Topics, Examples & Career Guide | ApplyFields`,
    description: guide.short_description,
    alternates: { canonical: canonicalUrl(`/career/skills/${guide.slug}`) },
  };
}

export default async function SkillGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getSkillGuide(slug);
  if (!guide) notFound();

  return <SkillGuideClient guide={guide} />;
}
