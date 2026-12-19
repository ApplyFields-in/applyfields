'use client';

import { Badge, buttonClass, Card, IconTile, Logo } from '@applyfields/ui';
import { ArrowLeft, RotateCw, TriangleAlert } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

/** A page crashed in the browser: branded screen with Retry instead of Next's blank default. */
export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10">
      <Logo subtitle="Citizen & student portal" />
      <Card className="mx-auto max-w-2xl p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <IconTile tone="celadon" className="size-12 rounded-2xl [&>svg]:size-6">
            <TriangleAlert />
          </IconTile>
          <div className="min-w-0">
            <Badge tone="teal">Something went wrong</Badge>
            <h1 className="mt-2 text-2xl font-extrabold">This page couldn’t load</h1>
            <p className="mt-1 text-sm text-teal/80">
              Something broke while opening this page. Try again — if it keeps happening, go back home.
            </p>
            {error.digest && <p className="mt-2 font-mono text-xs text-teal/60">Ref: {error.digest}</p>}
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={() => retry()} className={buttonClass()}>
            <RotateCw aria-hidden="true" /> Retry
          </button>
          <Link href="/" className={buttonClass({ variant: 'secondary' })}>
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
