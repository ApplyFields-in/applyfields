'use client';

import type { OpportunityCard } from '@applyfields/types';
import { Avatar, Badge, buttonClass, Card, cn, EmptyState, SectionTitle } from '@applyfields/ui';
import { ArrowRight, Bookmark, BriefcaseBusiness, CircleCheck, Circle, HandHelping, History, Landmark } from 'lucide-react';
import Link from 'next/link';
import { TYPE_META } from '@/lib/format';
import { useLanguage } from '@/lib/i18n/language-context';
import { SERVICE_PORTAL_URL, goToServicePortal } from '@/lib/urls';

/* ------------------------------------------------------------------ intro */

export function HomeIntro() {
  const { t } = useLanguage();
  return (
    <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-[#082046] sm:text-4xl">
      {t('home_intro')}
    </h1>
  );
}

/* ------------------------------------------------------------------ doors */

/** Apply (its own subdomain once NEXT_PUBLIC_ROOT_DOMAIN is set, proxy.ts) and the Services portal. Career is a separate portal. */
export function HomeDoors({ openJobs }: { /** null while it loads: keeps the line's place, so nothing jumps */ openJobs: number | null }) {
  const { t } = useLanguage();
  const card =
    'group flex items-start gap-4 rounded-2xl border border-[#d5e1ef] bg-white p-5 shadow-xs transition hover:border-[#0e7bf4]/50 hover:shadow-md';
  const doors = [
    { key: 'apply', href: '/apply', icon: BriefcaseBusiness, title: t('door_apply'), desc: t('door_apply_desc'), count: openJobs },
  ];
  const body = (Icon: typeof Landmark, title: string, desc: string, count: number | null) => (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#eef5fe] text-[#0e7bf4]">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-lg font-extrabold text-[#082046] group-hover:text-[#0e7bf4]">
          {title} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-sm text-[#536780]">{desc}</span>
        {count !== 0 && (
          <span className={cn('mt-2 inline-block text-xs font-bold text-[#0e7bf4] tabular-nums', count === null && 'invisible')}>
            {count?.toLocaleString('en-IN')} {t('door_open_jobs')}
          </span>
        )}
      </span>
    </>
  );

  return (
    <nav aria-label={t('home_intro')} className="grid gap-3.5 md:grid-cols-2">
      {doors.map(({ key, href, icon, title, desc, count }) => (
        <Link key={key} href={href} className={card}>
          {body(icon, title, desc, count)}
        </Link>
      ))}
      <a href={SERVICE_PORTAL_URL} onClick={(e) => void goToServicePortal(e)} className={card}>
        {body(Landmark, t('door_services'), t('door_services_desc'), 0)}
      </a>
    </nav>
  );
}

/* ------------------------------------------------------------------ top jobs */

/** Up to 6 open govt jobs, reputed organisations first (ranked by the API: modules/home/top-jobs.ts). */
export function TopJobs({ items }: { items: OpportunityCard[] }) {
  const { t } = useLanguage();
  if (!items.length) return null;

  return (
    <section aria-labelledby="top-jobs">
      <div className="mb-2 flex items-end justify-between gap-3 border-b border-line pb-3">
        <h2 id="top-jobs" className="text-xl font-extrabold text-[#082046] sm:text-2xl">{t('top_jobs_title')}</h2>
        <Link href="/jobs" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0e7bf4]">
          {t('top_jobs_all')} <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {items.map((item) => (
          <li key={item.slug}>
            <Link
              href={`${TYPE_META[item.type].base}/${item.slug}`}
              className="group flex flex-col gap-1.5 py-4 sm:flex-row sm:items-center sm:gap-6 sm:px-2"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-snug text-[#082046] group-hover:text-[#0e7bf4]">{item.title}</span>
                <span className="mt-0.5 block truncate text-xs text-[#536780]">{item.organization}</span>
              </span>
              <span className="flex shrink-0 items-center gap-3 text-xs text-[#536780] tabular-nums">
                {!!item.vacancies && (
                  <span className="font-semibold text-[#082046]">
                    {item.vacancies.toLocaleString('en-IN')} {t(item.vacancies === 1 ? 'top_jobs_post' : 'top_jobs_posts')}
                  </span>
                )}
                {item.days_left != null && (
                  <span className={item.days_left <= 7 ? 'font-semibold text-red-700' : ''}>
                    {item.days_left} {t('top_jobs_days_left')}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
/* ------------------------------------------------------------------ calendar */

const pad = (n: number) => String(n).padStart(2, '0');

export function DeadlineCalendar({ deadlines }: { deadlines: OpportunityCard[] }) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const startPad = (new Date(year, month, 1).getDay() + 6) % 7; // weeks start on Monday
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const byDate = new Map<string, OpportunityCard[]>();
  for (const d of deadlines) {
    if (d.last_date) byDate.set(d.last_date, [...(byDate.get(d.last_date) ?? []), d]);
  }
  const cells: (number | null)[] = [...Array(startPad).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];

  return (
    <Card className="p-5">
      <SectionTitle
        title="Deadline calendar"
        action={<Badge tone="tea">{now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</Badge>}
      />
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <span key={i} className="py-1 font-bold text-teal/80">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <span key={`pad-${i}`} />;
          const key = `${year}-${pad(month + 1)}-${pad(day)}`;
          const due = byDate.get(key);
          const isToday = day === now.getDate();
          return (
            <span
              key={key}
              title={due?.map((d) => d.title).join(', ')}
              className={cn(
                'relative grid aspect-square place-items-center rounded-full text-[13px] font-semibold',
                due ? 'bg-teal text-cream shadow-clay' : 'text-teal',
                isToday && !due && 'ring-2 ring-sea',
              )}
            >
              {day}
              {due && <span className="absolute bottom-1 size-1 rounded-full bg-celadon" aria-hidden="true" />}
            </span>
          );
        })}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-teal/80">
        <span className="size-3 rounded-full bg-teal" aria-hidden="true" /> Last date ·
        <span className="size-3 rounded-full ring-2 ring-sea" aria-hidden="true" /> Today
      </p>
    </Card>
  );
}

/* ------------------------------------------------------------------ side cards */

export function ProfileStrength() {
  const steps = ['Personal details', 'Education', 'Category & state', 'Career interests'];
  return (
    <Card tone="celadon" className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-teal">Profile strength</span>
        <Badge tone="celadon">60%</Badge>
      </div>
      <p className="mt-1 text-xs text-[#536780]">Add your education to unlock instant eligibility checks.</p>
      <div className="mt-3 space-y-1.5">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-2 text-xs">
            {i < 2 ? (
              <CircleCheck className="size-3.5 text-sea" aria-hidden="true" />
            ) : (
              <Circle className="size-3.5 text-[#536780]" aria-hidden="true" />
            )}
            <span className={i < 2 ? 'text-teal' : 'text-[#536780]'}>{s}</span>
          </div>
        ))}
      </div>
      <Link href="/profile" className={buttonClass({ variant: 'secondary', size: 'sm', className: 'mt-4 w-full' })}>
        Complete profile
      </Link>
    </Card>
  );
}

export function MiniList({ items }: { items: OpportunityCard[] }) {
  return (
    <ul className="divide-y divide-line text-xs">
      {items.slice(0, 4).map((item) => (
        <li key={item.slug} className="py-2.5">
          <Link href={`${TYPE_META[item.type].base}/${item.slug}`} className="block hover:text-sea">
            <span className="font-semibold text-teal">{item.title}</span>
            <span className="mt-0.5 flex items-center justify-between text-[#536780]">
              <span>{item.organization}</span>
              {item.days_left != null && <span>{item.days_left}d left</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SavedShortcuts({ items }: { items?: OpportunityCard[] }) {
  return (
    <Card className="p-5">
      <SectionTitle
        title={
          <span className="flex items-center gap-2">
            <Bookmark className="size-4 text-sea" aria-hidden="true" /> Saved items
          </span>
        }
        action={
          items?.length ? (
            <Link href="/saved" className="text-xs font-semibold text-sea">
              View all ({items.length})
            </Link>
          ) : undefined
        }
      />
      {items?.length ? (
        <MiniList items={items} />
      ) : (
        <EmptyState
          icon={<Bookmark className="size-5" />}
          title="No saved items yet"
          text="Save jobs, exams and scholarships to get reminders before the last date."
          action={
            items ? undefined : (
              <Link href="/login" className={buttonClass({ variant: 'secondary', size: 'sm' })}>
                Log in to save
              </Link>
            )
          }
          className="py-6"
        />
      )}
    </Card>
  );
}

export function RecentlyViewed({ items }: { items: OpportunityCard[] }) {
  if (items.length === 0) return null;
  return (
    <Card className="p-5">
      <SectionTitle
        title={
          <span className="flex items-center gap-2">
            <History className="size-4" aria-hidden="true" /> Recently viewed
          </span>
        }
      />
      <MiniList items={items} />
    </Card>
  );
}

export function AssistancePromo() {
  const { t } = useLanguage();
  return (
    <Card tone="tea" className="p-5">
      <HandHelping className="size-6" aria-hidden="true" />
      <p className="mt-2 font-bold">{t('assistance_need_help')}</p>
      <p className="mt-0.5 text-sm">{t('assistance_desc')}</p>
      <div className="mt-3 flex -space-x-2">
        {['MeeSeva', 'CSC Centre', 'Sai Browsing', 'Typing Point'].map((n) => (
          <Avatar key={n} name={n} />
        ))}
      </div>
      <Link href="/assistance" className={buttonClass({ variant: 'primary', size: 'sm', className: 'mt-4' })}>
        {t('assistance_find_btn')} <ArrowRight aria-hidden="true" />
      </Link>
    </Card>
  );
}
