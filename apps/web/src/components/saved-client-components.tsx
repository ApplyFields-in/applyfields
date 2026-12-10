'use client';

import React from 'react';
import Link from 'next/link';
import { Bookmark, LogIn } from 'lucide-react';
import { cn } from '@applyfields/ui';
import { useLanguage } from '@/lib/i18n/language-context';
import type { OpportunityType, SavedList } from '@applyfields/types';
import { PrintExportButton } from '@/components/print-export-button';

type Filter = OpportunityType | 'service';

export function SavedPageHeader() {
  const { t } = useLanguage();

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0e7bf4]">
        <Bookmark className="size-4" />
        <span>{t('saved_eyebrow', 'My space')}</span>
      </div>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#082046] sm:text-3xl">
        {t('saved_title', 'Saved Opportunities')}
      </h1>
      <p className="mt-1 max-w-2xl text-sm text-[#435775]">
        {t(
          'saved_desc',
          'Jobs, exams, scholarships, admissions and services you saved. We remind you before the last date and tell you when there’s an update.',
        )}
      </p>
    </div>
  );
}

export function SavedLoginRequired() {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-[#c4d2e3] bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F0F4F8] text-[#082046]">
        <LogIn className="size-6" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-[#082046]">
        {t('saved_login_title', 'Log in to see what you saved')}
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#435775]">
        {t(
          'saved_login_desc',
          'Save opportunities and get reminders before the last date, plus admit cards and results as they come out.',
        )}
      </p>
      <div className="mt-5">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 rounded-xl bg-[#082046] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#061835]"
        >
          <LogIn className="size-4" />
          {t('nav_sign_in', 'Log in')}
        </Link>
      </div>
    </div>
  );
}

export function SavedPageNav({
  filters,
  activeFilter,
  data,
  itemsCount,
  remindersActive = false,
}: {
  filters: { key: Filter; label: string }[];
  activeFilter: Filter | null;
  data: SavedList;
  itemsCount: number;
  /** The "My reminders" tab is open (Saved → ?tab=reminders). */
  remindersActive?: boolean;
}) {
  const { t } = useLanguage();

  const getFilterLabel = (key: Filter, fallback: string) => {
    switch (key) {
      case 'govt_job':
        return t('footer_gov_jobs', fallback);
      case 'exam':
        return t('footer_exams', fallback);
      case 'scholarship':
        return t('footer_scholarships', fallback);
      case 'admission':
        return t('footer_admissions', fallback);
      case 'service':
        return t('footer_services', fallback);
      default:
        return fallback;
    }
  };

  const kindOf = (i: SavedList['items'][number]): Filter => i.card?.type ?? 'service';
  const count = (f: Filter) => data.items.filter((i) => kindOf(i) === f).length;
  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
      active
        ? 'bg-[#082046] text-white shadow-sm'
        : 'bg-[#F0F4F8] text-[#435775] hover:bg-[#e2eaf4] hover:text-[#082046]',
    );

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#c4d2e3] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <nav aria-label="Filter saved items" className="flex gap-1.5 overflow-x-auto scrollbar-none">
        <Link
          href="/saved"
          className={chip(!activeFilter && !remindersActive)}
          aria-current={!activeFilter && !remindersActive ? 'page' : undefined}
        >
          {t('apps_all_filter', 'All')} ({data.total})
        </Link>
        {filters.map((f) => (
          <Link
            key={f.key}
            href={`/saved?type=${f.key}`}
            className={chip(activeFilter === f.key)}
            aria-current={activeFilter === f.key ? 'page' : undefined}
          >
            {getFilterLabel(f.key, f.label)} ({count(f.key)})
          </Link>
        ))}
        <Link
          href="/saved?tab=reminders"
          className={chip(remindersActive)}
          aria-current={remindersActive ? 'page' : undefined}
        >
          {t('saved_my_reminders', 'My reminders')}
        </Link>
      </nav>

      {itemsCount > 0 && (
        <div className="shrink-0">
          <PrintExportButton
            label={t('saved_export_btn', 'Export Saved Report / PDF')}
            documentTitle="My Saved Opportunities & Applications Report - ApplyFields"
          />
        </div>
      )}
    </div>
  );
}

export function SavedEmptyState({ hasFilter }: { hasFilter: boolean }) {
  const { t } = useLanguage();

  return (
    <div className="rounded-2xl border border-[#c4d2e3] bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-[#F0F4F8] text-[#082046]">
        <Bookmark className="size-6" />
      </div>
      <h2 className="mt-4 text-lg font-bold text-[#082046]">
        {hasFilter ? t('saved_empty_title', 'Nothing saved here yet') : t('saved_empty_title', 'Nothing saved yet')}
      </h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-[#435775]">
        {t(
          'saved_empty_desc',
          'Tap the bookmark on any job, exam, scholarship or admission to save it and get reminders.',
        )}
      </p>
      <div className="mt-5">
        <Link
          href="/jobs"
          className="inline-flex items-center gap-2 rounded-xl border border-[#c4d2e3] bg-[#F8FBFF] px-4 py-2.5 text-xs font-semibold text-[#082046] transition hover:bg-[#F0F4F8]"
        >
          {t('saved_explore_btn', 'Browse government jobs')}
        </Link>
      </div>
    </div>
  );
}
