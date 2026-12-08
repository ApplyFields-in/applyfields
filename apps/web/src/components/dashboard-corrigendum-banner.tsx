'use client';

import React from 'react';
import Link from 'next/link';
import { buttonClass, cn } from '@applyfields/ui';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  Download,
  FileCheck2,
  Megaphone,
  Sparkles,
  Users,
} from 'lucide-react';

export interface CorrigendumBulletin {
  id: string;
  category:
    | 'admit_card'
    | 'answer_key'
    | 'date_extension'
    | 'vacancy_revision'
    | 'syllabus_change'
    | 'postponement'
    | 'other';
  title: string;
  opportunity_title: string;
  opportunity_slug?: string;
  summary: string;
  effective_date: string;
  new_deadline?: string | null;
  official_pdf_url?: string | null;
}

const CATEGORY_STYLES: Record<
  string,
  {
    label: string;
    pillClass: string;
    dotClass?: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  admit_card: {
    label: 'Admit Card Live',
    pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 ring-1 ring-emerald-500/15',
    dotClass: 'bg-emerald-500',
    icon: FileCheck2,
  },
  answer_key: {
    label: 'Answer Key Live',
    pillClass: 'bg-sky-50 text-sky-800 border-sky-200 ring-1 ring-sky-500/15',
    dotClass: 'bg-sky-500',
    icon: Sparkles,
  },
  date_extension: {
    label: 'Deadline Extended',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-300 ring-1 ring-amber-500/20',
    dotClass: 'bg-amber-500',
    icon: Clock,
  },
  vacancy_revision: {
    label: 'Vacancy Revised',
    pillClass: 'bg-indigo-50 text-indigo-800 border-indigo-200 ring-1 ring-indigo-500/15',
    icon: Users,
  },
  syllabus_change: {
    label: 'Syllabus Amendment',
    pillClass: 'bg-violet-50 text-violet-800 border-violet-200 ring-1 ring-violet-500/15',
    icon: Megaphone,
  },
  postponement: {
    label: 'Exam Rescheduled',
    pillClass: 'bg-rose-50 text-rose-800 border-rose-200 ring-1 ring-rose-500/20',
    dotClass: 'bg-rose-500',
    icon: AlertTriangle,
  },
};

interface Props {
  bulletins: CorrigendumBulletin[];
  className?: string;
}

export function DashboardCorrigendumBanner({ bulletins, className }: Props) {
  if (!bulletins || bulletins.length === 0) return null;

  return (
    <div className={cn('space-y-3.5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid size-8 place-items-center rounded-xl bg-[#e0edfb] text-[#0e7bf4] border border-[#0e7bf4]/20 shadow-2xs">
            <Megaphone className="size-4" />
          </span>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-[#082046]">
              Active Corrigenda &amp; Urgent Exam Bulletins
            </h3>
            <p className="text-[11px] text-[#536780]">
              Verified amendments, date extensions, and admit card notices
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#082046] px-3 py-1 text-[11px] font-bold text-white shadow-2xs">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" />
          </span>
          {bulletins.length} Official Update{bulletins.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 items-stretch">
        {bulletins.map((item) => {
          const meta = CATEGORY_STYLES[item.category] ?? {
            label: 'Official Notice',
            pillClass: 'bg-slate-100 text-slate-800 border-slate-200',
            icon: Megaphone,
          };
          const PillIcon = meta.icon;

          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-3xl border border-[#c4d2e3] bg-white p-5 shadow-xs hover:border-[#0e7bf4]/50 hover:shadow-md transition-all"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow-2xs',
                      meta.pillClass,
                    )}
                  >
                    {meta.dotClass ? (
                      <span className="relative flex size-1.5">
                        <span
                          className={cn(
                            'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                            meta.dotClass,
                          )}
                        />
                        <span className={cn('relative inline-flex size-1.5 rounded-full', meta.dotClass)} />
                      </span>
                    ) : (
                      <PillIcon className="size-3 shrink-0" />
                    )}
                    <span>{meta.label}</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F4F8] border border-[#d5deea] px-2.5 py-1 text-[11px] font-semibold text-[#435775]">
                    <Calendar className="size-3 text-[#0e7bf4]" />
                    <span>{item.effective_date}</span>
                  </span>
                </div>

                <div className="mt-3 space-y-1.5">
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#0e7bf4]">
                    {item.opportunity_title}
                  </span>
                  <h4 className="text-sm font-extrabold text-[#082046] leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#536780] leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                {item.new_deadline && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-300/90 px-3 py-1 text-[11px] font-bold text-amber-950 shadow-2xs">
                    <Clock className="size-3.5 text-amber-600 shrink-0" />
                    <span>Revised Deadline:</span>
                    <span className="font-mono font-extrabold text-emerald-700">{item.new_deadline}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs">
                {item.opportunity_slug ? (
                  <Link
                    href={`/opportunities/${item.opportunity_slug}`}
                    className="font-bold text-[#0e7bf4] hover:text-[#082046] hover:underline inline-flex items-center gap-1 text-xs transition-colors"
                  >
                    View Opportunity Details <ArrowRight className="size-3.5" />
                  </Link>
                ) : (
                  <span />
                )}

                {item.official_pdf_url && (
                  <a
                    href={item.official_pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass({
                      variant: 'secondary',
                      size: 'sm',
                      className: 'gap-1.5 text-[11px] h-8 px-3 rounded-xl font-bold',
                    })}
                  >
                    <Download className="size-3.5" /> Official Gazette
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
