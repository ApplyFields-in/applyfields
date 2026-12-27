import Link from 'next/link';
import type { RoadmapDetail, RoadmapSummary } from '@applyfields/types';
import { ArrowRight, Building2 } from 'lucide-react';
import { RoadmapCard, fieldLook } from '@/components/roadmap-card';
import { apiGetPublic } from '@/lib/server-api';
import { STAGES, firstStepTitle, groupByField, stageRoadmaps, type StageKey } from '@/lib/stages';

const fieldId = (name: string) => `field-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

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
      <section className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto grid max-w-[1360px] items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1fr_340px] lg:px-8">
          <div>
            <nav aria-label="Stages" className="mb-5 inline-flex rounded-full border border-[#e3cfa9] bg-white/70 p-1">
              {(Object.keys(STAGES) as StageKey[]).map((key) => (
                <Link
                  key={key}
                  href={STAGES[key].path}
                  aria-current={key === stage ? 'page' : undefined}
                  className={`inline-flex min-h-8 items-center rounded-full px-3.5 text-xs font-semibold transition sm:px-4 ${
                    key === stage ? 'bg-[#082046] text-white shadow-sm' : 'text-[#435775] hover:text-[#082046]'
                  }`}
                >
                  {STAGES[key].label}
                </Link>
              ))}
            </nav>
            <h1 className="max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-[#082046] sm:text-4xl">{info.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#435775] sm:text-base">{info.intro}</p>
            {cards.length > 0 && (
              <p className="mt-4 text-sm text-[#76562d]">
                <strong className="text-[#082046]">{cards.length}</strong> roadmap{cards.length === 1 ? '' : 's'} across{' '}
                <strong className="text-[#082046]">{groups.length}</strong> field{groups.length === 1 ? '' : 's'}. Star the ones you like to come back to them.
              </p>
            )}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files in public/home */}
          <img src={info.photo} alt="" className="hidden h-52 w-full rotate-1 rounded-2xl border-4 border-white object-cover shadow-[0_18px_40px_-20px_rgba(8,32,70,0.45)] lg:block" />
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-10 px-4 py-8 sm:px-6 lg:px-8">
        {cards.length === 0 ? (
          <p className="rounded-xl border border-[#dec9a5] bg-white p-6 text-sm text-[#435775]">
            We couldn&apos;t load the roadmaps right now. Please try again in a minute, or{' '}
            <Link href="/roadmaps" className="font-semibold text-[#082046] underline">see all roadmaps</Link>.
          </p>
        ) : (
          <>
            {groups.length > 1 && (
              <nav aria-label="Jump to a field" className="-mt-2 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                {groups.map(([field, items]) => {
                  const { Icon, ink } = fieldLook(field);
                  return (
                    <a
                      key={field}
                      href={`#${fieldId(field)}`}
                      className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full border border-[#e8dcc6] bg-white px-3.5 text-xs font-semibold text-[#243b5b] transition hover:border-[#082046]"
                    >
                      <Icon className="size-3.5" style={{ color: ink }} aria-hidden="true" />
                      {field}
                      <span className="text-[#9a7b4f]">{items.length}</span>
                    </a>
                  );
                })}
              </nav>
            )}
            {groups.map(([field, items]) => (
              <section key={field} id={fieldId(field)} className="scroll-mt-36">
                <h2 className="mb-3 flex items-baseline gap-2 text-lg font-bold text-[#082046]">
                  {field} <span className="text-sm font-medium text-[#9a7b4f]">{items.length}</span>
                </h2>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((r) => (
                    <RoadmapCard key={r.slug} roadmap={r} step={r.step} stepLabel={stage === 'working' ? 'Your first job' : 'First step'} />
                  ))}
                </div>
              </section>
            ))}
          </>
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
