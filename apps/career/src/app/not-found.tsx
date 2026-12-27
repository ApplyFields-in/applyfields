import type { Metadata } from 'next';
import { BoyArt, buttonClass } from '@applyfields/ui';
import { ArrowLeft, Search } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

/** Any broken or old link, and any career, college or course that doesn't exist, lands here. */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 text-center shadow-[0_1px_2px_rgba(118,86,45,0.06)] sm:p-8">
        <BoyArt pose="not-found" className="max-w-xs" />
        <h1 className="mt-4 text-2xl font-extrabold text-[#082046]">We couldn’t find this page</h1>
        <p className="mt-2 text-[15px] text-[#3d4f66]">
          The link may be wrong, or the page was moved or removed. You can look through the colleges or go back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/colleges" className={buttonClass()}>
            <Search aria-hidden="true" /> Find a college
          </Link>
          <Link href="/" className={buttonClass({ variant: 'secondary' })}>
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
