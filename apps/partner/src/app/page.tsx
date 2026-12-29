'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { PartnerDirectoryResponse } from '@applyfields/types';
import { apiGet } from '@/lib/api';
import { partnerHome, usePartnerAuth } from '@/lib/auth-context';
import { DeskPreview } from '@/components/desk-preview';
import { StepArt, type StepArtKind } from '@/components/step-art';

/* Public home of the partner portal: centres and colleges deciding whether to join.
   Monochrome to match the workspace they will land in. Everything here describes what the
   portal really does today; no invented numbers or claims. */

const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900';

const FEATURES = [
  {
    title: 'Bookings arrive with a time and a reason',
    body: 'Citizens pick a free slot from the hours you set and a service from your rate card. You see who is coming, when, and what they need before they reach your counter. Walk-ins go on the same desk.',
  },
  {
    title: 'Only the real visitor can start the job',
    body: "Every booking carries a 4-digit start code in the citizen's app. You enter it at the counter to begin. You can chat before they arrive, and send a job back when a document needs fixing.",
  },
  {
    title: 'Close the day knowing what you earned',
    body: 'Each finished job is recorded with the fee collected. The settlement page shows what you have earned and what has already been paid out, without a notebook.',
  },
];

const STEPS: { title: string; body: string; art: StepArtKind }[] = [
  { title: 'Register', body: "Your centre's name, services, prices and address.", art: 'register' },
  { title: 'Upload documents', body: "Trade licence, a shop-front photo and the owner's Aadhaar or PAN.", art: 'documents' },
  { title: 'Get verified', body: 'ApplyFields staff check your documents, usually within two working days.', art: 'verified' },
  { title: 'Go live', body: 'Citizens can find your centre and book a slot.', art: 'live' },
];

