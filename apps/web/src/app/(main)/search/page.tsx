import type { SearchResponse, SearchResult, SearchResultType } from '@applyfields/types';
import { BoyArt, cn } from '@applyfields/ui';
import Link from 'next/link';
import { connection } from 'next/server';
import { FilterBar, type ListSearchParams } from '@/components/opportunity';
import { SearchAnalyticsTracker } from '@/components/analytics-tracker';
import { apiGet } from '@/lib/api';
import { DeadlineDot, Highlight, RESULT_META, formatDate } from '@/lib/format';
import { getMockSearchResults } from '@/lib/mock-data';

// Every search makes a new address: Google should follow the links, not list the result pages.
export const metadata = { title: 'Search', robots: { index: false, follow: true } };

/** FilterBar's tabs set ?category=<label>; on this page they pick the result type. */
const TYPES: Record<string, SearchResultType> = {
  Jobs: 'govt_job',
  Exams: 'exam',
  Scholarships: 'scholarship',
  Admissions: 'admission',
  Services: 'service',
};
const SORTS: Record<string, string> = { relevance: 'Best match', deadline: 'Closing soonest' };
const EXAMPLES = ['SSC CGL', 'NEET', 'Telangana', 'scholarship', 'PAN card'];
const PARAMS = ['q', 'category', 'state', 'qualification', 'deadline', 'sort'] as const;

// Same look as the Apply home and the jobs list (components/opportunity.tsx).
const CHIP =
  'rounded-lg border border-[#c4d2e3] bg-white px-2.5 py-1 text-xs font-medium text-[#082046] transition-colors hover:border-[#0e7bf4] hover:text-[#0e7bf4]';

/** Universal search (founder doc §6): GET /api/v1/search across jobs, exams, scholarships, admissions and services. */
export default async function SearchPage({ searchParams }: PageProps<'/search'>) {
  const raw = await searchParams;
  const sp: ListSearchParams = {};
  for (const k of PARAMS) {
    const v = raw[k];
    if (typeof v === 'string' && v.trim()) sp[k] = v.trim();
  }
  if (sp.sort && !SORTS[sp.sort]) delete sp.sort;
  const query = sp.q ?? '';
  const type = sp.category ? TYPES[sp.category] : undefined;

  await connection();
  const api = new URLSearchParams({ q: query });
  if (type) api.set('type', type);
  for (const k of ['state', 'qualification', 'deadline', 'sort'] as const) if (sp[k]) api.set(k, sp[k]);
  const rawData = query ? await apiGet<SearchResponse>(`/search?${api}`) : null;
  const data = query ? (rawData && rawData.total > 0 ? rawData : getMockSearchResults(query, type)) : null;

  const sortHref = (sort: string) => `/search?${new URLSearchParams({ ...(sp as Record<string, string>), sort })}`;
  const currentSort = sp.sort ?? 'relevance';
  const searchLinks = (words: string[]) => (
    <div className="flex flex-wrap gap-2">
      {words.map((w) => (
        <Link key={w} href={`/search?q=${encodeURIComponent(w)}`} className={CHIP}>
          {w}
        </Link>
      ))}
    </div>
  );

  return (
    <div>
      <SearchAnalyticsTracker query={query} totalResults={data?.total ?? 0} />
      <section className="border-y border-[#c4d2e3] bg-[#DCE7F3]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-8 pb-7 sm:px-6 sm:pt-10 sm:pb-8 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">
              {query ? `Results for “${query}”` : 'Search ApplyFields'}
            </h1>
            <p className="mt-1 max-w-3xl text-sm text-[#435775]">
              Jobs, exams, scholarships, admissions and government services. Every result shows what type it is.
            </p>
          </div>
          <FilterBar
            basePath="/search"
            placeholder="Search by name, organisation or exam (typos are fine)"
            categories={Object.keys(TYPES)}
            searchParams={sp}
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-6 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        {!query ? (
          <div className="space-y-3 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-8 text-center">
            <h2 className="text-base font-bold text-[#082046]">What are you looking for?</h2>
            <p className="text-sm text-[#526987]">Try one of these:</p>
            <div className="flex justify-center">{searchLinks(EXAMPLES)}</div>
          </div>
        ) : !data || data.total === 0 ? (
          <div className="space-y-3 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-8 text-center">
            <BoyArt pose="no-results" />
            <h2 className="text-base font-bold text-[#082046]">No matches</h2>
            <p className="text-sm text-[#526987]">
              Search covers published, open jobs, exams, scholarships, admissions and services. Try fewer words or the
              board name (SSC, APPSC), or clear the filters.
            </p>
            {data?.related && data.related.length > 0 && (
              <div className="flex flex-col items-center gap-2 pt-2">
                <p className="text-xs font-semibold text-[#435775]">Try searching for</p>
                {searchLinks(data.related)}
              </div>
            )}
          </div>
        ) : (
          <>
            {data.related && data.related.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#435775]">Related searches:</span>
                {searchLinks(data.related)}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm font-medium text-[#435775]">
                {data.total} {data.total === 1 ? 'result' : 'results'}
              </span>
              <nav aria-label="Sort results" className="flex items-center gap-1 text-sm">
                <span className="mr-1 text-xs text-[#435775]">Sort:</span>
                {Object.entries(SORTS).map(([value, label]) => (
                  <Link
                    key={value}
                    href={sortHref(value)}
                    aria-current={currentSort === value ? 'true' : undefined}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-xs transition-colors',
                      currentSort === value
                        ? 'bg-[#DCE7F3] font-semibold text-[#082046]'
                        : 'font-medium text-[#435775] hover:text-[#082046]',
                    )}
                  >
                    {label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="space-y-3 border-t border-[#c4d2e3] pt-4">
              {data.items.map((item) => (
                <ResultRow key={item.url} item={item} query={query} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** One result as a row, like HorizontalOpportunityCard; any result type (job, college, service...). */
function ResultRow({ item, query }: { item: SearchResult; query: string }) {
  const meta = RESULT_META[item.type];
  const daysText =
    typeof item.days_left === 'number'
      ? item.days_left > 0
        ? ` · ${item.days_left}d left`
        : item.days_left === 0
          ? ' · closes today'
          : ' · ended'
      : '';
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-slate-300 md:flex-row md:items-center">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">{meta.label}</span>
          {item.location && <span className="text-xs text-slate-500">{item.location}</span>}
        </div>
        <div>
          <Link href={item.url} className="line-clamp-1 text-base font-bold leading-snug text-slate-900 transition-colors hover:text-[#0e7bf4]">
            <Highlight text={item.title} query={query} />
          </Link>
          {item.subtitle && <p className="mt-0.5 truncate text-xs text-slate-500">{item.subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-x-8 border-t border-slate-100 pt-3 md:shrink-0 md:justify-end md:border-t-0 md:pt-0">
        {item.type !== 'service' && (
          <div className="min-w-[100px]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Deadline</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
              <DeadlineDot days={item.days_left ?? null} />
              {item.last_date ? formatDate(item.last_date) : 'Not announced'}
              <span className="font-normal text-slate-500">{daysText}</span>
            </p>
          </div>
        )}
        <Link
          href={item.url}
          className="shrink-0 rounded-xl border border-slate-300 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
        >
          View details
        </Link>
      </div>
    </div>
  );
}
