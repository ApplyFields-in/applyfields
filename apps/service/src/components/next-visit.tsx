'use client';

import type { BookingDetail } from '@applyfields/types';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { getMyBookings } from '@/lib/api';
import { useLanguage } from '@/lib/i18n';

/** Bookings still going on: one the centre sent back first, then the soonest. Slots from past days that never started are left out. */
export function activeBookings(items: BookingDetail[], now = new Date()): BookingDetail[] {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const at = (b: BookingDetail) => (b.appointment_at ? new Date(b.appointment_at).getTime() : Infinity);
  return items
    .filter(
      (b) =>
        b.status === 'needs_fix' ||
        b.status === 'in_progress' ||
        ((b.status === 'new' || b.status === 'accepted') && at(b) >= today),
    )
    .sort(
      (a, b) =>
        Number(b.status === 'needs_fix') - Number(a.status === 'needs_fix') || (at(a) === at(b) ? 0 : at(a) - at(b)),
    );
}

const HEADING: Partial<Record<BookingDetail['status'], [en: string, te: string]>> = {
  needs_fix: ['The centre needs something from you', 'కేంద్రానికి మీ నుంచి ఒకటి కావాలి'],
  in_progress: ['Being worked on now', 'ఇప్పుడు పని జరుగుతోంది'],
  new: ['Your next visit, waiting for the centre to confirm', 'మీ తదుపరి సందర్శన, కేంద్రం నిర్ధారణ కోసం వేచి ఉంది'],
};

/** Signed-in home: the booking that matters next. Shows nothing when there is none. */
export function NextVisit() {
  const { locale, tr } = useLanguage();
  const [bookings, setBookings] = useState<BookingDetail[]>([]);

  useEffect(() => {
    let mounted = true;
    void getMyBookings().then((res) => {
      if (mounted) setBookings(activeBookings(res.data?.items ?? []));
    });
    return () => {
      mounted = false;
    };
  }, []);

  const next = bookings[0];
  if (!next) return null;

  const when = next.appointment_at
    ? new Date(next.appointment_at).toLocaleString(locale === 'te' ? 'te-IN' : 'en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
      })
    : tr('No time set', 'సమయం నిర్ణయించలేదు');

  return (
    <section
      aria-labelledby="next-visit-heading"
      className="mb-10 flex flex-col gap-4 rounded-xl border border-zinc-300 bg-zinc-50 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="min-w-0">
        <h2 id="next-visit-heading" className="text-sm text-zinc-600">
          {tr(...(HEADING[next.status] ?? ['Your next visit', 'మీ తదుపరి సందర్శన']))}
        </h2>
        <p className="mt-1 text-lg font-semibold tracking-[-0.01em]">{next.service_name ?? tr('Service request', 'సేవా అభ్యర్థన')}</p>
        <p className="mt-0.5 text-sm text-zinc-600">
          {when}, {next.partner_business_name}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-3">
        {next.start_code && (
          <p className="text-sm text-zinc-600">
            {tr('Start code', 'ప్రారంభ కోడ్')} <span className="ml-1 text-lg font-semibold tabular-nums tracking-widest text-zinc-900">{next.start_code}</span>
          </p>
        )}
        <Link
          href={`/bookings/${next.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
        >
          {tr('View booking', 'బుకింగ్ చూడండి')} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        {bookings.length > 1 && (
          <Link href="/my-bookings" className="text-sm text-zinc-900 underline-offset-4 hover:underline">
            {tr(`${bookings.length - 1} more`, `మరో ${bookings.length - 1}`)}
          </Link>
        )}
      </div>
    </section>
  );
}
