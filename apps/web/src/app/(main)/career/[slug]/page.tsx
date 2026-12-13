import { canonicalUrl } from '@/lib/sites';
import type { CareerDetail } from '@applyfields/types';
import type { LearningResource } from '@applyfields/types';
import { ArrowUpRight, CheckCircle2, ChevronRight, Clock, Home, MessageCircle, Route, XCircle } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { apiGet } from '@/lib/api';
import { findSkillGuideSlug } from '@/lib/skill-guides';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const career = await apiGet<CareerDetail>(`/career/${slug}`);
  if (!career) return { title: 'Career Not Found' };
  return {
    title: `${career.title} — Career Pathway & Learning Resources`,
    alternates: { canonical: canonicalUrl(`/career/${slug}`) },
    description: career.summary,
  };
}

export default async function CareerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const career = await apiGet<CareerDetail>(`/career/${slug}`);
  if (!career) notFound();

  // Group learning resources by type (platforms, books, videos)
  const platforms = career.learning_resources.filter((r) => r.type === 'platform');
  const books = career.learning_resources.filter((r) => r.type === 'book');
  const videos = career.learning_resources.filter((r) => r.type === 'video');

  const plural = (n: number, word: string, none: string) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : none);
  const box = 'rounded-md border border-[#dec9a5] bg-[#ffffff] p-5 sm:p-6';
  const sub = 'text-xs font-semibold text-[#76562d]';
  const facts: [string, string][] = [
    ['Salary', career.salary_text || 'Varies by employer'],
    ['Education to start', career.education_required],
    ['Steps to get there', plural(career.pathway_steps.length, 'step', 'Not published yet')],
    ['Learning resources', plural(career.learning_resources.length, 'resource', 'None listed yet')],
  ];
  const skillChip = (name: string) => {
    const guide = findSkillGuideSlug(name);
    const cls = 'rounded border border-[#ebdcc0] bg-[#f8f5ef] px-2 py-1 text-xs text-[#243b5b]';
    return guide ? (
      <Link key={name} href={`/career/skills/${guide}`} className={`${cls} hover:border-[#76562d] hover:text-[#082046]`}>
        {name} <span aria-hidden="true">→</span>
      </Link>
    ) : (
      <span key={name} className={cls}>{name}</span>
    );
  };
  const resourceGroup = (title: string, items: LearningResource[], linkText: string) =>
    items.length > 0 && (
      <div className="space-y-3">
        <h3 className={sub}>{title}</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((r, idx) => (
            <div key={idx} className="flex flex-col justify-between rounded-md border border-[#ebdcc0] bg-[#f8f5ef] p-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-sm font-semibold leading-snug text-[#082046]">{r.title}</h4>
                  {r.is_free && <span className="shrink-0 text-xs font-semibold text-[#76562d]">Free</span>}
                </div>
                {r.provider_or_author && <p className="mt-1 text-xs text-[#536780]">{r.provider_or_author}</p>}
                {r.description && <p className="mt-2 text-xs leading-relaxed text-[#435775]">{r.description}</p>}
              </div>
              {r.url && (
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#0e7bf4] hover:underline">
                  {linkText} <ArrowUpRight className="size-3" aria-hidden="true" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    );

  return (
    <div>
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-8 pb-6 sm:pt-10 sm:pb-7 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-xs text-[#536780]">
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#082046]"><Home className="size-3.5" aria-hidden="true" /> Home</Link>
            <ChevronRight className="size-3" aria-hidden="true" />
            <Link href="/career" className="hover:text-[#082046]">Careers</Link>
            <ChevronRight className="size-3" aria-hidden="true" />
            <span className="font-semibold text-[#082046]">{career.title}</span>
          </nav>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded border border-[#dec9a5] bg-[#f8f5ef] px-2 py-0.5 font-medium text-[#76562d]">{career.category_name}</span>
                {career.outlook_text && <span className="text-[#536780]">{career.outlook_text}</span>}
              </p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">{career.title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#435775]">{career.summary}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link href={`/career/roadmaps?career=${encodeURIComponent(career.slug)}`} className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#082046] px-4 text-sm font-semibold text-[#ffffff] hover:bg-[#0c2e63]">
                <Route className="size-4" aria-hidden="true" /> Career roadmap
              </Link>
              <Link href="/career/guidance" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#dec9a5] bg-[#f8f5ef] px-4 text-sm font-semibold text-[#082046] hover:bg-[#ffffff]">
                <MessageCircle className="size-4 text-[#76562d]" aria-hidden="true" /> Ask about this career
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-md border border-[#dec9a5] bg-[#ffffff] p-4">
                <dt className="text-xs text-[#536780]">{label}</dt>
                <dd className="mt-1 text-sm font-semibold text-[#082046]">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="bg-[#F2F1ED]">
        <div className="mx-auto grid max-w-[1360px] gap-6 px-4 py-6 pb-12 sm:px-6 lg:grid-cols-3 lg:px-8">
          <div className="space-y-6 lg:col-span-2">
            {career.what_it_involves && (
              <section className={box}>
                <h2 className="text-lg font-bold text-[#082046]">What the work involves</h2>
                <p className="mt-3 text-sm leading-relaxed text-[#334a69]">{career.what_it_involves}</p>
                {career.learning_areas.length > 0 && (
                  <div className="mt-5 space-y-2 border-t border-[#ebdcc0] pt-4">
                    <h3 className={sub}>Main things you will learn</h3>
                    <div className="flex flex-wrap gap-1.5">{career.learning_areas.map(skillChip)}</div>
                  </div>
                )}
              </section>
            )}

            {career.pathway_steps.length > 0 && (
              <section id="pathway-steps" className={`${box} scroll-mt-6`}>
                <h2 className="text-lg font-bold text-[#082046]">How to get there</h2>
                <p className="mt-1 text-sm text-[#536780]">From school to your first role, step by step.</p>
                <ol className="mt-5 space-y-5 border-l border-[#dec9a5] pl-6">
                  {career.pathway_steps.map((st, i) => (
                    <li key={st.step || i} className="relative">
                      <span className="absolute -left-[37px] grid size-6 place-items-center rounded-full border border-[#dec9a5] bg-[#ffffff] text-xs font-bold text-[#082046]">
                        {st.step || i + 1}
                      </span>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#082046]">{st.title}</h3>
                        {st.duration && (
                          <span className="inline-flex items-center gap-1 text-xs text-[#76562d]"><Clock className="size-3" aria-hidden="true" /> {st.duration}</span>
                        )}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-[#536780]">{st.description}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {career.learning_resources.length > 0 && (
              <section className={`${box} space-y-6`}>
                <div>
                  <h2 className="text-lg font-bold text-[#082046]">Where to learn</h2>
                  <p className="mt-1 text-sm text-[#536780]">Videos, books and platforms picked for this career.</p>
                </div>
                {resourceGroup('Videos and channels', videos, 'Watch')}
                {resourceGroup('Books', books, 'Book details')}
                {resourceGroup('Platforms and portals', platforms, 'Open')}
              </section>
            )}
          </div>

          <aside className="space-y-6">
            {career.skills.length > 0 && (
              <section className={box}>
                <h2 className="text-base font-bold text-[#082046]">Skills you need</h2>
                <p className="mt-1 text-xs text-[#536780]">Skills with an arrow have a study guide.</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{career.skills.map(skillChip)}</div>
              </section>
            )}

            {(career.pros.length > 0 || career.cons.length > 0) && (
              <section className={`${box} space-y-4`}>
                <h2 className="text-base font-bold text-[#082046]">The good and the hard parts</h2>
                {career.pros.length > 0 && (
                  <div>
                    <h3 className={sub}>What people like</h3>
                    <ul className="mt-2 space-y-1.5">
                      {career.pros.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-[#334a69]">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#2f7d4f]" aria-hidden="true" /> <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {career.cons.length > 0 && (
                  <div className="border-t border-[#ebdcc0] pt-3">
                    <h3 className={sub}>Challenges</h3>
                    <ul className="mt-2 space-y-1.5">
                      {career.cons.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-[#334a69]">
                          <XCircle className="mt-0.5 size-4 shrink-0 text-[#a0522d]" aria-hidden="true" /> <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {career.linked_opportunities.length > 0 && (
              <section className={box}>
                <h2 className="text-base font-bold text-[#082046]">Exams, jobs and scholarships</h2>
                <p className="mt-1 text-xs text-[#536780]">Open opportunities linked to this career.</p>
                <ul className="mt-3 divide-y divide-[#ebdcc0]">
                  {career.linked_opportunities.map((opp, idx) => (
                    <li key={idx}>
                      <Link href={opp.url} className="flex items-center justify-between gap-3 py-2.5 text-sm text-[#082046] hover:text-[#0e7bf4]">
                        <span>
                          <span className="block font-medium">{opp.title}</span>
                          <span className="text-xs capitalize text-[#536780]">{opp.type.replace(/_/g, ' ')}</span>
                        </span>
                        <ArrowUpRight className="size-4 shrink-0 text-[#76562d]" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
