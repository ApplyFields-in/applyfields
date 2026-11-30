import Link from 'next/link';

/** Any broken or old link on the services portal lands here (served with a 404 status). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-sm font-black tracking-wider text-[#0e7bf4]">404</p>
      <h1 className="mt-2 text-2xl font-black text-[#082046] sm:text-3xl">Page not found</h1>
      <p className="mt-2 text-sm text-[#526987]">
        This link is broken or the page has moved. You can still book a service or check your bookings.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="rounded-full bg-[#0e7bf4] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0c6fdc]">
          Book a service
        </Link>
        <Link
          href="/my-bookings"
          className="rounded-full border border-[#d5deea] bg-white px-5 py-2.5 text-sm font-bold text-[#082046] hover:border-[#0e7bf4]"
        >
          My bookings
        </Link>
      </div>
    </div>
  );
}
