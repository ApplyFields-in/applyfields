'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) return;
    import('@sentry/nextjs').then((Sentry) => Sentry.captureException(error)).catch(() => {});
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F8FBFF] p-6 text-center text-[#082046]">
        <div className="max-w-md rounded-2xl border border-[#c4d2e3] bg-white p-6 shadow-sm">
          <h1 className="text-lg font-bold">Something went wrong</h1>
          <p className="mt-2 text-sm text-[#536780]">
            An unexpected error occurred. Our team has been notified if monitoring is enabled.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-5 rounded-xl bg-[#082046] px-5 py-2 text-sm font-semibold text-white hover:bg-[#061835]"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
