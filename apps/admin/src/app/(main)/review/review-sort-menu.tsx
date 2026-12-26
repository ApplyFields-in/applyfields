'use client';

import type { ReviewSort } from '@applyfields/types';
import { ArrowUpDown, Radar } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';

const SORTS: { value: ReviewSort; label: string }[] = [
  { value: 'newest', label: 'Newest found' },
  { value: 'oldest', label: 'Oldest found' },
  { value: 'closing', label: 'Closing soonest' },
  { value: 'confidence', label: 'Lowest confidence first' },
];

/** Sort for the review queue. */
export function ReviewSortMenu({ value }: { value: ReviewSort }) {
  return <QueueSelect param="sort" fallback="newest" value={value} options={SORTS} label="Sort" icon={<ArrowUpDown />} />;
}

/** Show the drafts of one website only. */
export function ReviewSourceMenu({ value, sources }: { value: string; sources: string[] }) {
  const options = [
    { value: '', label: 'All websites' },
    ...sources.map((s) => ({ value: s, label: s.toUpperCase() })),
  ];
  return <QueueSelect param="source" fallback="" value={value} options={options} label="Website" icon={<Radar />} />;
}

/** A dropdown that sets one URL filter; keeps the other filters, goes back to page 1. */
function QueueSelect({
  param,
  fallback,
  value,
  options,
  label,
  icon,
}: {
  param: string;
  /** the value that needs no URL parameter */
  fallback: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
  icon: ReactNode;
}) {
  const router = useRouter();
  const params = useSearchParams();

  return (
    <label className="inline-flex items-center gap-2 text-xs font-semibold text-teal/70 [&>svg]:size-3.5">
      {icon}
      <span className="sr-only sm:not-sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => {
          const q = new URLSearchParams(params.toString());
          if (e.target.value === fallback) q.delete(param);
          else q.set(param, e.target.value);
          q.delete('page');
          router.push(q.size ? `/review?${q}` : '/review');
        }}
        className="h-8 rounded-full border border-teal/15 bg-cream px-3 text-xs font-semibold text-teal shadow-clay focus:outline-none focus:ring-2 focus:ring-teal/30"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
