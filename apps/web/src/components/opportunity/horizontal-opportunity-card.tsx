'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Bookmark } from 'lucide-react';
import type { OpportunityCard, OpportunityType } from '@applyfields/types';
import { DeadlineDot, formatDate } from '@/lib/format';
import { apiPut, apiDelete } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';

import { useLanguage } from '@/lib/i18n/language-context';
import { SaveBurst } from '@/components/save-burst';

export interface ExtendedOpportunityCard extends Omit<OpportunityCard, 'type'> {
  type: OpportunityType | 'service';
}

export function HorizontalOpportunityCard({
  item,
  extra,
}: {
  item: ExtendedOpportunityCard;
  /** Optional control shown beside the bookmark (e.g. the reminder toggle on /saved). */
  extra?: React.ReactNode;
}) {
  const { t } = useLanguage();
  const [isSaved, setIsSaved] = useState(Boolean(item.saved));
  const [pulse, setPulse] = useState(0); // bumped per click to replay the save animation

  // Human-readable type label
  const typeLabel =
    item.type === 'govt_job'
      ? t('card_type_govt_job')
      : item.type === 'exam'
        ? t('card_type_exam')
        : item.type === 'scholarship'
          ? t('card_type_scholarship')
          : item.type === 'admission'
            ? t('card_type_admission')
            : t('card_type_service');

  // Eligibility chip — hidden when the listing has no real qualification ("See notification")
  const hasQualification = Boolean(item.qualification) && !/^see notification$/i.test(item.qualification.trim());
  const eligibilityLabel =
    item.qualification?.toLowerCase().includes('graduate') || item.qualification?.toLowerCase().includes('bachelor')
      ? t('card_qual_graduate')
      : item.qualification?.toLowerCase().includes('12th')
        ? t('card_qual_12th')
        : item.type === 'scholarship'
          ? t('card_qual_income')
          : item.type === 'service'
            ? t('card_qual_citizen')
            : item.qualification || t('card_qual_eligible');

  const linkHref =
    item.type === 'govt_job'
      ? `/jobs/${item.slug}`
      : item.type === 'exam'
        ? `/exams/${item.slug}`
        : item.type === 'scholarship'
          ? `/scholarships/${item.slug}`
          : item.type === 'admission'
            ? `/admissions/${item.slug}`
            : `/services/${item.slug}`;

  async function toggleSave(e: React.MouseEvent) {
    e.preventDefault();
    const nextState = !isSaved;
    setIsSaved(nextState);
    setPulse((n) => n + 1);

    const path = `/saved/${item.type === 'service' ? 'service' : 'opportunity'}/${encodeURIComponent(item.slug)}`;
    const res = nextState ? await apiPut(path, {}) : await apiDelete(path);
    if (res.status === 401) {
      window.location.href = '/login';
      return;
    }
    if (res.error) {
      setIsSaved(!nextState); // undo: the save didn't happen
      showAppToast({
        message:
          res.status === 404
            ? 'This is a demo listing, so it can’t be saved. Real listings save normally.'
            : res.error || 'Could not save right now. Please try again.',
        type: 'info',
      });
      return;
    }
    showAppToast(
      nextState
        ? { message: 'Saved to your list.', actionLabel: 'View Saved →', actionHref: '/saved', type: 'success' }
        : { message: 'Removed from saved items.', type: 'remove' },
    );
  }

  const deadlineFormatted = item.last_date ? formatDate(item.last_date) : t('card_rolling');
  const daysText =
    typeof item.days_left === 'number'
      ? item.days_left > 0
        ? ` · ${item.days_left}${t('card_days_left_short')}`
        : item.days_left === 0
          ? ` · ${t('card_closing_today')}`
          : ` · ${t('card_ended')}`
      : '';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left Info Column */}
      <div className="space-y-2 min-w-0 flex-1">
        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {typeLabel}
          </span>
          {(hasQualification || item.type === 'scholarship' || item.type === 'service') && (
            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#0e7bf4] flex items-center gap-1">
              <span>✓</span>
              <span>{eligibilityLabel}</span>
            </span>
          )}
        </div>

        {/* Opportunity Title & Source */}
        <div>
          <Link
            href={linkHref}
            className="font-bold text-base text-slate-900 hover:text-[#0e7bf4] transition-colors leading-snug line-clamp-1"
          >
            {item.title}
          </Link>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {t('card_source')}: {item.organization || 'Official Portal'}
          </p>
        </div>
      </div>

      {/* Right Metrics & Actions (Matching Images 2 & 5) */}
      <div className="flex flex-wrap md:flex-nowrap items-center justify-between md:justify-end gap-x-4 gap-y-3 sm:gap-x-8 md:shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
        {/* Deadline */}
        <div className="text-left min-w-[100px]">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{t('card_deadline')}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <DeadlineDot days={item.days_left ?? null} />
            {deadlineFormatted}

            <span className="text-slate-500 font-normal">{daysText}</span>
          </p>
        </div>

        {extra}

        {/* Bookmark Action */}
        <button
          type="button"
          onClick={toggleSave}
          aria-label={isSaved ? t('card_remove_saved') : t('card_save_item')}
          aria-pressed={isSaved}
          className={`relative p-2 rounded-xl transition-colors active:scale-95 ${
            isSaved ? 'text-[#0e7bf4] bg-blue-50' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
          }`}
        >
          {pulse > 0 && isSaved && <SaveBurst key={pulse} />}
          <Bookmark
            key={pulse}
            className={`size-4 ${isSaved ? 'fill-current' : ''} ${pulse > 0 ? (isSaved ? 'af-save-pop' : 'af-save-unpop') : ''}`}
          />
        </button>

        {/* View Details Action */}
        <Link
          href={linkHref}
          className="px-3.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors shrink-0"
        >
          {t('card_view_details')}
        </Link>
      </div>
    </div>
  );
}
