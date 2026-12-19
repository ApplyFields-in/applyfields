'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { ReminderInput, UserReminder } from '@applyfields/types';
import { cn } from '@applyfields/ui';
import { BellRing, Pencil, Trash2 } from 'lucide-react';
import { apiDelete, apiPatch } from '@/lib/api';
import { TYPE_META } from '@/lib/format';
import { showAppToast } from '@/components/toast-notification-provider';

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const tomorrow9 = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return d;
};

const STATUS: Record<UserReminder['status'], { label: string; tone: string }> = {
  pending: { label: 'Upcoming', tone: 'bg-[#e8f1ff] text-[#1f63e0]' },
  sent: { label: 'Sent', tone: 'bg-[#F0F4F8] text-[#435775]' },
  failed: { label: 'Not sent', tone: 'bg-red-50 text-red-700' },
  cancelled: { label: 'Cancelled', tone: 'bg-[#F0F4F8] text-[#435775]' },
};

/** Saved → Reminders: the user's own reminders (Set reminder button). Edit, snooze, delete. */
export function RemindersList({ initial }: { initial: UserReminder[] }) {
  const [items, setItems] = useState(initial);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ when: '', note: '' });

  const replace = (r: UserReminder) =>
    setItems((list) =>
      list
        .map((x) => (x.id === r.id ? r : x))
        .sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending') || a.remind_at.localeCompare(b.remind_at)),
    );

  async function reschedule(r: UserReminder, at: Date, note = r.note) {
    if (at <= new Date()) return showAppToast({ message: 'Pick a time in the future.', type: 'info' });
    const res = await apiPatch<UserReminder, ReminderInput>(`/reminders/${r.id}`, { remind_at: at.toISOString(), note });
    if (!res.data) return showAppToast({ message: res.error || 'Could not update the reminder.', type: 'info' });
    replace(res.data);
    setEditing(null);
    showAppToast({ message: `Reminder moved to ${fmt(res.data.remind_at)}.`, type: 'success' });
  }

  async function remove(r: UserReminder) {
    const res = await apiDelete<void>(`/reminders/${r.id}`);
    if (res.error) return showAppToast({ message: res.error, type: 'info' });
    setItems((list) => list.filter((x) => x.id !== r.id));
    showAppToast({ message: 'Reminder deleted.', type: 'remove' });
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#c4d2e3] bg-white p-8 text-center shadow-sm">
        <BellRing className="mx-auto size-8 text-[#1f63e0]" aria-hidden="true" />
        <p className="mt-3 font-bold text-[#082046]">No reminders yet</p>
        <p className="mt-1 text-sm text-[#435775]">
          Open any job, exam or scholarship and tap <strong>Set reminder</strong> to pick a time. Saved items also get
          automatic last-date reminders.
        </p>
      </div>
    );
  }

  const btn = 'inline-flex items-center gap-1 rounded-xl border border-[#c4d2e3] px-3 py-1.5 text-xs font-semibold text-[#082046] hover:bg-[#F0F4F8]';
  return (
    <ul className="space-y-3">
      {items.map((r) => (
        <li key={r.id} className="rounded-2xl border border-[#c4d2e3] bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', STATUS[r.status].tone)}>
              {STATUS[r.status].label}
            </span>
            <span className="text-sm font-semibold text-[#082046]">{fmt(r.remind_at)}</span>
          </div>
          <Link
            href={`${TYPE_META[r.type].base}/${r.slug}`}
            className="mt-2 block line-clamp-2 font-bold leading-snug text-[#082046] hover:text-[#0e7bf4]"
          >
            {r.title}
          </Link>
          {r.application_end && <p className="mt-0.5 text-xs text-[#435775]">Last date: {r.application_end}</p>}
          {r.note && <p className="mt-1 text-sm text-[#435775]">{r.note}</p>}

          {editing === r.id ? (
            <div className="mt-3 space-y-2">
              <input
                type="datetime-local"
                aria-label="New date and time"
                value={draft.when}
                min={toLocalInput(new Date())}
                onChange={(e) => setDraft({ ...draft, when: e.target.value })}
                className="w-full rounded-xl border border-[#c4d2e3] px-3 py-2 text-sm"
              />
              <textarea
                aria-label="Note"
                value={draft.note}
                maxLength={500}
                rows={2}
                onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                className="w-full resize-none rounded-xl border border-[#c4d2e3] px-3 py-2 text-sm"
              />
              <div className="flex gap-2">
                <button type="button" className={btn} onClick={() => reschedule(r, new Date(draft.when), draft.note.trim() || null)}>
                  Save
                </button>
                <button type="button" className={btn} onClick={() => setEditing(null)}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={btn}
                onClick={() => {
                  setDraft({ when: toLocalInput(r.status === 'pending' ? new Date(r.remind_at) : tomorrow9()), note: r.note ?? '' });
                  setEditing(r.id);
                }}
              >
                <Pencil className="size-3.5" aria-hidden="true" /> {r.status === 'pending' ? 'Edit' : 'Remind again'}
              </button>
              <button type="button" className={btn} onClick={() => reschedule(r, tomorrow9())}>
                Snooze to tomorrow 9 am
              </button>
              <button type="button" className={btn} onClick={() => remove(r)} aria-label={`Delete reminder for ${r.title}`}>
                <Trash2 className="size-3.5" aria-hidden="true" /> Delete
              </button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
