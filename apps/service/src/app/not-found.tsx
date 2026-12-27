import { BoyArt } from '@applyfields/ui';
import Link from 'next/link';

/** Any broken or old link on the services portal lands here (served with a 404 status). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <BoyArt pose="not-found" className="max-w-xs" />
      <h1 className="mt-4 text-2xl font-semibold text-zinc-900 sm:text-3xl">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-600">
        This link is broken or the page has moved. You can still book a service or check your bookings.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-700">
          Book a service
        </Link>
        <Link
          href="/my-bookings"
          className="rounded-full border border-zinc-200 bg-white px-5 py-2.5 text-sm font-bold text-zinc-900 hover:border-zinc-900"
        >
          My bookings
        </Link>
      </div>
    </div>
  );
}
