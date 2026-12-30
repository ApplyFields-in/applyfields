import { canonicalUrl } from '@/lib/urls';
import type { CareerDetail } from '@applyfields/types';
import { ArrowUpRight, ChevronRight, Home, MessageCircle, Route } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { CareerTabs, type CareerTabId } from '@/components/career-tabs';
import { apiGetItem } from '@/lib/api';
import { fitDescription, fitTitle } from '@applyfields/types/src/seo';
import { findSkillGuideSlug } from '@/lib/skill-guides';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const career = await apiGetItem<CareerDetail>(`/career/${slug}`);
  if (!career) return { title: 'Career Not Found' };
  return {
    title: fitTitle(career.title, 'Career Path, Salary & Skills', 'ApplyFields Career'),
    alternates: { canonical: canonicalUrl(`/${slug}`) },
    description: career.summary ? fitDescription(career.summary) : undefined,
  };
}

type Faq = { q: string; a: ReactNode };

const RESOURCE_ORDER = ['video', 'course', 'book', 'platform'] as const;

const card = 'scroll-mt-24 rounded-2xl border border-[#f0e3cb] bg-white p-6 shadow-[0_1px_2px_rgba(118,86,45,0.06)] sm:p-7';
const h2 = 'text-xl font-extrabold tracking-tight text-[#082046] sm:text-[22px]';
const lead = 'mt-1 text-[15px] text-[#3d4f66]';
const pill = 'rounded-lg border border-[#f1e4cc] bg-[#FBF3E4] text-[#1f2f45] shadow-[0_1px_1px_rgba(118,86,45,0.08)]';

