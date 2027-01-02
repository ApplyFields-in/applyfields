'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { apiGetWithStatus } from '@/lib/api';
import type { MeResponse, UserProfile, UserEducation, UserSummary } from '@applyfields/types';
import { highestEducation } from '@/lib/education-catalog';
import { Share2, ExternalLink, Settings } from 'lucide-react';
import { CandidateCardModal } from '@/components/profile/candidate-card-modal';
import { useLanguage } from '@/lib/i18n/language-context';
import { useProfileText } from '@/lib/i18n/profile-text';

// Split Modular Sections
import { AvatarPicker } from '@/components/profile/avatar-picker';
import { MissingDetailsCard } from '@/components/profile/missing-details-card';
import { FilledMark, ProfileSectionsContext } from '@/components/profile/profile-section';
import { PersonalSection } from '@/components/profile/personal-section';
import { AddressDomicileSection } from '@/components/profile/address-domicile-section';
import { EducationSection, EDUCATION_LEVEL_LABELS } from '@/components/profile/education-section';
import { PreferencesSection } from '@/components/profile/preferences-section';
import { SkillsLanguagesSection } from '@/components/profile/skills-languages-section';
import { ResumeAutofill } from '@/components/profile/resume-autofill-card';
import { CompetitiveExamScoresCard, type CompetitiveExamScore } from '@/components/profile/competitive-exam-scores-card';
import { BoyArt, Spinner } from '@applyfields/ui';

export const INDIAN_STATES: { code: string; name: string }[] = [
  { code: 'AP', name: 'Andhra Pradesh' },
  { code: 'AR', name: 'Arunachal Pradesh' },
  { code: 'AS', name: 'Assam' },
  { code: 'BR', name: 'Bihar' },
  { code: 'CG', name: 'Chhattisgarh' },
  { code: 'GA', name: 'Goa' },
  { code: 'GJ', name: 'Gujarat' },
  { code: 'HR', name: 'Haryana' },
  { code: 'HP', name: 'Himachal Pradesh' },
  { code: 'JH', name: 'Jharkhand' },
  { code: 'KA', name: 'Karnataka' },
  { code: 'KL', name: 'Kerala' },
  { code: 'MP', name: 'Madhya Pradesh' },
  { code: 'MH', name: 'Maharashtra' },
  { code: 'MN', name: 'Manipur' },
  { code: 'ML', name: 'Meghalaya' },
  { code: 'MZ', name: 'Mizoram' },
  { code: 'NL', name: 'Nagaland' },
  { code: 'OD', name: 'Odisha' },
  { code: 'PB', name: 'Punjab' },
  { code: 'RJ', name: 'Rajasthan' },
  { code: 'SK', name: 'Sikkim' },
  { code: 'TN', name: 'Tamil Nadu' },
  { code: 'TS', name: 'Telangana' },
  { code: 'TR', name: 'Tripura' },
  { code: 'UP', name: 'Uttar Pradesh' },
  { code: 'UK', name: 'Uttarakhand' },
  { code: 'WB', name: 'West Bengal' },
  { code: 'AN', name: 'Andaman & Nicobar' },
  { code: 'CH', name: 'Chandigarh' },
  { code: 'DH', name: 'Dadra & Nagar Haveli and Daman & Diu' },
  { code: 'DL', name: 'Delhi' },
  { code: 'JK', name: 'Jammu & Kashmir' },
  { code: 'LA', name: 'Ladakh' },
  { code: 'LD', name: 'Lakshadweep' },
  { code: 'PY', name: 'Puducherry' },
];

const SECTIONS = [
  { id: 'personal-section', label: 'personal_title' },
  { id: 'address-domicile-section', label: 'address_title' },
  { id: 'skills-languages-section', label: 'skills_title' },
  { id: 'education-section', label: 'edu_title' },
  { id: 'exam-scores-section', label: 'exam_title' },
  { id: 'preferences-section', label: 'pref_title' },
] as const;

