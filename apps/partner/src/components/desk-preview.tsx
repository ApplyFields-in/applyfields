'use client';

import { useEffect, useState } from 'react';
import { OtpInput } from '@applyfields/ui';

const CODE = '4817';
/* One loop of the example: the visitor's code is typed, checked, and their job moves from waiting to done. */
const FRAMES = [
  { code: '', status: 'idle', row: 'Arrived', ms: 1400 },
  { code: '4', status: 'idle', row: 'Arrived', ms: 260 },
  { code: '48', status: 'idle', row: 'Arrived', ms: 260 },
  { code: '481', status: 'idle', row: 'Arrived', ms: 260 },
  { code: CODE, status: 'idle', row: 'Arrived', ms: 420 },
  { code: CODE, status: 'checking', row: 'Arrived', ms: 1100 },
  { code: CODE, status: 'success', row: 'At counter', ms: 2600 },
  { code: '', status: 'idle', row: 'Done', ms: 2200 },
] as const;

/* Sample rows. Illustrative only: marked as an example for screen readers. */
const QUEUE = [
  { time: '10:00', service: 'PAN card, new application', status: 'Done' },
  { time: '10:30', service: 'Aadhaar address update', status: null }, // follows the loop
  { time: '11:15', service: 'Caste certificate', status: 'Booked' },
  { time: 'Walk-in', service: 'Xerox and lamination', status: 'Waiting' },
];

/** A small picture of the desk a centre gets, playing one start code over and over. Stands still with reduced motion. */
export function DeskPreview() {
  const [at, setAt] = useState(4);
  const frame = FRAMES[at];

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setAt((at + 1) % FRAMES.length), frame.ms);
    return () => clearTimeout(t);
  }, [at, frame.ms]);

  return (
    <figure aria-label="Example of a centre's desk on ApplyFields" className="w-full">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_1px_0_rgba(0,0,0,0.04),0_24px_48px_-24px_rgba(0,0,0,0.18)]">
        <div className="flex items-baseline justify-between border-b border-zinc-200 bg-[#F5F5F5] px-5 py-3.5">
          <span className="text-sm font-semibold">Today</span>
          <span className="text-xs text-zinc-500">4 bookings</span>
        </div>
        <ul className="divide-y divide-zinc-100">
          {QUEUE.map((row) => {
            const status = row.status ?? frame.row;
            return (
              <li key={row.service} className={`grid grid-cols-[4rem_1fr_auto] items-center gap-3 px-5 py-3 text-sm transition-colors duration-500 ${row.status === null && status === 'At counter' ? 'bg-emerald-50' : ''}`}>
                <span className="tabular-nums text-zinc-500">{row.time}</span>
                <span className={`transition-colors duration-500 ${status === 'Done' ? 'text-zinc-400 line-through' : 'text-zinc-900'}`}>{row.service}</span>
                <span key={status} className={`text-xs ${row.status === null ? 'pa-swap' : ''} ${status === 'At counter' ? 'font-semibold text-emerald-700' : 'text-zinc-500'}`}>
                  {status}
                </span>
              </li>
            );
          })}
        </ul>
        <div className="border-t border-zinc-200 px-5 py-5">
          <p className="mb-3 text-xs text-zinc-500">Start code from the citizen&apos;s app</p>
          <div inert aria-hidden="true">
            <OtpInput length={4} value={frame.code} status={frame.status} onChange={() => {}} autoFocus={false} paste={false} />
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-xs text-zinc-500">Example desk. Your real bookings appear after you go live.</figcaption>
    </figure>
  );
}