export default async function CareerDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const career = await apiGetItem<CareerDetail>(`/career/${slug}`);
  if (!career) notFound();

  const resources = [...career.learning_resources].sort(
    (a, b) => RESOURCE_ORDER.indexOf(a.type) - RESOURCE_ORDER.indexOf(b.type),
  );
  const plural = (n: number, word: string, none: string) => (n ? `${n} ${word}${n === 1 ? '' : 's'}` : none);
  const facts: [string, string][] = [
    ['Salary', career.salary_text || 'Varies by employer'],
    ['Education to start', career.education_required],
    ['Steps to get there', plural(career.pathway_steps.length, 'step', 'Not published yet')],
    ['Learning resources', plural(career.learning_resources.length, 'resource', 'None listed yet')],
  ];
  const skillChip = (name: string) => {
    const guide = findSkillGuideSlug(name);
    const cls = `${pill} px-3.5 py-1.5 text-sm font-medium`;
    return guide ? (
      <Link key={name} href={`/skills/${guide}`} className={`${cls} hover:border-[#dec9a5] hover:bg-[#F8EBD1]`}>
        {name} <span aria-hidden="true">→</span>
      </Link>
    ) : (
      <span key={name} className={cls}>{name}</span>
    );
  };

  // Pros and challenges side by side, one pair per row.
  const fitColumns = (
    [
      ['What people like', career.pros],
      ['Challenges', career.cons],
    ] as const
  ).filter(([, items]) => items.length > 0);
  const fitRows = Math.max(0, ...fitColumns.map(([, items]) => items.length));

  // FAQs answered only from this career's own fields; a question without data is left out.
  const free = resources.filter((r) => r.is_free);
  const faqs = ([
    career.salary_text && { q: `How much does a ${career.title} earn in India?`, a: career.salary_text },
    career.education_required && { q: `What should I study to become a ${career.title}?`, a: career.education_required },
    career.pathway_steps.length > 0 && {
      q: 'What are the steps to get there?',
      a: (
        <ol className="list-decimal space-y-1 pl-5">
          {career.pathway_steps.map((st, i) => (
            <li key={st.step || i}>
              {st.title}
              {st.duration ? ` (${st.duration})` : ''}
            </li>
          ))}
        </ol>
      ),
    },
    free.length > 0 && {
      q: 'Where can I learn for free?',
      a: `${free.map((r) => (r.provider_or_author ? `${r.title} (${r.provider_or_author})` : r.title)).join(', ')}.`,
    },
    career.outlook_text && { q: 'Is this career in demand?', a: career.outlook_text },
  ] as (Faq | false | null | '')[]).filter((f): f is Faq => Boolean(f));

  const tabs: CareerTabId[] = [
    'overview',
    ...(career.pathway_steps.length ? (['roadmap'] as const) : []),
    ...(career.skills.length ? (['skills'] as const) : []),
    ...(resources.length ? (['resources'] as const) : []),
    ...(career.linked_opportunities.length ? (['opportunities'] as const) : []),
    ...(faqs.length ? (['faqs'] as const) : []),
  ];

  return (
    <div>
      <section className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-6 pb-7 sm:px-6 sm:pt-8 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#082046]">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:underline"><Home className="size-4" aria-hidden="true" /> Home</Link>
            <ChevronRight className="size-3.5 text-[#536780]" aria-hidden="true" />
            <Link href="/explore" className="hover:underline">Careers</Link>
            <ChevronRight className="size-3.5 text-[#536780]" aria-hidden="true" />
            <span className="font-semibold">{career.title}</span>
          </nav>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
            <span className="rounded-lg border border-[#ead9bc] bg-[#FBF3E4] px-2.5 py-1 font-medium text-[#493825]">{career.category_name}</span>
            {career.outlook_text && <span className="text-[#3d4f66]">{career.outlook_text}</span>}
          </p>

          <div className="!mt-3 flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
            <div className="min-w-0">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#082046] sm:text-[40px] sm:leading-tight">{career.title}</h1>
              <p className="mt-2 max-w-4xl text-[15px] leading-relaxed text-[#2c3e57]">{career.summary}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link href={`/roadmaps?career=${encodeURIComponent(career.slug)}`} className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#082046] px-5 text-[15px] font-semibold text-white hover:bg-[#0c2e63]">
                <Route className="size-5" aria-hidden="true" /> Career Roadmap
              </Link>
              <a href="#ask" className="inline-flex h-12 items-center gap-2.5 rounded-lg border border-[#ead9bc] bg-white px-5 text-[15px] font-semibold text-[#082046] hover:bg-[#FBF3E4]">
                <MessageCircle className="size-5" aria-hidden="true" /> Ask about this career
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-[1.55fr_1.4fr_1fr_1.05fr]">
            {facts.map(([label, value]) => (
              <div key={label} className="rounded-xl border border-[#f0e3cb] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(118,86,45,0.06)]">
                <dt className="text-[13px] text-[#3d4f66]">{label}</dt>
                <dd className={`mt-1 font-bold text-[#082046] ${value.length > 70 ? 'text-sm' : value.length > 16 ? 'text-[15px]' : 'text-lg'}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="bg-[#FBF8F2]">
        <CareerTabs ids={tabs} />

        <div className="mx-auto grid max-w-[1360px] gap-5 px-4 py-6 pb-12 sm:px-6 lg:grid-cols-[1.6fr_1fr] lg:px-8">
          <div className="space-y-5">
            <section id="overview" className={card}>
              <h2 className={h2}>What the work involves</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-[#2c3e57]">{career.what_it_involves || career.summary}</p>
              {career.learning_areas.length > 0 && (
                <div className="mt-5 border-t border-[#f5ead7] pt-5">
                  <h3 className="text-lg font-extrabold text-[#082046]">Main things you will learn</h3>
                  <div className="mt-3 flex flex-wrap gap-2.5">{career.learning_areas.map(skillChip)}</div>
                </div>
              )}
            </section>

            {career.pathway_steps.length > 0 && (
              <section id="roadmap" className={card}>
                <h2 className={h2}>How to get there</h2>
                <p className={lead}>From school to your first role, step by step.</p>
                <ol className="mt-5 space-y-1">
                  {career.pathway_steps.map((st, i) => (
                    <li key={st.step || i} className="grid grid-cols-[2.25rem_1fr] gap-x-4 sm:grid-cols-[2.25rem_1fr_auto]">
                      <span className="flex flex-col items-center">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F8EBD1] text-sm font-bold text-[#082046]">
                          {st.step || i + 1}
                        </span>
                        <span className="w-0.5 flex-1 bg-[#E4C89F]" aria-hidden="true" />
                      </span>
                      <div className="pb-5">
                        <h3 className="pt-1.5 text-[15px] font-bold text-[#082046]">{st.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-[#3d4f66]">{st.description}</p>
                        {st.duration && (
                          <span className={`${pill} mt-2 inline-block rounded-full px-3.5 py-1 text-sm font-semibold sm:hidden`}>{st.duration}</span>
                        )}
                      </div>
                      {st.duration && (
                        <span className={`${pill} hidden self-start whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold sm:block`}>{st.duration}</span>
                      )}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {resources.length > 0 && (
              <section id="resources" className={card}>
                <h2 className={h2}>Where to learn</h2>
                <p className={lead}>Videos, books and platforms picked for this career.</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {resources.map((r, idx) => {
                    const body = (
                      <>
                        <span className="flex items-start justify-between gap-3">
                          <span className="min-w-0">
                            <span className="block text-[15px] font-bold text-[#082046]">{r.title}</span>
                            {r.provider_or_author && <span className="mt-0.5 block text-[13px] text-[#3d4f66]">{r.provider_or_author}</span>}
                          </span>
                          {r.is_free && <span className="shrink-0 rounded-lg bg-[#F8EBD1] px-2.5 py-1 text-sm font-semibold text-[#291d0e]">Free</span>}
                        </span>
                        {r.description && <span className="mt-2 block text-xs leading-relaxed text-[#536780]">{r.description}</span>}
                      </>
                    );
                    const box = 'block h-full rounded-xl border border-[#f3e8d6] bg-[#FCF9F3] p-4';
                    return (
                      <li key={idx}>
                        {r.url ? (
                          <a href={r.url} target="_blank" rel="noopener noreferrer" className={`${box} transition hover:border-[#dec9a5] hover:bg-white`}>
                            {body}
                            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0e7bf4]">
                              Open <ArrowUpRight className="size-3" aria-hidden="true" />
                            </span>
                          </a>
                        ) : (
                          <div className={box}>{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>

          <aside className="space-y-5">
            {career.skills.length > 0 && (
              <section id="skills" className={card}>
                <h2 className={h2}>Skills you need</h2>
                <p className={lead}>Skills with an arrow have a study guide.</p>
                <div className="mt-4 flex flex-wrap gap-2.5">{career.skills.map(skillChip)}</div>
              </section>
            )}

            {fitRows > 0 && (
              <section className={card}>
                <h2 className={h2}>The good fit and the hard parts</h2>
                <table className="mt-4 w-full border-separate border-spacing-0 text-left text-sm">
                  <thead>
                    <tr>
                      {fitColumns.map(([title], c) => (
                        <th
                          key={title}
                          scope="col"
                          className={`bg-[#F8EBD3] px-2 py-2.5 font-bold text-[#082046] ${c === 0 ? 'rounded-l-lg' : ''} ${c === fitColumns.length - 1 ? 'rounded-r-lg' : ''}`}
                        >
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Array.from({ length: fitRows }, (_, r) => (
                      <tr key={r} className="even:bg-[#FCF8F1]">
                        {fitColumns.map(([title, items]) => (
                          <td key={title} className="px-2 py-2 align-top text-[#2c3e57]">{items[r] ?? ''}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}

            {career.linked_opportunities.length > 0 && (
              <section id="opportunities" className={card}>
                <h2 className={h2}>Exams, Jobs and scholarships</h2>
                <p className={lead}>Open opportunities linked to this career.</p>
                <ul className="mt-4 space-y-2.5">
                  {career.linked_opportunities.map((opp, idx) => (
                    <li key={idx}>
                      <Link
                        href={opp.url}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#f5ead7] bg-[#FBF6EC] px-4 py-3 text-[15px] font-medium text-[#082046] transition hover:border-[#dec9a5] hover:bg-[#F8EBD1]"
                      >
                        <span>{opp.title}</span>
                        <ChevronRight className="size-5 shrink-0 text-[#2c3e57]" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          {faqs.length > 0 && (
            <section id="faqs" className={`${card} lg:col-span-2`}>
              <h2 className={h2}>FAQs</h2>
              <div className="mt-3 divide-y divide-[#f5ead7]">
                {faqs.map(({ q, a }) => (
                  <details key={q} className="group py-3">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[15px] font-bold text-[#082046]">
                      {q}
                      <ChevronRight className="size-5 shrink-0 text-[#2c3e57] transition-transform group-open:rotate-90" aria-hidden="true" />
                    </summary>
                    <div className="mt-2 text-sm leading-relaxed text-[#2c3e57]">{a}</div>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
