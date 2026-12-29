'use client';

import { BoyArt } from '@applyfields/ui';
import Link from 'next/link';
import { useLanguage } from '@/lib/i18n';

/** Any broken or old link on the services portal lands here (served with a 404 status). */
export default function NotFound() {
  const { tr } = useLanguage();
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <BoyArt pose="not-found" className="max-w-xs" />
      <h1 className="mt-4 text-2xl font-semibold text-zinc-900 sm:text-3xl">{tr('Page not found', 'ఈ పేజీ లేదు')}</h1>
      <p className="mt-2 text-sm text-zinc-600">
        {tr('This link is broken or the page has moved. You can still book a service or check your bookings.', 'ఈ లింక్ పనిచేయడం లేదు లేదా పేజీ మారింది. మీరు సేవ బుక్ చేయవచ్చు లేదా మీ బుకింగ్‌లు చూడవచ్చు.')}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-700">
          {tr('Book a service', 'సేవ బుక్ చేయండి')}
        </Link>
        <Link
          href="/my-bookings"
          className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-bold text-zinc-900 hover:border-zinc-900"
        >
          {tr('My bookings', 'నా బుకింగ్‌లు')}
        </Link>
      </div>
    </div>
  );
}
