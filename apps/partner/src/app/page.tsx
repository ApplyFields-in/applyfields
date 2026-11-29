'use client';

import Image from 'next/image';
import Link from 'next/link';
import { partnerHome, usePartnerAuth } from '@/lib/auth-context';
import { Check, GraduationCap, Store } from 'lucide-react';

/* Public home of the partner portal: centres and colleges deciding whether to join.
   Everything here describes what the portal really does today; no invented numbers or claims. */

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0e7bf4]';

const BUILT_FOR = [
  'MeeSeva centres',
  'CSC centres',
  'Aadhaar & PAN help desks',
  'Xerox & print shops',
  'Form-filling desks',
  'Colleges & universities',
];

const FEATURES = [
  {
    img: '/home/bookings.webp',
    alt: 'A calendar of booked time slots with one slot highlighted',
    title: 'Bookings arrive with a time and a reason',
    body: 'Citizens pick a free slot from the hours you set and choose a service from your rate card. You see who is coming, when, and what they need before they reach your counter.',
    points: ['You set your opening hours and slots', 'Prices come from your own rate card', 'Walk-in customers go on the same desk'],
  },
  {
    img: '/home/start-code.webp',
    alt: 'A phone showing four code tiles, next to a shield and a key',
    title: 'Only the real visitor can start the job',
    body: "Every booking carries a 4-digit start code in the citizen's app. You enter it at the counter to begin, so nobody can claim a booking that isn't theirs.",
    points: [
      'Chat with the citizen before they arrive',
      'Send a job back when a document needs fixing',
      'Reopen it once the papers are right',
    ],
  },
  {
    img: '/home/settlement.webp',
    alt: 'Stacks of coins, a cash drawer and a rising bar chart',
    title: 'Close the day knowing what you earned',
    body: 'Each finished job is recorded with the fee collected. The settlement page shows what you have earned and what has already been paid out.',
    points: ['Every completed job listed with its fee', 'Daily totals without a notebook', 'Payout history for your records'],
  },
];

const STEPS = [
  { title: 'Register', body: "Your centre's name, services, prices and address." },
  { title: 'Upload documents', body: "Trade licence, a shop-front photo and the owner's Aadhaar or PAN." },
  { title: 'Get verified', body: 'ApplyFields staff check your documents, usually within two working days.' },
  { title: 'Go live', body: 'Citizens can find your centre and book a slot.' },
];

