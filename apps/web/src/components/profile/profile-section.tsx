'use client';

import React, { createContext, useContext } from 'react';
import { Check, ChevronDown, Pencil, X, type LucideIcon } from 'lucide-react';
import { useProfileText } from '@/lib/i18n/profile-text';

/** Which sections are unfolded (phones only) and which are filled in. The page owns both. */
export const ProfileSectionsContext = createContext<{
  open: ReadonlySet<string>;
  toggle: (id: string) => void;
  filled: Record<string, boolean>;
}>({ open: new Set(), toggle: () => {}, filled: {} });

/** Blue tick when a section is filled, empty ring when it is not. */
export function FilledMark({ filled }: { filled: boolean }) {
  const tx = useProfileText();
  return (
    <span
      role="img"
      aria-label={tx(filled ? 'done' : 'not_done')}
      className={`flex size-4 shrink-0 items-center justify-center rounded-full border-2 ${
        filled ? 'border-[#0E7BF4] text-[#0E7BF4]' : 'border-slate-300'
      }`}
    >
      {filled && <Check className="size-2.5 stroke-[3]" />}
    </span>
  );
}

/** One card of the profile page. Phones show it folded to its heading; from `lg` up it is always open. */
export function ProfileSection({
  id,
  icon: Icon,
  title,
  hint,
  saved = false,
  action,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  hint: string;
  saved?: boolean;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const tx = useProfileText();
  const { open, toggle, filled } = useContext(ProfileSectionsContext);
  const isOpen = open.has(id);
  const body = isOpen ? '' : 'hidden lg:block';

  return (
    <section
      id={id}
      className="scroll-mt-24 sm:scroll-mt-28 rounded-3xl border border-[#c4d2e3] bg-white px-5 py-1.5 sm:px-7 lg:py-7 shadow-xs"
    >
      <div className="lg:flex lg:items-center lg:justify-between lg:gap-4 lg:border-b lg:border-slate-100 lg:pb-4">
        <div className="min-w-0">
          <h2 className="text-base lg:text-lg font-bold text-slate-900 tracking-tight">
            <button
              type="button"
              onClick={() => toggle(id)}
              aria-expanded={isOpen}
              aria-controls={`${id}-body`}
              className="flex min-h-[52px] w-full items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E7BF4] lg:hidden"
            >
              {id in filled && <FilledMark filled={filled[id]} />}
              <span className="min-w-0 flex-1">{title}</span>
              <ChevronDown className={`size-5 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <span className="hidden items-center gap-2 lg:flex">
              <Icon className="size-5 shrink-0 text-[#0E7BF4]" />
              {title}
            </span>
          </h2>
          <p className={`text-xs text-slate-500 lg:mt-1 ${body}`}>{hint}</p>
        </div>
        <div className={`mt-3 flex flex-wrap items-center gap-2 lg:mt-0 lg:shrink-0 ${isOpen ? '' : 'max-lg:hidden'}`}>
          {saved && (
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
            >
              <Check className="size-3.5" />
              {tx('saved')}
            </span>
          )}
          {action}
        </div>
      </div>
      <div id={`${id}-body`} className={`pb-4 lg:pb-0 ${body}`}>
        {children}
      </div>
    </section>
  );
}

/** The Edit / Cancel button at the top of a section that is edited in place. */
export function EditToggle({ editing, onEdit, onCancel }: { editing: boolean; onEdit: () => void; onCancel: () => void }) {
  const tx = useProfileText();
  const Icon = editing ? X : Pencil;
  return (
    <button
      type="button"
      onClick={editing ? onCancel : onEdit}
      className="inline-flex items-center min-h-[44px] gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0E7BF4] focus-visible:outline-none transition-colors shadow-2xs"
    >
      <Icon className="size-3.5" />
      <span>{tx(editing ? 'cancel' : 'edit')}</span>
    </button>
  );
}
