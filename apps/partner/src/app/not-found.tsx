import { BoyArt } from '@applyfields/ui';
import Link from 'next/link';

/** Any broken or old link on the partner portal lands here (served with a 404 status). */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <BoyArt pose="not-found" className="max-w-xs" />
      <h1 className="mt-4 text-2xl font-black text-[#18181b] sm:text-3xl">Page not found</h1>
      <p className="mt-2 text-sm text-[#52525b]">
        This link is broken or the page has moved. Go back to your desk, or to the partner home page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
          Go to my desk
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[#e4e4e7] bg-white px-5 py-2.5 text-sm font-bold text-[#18181b] hover:border-[#18181b]"
        >
          Partner home
        </Link>
      </div>
    </div>
  );
}
