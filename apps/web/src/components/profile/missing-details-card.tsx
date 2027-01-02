'use client';

import React from 'react';
import { CheckCircle2, Plus } from 'lucide-react';
import type { UserEducation, UserProfile } from '@applyfields/types';
import { useLanguage } from '@/lib/i18n/language-context';
import { useProfileText } from '@/lib/i18n/profile-text';

/** Same five fields as EligibilityService.missing in the API: what the eligibility rules read. */
function missingDetails(profile: UserProfile | null, educations: UserEducation[]) {
  return (
    [
      ['date_of_birth', 'personal-section', profile?.date_of_birth],
      ['gender', 'personal-section', profile?.gender],
      ['category', 'personal-section', profile?.category],
      ['domicile_state_code', 'address-domicile-section', profile?.domicile_state_code],
      ['education', 'education-section', educations.length],
    ] as const
  ).filter(([, , value]) => !value);
}

/** Top of the profile page: the details eligibility checks still need, each one a jump to its section. */
export function MissingDetailsCard({
  profile,
  educations,
  onJump,
}: {
  profile: UserProfile | null;
  educations: UserEducation[];
  onJump: (sectionId: string) => void;
}) {
  const { t } = useLanguage();
  const tx = useProfileText();
  const missing = missingDetails(profile, educations);

  if (missing.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
        <CheckCircle2 className="size-4 shrink-0" />
        {t('dash_profile_ready')}
      </p>
    );
  }

  return (
    <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-5 sm:p-6">
      <h2 className="text-base font-bold text-[#082046]">{tx('missing_title')}</h2>
      <p className="mt-0.5 text-xs text-slate-600">{t('dash_profile_add')}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {missing.map(([field, section]) => (
          <button
            key={field}
            type="button"
            onClick={() => onJump(section)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm font-semibold text-[#082046] transition-colors hover:border-[#0E7BF4] hover:text-[#0E7BF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7BF4]"
          >
            <Plus className="size-4 text-[#0E7BF4]" />
            {t(`profile_gap_${field}`)}
          </button>
        ))}
      </div>
    </section>
  );
}