export default function ProfilePage() {
  const { t } = useLanguage();
  const tx = useProfileText();

  // Authentication & Data state
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserSummary | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [educations, setEducations] = useState<UserEducation[]>([]);
  const [isGuest, setIsGuest] = useState(false);
  const [syncError, setSyncError] = useState<'syncing' | 'sync_slow' | null>(null);
  const [examScores, setExamScores] = useState<CompetitiveExamScore[]>([]);

  // Sections unfolded on a phone; larger screens show them all
  const [openSections, setOpenSections] = useState<ReadonlySet<string>>(new Set());

  // Shareable Candidate Card Modal
  const [showCandidateCardModal, setShowCandidateCardModal] = useState(false);

  const loadData = useCallback(async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setSyncError(null);

    const hasLocalSession =
      typeof window !== 'undefined' &&
      Boolean(localStorage.getItem('currentUser') || localStorage.getItem('accessToken'));

    if (hasLocalSession && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('currentUser');
        if (raw) {
          const parsed = JSON.parse(raw) as UserSummary;
          setCurrentUser((prev) => prev ?? parsed);
        }
      } catch {
        // ignore invalid JSON
      }
    }

    const { data: res, status } = await apiGetWithStatus<MeResponse>('/me', undefined, {
      cache: 'no-store',
    });

    if (res && res.user) {
      setIsGuest(false);
      setCurrentUser(res.user);
      if (typeof window !== 'undefined') {
        const cachedName = res.profile?.full_name?.trim();
        localStorage.setItem(
          'currentUser',
          JSON.stringify({ ...res.user, ...(cachedName ? { full_name: cachedName } : {}) }),
        );
      }
      if (res.profile) {
        setProfile(res.profile);
      }
      if (res.education) {
        setEducations(res.education);
      }
      setLoading(false);
      return;
    }

    // Only treat an explicit 401 as signed out
    if (status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('currentUser');
        localStorage.removeItem('accessToken');
      }
      setCurrentUser(null);
      setIsGuest(true);
      setLoading(false);
      return;
    }

    // Transient cold start / timeout / 5xx while user has an active local session:
    // keep them signed in and retry once instead of flashing "Sign In / Register"
    if (hasLocalSession) {
      setIsGuest(false);
      setSyncError('syncing');
      setLoading(false);
      setTimeout(async () => {
        const retry = await apiGetWithStatus<MeResponse>('/me', undefined, { cache: 'no-store' });
        if (retry.data?.user) {
          setSyncError(null);
          setCurrentUser(retry.data.user);
          if (retry.data.profile) setProfile(retry.data.profile);
          if (retry.data.education) setEducations(retry.data.education);
        } else if (retry.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('accessToken');
          }
          setCurrentUser(null);
          setIsGuest(true);
        } else {
          setSyncError('sync_slow');
        }
      }, 1500);
      return;
    }

    setIsGuest(true);
    setLoading(false);
  }, []);

  // Load profile on mount & sync on auth changes
  useEffect(() => {
    void loadData(true);

    const handleAuthChanged = () => {
      void loadData(false);
    };
    window.addEventListener('auth-changed', handleAuthChanged);
    window.addEventListener('storage', handleAuthChanged);
    return () => {
      window.removeEventListener('auth-changed', handleAuthChanged);
      window.removeEventListener('storage', handleAuthChanged);
    };
  }, [loadData]);

  // Which sections count as filled in (ticks in the section list and on the folded headings)
  const filled = useMemo<Record<string, boolean>>(() => {
    const has = (...prefixes: string[]) =>
      (profile?.special_conditions || []).some((c) => prefixes.some((p) => c.startsWith(p)));
    return {
      'personal-section': Boolean(profile?.full_name && profile.date_of_birth && profile.gender && profile.category),
      'address-domicile-section': Boolean(profile?.state_code && profile.district && profile.domicile_state_code),
      'skills-languages-section': has('skill:', 'lang:', 'cert:'),
      'education-section': educations.length > 0,
      'exam-scores-section': examScores.length > 0,
      'preferences-section': Boolean(profile?.is_public) || has('pref:'),
    };
  }, [profile, educations, examScores]);

  const toggleSection = (id: string) =>
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  /** Unfold the section first, so the page has its final height when it scrolls. */
  const jumpTo = (id: string) => {
    flushSync(() => setOpenSections((prev) => new Set(prev).add(id)));
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  // /profile#resume (linked from Resume Maker): the section only exists once the profile has loaded
  const ready = !loading && !isGuest;
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!ready || !id) return;
    const frame = requestAnimationFrame(() => {
      flushSync(() => setOpenSections((prev) => new Set(prev).add(id)));
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  // User initials for sidebar avatar placeholder
  const initials = useMemo(() => {
    const name = profile?.full_name?.trim();
    if (name) {
      const parts = name.split(/\s+/);
      return parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();
    }
    if (currentUser?.email) {
      return currentUser.email.slice(0, 2).toUpperCase();
    }
    return 'AF';
  }, [profile?.full_name, currentUser?.email]);

  // Only a saved, switched-on link. A made-up one could open someone else's page.
  const publicHandle = profile?.is_public && profile.handle ? profile.handle : null;

  const stateObj = INDIAN_STATES.find((s) => s.code === profile?.state_code);
  const domicileObj = INDIAN_STATES.find((s) => s.code === profile?.domicile_state_code);
  const highestEdu = highestEducation(educations);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 flex flex-col items-center justify-center min-h-[400px]">
        <Spinner size={32} className="text-[#0E7BF4] mb-4" />
        <p className="text-sm font-semibold text-slate-500">{tx('loading')}</p>
      </div>
    );
  }

  if (isGuest) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <BoyArt pose="sign-in" className="mb-4 max-w-xs" />
        <h1 className="text-xl font-bold text-slate-900 mb-2">{tx('guest_title')}</h1>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          {tx('guest_text')}
        </p>
        <Link
          href="/login?next=/profile"
          className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-[#0E7BF4] text-white text-xs font-bold shadow-sm hover:bg-blue-600 transition-colors"
        >
          {tx('guest_button')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {syncError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900 flex items-center justify-between gap-3">
          <span>{tx(syncError)}</span>
          <button
            type="button"
            onClick={() => void loadData(true)}
            className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-amber-700 transition"
          >
            {tx('retry')}
          </button>
        </div>
      )}

      {/* Photo, name and actions */}
      <div className="rounded-3xl bg-white border border-slate-200/80 p-5 md:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex min-w-0 items-center gap-5">
          <AvatarPicker profile={profile} initials={initials} onProfileUpdate={setProfile} />

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl md:text-2xl font-black text-[#082046] tracking-tight break-words">
                {profile?.full_name || tx('my_profile')}
              </h1>
              {profile?.is_public && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  {tx('public_badge')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 font-medium break-words">
              {[currentUser?.email || currentUser?.phone, stateObj?.name, profile?.category].filter(Boolean).join(' • ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowCandidateCardModal(true)}
            className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors shadow-2xs"
          >
            <Share2 className="size-3.5 text-[#0E7BF4]" />
            {tx('share')}
          </button>

          {publicHandle && (
            <Link
              href={`/u/${publicHandle}`}
              target="_blank"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="size-3.5" />
              {tx('view_live')}
            </Link>
          )}

          {/* Phones have no settings icon in the top bar, so it lives here too */}
          <Link
            href="/settings"
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
          >
            <Settings className="size-3.5" />
            {t('nav_settings', 'Settings')}
          </Link>
        </div>
      </div>

      <MissingDetailsCard profile={profile} educations={educations} onJump={jumpTo} />

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6 items-start">
        {/* Section list. Phones don't need it: there the folded headings are the list. */}
        <nav
          aria-label={tx('sections')}
          className="hidden lg:block sticky top-28 rounded-2xl bg-white border border-slate-200/80 p-4 shadow-xs space-y-1"
        >
          <p className="pb-2 text-xs font-bold uppercase tracking-wider text-slate-500 px-2.5">{tx('sections')}</p>
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpTo(sec.id)}
              className="w-full flex items-center gap-3 py-2 px-2.5 rounded-xl text-left hover:bg-slate-50 transition-colors"
            >
              <FilledMark filled={filled[sec.id]} />
              <span className="text-xs font-medium text-slate-700">{tx(sec.label)}</span>
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-3 lg:space-y-6">
          <ProfileSectionsContext.Provider value={{ open: openSections, toggle: toggleSection, filled }}>
            <PersonalSection
              profile={profile}
              user={currentUser}
              onProfileUpdate={setProfile}
              onUserUpdate={setCurrentUser}
            />
            <ResumeAutofill
              profile={profile}
              educations={educations}
              onProfileUpdate={setProfile}
              onEducationsChange={setEducations}
            />
            <AddressDomicileSection profile={profile} onProfileUpdate={setProfile} />
            <SkillsLanguagesSection profile={profile} onProfileUpdate={setProfile} />
            <EducationSection educations={educations} onEducationsChange={setEducations} />
            <CompetitiveExamScoresCard onScoresChange={setExamScores} />
            <PreferencesSection profile={profile} onProfileUpdate={setProfile} />
          </ProfileSectionsContext.Provider>
        </div>
      </div>

      {/* Shareable Candidate Portfolio Modal */}
      <CandidateCardModal
        isOpen={showCandidateCardModal}
        onClose={() => setShowCandidateCardModal(false)}
        onTurnOn={() => {
          setShowCandidateCardModal(false);
          jumpTo('preferences-section');
        }}
        candidate={{
          handle: publicHandle,
          fullName: profile?.full_name?.trim() || 'Candidate',
          avatarUrl: profile?.avatar_url || 'pixel-scholar',
          stateName: stateObj?.name || profile?.state_code || undefined,
          district: profile?.district || undefined,
          domicileState: domicileObj?.name || profile?.domicile_state_code || undefined,
          highestDegree: highestEdu?.degree || (highestEdu ? EDUCATION_LEVEL_LABELS[highestEdu.level] : undefined),
          stream: highestEdu?.stream || undefined,
          institution: highestEdu?.institution_name || highestEdu?.board_or_university || undefined,
          yearOfPassing: highestEdu?.year_of_passing ?? undefined,
          score: highestEdu?.score != null ? highestEdu.score : undefined,
          scoreType: highestEdu?.score_type ?? undefined,
          skills: (profile?.special_conditions || [])
            .filter((c) => c.startsWith('skill:') || c.startsWith('lang:'))
            .map((c) => c.replace(/^(skill|lang):/, '')),
          targetJobTypes: (profile?.special_conditions || [])
            .filter((c) => c.startsWith('pref:'))
            .map((c) => c.replace('pref:', '')),
          examScores,
        }}
      />
    </div>
  );
}
