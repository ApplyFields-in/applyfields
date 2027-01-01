'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { partnerHome, usePartnerAuth } from '@/lib/auth-context';

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900';

/** Top bar of the public pages (home, FAQs). */
export function PublicHeader() {
  const pathname = usePathname();
  const { status, partner, loading } = usePartnerAuth();
  const signedIn = !loading && status !== 'unauthenticated';
  const deskHref = partner ? partnerHome(partner) : '/onboard';
  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-8" aria-label="Main">
        <Link href="/" className={`flex items-center gap-2.5 rounded ${focusRing}`}>
          <Image src="/logo-mark.png" alt="" width={28} height={28} className="size-7 object-contain" priority />
          <span className="text-[15px] font-semibold tracking-tight">
            ApplyFields <span className="hidden font-normal text-zinc-500 sm:inline">Partners</span>
          </span>
        </Link>

        <div className="flex items-center whitespace-nowrap text-sm sm:gap-1">
          <Link href="/#how" className={`hidden rounded px-3 py-2 text-zinc-600 hover:text-zinc-900 md:block ${focusRing}`}>
            How it works
          </Link>
          <Link href="/#colleges" className={`hidden rounded px-3 py-2 text-zinc-600 hover:text-zinc-900 md:block ${focusRing}`}>
            For colleges
          </Link>
          <Link
            href="/faq"
            aria-current={pathname === '/faq' ? 'page' : undefined}
            className={`rounded px-2 py-2 text-zinc-600 max-[359px]:hidden sm:px-3 hover:text-zinc-900 aria-[current=page]:font-medium aria-[current=page]:text-zinc-900 ${focusRing}`}
          >
            FAQs
          </Link>
          {signedIn ? (
            <Link href={deskHref} className={`ml-2 rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 ${focusRing}`}>
              Go to your desk
            </Link>
          ) : (
            <>
              <Link href="/login" className={`rounded px-2 py-2 font-medium sm:px-3 text-zinc-900 ${focusRing}`}>
                Sign in
              </Link>
              <Link href="/onboard" className={`ml-1 rounded-lg bg-zinc-900 px-3 sm:px-4 py-2 font-medium text-white hover:bg-zinc-700 ${focusRing}`}>
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
