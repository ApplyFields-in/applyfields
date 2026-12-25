import Image from 'next/image';
import Link from 'next/link';
import type { CareerCategory, InstitutionListResponse, RoadmapSummary } from '@applyfields/types';
import {
  ArrowRight,
  Briefcase,
  Code,
  Coins,
  Compass,
  Landmark,
  Plane,
  Search,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from 'lucide-react';
import { apiGetPublic } from '@/lib/server-api';
import { canonicalUrl } from '@/lib/urls';
import { STAGES, groupByField, stageRoadmaps, type StageKey } from '@/lib/stages';
import { filterTop50Colleges } from '@/lib/top-50-colleges-data';
import { RoadmapCard } from '@/components/roadmap-card';
import { CollegeTabs, type CollegeTab } from '@/components/home/college-tabs';
import { HeroPhotos } from '@/components/home/hero-photos';
import { Spotlight, type SpotlightSlide } from '@/components/home/spotlight';

export const metadata = { alternates: { canonical: canonicalUrl('/') } };

/** The API's category icon names → lucide icons. Unknown names fall back to a compass. */
const FIELD_ICONS: Record<string, LucideIcon> = { Code, Landmark, ShieldCheck, Stethoscope, Coins, Plane, Briefcase };

const SPOTLIGHT: SpotlightSlide[] = [
  {
    href: '/roadmaps/medical-doctor-mbbs',
    kicker: 'From Class 12 · Medicine',
    title: 'Become a doctor (MBBS)',
    text: 'NEET, MBBS, internship and what comes after, step by step.',
    cta: 'See the roadmap',
    photo: { src: '/home/doctor.webp', position: '50% 30%' },
  },
  {
    href: '/civil-services-officer',
    kicker: 'Civil Services & Governance',
    title: 'IAS / IPS / IFS officer',
    text: 'What the job is, the exam that leads to it and the path after.',
    cta: 'Explore the career',
    photo: { src: '/home/police.webp', position: '50% 20%' },
  },
  {
    href: '/roadmaps/civil-engineer',
    kicker: 'In college · Engineering',
    title: 'Civil Engineer',
    text: 'The degree, the skills and the first site job, step by step.',
    cta: 'See the roadmap',
    photo: { src: '/home/engineers.webp', position: '50% 40%' },
  },
  {
    href: '/roadmaps/chartered-accountant-ca',
    kicker: 'From Class 12 · Commerce',
    title: 'Chartered Accountant',
    text: 'Foundation, Intermediate and Final: about 4–5+ years after Class 12.',
    cta: 'See the roadmap',
    photo: { src: '/home/office.webp', position: '50% 40%' },
  },
];

const COLLEGE_STREAMS = [
  { key: 'top-50-engg', label: 'Engineering' },
  { key: 'medical', label: 'Medical' },
  { key: 'management', label: 'Management' },
  { key: 'pharmacy', label: 'Pharmacy' },
];

/** Up to `n` roadmaps, taking one from each field in turn so the home page shows a spread. */
function spreadRoadmaps(list: RoadmapSummary[], n: number): RoadmapSummary[] {
  const queues = groupByField(list).map(([, items]) => [...items]);
  const out: RoadmapSummary[] = [];
  while (out.length < n && queues.some((q) => q.length)) {
    for (const q of queues) if (q.length && out.length < n) out.push(q.shift()!);
  }
  return out;
}

/** Career portal home: "Where are you now?" first, then a spotlight, fields, college search and Ask AI. Live counts only. */
export default async function HomePage() {
  const [roadmaps, categories, colleges, ...streamLists] = await Promise.all([
    apiGetPublic<RoadmapSummary[]>('/career/roadmaps', 300),
    apiGetPublic<CareerCategory[]>('/career/categories', 300),
    apiGetPublic<{ total: number }>('/career/colleges?limit=1', 3600),
    ...COLLEGE_STREAMS.map((s) => apiGetPublic<InstitutionListResponse>(`/career/colleges?stream=${s.key}&limit=6`, 3600)),
  ]);
  const collegeTabs: CollegeTab[] = COLLEGE_STREAMS.map((s, i) => ({
    ...s,
    // Same fallback as /colleges: our own top-50 lists when the API is down or empty.
    colleges: (streamLists[i] as InstitutionListResponse | null)?.items?.length
      ? (streamLists[i] as InstitutionListResponse).items.slice(0, 6)
      : filterTop50Colleges('', '', '', s.key).slice(0, 6),
  })).filter((t) => t.colleges.length > 0);
  const featured = spreadRoadmaps(roadmaps ?? [], 6);
  const fields = (categories ?? []).filter((c) => (c.careers_count ?? 0) > 0);

  const stageLine = (key: StageKey) => {
    if (key === 'working' || !roadmaps?.length) return STAGES[key].sub;
    const n = stageRoadmaps(roadmaps, key).length;
    return `${STAGES[key].sub} · ${n} roadmap${n === 1 ? '' : 's'}`;
  };

  return (
    <div>
      <section className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[1.25fr_1fr] lg:px-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#082046] sm:text-4xl">Where are you now?</h1>
            <p className="mt-2 max-w-xl text-sm text-[#435775] sm:text-base">
              Pick your stage. We&apos;ll show you the careers and step-by-step roadmaps that start from there.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
              {(Object.keys(STAGES) as StageKey[]).map((key) => (
                <Link
                  key={key}
                  href={STAGES[key].path}
                  className="group flex items-center gap-3 rounded-xl border border-[#dec9a5] bg-white p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#082046] hover:shadow-md min-[480px]:flex-col min-[480px]:items-stretch"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP files in public/home */}
                  <img
                    src={STAGES[key].photo}
                    alt=""
                    className="h-16 w-20 shrink-0 rounded-lg object-cover min-[480px]:h-24 min-[480px]:w-full"
                  />
                  <span className="min-w-0 flex-1 px-1 pb-1">
                    <span className="flex items-center justify-between gap-2 text-sm font-bold text-[#082046]">
                      {STAGES[key].label}
                      <ArrowRight className="size-4 shrink-0 text-[#76562d] transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                    <span className="mt-0.5 block text-xs text-[#76562d]">{stageLine(key)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div className="hidden lg:block">
            <HeroPhotos />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <section>
          <h2 className="mb-4 text-xl font-bold text-[#082046]">Career spotlight</h2>
          <Spotlight slides={SPOTLIGHT} />
        </section>

        {featured.length > 0 && (
          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#082046]">Career roadmaps</h2>
                <p className="mt-1 max-w-xl text-sm text-[#435775]">
                  Each roadmap walks one career from where you are today to the first job: the stream, the exams, the degree and the skills, in order.
                </p>
              </div>
              <Link href="/roadmaps" className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#082046] px-5 text-sm font-semibold text-[#082046] transition hover:bg-[#082046] hover:text-white">
                View all {roadmaps?.length ?? ''} roadmaps <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((r) => (
                <RoadmapCard key={r.slug} roadmap={r} />
              ))}
            </div>
          </section>
        )}

        {fields.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-bold text-[#082046]">Browse by field</h2>
            <div className="flex flex-wrap gap-2">
              {fields.map((field) => {
                const Icon = FIELD_ICONS[field.icon ?? ''] ?? Compass;
                return (
                  <Link
                    key={field.slug}
                    href={`/explore?category=${encodeURIComponent(field.slug)}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dec9a5] bg-white px-4 text-sm font-semibold text-[#082046] shadow-sm transition hover:border-[#082046]"
                  >
                    <Icon className="size-4 text-[#76562d]" aria-hidden="true" />
                    {field.name}
                    <span className="text-xs font-medium text-[#76562d]">{field.careers_count}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-xl font-bold text-[#082046]">Colleges</h2>
          <p className="mt-1 mb-4 max-w-xl text-sm text-[#435775]">A few well-ranked colleges in each stream. Search by name, city or course, or open the full list.</p>
          <form action="/colleges" method="GET" role="search" className="flex flex-col gap-2 rounded-xl border border-[#dec9a5] bg-white p-3 shadow-sm sm:flex-row">
            <label className="relative flex-1">
              <span className="sr-only">College name, city or course</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#76562d]" aria-hidden="true" />
              <input
                type="search"
                name="q"
                placeholder={
                  colleges?.total
                    ? `Search ${colleges.total.toLocaleString('en-IN')} colleges by name, city or course`
                    : 'Search colleges by name, city or course'
                }
                className="h-11 w-full rounded-lg border border-[#dec9a5] bg-[#f8f5ef] pr-3 pl-9 text-sm text-[#082046] placeholder:text-[#536780]/70 focus:border-[#082046] focus:bg-white focus:outline-none"
              />
            </label>
            <button type="submit" className="h-11 rounded-lg bg-[#082046] px-6 text-sm font-semibold text-white transition hover:bg-[#0c2e63]">
              Search
            </button>
          </form>
          {collegeTabs.length > 0 && (
            <div className="mt-5">
              <CollegeTabs tabs={collegeTabs} />
            </div>
          )}
        </section>

        <section className="flex flex-col items-start gap-4 rounded-xl border border-[#dec9a5] bg-[#f8f5ef] p-5 sm:flex-row sm:items-center">
          <Image src="/home/mascot.png" alt="" width={64} height={64} className="size-16 rounded-xl" />
          <div className="flex-1">
            <h2 className="text-lg font-extrabold text-[#082046]">Not sure yet? Ask our AI guide</h2>
            <p className="mt-0.5 text-sm text-[#435775]">Ask anything about a career, a course or an exam.</p>
          </div>
          <Link href="/guidance" className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[#082046] px-5 text-sm font-semibold text-white transition hover:bg-[#0c2e63]">
            Ask AI <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
