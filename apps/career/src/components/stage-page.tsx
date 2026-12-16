import Link from 'next/link';
import type { RoadmapDetail, RoadmapSummary } from '@applyfields/types';
import { ArrowRight, Building2, Clock } from 'lucide-react';
import { apiGetPublic } from '@/lib/server-api';
import { STAGES, firstStepTitle, groupByField, stageRoadmaps, type StageKey } from '@/lib/stages';

/** /school, /college, /working: the stage's roadmaps grouped by field, each with its first step in that stage. */
export async function StagePage({ stage }: { stage: StageKey }) {
  const info = STAGES[stage];
  const all = await apiGetPublic<RoadmapSummary[]>('/career/roadmaps', 300);
  const inStage = stageRoadmaps(all ?? [], stage);
  // ponytail: one detail request per roadmap (35 today), cached an hour; add a steps-by-stage API if this grows past ~100.
  const details = await Promise.all(
    inStage.map((r) => apiGetPublic<RoadmapDetail>(`/career/roadmaps/${encodeURIComponent(r.slug)}`, 3600)),
  );
  const cards = inStage
    .map((r, i) => ({ ...r, step: firstStepTitle(details[i], stage) }))
    // The working page is built from first-job steps, so a roadmap without one has nothing to show there.
    .filter((r) => stage !== 'working' || r.step);
  const groups = groupByField(cards);

  return (
    <div>
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <nav aria-label="Stages" className="mb-4 flex flex-wrap gap-2">
            {(Object.keys(STAGES) as StageKey[]).map((key) => (
              <Link
                key={key}
                href={STAGES[key].path}
                aria-current={key === stage ? 'page' : undefined}
                className={`inline-flex min-h-9 items-center rounded-full border px-4 text-xs font-semibold transition ${
                  key === stage ? 'border-[#082046] bg-[#082046] text-white' : 'border-[#dec9a5] bg-white text-[#243b5b] hover:border-[#082046]'
                }`}
              >
                {STAGES[key].label}
              </Link>
            ))}
          </nav>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#082046] sm:text-3xl">{info.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#435775]">{info.intro}</p>
          {cards.length > 0 && (
            <p className="mt-3 text-xs font-semibold text-[#76562d]">
              {cards.length} roadmap{cards.length === 1 ? '' : 's'} in {groups.length} field{groups.length === 1 ? '' : 's'}
            </p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {cards.length === 0 ? (
          <p className="rounded-xl border border-[#dec9a5] bg-white p-6 text-sm text-[#435775]">
            We couldn&apos;t load the roadmaps right now. Please try again in a minute, or{' '}
            <Link href="/roadmaps" className="font-semibold text-[#082046] underline">see all roadmaps</Link>.
          </p>
        ) : (
          groups.map(([field, items]) => (
            <section key={field}>
              <h2 className="mb-3 text-base font-bold text-[#082046]">
                {field} <span className="text-sm font-medium text-[#76562d]">{items.length}</span>
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/roadmaps/${r.slug}`}
                    className="group flex flex-col rounded-xl border border-[#dec9a5] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#082046] hover:shadow-md"
                  >
                    <span className="text-sm font-bold text-[#082046] group-hover:text-[#0e7bf4]">{r.career_title || r.title}</span>
                    {r.step && (
                      <span className="mt-2 text-xs text-[#435775]">
                        <span className="font-semibold text-[#76562d]">{stage === 'working' ? 'First job: ' : 'First step: '}</span>
                        {r.step}
                      </span>
                    )}
                    {stage !== 'working' && r.estimated_duration_text && (
                      <span className="mt-2 flex items-start gap-1.5 text-xs text-[#536780]">
                        <Clock className="mt-px size-3.5 shrink-0 text-[#76562d]" aria-hidden="true" />
                        <span className="line-clamp-2">{r.estimated_duration_text}</span>
                      </span>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-bold text-[#082046]">
                      Open roadmap <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))
        )}

        {stage !== 'working' && (
          <Link
            href="/colleges"
            className="flex items-center gap-3 rounded-xl border border-[#dec9a5] bg-[#f8f5ef] p-4 text-sm font-semibold text-[#082046] transition hover:border-[#082046]"
          >
            <Building2 className="size-5 text-[#0e7bf4]" aria-hidden="true" />
            <span className="flex-1">Find colleges for your path</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
