'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, UserPlus } from 'lucide-react';
import { BoyArt, ServiceIcon } from '@applyfields/ui';
import { serviceKind } from '@applyfields/types/src/service-kind';
import { usePartnerAuth } from '@/lib/auth-context';
import { listPartnerBookings } from '@/lib/api';
import type { BookingDetail } from '@applyfields/types';
import { kycSubmitted } from '@applyfields/types/src/partner-documents';

const STATUS_LABEL: Record<string, string> = {
  new: 'New',
  accepted: 'Accepted',
  in_progress: 'In progress',
  needs_fix: 'Needs fix',
  completed: 'Done',
  rejected: 'Declined',
  cancelled: 'Cancelled',
};

/** Calendar day in the operator's own timezone (an ISO slice would be the UTC day). */
const localDay = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString('en-CA') : '');

const applicantName = (b: BookingDetail) =>
  b.user_note?.match(/(?:Name|Applicant):\s*([^;]+)/i)?.[1]?.trim() || 'Citizen';

const rupees = (paise: number) => `₹${Math.round(paise / 100).toLocaleString('en-IN')}`;

const timeLabel = (b: BookingDetail) =>
  b.appointment_at
    ? new Date(b.appointment_at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
    : 'Walk-in';

const bookingHref = (b: BookingDetail) => `/bookings?booking=${b.id}`;

export default function PartnerDashboardPage() {
  const { partner, user } = usePartnerAuth();
  const [bookings, setBookings] = useState<BookingDetail[] | null>(null);

  useEffect(() => {
    listPartnerBookings()
      .then((res) => setBookings(res.data?.items ?? []))
      .catch(() => setBookings([]));
  }, []);

  const today = localDay(new Date().toISOString());
  const month = today.slice(0, 7);
  const all = bookings ?? [];

  // Today's desk: booked for today, or walked in today. Earliest slot first, walk-ins last.
  const todays = all
    .filter((b) => localDay(b.appointment_at ?? b.created_at) === today)
    .filter((b) => b.status !== 'cancelled' && b.status !== 'rejected')
    .sort((a, b) => (a.appointment_at ?? '9').localeCompare(b.appointment_at ?? '9'));
  const open = todays.filter((b) => b.status !== 'completed');
  const nextUp = open[0] ?? null;
  const earnedThisMonth = all
    .filter((b) => b.status === 'completed' && localDay(b.completed_at).slice(0, 7) === month)
    .reduce((sum, b) => sum + (b.final_paise ?? b.quoted_paise ?? 0), 0);

  const isVerified = partner?.verification_status === 'verified';
  const place = [partner?.city, partner?.district, partner?.state_code].filter(Boolean).join(', ');
  const dateLine = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  // What stands between this centre and its first booking. Hidden once everything is done.
  const setup = partner
    ? [
        { label: 'Set your opening hours', done: Object.keys(partner.working_hours ?? {}).length > 0, href: '/schedule' },
        { label: 'Add services and prices to your rate card', done: partner.services.some((s) => s.is_active), href: '/services' },
        { label: 'Place your centre on the map', done: partner.latitude != null, href: '/settings' },
        { label: 'Upload your verification documents', done: kycSubmitted(partner), href: '/under-review' },
        { label: 'Get approved by ApplyFields', done: isVerified, href: null },
        {
          label: 'Get a service approved',
          done: partner.services.some((s) => s.is_active && s.approval_status === 'verified'),
          href: '/services',
        },
      ]
    : [];
  const setupLeft = setup.filter((s) => !s.done).length;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6">
        <div className="min-w-0">
          <p className="text-sm text-zinc-500">{dateLine}</p>
          {bookings === null ? (
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-zinc-900">Today</h1>
          ) : nextUp ? (
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-zinc-900">
              <span className="text-zinc-500">Next up: </span>
              <Link href={bookingHref(nextUp)} className="underline-offset-4 hover:underline">
                {nextUp.appointment_at ? `${timeLabel(nextUp)} ` : 'Walk-in, '}
                {nextUp.service_name || 'Service request'}
              </Link>
            </h1>
          ) : (
            <h1 className="mt-1 text-3xl font-semibold tracking-[-0.02em] text-zinc-900">Nobody waiting</h1>
          )}
          {nextUp && (
            <p className="mt-1 text-sm text-zinc-500">
              {applicantName(nextUp)}
              {open.length > 1 && `, then ${open.length - 1} more today`}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href="/counter"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 px-3.5 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            <UserPlus className="size-4" aria-hidden="true" />
            Add a walk-in
          </Link>
          <Link
            href="/bookings"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            <CalendarDays className="size-4" aria-hidden="true" />
            All bookings
          </Link>
        </div>
      </div>

      {setupLeft > 0 && (
        <section aria-labelledby="setup-heading" className="border-b border-zinc-200 py-6">
          <h2 id="setup-heading" className="text-sm font-semibold text-zinc-900">
            {setupLeft === 1 ? 'One step' : `${setupLeft} steps`} before citizens can book you
          </h2>
          <ol className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
            {setup.map((s) => (
              <li key={s.label} className="flex items-center gap-3 text-sm">
                <span
                  aria-hidden
                  className={`grid size-5 shrink-0 place-items-center rounded-full border text-[11px] ${
                    s.done ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-300'
                  }`}
                >
                  {s.done ? '✓' : ''}
                </span>
                {s.done || !s.href ? (
                  <span className={s.done ? 'text-zinc-400 line-through' : 'text-zinc-900'}>
                    {s.label}
                    {!s.done && !s.href && <span className="text-zinc-500">, usually within two working days</span>}
                  </span>
                ) : (
                  <Link href={s.href} className="text-zinc-900 underline underline-offset-4">
                    {s.label}
                  </Link>
                )}
                <span className="sr-only">{s.done ? '(done)' : '(to do)'}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <dl className="grid grid-cols-2 gap-y-6 border-b border-zinc-200 py-6 lg:grid-cols-4">
        <Figure label="Booked today" value={bookings === null ? '–' : String(todays.length)} />
        <Figure label="Earned this month" value={bookings === null ? '–' : rupees(earnedThisMonth)} />
        <Figure label="Desk" value={partner?.is_available === false ? 'Offline' : 'Online'} />
        <Figure label="Rating" value={partner?.rating_avg ? `${partner.rating_avg.toFixed(1)} of 5` : 'No ratings yet'} />
      </dl>

      <div className="grid gap-10 pt-8 lg:grid-cols-[1.5fr_1fr]">
        <section aria-labelledby="queue-heading">
          <h2 id="queue-heading" className="text-sm font-semibold text-zinc-900">
            Today&apos;s queue
          </h2>
          {bookings === null ? (
            <p className="mt-4 text-sm text-zinc-500">Loading bookings…</p>
          ) : todays.length === 0 ? (
            <div className="mt-4 flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 px-6 py-8 text-center">
              <BoyArt pose="no-bookings" className="max-w-56" />
              <p className="font-medium text-zinc-900">No bookings for today.</p>
              <p className="mt-1 max-w-sm text-sm leading-6 text-zinc-500">
                Citizens book from the hours you set. Keep your schedule and rate card current so your centre shows
                up in search.
              </p>
            </div>
          ) : (
            <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200">
              {todays.map((b) => {
                const done = b.status === 'completed';
                return (
                  <li key={b.id}>
                    <Link
                      href={bookingHref(b)}
                      className="grid grid-cols-[4.5rem_auto_1fr_auto] items-center gap-3 sm:gap-4 px-3 py-3.5 hover:bg-zinc-50"
                    >
                      <span className="text-sm tabular-nums text-zinc-500">{timeLabel(b)}</span>
                      <ServiceIcon
                        kind={serviceKind(b.service_name)?.id}
                        className={`size-6 stroke-[1.5] ${done ? 'text-zinc-400' : 'text-zinc-900'}`}
                      />
                      <span className="min-w-0">
                        <span className={`line-clamp-2 text-sm font-medium ${done ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}>
                          {b.service_name || 'Service request'}
                        </span>
                        <span className="block truncate text-sm text-zinc-500">
                          {applicantName(b)}, {rupees(b.final_paise ?? b.quoted_paise ?? 0)}
                        </span>
                      </span>
                      <span className="text-xs text-zinc-500">{STATUS_LABEL[b.status] ?? b.status}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <aside aria-labelledby="centre-heading">
          <div className="flex items-baseline justify-between">
            <h2 id="centre-heading" className="text-sm font-semibold text-zinc-900">
              {partner?.business_name || 'Your centre'}
            </h2>
            <Link href="/settings" className="text-sm text-zinc-500 underline underline-offset-4 hover:text-zinc-900">
              Edit
            </Link>
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Address" value={[partner?.address, place, partner?.pincode].filter(Boolean).join(', ') || 'Not added'} />
            <Row label="Phone" value={partner?.phone || user?.phone || 'Not added'} />
            <Row label="Map pin" value={partner?.latitude != null ? 'Set' : 'Not set'} />
            <Row label="Verification" value={isVerified ? 'Verified' : 'Under review'} />
          </dl>
          <p className="mt-6 text-sm text-zinc-500">
            Need help?{' '}
            <a href="mailto:partners@applyfields.com?subject=Partner%20desk%20help" className="text-zinc-900 underline underline-offset-4">
              partners@applyfields.com
            </a>
          </p>
        </aside>
      </div>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div className="pr-4">
      <dt className="text-sm text-zinc-500">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-[-0.01em] text-zinc-900 tabular-nums">{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-zinc-500">{label}</dt>
      <dd className="text-right text-zinc-900">{value}</dd>
    </div>
  );
}
