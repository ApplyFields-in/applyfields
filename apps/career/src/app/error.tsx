'use client';

import { BoyArt, buttonClass } from '@applyfields/ui';
import { ArrowLeft, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useTransition } from 'react';

/** A page crashed, or the API was too slow to answer (apiGetItem): Try again, with the site's header still there. */
export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  const [loading, startTransition] = useTransition();

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <title>Please try again · ApplyFields Career</title>
      <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 text-center shadow-[0_1px_2px_rgba(118,86,45,0.06)] sm:p-8">
        <BoyArt pose="page-error" className="max-w-xs" />
        <h1 className="mt-4 text-2xl font-extrabold text-[#082046]">This page couldn’t load</h1>
        <p className="mt-2 text-[15px] text-[#3d4f66]">
          Our server may be slow to answer right now. Wait a minute and try again.
        </p>
        {error.digest && <p className="mt-2 font-mono text-xs text-[#3d4f66]">Ref: {error.digest}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => startTransition(() => retry())}
            className={buttonClass()}
          >
            <RotateCw aria-hidden="true" className={loading ? 'animate-spin' : undefined} />
            {loading ? 'Loading…' : 'Try again'}
          </button>
          <Link href="/" className={buttonClass({ variant: 'secondary' })}>
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
