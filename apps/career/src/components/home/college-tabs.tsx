'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { InstitutionSummary } from '@applyfields/types';
import { ArrowRight, MapPin, Trophy } from 'lucide-react';
import { SaveButton } from '@/components/save-button';

export type CollegeTab = { key: string; label: string; colleges: InstitutionSummary[] };

/** Home: a few colleges per stream (Engineering, Medical, …) with a link to the full list for that stream. */
export function CollegeTabs({ tabs }: { tabs: CollegeTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const tab = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!tab) return null;

  return (
    <div>
      <div role="tablist" aria-label="College streams" className="mb-4 inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-[#e3cfa9] bg-white p-1 scrollbar-none">
        {tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            type="button"
            aria-selected={t.key === tab.key}
            onClick={() => setActive(t.key)}
            className={`min-h-8 shrink-0 rounded-full px-4 text-xs font-semibold transition ${
              t.key === tab.key ? 'bg-[#082046] text-white' : 'text-[#435775] hover:text-[#082046]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tab.colleges.map((c) => {
          const place = c.accreditation?.location_shown || [c.city, c.state_code].filter(Boolean).join(', ') || 'India';
          return (
            <article
              key={c.slug}
              className="group relative flex flex-col gap-2 rounded-2xl border border-[#e8dcc6] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#c9b48f] hover:shadow-[0_14px_30px_-18px_rgba(8,32,70,0.35)]"
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#082046] text-sm font-black text-white">
                  {(c.short_name || c.name).slice(0, 2).toUpperCase()}
                </span>
                <h3 className="min-w-0 flex-1 text-[15px] leading-snug font-bold text-[#082046]">
                  <Link href={`/colleges/${c.slug}`} className="line-clamp-2 outline-none after:absolute after:inset-0 after:rounded-2xl">
                    {c.name}
                  </Link>
                </h3>
                <div className="relative z-10">
                  <SaveButton itemType="institution" slug={c.slug} title={c.name} />
                </div>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-[#5b6b82]">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{place}</span>
              </p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                {c.ranking_text && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#fff3dc] px-2.5 py-1 text-[11px] font-semibold text-[#8a5a00]">
                    <Trophy className="size-3" aria-hidden="true" /> {c.ranking_text}
                  </span>
                )}
                {c.ownership && (
                  <span className="rounded-full bg-[#eef3fa] px-2.5 py-1 text-[11px] font-semibold text-[#3c5577] capitalize">{c.ownership}</span>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Link
        href={`/colleges?stream=${encodeURIComponent(tab.key)}`}
        className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#082046] px-5 text-sm font-semibold text-[#082046] transition hover:bg-[#082046] hover:text-white"
      >
        View all {tab.label.toLowerCase()} colleges <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
