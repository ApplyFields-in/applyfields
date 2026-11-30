import Link from 'next/link';

/** Any broken or old link on the partner portal lands here (served with a 404 status). */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-black tracking-wider text-[#0e7bf4]">404</p>
      <h1 className="mt-2 text-2xl font-black text-[#082046] sm:text-3xl">Page not found</h1>
      <p className="mt-2 text-sm text-[#526987]">
        This link is broken or the page has moved. Go back to your desk, or to the partner home page.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
          Go to my desk
        </Link>
        <Link
          href="/"
          className="rounded-full border border-[#d5deea] bg-white px-5 py-2.5 text-sm font-bold text-[#082046] hover:border-[#0e7bf4]"
        >
          Partner home
        </Link>
      </div>
    </div>
  );
}
