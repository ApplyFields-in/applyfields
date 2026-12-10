import type { OpportunityType, SavedList, UserReminder } from '@applyfields/types';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { connection } from 'next/server';
import { ApiOffline } from '@/components/opportunity';
import { HorizontalOpportunityCard } from '@/components/opportunity/horizontal-opportunity-card';
import { RemindersList } from '@/components/reminders-list';
import { ReminderToggle, SaveButton } from '@/components/save-button';
import { apiGetAsUser } from '@/lib/server-api';
import {
  SavedEmptyState,
  SavedLoginRequired,
  SavedPageHeader,
  SavedPageNav,
} from '@/components/saved-client-components';

export const metadata = { title: 'Saved' };

type Filter = OpportunityType | 'service';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'govt_job', label: 'Jobs' },
  { key: 'exam', label: 'Exams' },
  { key: 'scholarship', label: 'Scholarships' },
  { key: 'admission', label: 'Admissions' },
  { key: 'service', label: 'Services' },
];

/** Everything the user saved — data from GET /api/v1/saved; ?type= filters. */
export default async function Page({ searchParams }: PageProps<'/saved'>) {
  await connection();
  const { type, tab } = await searchParams;
  const showReminders = tab === 'reminders';
  const filter = FILTERS.some((f) => f.key === type) ? (type as Filter) : null;

  if (!(await cookies()).has('accessToken')) {
    return (
      <>
        <SavedPageHeader />
        <SavedLoginRequired />
      </>
    );
  }

  const [data, reminders] = await Promise.all([
    apiGetAsUser<SavedList>('/saved'),
    showReminders ? apiGetAsUser<UserReminder[]>('/reminders') : null,
  ]);
  if (data === null || (showReminders && reminders === null)) {
    return (
      <>
        <SavedPageHeader />
        <ApiOffline />
      </>
    );
  }

  const kindOf = (i: SavedList['items'][number]): Filter => i.card?.type ?? 'service';
  const items = filter ? data.items.filter((i) => kindOf(i) === filter) : data.items;

  return (
    <>
      <SavedPageHeader />
      <SavedPageNav
        filters={FILTERS}
        activeFilter={filter}
        data={data}
        itemsCount={showReminders ? 0 : items.length}
        remindersActive={showReminders}
      />

      {showReminders ? (
        <RemindersList initial={reminders ?? []} />
      ) : items.length === 0 ? (
        <SavedEmptyState hasFilter={Boolean(filter)} />
      ) : (
        /* Same row list as the Apply page */
        <div className="space-y-3">
          {items.map((i) =>
            i.card ? (
              <HorizontalOpportunityCard
                key={`o-${i.slug}`}
                item={{ ...i.card, saved: true }}
                extra={<ReminderToggle slug={i.slug} initial={i.reminder_enabled} />}
              />
            ) : i.service ? (
              <div
                key={`s-${i.slug}`}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#c4d2e3] bg-white p-5 shadow-sm transition-all hover:border-[#0e7bf4]/50 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <span className="inline-flex items-center rounded-full bg-[#F0F4F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#082046]">
                    Government service
                  </span>
                  <Link
                    href={`/services/${i.service.slug}`}
                    className="block line-clamp-1 text-base font-bold leading-snug text-[#082046] transition-colors hover:text-[#0e7bf4]"
                  >
                    {i.service.name}
                  </Link>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <SaveButton itemType="service" slug={i.service.slug} title={i.service.name} initial />
                  <Link
                    href={`/services/${i.service.slug}`}
                    className="shrink-0 rounded-xl border border-[#c4d2e3] px-3.5 py-1.5 text-xs font-semibold text-[#082046] transition-colors hover:bg-[#F0F4F8]"
                  >
                    View details
                  </Link>
                </div>
              </div>
            ) : null,
          )}
        </div>
      )}
    </>
  );
}