export default function PartnerLandingPage() {
  const { status, partner, loading } = usePartnerAuth();
  const signedIn = !loading && status !== 'unauthenticated';
  const deskHref = partner ? partnerHome(partner) : '/onboard';

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#082046]">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#d5deea]/70 bg-[#F0F4F8]/90 backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6" aria-label="Main">
          <Link href="/" className={`flex items-center gap-2.5 rounded-lg ${focusRing}`}>
            <Image src="/logo-mark.png" alt="" width={36} height={36} className="size-9 object-contain" priority />
            <span className="leading-tight">
              <span className="block text-[17px] font-extrabold tracking-tight">ApplyFields</span>
              <span className="block text-xs font-semibold text-[#526987]">Partners</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-semibold text-[#243b5b] md:flex">
            <a href="#how" className={`rounded hover:text-[#0e7bf4] ${focusRing}`}>How it works</a>
            <a href="#colleges" className={`rounded hover:text-[#0e7bf4] ${focusRing}`}>For colleges</a>
          </div>

          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link
                href={deskHref}
                className={`rounded-xl bg-[#0e7bf4] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0c6fdc] ${focusRing}`}
              >
                Go to your desk
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`rounded-xl px-3 py-2 text-sm font-bold text-[#082046] transition-colors hover:bg-white ${focusRing}`}
                >
                  Sign in
                </Link>
                <a
                  href="#join"
                  className={`rounded-xl bg-[#082046] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0d2a58] ${focusRing}`}
                >
                  Join
                </a>
              </>
            )}
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-24 lg:pt-16">
          <div>
            <h1 className="max-w-[16ch] text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-6xl">
              Your counter, booked before you open.
            </h1>
            <p className="mt-5 max-w-[34rem] text-[17px] leading-8 text-[#526987]">
              ApplyFields sends you citizens who have already picked a time and the service they need. They arrive
              with their details filled in, and you start the job with their code.
            </p>

            {signedIn && (
              <p className="mt-6 rounded-xl border border-[#d5deea] bg-white px-4 py-3 text-sm text-[#243b5b]">
                You&apos;re signed in.{' '}
                <Link href={deskHref} className={`rounded font-bold text-[#0e7bf4] underline-offset-2 hover:underline ${focusRing}`}>
                  Go to your desk
                </Link>
              </p>
            )}

            {/* The two ways in, given equal weight */}
            <div id="join" className="mt-8 grid scroll-mt-24 gap-3 sm:grid-cols-2">
              <Link
                href="/onboard"
                className={`group flex flex-col rounded-2xl border border-[#d5deea] bg-white p-5 transition-colors hover:border-[#0e7bf4] ${focusRing}`}
              >
                <span className="grid size-11 place-items-center rounded-xl bg-[#e3effd] text-[#0e7bf4]">
                  <Store className="size-5" aria-hidden />
                </span>
                <span className="mt-4 text-lg font-bold">I run a service centre</span>
                <span className="mt-1 text-sm leading-6 text-[#526987]">MeeSeva, CSC, Aadhaar and PAN help, xerox and form filling.</span>
                <span className="mt-auto pt-4 text-sm font-bold text-[#0e7bf4] underline-offset-4 group-hover:underline">
                  Register your centre
                </span>
              </Link>
              <Link
                href="/institution/onboard"
                className={`group flex flex-col rounded-2xl border border-[#d5deea] bg-white p-5 transition-colors hover:border-[#00a884] ${focusRing}`}
              >
                <span className="grid size-11 place-items-center rounded-xl bg-[#ddf5ee] text-[#00876a]">
                  <GraduationCap className="size-5" aria-hidden />
                </span>
                <span className="mt-4 text-lg font-bold">I run a college</span>
                <span className="mt-1 text-sm leading-6 text-[#526987]">Take admission enquiries from students looking for your courses.</span>
                <span className="mt-auto pt-4 text-sm font-bold text-[#00876a] underline-offset-4 group-hover:underline">
                  Register your college
                </span>
              </Link>
            </div>

            {!signedIn && (
              <p className="mt-5 text-sm text-[#526987]">
                Already a partner?{' '}
                <Link href="/login" className={`rounded font-bold text-[#082046] underline underline-offset-4 ${focusRing}`}>
                  Sign in
                </Link>
              </p>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-[520px] overflow-hidden rounded-[32px] bg-[#E9EFF7]">
            <Image
              src="/home/counter.webp"
              alt="A service counter with a phone, a printer, a booking calendar and document cards"
              width={1000}
              height={1000}
              priority
              sizes="(min-width: 1024px) 520px, 90vw"
              className="h-auto w-full motion-safe:animate-[af-float_7s_ease-in-out_infinite]"
            />
          </div>
        </section>

        {/* Who it's for */}
        <section aria-label="Who can join" className="border-y border-[#d5deea]/80 bg-white/60">
          <ul className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 text-sm font-semibold text-[#526987] sm:px-6">
            {BUILT_FOR.map((name) => (
              <li key={name} className="flex items-center gap-2">
                <Check className="size-4 text-[#00a884]" aria-hidden />
                {name}
              </li>
            ))}
          </ul>
        </section>

        {/* What the desk does */}
        <section className="mx-auto max-w-6xl space-y-20 px-4 py-20 sm:px-6 lg:space-y-28 lg:py-28">
          {FEATURES.map((f, i) => (
            <article key={f.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
              <div className={`overflow-hidden rounded-[28px] bg-[#E9EFF7] ${i % 2 ? 'lg:order-2' : ''}`}>
                <Image src={f.img} alt={f.alt} width={1000} height={1000} sizes="(min-width: 1024px) 540px, 92vw" className="h-auto w-full" />
              </div>
              <div className="max-w-[34rem]">
                <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">{f.title}</h2>
                <p className="mt-4 text-[17px] leading-8 text-[#526987]">{f.body}</p>
                <ul className="mt-6 space-y-3">
                  {f.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-[15px] font-medium text-[#243b5b]">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#ddf5ee]">
                        <Check className="size-3.5 text-[#00876a]" aria-hidden />
                      </span>
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        {/* How joining works: a real sequence, so it is numbered */}
        <section id="how" className="scroll-mt-20 bg-white py-20 lg:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="max-w-[20ch] text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
              From sign-up to your first booking
            </h2>
            <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative">
                  <span className="grid size-10 place-items-center rounded-full bg-[#082046] text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className="absolute left-12 right-0 top-5 hidden h-px bg-[#d5deea] lg:block" />
                  )}
                  <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-7 text-[#526987]">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Colleges */}
        <section id="colleges" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
          <div className="grid items-center gap-8 overflow-hidden rounded-[32px] bg-[#E9EFF7] lg:grid-cols-2">
            <div className="p-8 sm:p-12 lg:order-1">
              <h2 className="text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
                An admissions desk students can reach
              </h2>
              <p className="mt-4 max-w-[32rem] text-[17px] leading-8 text-[#526987]">
                Colleges get their own desk on ApplyFields. Publish your programmes, answer enquiries from students in
                one inbox and keep your college page up to date.
              </p>
              <ul className="mt-6 space-y-3">
                {['Programmes and admission details on your page', 'Student enquiries in one inbox', 'Verified with an authorisation letter from your institution'].map((pt) => (
                  <li key={pt} className="flex items-start gap-3 text-[15px] font-medium text-[#243b5b]">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-white">
                      <Check className="size-3.5 text-[#00876a]" aria-hidden />
                    </span>
                    {pt}
                  </li>
                ))}
              </ul>
              <Link
                href="/institution/onboard"
                className={`mt-8 inline-flex rounded-xl bg-[#00a884] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#009172] ${focusRing}`}
              >
                Register your college
              </Link>
            </div>
            <Image
              src="/home/college.webp"
              alt="A college building with a graduation cap and admission documents"
              width={1000}
              height={1000}
              sizes="(min-width: 1024px) 560px, 92vw"
              className="h-auto w-full lg:order-2"
            />
          </div>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:pb-28">
          <div className="rounded-[32px] bg-[#082046] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-[22ch] text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl">
              Open your desk on ApplyFields
            </h2>
            <p className="mx-auto mt-4 max-w-[36rem] text-[17px] leading-8 text-[#c3d2e6]">
              Registering takes a few minutes. Our staff review your documents before citizens can book you.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/onboard"
                className={`rounded-xl bg-[#0e7bf4] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#2b8cf6] ${focusRing}`}
              >
                Register your centre
              </Link>
              <Link
                href="/institution/onboard"
                className={`rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 ${focusRing}`}
              >
                Register your college
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
