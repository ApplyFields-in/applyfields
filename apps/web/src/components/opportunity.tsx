import type { OpportunityList, OpportunityType } from '@applyfields/types';
import { Card, cn } from '@applyfields/ui';
import { RotateCcw, Search, UserCheck, WifiOff } from 'lucide-react';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { connection } from 'next/server';
import type { ReactNode } from 'react';
import { BACKEND_API_URL } from '@/lib/api';
import { DeadlineLegend, TYPE_META } from '@/lib/format';
import { apiGetAsUser } from '@/lib/server-api';
import { CompareToggleButton } from '@/components/opportunity-compare/compare-button';
import { HorizontalOpportunityCard } from '@/components/opportunity/horizontal-opportunity-card';
import { getMockOpportunities } from '@/lib/mock-data';

// Same look as the Apply home (components/apply/apply-explorer.tsx): light band, outlined controls, one row per item.
const FIELD =
  'h-10 rounded-lg border border-[#c4d2e3] bg-[#F8FBFF] px-3 text-sm text-[#243b5b] outline-none transition-colors hover:border-[#91a8c7] focus:border-[#0e7bf4]';

/* ------------------------------------------------------------------ API offline */

export function ApiOffline() {
  return (
    <Card tone="tea" className="flex items-start gap-3 p-5">
      <WifiOff className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-bold">We couldn’t load this right now</p>
        <p className="mt-1 text-sm">Our server may be waking up. Please refresh in a minute.</p>
        {process.env.NODE_ENV !== 'production' && (
          <p className="mt-1 text-xs">
            Dev: the website reads from <code className="font-mono">{BACKEND_API_URL}</code>. Start it with{' '}
            <code className="font-mono font-semibold">pnpm dev:api</code>.
          </p>
        )}
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ FilterBar */

export interface ListSearchParams {
  q?: string;
  category?: string;
  state?: string;
  qualification?: string;
  deadline?: string;
  eligible?: string;
  /** /search only */
  sort?: string;
}

export function FilterBar({
  basePath,
  placeholder,
  categories,
  searchParams,
  eligible,
}: {
  basePath: string;
  placeholder: string;
  categories: string[];
  searchParams: ListSearchParams;
  /** the "Eligible for me" toggle; omit to hide it */
  eligible?: { on: boolean; loggedIn: boolean };
}) {
  const currentCategory = searchParams.category || '';
  const currentState = searchParams.state || '';
  const currentQual = searchParams.qualification || '';
  const currentDeadline = searchParams.deadline || '';
  const currentQ = searchParams.q || '';
  const eligibleOn = Boolean(eligible?.on);

  const buildUrl = (cat: string, withEligible: boolean) => {
    const sp = new URLSearchParams();
    if (currentQ) sp.set('q', currentQ);
    if (cat && cat !== 'All') sp.set('category', cat);
    if (currentState) sp.set('state', currentState);
    if (currentQual) sp.set('qualification', currentQual);
    if (currentDeadline) sp.set('deadline', currentDeadline);
    if (withEligible) sp.set('eligible', 'true');
    if (searchParams.sort) sp.set('sort', searchParams.sort);
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const hasActiveFilters = Boolean(currentCategory || currentState || currentQual || currentDeadline || currentQ);

  return (
    <div className="space-y-4">
      <form action={basePath} method="GET" className="space-y-3">
        <div className="flex max-w-3xl items-center gap-2">
          <div className="flex flex-1 items-center rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-4 py-3 shadow-sm transition focus-within:border-[#0e7bf4] focus-within:ring-2 focus-within:ring-blue-100">
            <Search className="mr-2 size-4 shrink-0 text-[#435775]" aria-hidden="true" />
            <input
              name="q"
              type="search"
              defaultValue={currentQ}
              aria-label={placeholder}
              placeholder={placeholder}
              className="w-full bg-transparent text-sm text-[#082046] outline-none placeholder:text-[#64748b]"
            />
          </div>
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-[#0e7bf4] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#0c6fdc]"
          >
            Search
          </button>
        </div>

        {/* Keep the chosen category, "Eligible for me" and sort when searching */}
        {currentCategory && <input type="hidden" name="category" value={currentCategory} />}
        {eligibleOn && <input type="hidden" name="eligible" value="true" />}
        {searchParams.sort && <input type="hidden" name="sort" value={searchParams.sort} />}

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          {eligible && (
            <Link
              href={eligible.loggedIn ? buildUrl(currentCategory, !eligibleOn) : '/login'}
              aria-pressed={eligibleOn}
              title={eligible.loggedIn ? 'Hide what you’re not eligible for' : 'Log in to filter by your profile'}
              className={cn(
                'inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition-colors sm:justify-start',
                eligibleOn
                  ? 'border-[#0e7bf4] bg-white text-[#0e7bf4]'
                  : 'border-[#c4d2e3] bg-[#F8FBFF] text-[#243b5b] hover:border-[#91a8c7]',
              )}
            >
              <UserCheck className="size-4" aria-hidden="true" /> Eligible for me
            </Link>
          )}

          <select name="state" defaultValue={currentState} aria-label="Filter by state" className={FIELD}>
            <option value="">All states / All India</option>
            <option value="AP">Andhra Pradesh</option>
            <option value="TS">Telangana</option>
            <option value="KA">Karnataka</option>
            <option value="TN">Tamil Nadu</option>
            <option value="MH">Maharashtra</option>
            <option value="KL">Kerala</option>
            <option value="DL">Delhi</option>
            <option value="UP">Uttar Pradesh</option>
            <option value="WB">West Bengal</option>
            <option value="GJ">Gujarat</option>
            <option value="RJ">Rajasthan</option>
            <option value="MP">Madhya Pradesh</option>
            <option value="BR">Bihar</option>
          </select>

          <select name="qualification" defaultValue={currentQual} aria-label="Filter by qualification" className={FIELD}>
            <option value="">All qualifications</option>
            <option value="10th">10th pass</option>
            <option value="12th">12th pass</option>
            <option value="iti">ITI</option>
            <option value="diploma">Diploma</option>
            <option value="graduate">Graduate</option>
            <option value="post_graduate">Post-Graduate</option>
            <option value="phd">PhD</option>
          </select>

          <select name="deadline" defaultValue={currentDeadline} aria-label="Filter by deadline" className={FIELD}>
            <option value="">All deadlines</option>
            <option value="closing_soon">Closing in 7 days</option>
            <option value="this_month">Closing this month</option>
            <option value="today">Closing today</option>
            <option value="ended">Ended (last date passed)</option>
          </select>

          <button
            type="submit"
            className="h-10 rounded-lg border border-[#c4d2e3] bg-white px-3.5 text-sm font-semibold text-[#082046] transition-colors hover:border-[#91a8c7]"
          >
            Apply filters
          </button>

          {hasActiveFilters && (
            <Link
              href={basePath}
              className="col-span-2 inline-flex items-center gap-1 px-1.5 py-1 text-xs font-semibold text-slate-500 hover:text-[#0e7bf4]"
            >
              <RotateCcw className="size-3" aria-hidden="true" /> Clear all
            </Link>
          )}
        </div>
      </form>

      <nav aria-label="Categories" className="flex items-center gap-1 overflow-x-auto border-b border-[#c4d2e3] scrollbar-none">
        {['', ...categories].map((c) => {
          const active = currentCategory.toLowerCase() === c.toLowerCase();
          return (
            <Link
              key={c || 'all'}
              href={buildUrl(c, eligibleOn)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'whitespace-nowrap rounded-t-lg px-4 py-2.5 text-sm transition-colors',
                active
                  ? 'border-b-2 border-[#0e7bf4] bg-[#F0F4F8] font-bold text-[#082046]'
                  : 'font-medium text-[#435775] hover:bg-white/60 hover:text-[#082046]',
              )}
            >
              {c || 'All'}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ list page */

function EmptyBox({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="space-y-2 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-8 text-center">
      <h2 className="text-base font-bold text-[#082046]">{title}</h2>
      <p className="text-sm text-[#526987]">{text}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

const OUTLINE_BTN =
  'inline-flex items-center gap-1.5 rounded-lg border border-[#c4d2e3] bg-white px-3.5 py-2 text-sm font-semibold text-[#082046] transition-colors hover:border-[#91a8c7]';

export async function OpportunityListPage({
  type,
  title,
  description,
  basePath,
  categories,
  searchParams,
  features,
  eligibleOnly = false,
}: {
  eligibleOnly?: boolean;
  type: OpportunityType;
  title: string;
  description: string;
  basePath: string;
  categories: string[];
  searchParams?: ListSearchParams;
  features: string[];
}) {
  await connection();
  const sp = searchParams ?? {};
  const loggedIn = (await cookies()).has('accessToken');
  const only = eligibleOnly && loggedIn;
  const query = new URLSearchParams();
  query.set('type', type);
  if (sp.q) query.set('q', sp.q);
  if (sp.category) query.set('category', sp.category);
  if (sp.state) query.set('state', sp.state);
  if (sp.qualification) query.set('qualification', sp.qualification);
  if (sp.deadline) query.set('deadline', sp.deadline);
  if (only) query.set('eligible', 'true');

  const data = await apiGetAsUser<OpportunityList>(`/opportunities?${query.toString()}`);
  const meta = TYPE_META[type];
  const hasActiveFilters = Boolean(sp.category || sp.state || sp.qualification || sp.deadline || sp.q);

  // Falls back to sample listings when the API is offline or empty
  const displayData =
    data && data.total > 0
      ? data
      : getMockOpportunities(type, {
          q: sp.q,
          category: sp.category,
          state: sp.state,
          qualification: sp.qualification,
          deadline: sp.deadline,
          eligible: only,
        });
  const ended = sp.deadline === 'ended';

  return (
    <div>
      <section className="border-y border-[#c4d2e3] bg-[#DCE7F3]">
        <div className="mx-auto max-w-[1360px] space-y-5 px-4 pt-8 pb-7 sm:px-6 sm:pt-10 sm:pb-8 lg:px-8">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">{title}</h1>
            <p className="mt-1 max-w-3xl text-sm text-[#435775]">{description}</p>
          </div>
          <FilterBar
            basePath={basePath}
            placeholder={`Search ${meta.plural}…`}
            categories={categories}
            searchParams={sp}
            eligible={{ on: only, loggedIn }}
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-6 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        {displayData.total === 0 && only ? (
          <EmptyBox
            title={ended ? `No ended ${meta.plural} match your profile` : `No open ${meta.plural} match your profile`}
            text="Turn off “Eligible for me” to see everything, or add more details to your profile."
            action={<Link href="/profile" className={OUTLINE_BTN}>Update profile</Link>}
          />
        ) : displayData.total === 0 ? (
          <EmptyBox
            title={ended ? `No ended ${meta.plural} to show` : hasActiveFilters ? `No matching ${meta.plural} found` : `No open ${meta.plural} yet`}
            text={
              hasActiveFilters
                ? 'Try fewer filters or a broader search.'
                : 'Every notification is checked against the official source before it appears here. New ones show up as soon as our team publishes them.'
            }
            action={
              hasActiveFilters ? (
                <Link href={basePath} className={OUTLINE_BTN}>
                  <RotateCcw className="size-3.5" aria-hidden="true" /> Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <DeadlineLegend />
                <Link
                  href={ended ? basePath : `${basePath}?deadline=ended`}
                  className="text-xs font-semibold text-[#0e7bf4] underline-offset-2 hover:underline"
                >
                  {ended ? 'Show open ones' : 'Show ended ones'}
                </Link>
              </div>
              <span className="text-sm font-medium text-[#435775]">
                {displayData.total} {ended ? `ended ${meta.plural}` : meta.plural}
                {only ? ' you may be eligible for' : ''} · {ended ? 'most recently closed first' : 'closing soonest first'}
                {(!data || data.total === 0 || data.sample) && (
                  <span className="ml-2 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                    Demo Data
                  </span>
                )}
              </span>
            </div>

            <div className="space-y-3 border-t border-[#c4d2e3] pt-4">
              {displayData.items.map((item) => (
                <HorizontalOpportunityCard key={item.slug} item={item} extra={<CompareToggleButton item={item} />} />
              ))}
            </div>
          </>
        )}

        <section className="mt-6 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] p-5">
          <h2 className="text-sm font-bold text-[#082046]">On this page</h2>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-[#435775] sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