export default function PartnerLandingPage() {
  const { status, partner, loading } = usePartnerAuth();
  const signedIn = !loading && status !== 'unauthenticated';
  const deskHref = partner ? partnerHome(partner) : '/onboard';
  const network = useNetworkLine();

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8" aria-label="Main">
          <Link href="/" className={`flex items-center gap-2.5 rounded ${focusRing}`}>
            <Image src="/logo-mark.png" alt="" width={28} height={28} className="size-7 object-contain" priority />
            <span className="text-[15px] font-semibold tracking-tight">
              ApplyFields <span className="hidden font-normal text-zinc-500 sm:inline">Partners</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 text-sm">
            <a href="#how" className={`hidden rounded px-3 py-2 text-zinc-600 hover:text-zinc-900 md:block ${focusRing}`}>
              How it works
            </a>
            <a href="#colleges" className={`hidden rounded px-3 py-2 text-zinc-600 hover:text-zinc-900 md:block ${focusRing}`}>
              For colleges
            </a>
            {signedIn ? (
              <Link href={deskHref} className={`ml-2 rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 ${focusRing}`}>
                Go to your desk
              </Link>
            ) : (
              <>
                <Link href="/login" className={`rounded px-3 py-2 font-medium text-zinc-900 ${focusRing}`}>
                  Sign in
                </Link>
                <Link href="/onboard" className={`ml-1 rounded-lg bg-zinc-900 px-4 py-2 font-medium text-white hover:bg-zinc-700 ${focusRing}`}>
                  Register
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Hero: the promise on the left, the desk itself on the right */}
        <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1fr_27rem] lg:items-center lg:pb-28 lg:pt-24">
          <div>
            <h1 className="max-w-[14ch] text-[2.75rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[3.75rem]">
              Your counter, booked before you open.
            </h1>
            <p className="mt-6 max-w-[32rem] text-[17px] leading-[1.7] text-zinc-600">
              Citizens book a time and a service at your centre. They arrive with their details filled in, and you
              start the job with their code. For MeeSeva and CSC centres, Aadhaar and PAN desks, xerox shops and
              colleges.
            </p>

            {signedIn ? (
              <p className="mt-8 text-sm text-zinc-600">
                You&apos;re signed in.{' '}
                <Link href={deskHref} className={`rounded font-medium text-zinc-900 underline underline-offset-4 ${focusRing}`}>
                  Go to your desk
                </Link>
              </p>
            ) : (
              <>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/onboard"
                    className={`rounded-lg bg-zinc-900 px-5 py-3 text-center text-[15px] font-medium text-white hover:bg-zinc-700 ${focusRing}`}
                  >
                    Register your centre
                  </Link>
                  <Link
                    href="/institution/onboard"
                    className={`rounded-lg border border-zinc-300 px-5 py-3 text-center text-[15px] font-medium hover:bg-zinc-50 ${focusRing}`}
                  >
                    Register your college
                  </Link>
                </div>
                <p className="mt-5 text-sm text-zinc-500">
                  Already a partner?{' '}
                  <Link href="/login" className={`rounded font-medium text-zinc-900 underline underline-offset-4 ${focusRing}`}>
                    Sign in
                  </Link>
                </p>
              </>
            )}
          </div>

          <DeskPreview />
        </section>

        {network && (
          <p className="mx-auto max-w-6xl px-5 pb-12 text-[15px] text-zinc-600 sm:px-8">{network}</p>
        )}

        {/* What the desk does: three equal facts, so no numbering */}
        <section className="border-t border-zinc-200">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-3 md:gap-10 lg:py-24">
            {FEATURES.map((f) => (
              <article key={f.title}>
                <h2 className="text-xl font-semibold leading-snug tracking-[-0.015em]">{f.title}</h2>
                <p className="mt-3 text-[15px] leading-[1.7] text-zinc-600">{f.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Joining is a real sequence, so it is numbered */}
        <section id="how" className="scroll-mt-16 bg-[#F5F5F5]">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
            <h2 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">From sign-up to your first booking</h2>
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <StepArt kind={s.art} className="mb-5 h-32 w-full rounded-2xl border border-zinc-200 bg-[#FAFAFA] py-3" />
                  <span className="text-sm tabular-nums text-zinc-500">Step {i + 1}</span>
                  <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.7] text-zinc-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="colleges" className="scroll-mt-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:py-28">
            <div>
              <h2 className="max-w-[16ch] text-3xl font-semibold leading-tight tracking-[-0.025em] sm:text-4xl">
                An admissions desk students can reach
              </h2>
              <StepArt kind="college" className="mt-8 h-36 w-auto" />
            </div>
            <div>
              <p className="max-w-[34rem] text-[17px] leading-[1.7] text-zinc-600">
                Colleges get their own desk on ApplyFields. Publish your programmes and admission details, answer
                student enquiries in one inbox, and keep your college page up to date. You are verified with an
                authorisation letter from your institution.
              </p>
              <Link
                href="/institution/onboard"
                className={`mt-7 inline-block rounded-lg border border-zinc-300 px-5 py-3 text-[15px] font-medium hover:bg-zinc-50 ${focusRing}`}
              >
                Register your college
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-200">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-[-0.02em]">Open your desk on ApplyFields</h2>
              <p className="mt-2 text-[15px] text-zinc-600">
                Registering takes a few minutes. Staff review your documents before citizens can book you.
              </p>
            </div>
            <Link
              href="/onboard"
              className={`shrink-0 rounded-lg bg-zinc-900 px-5 py-3 text-center text-[15px] font-medium text-white hover:bg-zinc-700 ${focusRing}`}
            >
              Register your centre
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

/** Real count of verified, listed centres from the public directory. Nothing shows while there are none.
    Districts are named only when every centre fits in the one page we fetch, so the split is exact. */
function useNetworkLine() {
  const [line, setLine] = useState<string | null>(null);
  useEffect(() => {
    apiGet<PartnerDirectoryResponse>('/partners/directory?limit=100')
      .then(({ data }) => {
        if (!data?.total) return;
        const noun = data.total === 1 ? 'verified centre is' : 'verified centres are';
        let tail = '';
        if (data.items.length === data.total) {
          const counts = new Map<string, number>();
          for (const p of data.items) if (p.district) counts.set(p.district, (counts.get(p.district) ?? 0) + 1);
          const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([d, n]) => `${d} (${n})`);
          if (top.length) tail = `, in ${top.length > 1 ? `${top.slice(0, -1).join(', ')} and ${top.at(-1)}` : top[0]}${counts.size > 3 ? ' and more' : ''}`;
        }
        setLine(`${data.total.toLocaleString('en-IN')} ${noun} on ApplyFields${tail}.`);
      })
      .catch(() => {});
  }, []);
  return line;
}
