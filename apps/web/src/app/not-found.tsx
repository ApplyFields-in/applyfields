import type { Metadata } from 'next';
import { Badge, BoyArt, buttonClass, Card, Logo } from '@applyfields/ui';
import { ArrowLeft, Search } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Page not found' };

/** Any broken or old link, and any listing that doesn't exist, lands here (served with a 404 status). */
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-10">
      <Logo subtitle="Citizen & student portal" />
      <Card className="mx-auto max-w-2xl p-6 sm:p-8">
        <div className="text-center">
          <BoyArt pose="not-found" className="max-w-xs" />
          <div className="mt-4">
            <Badge tone="teal">Page not found</Badge>
            <h1 className="mt-2 text-2xl font-extrabold">We couldn’t find this page</h1>
            <p className="mt-1 text-sm text-teal/80">
              The link may be wrong, or the page was moved or removed. You can search for it or go back home.
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/search" className={buttonClass()}>
            <Search aria-hidden="true" /> Search
          </Link>
          <Link href="/" className={buttonClass({ variant: 'secondary' })}>
            <ArrowLeft aria-hidden="true" /> Back to home
          </Link>
        </div>
      </Card>
    </div>
  );
}
