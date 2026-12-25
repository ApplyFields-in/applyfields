'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, Bell, CheckCircle2, Clock, Info, ShieldCheck } from 'lucide-react';
import type { HomeSummary, MeResponse, OpportunityCard } from '@applyfields/types';
import { extractNameParts } from '@/lib/name-utils';
import { HorizontalOpportunityCard } from '@/components/opportunity/horizontal-opportunity-card';
import { apiGet } from '@/lib/api';
import { useLanguage } from '@/lib/i18n/language-context';
import { useWebPush } from '@/lib/push/use-web-push';
import { showAppToast } from '@/components/toast-notification-provider';

interface LoggedInDashboardProps {
  initialHomeData?: HomeSummary | null;
  userName?: string;
}

export function LoggedInDashboard({ initialHomeData, userName = '' }: LoggedInDashboardProps) {
  const { t, locale } = useLanguage();
  const [homeData, setHomeData] = useState<HomeSummary | null>(initialHomeData || null);
  const [currentUserName, setCurrentUserName] = useState(userName);

  useEffect(() => {
    if (!homeData) apiGet<HomeSummary>('/home').then((res) => res && setHomeData(res));

    const syncUserName = async () => {
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as { full_name?: string; last_name?: string };
          const quickName = parsed.last_name?.trim() || parsed.full_name?.trim();
          if (quickName) setCurrentUserName(quickName);
        } catch {
          // Keep the authenticated name supplied by the page.
        }
      }

      const me = await apiGet<MeResponse>('/me');
      if (me?.profile) {
        const { greetingName, lastName, fullName } = extractNameParts(me.profile);
        const resolved = greetingName || lastName || fullName;
        if (resolved) setCurrentUserName(resolved);
      }
    };

    void syncUserName();
    window.addEventListener('auth-changed', syncUserName);
    return () => window.removeEventListener('auth-changed', syncUserName);
  }, [homeData]);

  const liveData = homeData && !homeData.sample ? homeData : null;
  const recommendations = liveData?.personal?.recommended ?? [];
  const saved = liveData?.personal?.saved ?? [];
  const recentlyViewed = liveData?.personal?.recently_viewed ?? [];
  const personal = liveData?.personal ?? null;
  // Eligibility first: once the profile allows checking, "closing soon" means closing soon *for you*.
  const personalClosing = personal?.profile_ready ? personal.eligible_closing : undefined;
  const closingSoon = personalClosing ?? liveData?.closing_soon ?? [];
  const today = new Intl.DateTimeFormat(locale === 'te' ? 'te-IN' : locale === 'hi' ? 'hi-IN' : 'en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t('dash_good_morning') : hour < 17 ? t('dash_good_afternoon') : t('dash_good_evening');

  return (
    <div className="mx-auto max-w-7xl space-y-10 pb-16">
      <header>
        <p className="text-xs font-medium text-slate-500">{today}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#082046] sm:text-3xl">
          {currentUserName ? `${greeting}, ${currentUserName}` : t('dash_welcome_back')}
        </h1>
        <p className="mt-1 text-sm text-slate-600">{t('dash_subtitle')}</p>
      </header>

      {personal && <EligibilityHeadline personal={personal} />}
      <PushNudge />

      <section className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-[#F5E6CC] bg-[#FFF9EE] p-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#7C4A03]">
            <Info className="size-4" aria-hidden="true" /> {personalClosing ? 'Closing this week, and you qualify' : t('dash_attention_title')}
          </div>
          {closingSoon.length ? (
            <div className="divide-y divide-[#F5E6CC]">
              {closingSoon.slice(0, 3).map((item) => (
                <div key={item.slug} className="flex items-center justify-between gap-4 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Clock className="size-4 shrink-0 text-[#7C4A03]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#082046]">{item.title}</p>
                      <p className="truncate text-xs text-slate-600">{item.organization}</p>
                    </div>
                  </div>
                  <Link href={opportunityHref(item)} className="shrink-0 rounded-xl bg-[#0e7bf4] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0c6fdc]">
                    {t('dash_view_btn')}
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-4 text-sm text-slate-600">{t('dash_no_closing')}</p>
          )}
        </div>

        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-[#082046]">{t('dash_profile_readiness')}</h2>
          {liveData?.personal ? (
            <div className="mt-4 flex items-start gap-3 text-sm text-slate-700">
              <CheckCircle2 className={`mt-0.5 size-4 shrink-0 ${liveData.personal.profile_ready ? 'text-[#0e7bf4]' : 'text-slate-400'}`} />
              <div>
                <p>{liveData.personal.profile_ready ? t('dash_profile_ready') : t('dash_profile_not_ready')}</p>
                {(liveData.personal.profile_missing?.length ?? 0) > 0 && (
                  <>
                    <p className="mt-2 text-xs text-slate-600">{t('dash_profile_add')}</p>
                    <ul className="mt-1.5 flex flex-wrap gap-1.5">
                      {liveData.personal.profile_missing.map((f) => (
                        <li key={f} className="rounded-full border border-[#F5E6CC] bg-[#FFF9EE] px-2.5 py-0.5 text-xs font-semibold text-[#7C4A03]">
                          {t(`profile_gap_${f}`)}
                        </li>
                      ))}
                    </ul>
                    <Link href="/profile" className="mt-2 inline-flex items-center gap-1 font-semibold text-[#0e7bf4]">
                      {t('dash_profile_complete_btn')} <ArrowRight className="size-3.5" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-600">{t('dash_profile_status_pending')}</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-[#082046]">{t('dash_my_applications')}</h2>
          <Link href="/applications" className="flex items-center gap-1 text-xs font-semibold text-[#082046] hover:text-[#0e7bf4]">
            {t('dash_view_all')} <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <p className="text-sm text-slate-600">{t('dash_app_tracking_note')}</p>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h2 className="text-lg font-bold text-[#082046]">{t('dash_recommended')}</h2>
          <Link href="/apply" className="flex items-center gap-1 text-xs font-semibold text-[#082046] hover:text-[#0e7bf4]">
            {t('dash_all_opps')} <ArrowRight className="size-3.5" />
          </Link>
        </div>
        {recommendations.length ? (
          <div className="space-y-3">{recommendations.map((item) => <HorizontalOpportunityCard key={item.slug} item={item} />)}</div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
            {liveData?.personal?.profile_ready ? t('dash_no_recs') : t('dash_profile_not_ready')}
          </p>
        )}
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-[#F1F6FB] p-5">
          <h2 className="mb-3 text-base font-bold text-[#082046]">{t('dash_saved_opps')}</h2>
          {saved.length ? (
            <ul className="divide-y divide-slate-200/70">
              {saved.map((item) => (
                <li key={item.slug} className="py-2.5">
                  <Link href={opportunityHref(item)} className="text-sm font-semibold text-[#082046] hover:text-[#0e7bf4]">
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">{item.organization}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">{t('dash_saved_empty')}</p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-base font-bold text-[#082046]">{t('dash_recently_viewed')}</h2>
          {recentlyViewed.length ? (
            <ul className="divide-y divide-slate-100">
              {recentlyViewed.map((item) => (
                <li key={item.slug} className="py-3">
                  <Link href={opportunityHref(item)} className="text-sm font-semibold text-[#082046] hover:text-[#0e7bf4]">
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-slate-500">{item.organization}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-600">{t('dash_recent_empty')}</p>
          )}
        </div>
      </section>

      <div className="flex items-start gap-2 border-t border-slate-200 py-4 text-xs text-slate-500">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>{t('dash_independent_notice')}</p>
      </div>
    </div>
  );
}

/**
 * The first thing a signed-in person sees: how many open opportunities they qualify for and how
 * many close this week, or, until the profile allows checking, what to add to find out.
 */
function EligibilityHeadline({ personal }: { personal: NonNullable<HomeSummary['personal']> }) {
  const GAP: Record<string, string> = {
    date_of_birth: 'date of birth',
    education: 'qualification',
    gender: 'gender',
    category: 'category',
    domicile_state_code: 'state',
  };
  const box = 'flex flex-col gap-4 rounded-3xl border border-[#d5e1ef] bg-[#F4F8FD] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7';
  const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#082046] px-5 text-sm font-bold text-white hover:bg-[#0e7bf4]';
  const secondary = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-[#c4d2e3] bg-white px-4 text-sm font-semibold text-[#082046] hover:border-[#0e7bf4]';

  if (!personal.profile_ready) {
    const gaps = personal.profile_missing.map((f) => GAP[f] ?? f);
    return (
      <section className={box} aria-label="What you qualify for">
        <div className="flex items-start gap-3">
          <BadgeCheck className="mt-1 size-6 shrink-0 text-[#0e7bf4]" aria-hidden="true" />
          <div>
            <h2 className="text-xl font-extrabold text-[#082046] sm:text-2xl">Find out what you qualify for</h2>
            <p className="mt-1 text-sm text-[#536780]">
              {gaps.length ? `Add your ${gaps.join(', ')}. It takes two minutes, and every listing then shows whether you can apply.` : 'Finish your profile and every listing shows whether you can apply.'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link href="/profile" className={primary}>Complete my profile <ArrowRight className="size-4" aria-hidden="true" /></Link>
          <Link href="/eligibility" className={secondary}>Check without saving</Link>
        </div>
      </section>
    );
  }

  // Older APIs don't send the counts yet: show nothing rather than a wrong number.
  if (personal.eligible_count === undefined) return null;
  const n = personal.eligible_count;
  const closing = personal.eligible_closing_count ?? 0;
  return (
    <section className={box} aria-label="What you qualify for">
      <div className="flex items-start gap-3">
        <BadgeCheck className="mt-1 size-6 shrink-0 text-[#0e7bf4]" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-extrabold text-[#082046] sm:text-2xl">
            {n > 0 ? (
              <>You qualify for <span className="tabular-nums text-[#0e7bf4]">{n.toLocaleString('en-IN')}{personal.eligible_count_capped ? '+' : ''}</span> open {n === 1 ? 'opportunity' : 'opportunities'}</>
            ) : (
              'Nothing open matches your profile right now'
            )}
          </h2>
          <p className="mt-1 text-sm text-[#536780]">
            {n === 0
              ? 'We check new listings every day. Save a few to get alerts, or browse everything open.'
              : closing > 0
                ? <><span className="font-bold text-[#7C4A03]">{closing} close in the next 7 days.</span> Apply on the official site before the last date.</>
                : 'None of them closes this week.'}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link href={n > 0 ? '/eligibility' : '/apply'} className={primary}>
          {n > 0 ? 'See all I qualify for' : 'Browse all openings'} <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Soft, in-page ask (not the browser prompt) until this device has alerts on. */
function PushNudge() {
  const push = useWebPush();
  const [busy, setBusy] = useState(false);
  if (!push.isSupported || push.isLoading || push.isSubscribed || push.permission !== 'default') return null;
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2.5 text-sm text-slate-700">
        <Bell className="mt-0.5 size-4 shrink-0 text-[#0e7bf4]" aria-hidden="true" />
        Get a reminder on this device before the last date of anything you save, and when its admit card or result is out.
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const res = await push.subscribe();
          setBusy(false);
          showAppToast(
            res.ok
              ? { message: 'Alerts are on for this device.', type: 'success' }
              : { message: res.error || 'Could not turn on alerts.', type: 'remove' },
          );
        }}
        className="shrink-0 rounded-xl bg-[#082046] px-4 py-2 text-xs font-bold text-white hover:bg-[#0e7bf4] disabled:opacity-60"
      >
        {busy ? 'Turning on…' : 'Turn on alerts'}
      </button>
    </div>
  );
}

function opportunityHref(item: OpportunityCard) {
  const collection = item.type === 'govt_job' ? 'jobs' : item.type === 'admission' ? 'admissions' : item.type === 'exam' ? 'exams' : 'scholarships';
  return `/${collection}/${item.slug}`;
}
