'use client';

import React, { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { BoyArt } from '@applyfields/ui';
import Link from 'next/link';
import { BadgeCheck, CheckCircle2, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { apiGet } from '@/lib/api';
import type { OpportunityCard, OpportunityList, MeResponse } from '@applyfields/types';
import { HorizontalOpportunityCard } from '@/components/opportunity/horizontal-opportunity-card';
import { CATEGORIES, EDUCATION_LEVELS, STATES } from '@/lib/eligibility-options';

/** How each result is shown, best match first. */
const RESULT_GROUPS = [
  {
    status: 'eligible',
    title: 'You qualify',
    note: 'Every rule in the notice was checked against your details.',
  },
  {
    status: 'likely_eligible',
    title: 'You likely qualify',
    note: 'Your details fit, but the notice has conditions we could not check, such as experience, income or gender. Read them before you apply.',
  },
  {
    status: 'manual_check',
    title: 'Check the notice yourself',
    note: 'We could not confirm a main rule here, such as the exact degree.',
  },
] as const;

/** Completed years today (display only; the API checks age on each notice's own cut-off date). */
function ageFrom(dob: string): number | null {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  return age >= 0 ? age : null;
}

export default function EligibilityPage() {
  // Empty until the visitor types their details or their saved profile fills them in.
  const [dob, setDob] = useState('');
  const [qualification, setQualification] = useState('');
  const [category, setCategory] = useState('');
  const [domicile, setDomicile] = useState('ALL');
  const [gender, setGender] = useState(''); // from the saved profile only (women-only posts)

  const [opportunities, setOpportunities] = useState<OpportunityCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // The criteria the list on screen was checked with; null = nothing checked yet.
  const [checked, setChecked] = useState<{ category: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Calculate age
  const calculatedAge = React.useMemo(() => ageFrom(dob), [dob]);
  // Before the first check the form spans the page; after it, it docks left beside the results.
  const started = checked !== null || loading;

  /** Checks open notifications against the real rules (age on each notice's cut-off date with
   *  relaxation, qualification, gender, domicile). Never shows demo data: no match = empty state. */
  const runCheck = (c = { dob, qualification, category, domicile, gender }) => {
    if (!c.dob || !c.qualification) {
      setError('Enter your date of birth and highest qualification to check.');
      return;
    }
    const begin = () => {
      setError(null);
      setLoading(true);
    };
    // The browser animates the form sliding into the sidebar (instant where unsupported or reduced motion).
    if (
      !started &&
      document.startViewTransition &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      document.startViewTransition(() => flushSync(begin));
    } else begin();
    const params = new URLSearchParams({ eligible: 'true', dob: c.dob, edu: c.qualification });
    if (c.category) params.set('social', c.category);
    if (c.domicile && c.domicile !== 'ALL') params.set('domicile', c.domicile);
    if (c.gender && c.gender !== 'prefer_not_to_say') params.set('gender', c.gender);

    apiGet<OpportunityList>(`/opportunities?${params.toString()}`)
      .then((res) => {
        if (!res) {
          setOpportunities([]);
          setChecked(null);
          setError('Could not reach ApplyFields right now. Please try again.');
          return;
        }
        setOpportunities(res.items);
        setChecked({ category: c.category });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    // A logged-in visitor's saved profile fills the form and runs the check once.
    apiGet<MeResponse>('/me').then((me) => {
      if (me?.profile) setIsLoggedIn(true);
      const levels = EDUCATION_LEVELS.map((l) => l.id);
      const highest = (me?.education ?? [])
        .map((e) => e.level as string)
        .filter((l) => levels.includes(l))
        .sort((a, b) => levels.indexOf(b) - levels.indexOf(a))[0];
      // Criteria in the URL (home quick check, a shared result link) win over the saved profile.
      const url = new URLSearchParams(window.location.search);
      const pick = (v: string | null, allowed: string[]) => (v && allowed.includes(v) ? v : '');
      const typedDob = /^\d{4}-\d{2}-\d{2}$/.test(url.get('dob') ?? '') ? url.get('dob')! : '';
      const typedEdu = pick(url.get('edu'), levels);
      const typed = typedDob && typedEdu
        ? {
            dob: typedDob,
            qualification: typedEdu,
            category: pick(url.get('social'), CATEGORIES.map((c) => c.id)),
            domicile: pick(url.get('domicile'), STATES.map((st) => st.code)) || 'ALL',
            gender: me?.profile?.gender ?? '',
          }
        : null;
      if (!typed && !me?.profile) return;
      const saved = typed ?? {
        dob: me!.profile!.date_of_birth?.slice(0, 10) ?? '',
        qualification: highest ?? '',
        category: me!.profile!.category ?? '',
        domicile: me!.profile!.domicile_state_code ?? 'ALL',
        gender: me!.profile!.gender ?? '',
      };
      setDob(saved.dob);
      setQualification(saved.qualification);
      setCategory(saved.category);
      setDomicile(saved.domicile);
      setGender(saved.gender);
      if (saved.dob && saved.qualification) runCheck(saved);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groups = RESULT_GROUPS.map((g) => ({
    ...g,
    items: opportunities.filter((o) => (o.eligibility ?? 'manual_check') === g.status),
  }));
  const [eligibleCount, likelyCount, toCheckCount] = groups.map((g) => g.items.length);
  // Same meaning as the count on the signed-in home page: eligible + likely eligible.
  const fitCount = eligibleCount + likelyCount;

  return (
    <div className="space-y-8">
      <style>{`
        ::view-transition-group(elig-criteria), ::view-transition-group(elig-note) {
          animation-duration: 0.5s;
          animation-timing-function: cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        ::view-transition-new(elig-results) { animation: elig-slide-in 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
        @keyframes elig-slide-in {
          from { opacity: 0; transform: translateX(48px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7bf4]">
          <BadgeCheck className="size-4" />
          <span>Apply Mode · Instant Verification</span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#082046] sm:text-3xl">
          Eligibility Check
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#435775]">
          Find exactly which government recruitments, competitive exams, scholarships, and admission
          notifications you qualify for based on age rules, reservation relaxations, and
          qualifications.
        </p>
      </div>

      <div className={`grid grid-cols-1 gap-8 ${started ? 'lg:grid-cols-[380px_minmax(0,1fr)]' : ''}`}>
        {/* Left Column: Calculator Card */}
        <div className="space-y-6">
          <div
            className="rounded-2xl border border-[#c4d2e3] bg-white p-6 shadow-sm space-y-5"
            style={{ viewTransitionName: 'elig-criteria' }}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#082046] flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-[#0e7bf4]" /> Your Criteria
              </h2>
              {calculatedAge !== null && (
                <span className="rounded-full bg-[#EAF3FF] px-3 py-1 text-xs font-bold text-[#0e7bf4]">
                  Age: {calculatedAge} yrs
                </span>
              )}
            </div>

            <div className={started ? 'space-y-5' : 'grid gap-5 sm:grid-cols-2 lg:grid-cols-4'}>
              {/* Date of Birth */}
              <div>
                <label htmlFor="dob" className="block text-xs font-bold text-[#082046]">
                  Date of Birth
                </label>
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-3 py-2 text-sm text-[#082046] outline-none focus:border-[#0e7bf4]"
                />
                <p className="mt-1 text-[11px] text-[#536780]">
                  Commission age limits are computed against crucial cut-off dates.
                </p>
              </div>

              {/* Educational Qualification */}
              <div>
                <label htmlFor="qualification" className="block text-xs font-bold text-[#082046]">
                  Highest Qualification
                </label>
                <select
                  id="qualification"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-3 py-2 text-sm text-[#082046] outline-none focus:border-[#0e7bf4]"
                >
                  <option value="">Select your qualification</option>
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Social Reservation Category */}
              <div>
                <label htmlFor="category" className="block text-xs font-bold text-[#082046]">
                  Social Category (Age &amp; Fee Relaxations)
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-3 py-2 text-sm text-[#082046] outline-none focus:border-[#0e7bf4]"
                >
                  <option value="">Select your category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-[#536780]">
                  OBC gets +3 yrs, SC/ST gets +5 yrs upper age relaxations automatically.
                </p>
              </div>

              {/* State Domicile */}
              <div>
                <label htmlFor="domicile" className="block text-xs font-bold text-[#082046]">
                  State Domicile
                </label>
                <select
                  id="domicile"
                  value={domicile}
                  onChange={(e) => setDomicile(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-3 py-2 text-sm text-[#082046] outline-none focus:border-[#0e7bf4]"
                >
                  {STATES.map((st) => (
                    <option key={st.code} value={st.code}>
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Update button */}
            <button
              type="button"
              onClick={() => runCheck()}
              className={`${started ? 'w-full' : 'w-full sm:ml-auto sm:block sm:w-64'} rounded-xl bg-[#082046] py-2.5 text-xs font-semibold text-white transition hover:bg-[#061835]`}
            >
              {checked ? 'Check again' : 'Check my eligibility'}
            </button>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </div>

          {/* Sync with profile note */}
          <div
            className="rounded-2xl border border-[#c4d2e3] bg-[#F8FBFF] p-4 text-xs text-[#435775] space-y-2"
            style={{ viewTransitionName: 'elig-note' }}
          >
            <div className="font-bold text-[#082046]">
              <span>Save to your profile</span>
            </div>
            <p>
              Log in and set your birth date and degree once in your Profile to automatically filter
              all listings across the site with &quot;Eligible for me&quot;.
            </p>
            <Link
              href={isLoggedIn ? '/profile' : '/login'}
              className="inline-flex items-center gap-1 font-semibold text-[#0e7bf4] hover:underline"
            >
              {isLoggedIn ? 'Manage Profile →' : 'Log in to auto-check →'}
            </Link>
          </div>
        </div>

        {/* Right Column: Matched Opportunities List (appears once a check starts) */}
        {started && (
          <div className="space-y-4" style={{ viewTransitionName: 'elig-results' }}>
            <style>{`
            @keyframes confetti-fall {
              0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
              100% { transform: translateY(60px) rotate(360deg); opacity: 0; }
            }
          `}</style>
            {!loading && checked && fitCount > 0 && (
              <div className="relative overflow-hidden rounded-2xl border border-emerald-300 bg-emerald-50 p-5 shadow-xs">
                {/* CSS Confetti burst particles */}
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  aria-hidden="true"
                >
                  {[
                    { left: '10%', delay: '0s', color: '#1A936F', size: '6px' },
                    { left: '20%', delay: '0.2s', color: '#88D498', size: '8px' },
                    { left: '35%', delay: '0.1s', color: '#114B5F', size: '5px' },
                    { left: '50%', delay: '0.35s', color: '#C6DABF', size: '7px' },
                    { left: '65%', delay: '0.15s', color: '#f59e0b', size: '6px' },
                    { left: '80%', delay: '0.25s', color: '#1A936F', size: '8px' },
                    { left: '92%', delay: '0.05s', color: '#3b82f6', size: '5px' },
                  ].map((c, i) => (
                    <span
                      key={i}
                      className="absolute top-0 rounded-xs"
                      style={{
                        left: c.left,
                        width: c.size,
                        height: c.size,
                        backgroundColor: c.color,
                        animation: `confetti-fall 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${c.delay} forwards`,
                      }}
                    />
                  ))}
                </div>

                <div className="relative z-10 flex items-start gap-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-600 text-white shadow-xs">
                    <CheckCircle2 className="size-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-extrabold text-emerald-950">
                        {fitCount} open notification{fitCount === 1 ? ' fits' : 's fit'} your details
                      </h3>
                    </div>
                    <p className="mt-1 text-xs font-medium text-emerald-800 leading-relaxed">
                      Checked against each notice&apos;s own age limit on its cut-off date
                      {checked.category
                        ? ` (with the ${checked.category} relaxation where the notice gives one)`
                        : ''}
                      , its qualification and its state rules, using the details you entered.
                    </p>
                    <p className="mt-2 text-xs font-bold text-emerald-950">
                      {[
                        eligibleCount && `${eligibleCount} you qualify for`,
                        likelyCount && `${likelyCount} you likely qualify for`,
                        toCheckCount && `${toCheckCount} more to check yourself`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#082046]">Eligible Opportunities</h2>
                <p className="text-xs text-[#536780]">
                  {checked
                    ? `Open notifications you are not ruled out of (${opportunities.length})`
                    : 'Checking your details…'}
                </p>
              </div>
              <Link href="/apply" className="text-xs font-medium text-[#0e7bf4] hover:underline">
                Explore all filters →
              </Link>
            </div>

            {loading ? (
              <div className="rounded-2xl border border-[#c4d2e3] bg-white p-8 text-center text-sm text-[#536780]">
                Checking criteria against open notifications...
              </div>
            ) : !checked ? null : opportunities.length === 0 ? (
              <div className="rounded-2xl border border-[#c4d2e3] bg-white p-8 text-center">
                <BoyArt pose="not-eligible" />
                <h3 className="mt-3 text-base font-bold text-[#082046]">
                  No published notifications match yet
                </h3>
                <p className="mt-1 text-sm text-[#536780]">
                  None of the open notifications on ApplyFields fit the details you entered. New
                  notices are added as they are published.
                </p>
              </div>
            ) : (
              groups.map(
                (g) =>
                  g.items.length > 0 && (
                    <section key={g.status} aria-labelledby={`elig-${g.status}`} className="space-y-3 pt-2">
                      <div>
                        <h3 id={`elig-${g.status}`} className="text-base font-bold text-[#082046]">
                          {g.title} ({g.items.length})
                        </h3>
                        <p className="mt-0.5 text-xs text-[#536780]">{g.note}</p>
                      </div>
                      {g.items.map((item) => (
                        <HorizontalOpportunityCard key={item.slug} item={item} />
                      ))}
                    </section>
                  ),
              )
            )}

            <div className="flex items-start gap-2.5 rounded-2xl border border-[#c4d2e3] bg-[#F8FBFF] p-4 text-xs text-[#435775]">
              <ShieldCheck className="size-4 shrink-0 text-[#0e7bf4] mt-0.5" />
              <p>
                <strong>Truth in Data:</strong> Eligibility rules are extracted directly from
                official recruitment notifications published by government commissions. Always
                consult the official notification PDF linked on each opportunity before final form
                submission.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
