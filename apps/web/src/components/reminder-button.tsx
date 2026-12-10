'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReminderInput, UserReminder } from '@applyfields/types';
import { buttonClass, Card, cn } from '@applyfields/ui';
import { Bell, Calendar, ExternalLink, X } from 'lucide-react';
import { apiPost } from '@/lib/api';
import { useWebPush } from '@/lib/push/use-web-push';
import { showAppToast } from '@/components/toast-notification-provider';

const fmt = (d: Date) =>
  d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** 9 am local, `daysBefore` days before `ymd`. */
const morningOf = (ymd: string, daysBefore: number) => {
  const d = new Date(`${ymd}T09:00:00`);
  d.setDate(d.getDate() - daysBefore);
  return d;
};

/** <input type="datetime-local"> wants local "YYYY-MM-DDTHH:mm". */
const toLocalInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

/**
 * "Set reminder": saves an ApplyFields reminder for a time the user picks. At that time it arrives in the
 * notification centre and as a push on this browser / the app (NotificationsService.runCustomReminders).
 * Google Calendar and .ics stay as extra options.
 */
export function ReminderButton({
  slug,
  title,
  deadline,
  className,
}: {
  slug: string;
  title: string;
  deadline: string | null;
  className?: string;
}) {
  const router = useRouter();
  const push = useWebPush();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [alsoPush, setAlsoPush] = useState(true);

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const presets = [
    ...(deadline
      ? [
          { label: '3 days before last date', at: morningOf(deadline, 3) },
          { label: '1 day before last date', at: morningOf(deadline, 1) },
          { label: 'On the last date', at: morningOf(deadline, 0) },
        ]
      : []),
    { label: 'Tomorrow morning', at: tomorrow },
  ].filter((p) => p.at > now);
  const [when, setWhen] = useState(() => toLocalInput(presets[0]?.at ?? tomorrow));

  const askPush = push.isSupported && !push.isSubscribed && push.permission !== 'denied';

  async function save() {
    const at = new Date(when);
    if (Number.isNaN(at.getTime()) || at <= new Date()) {
      return showAppToast({ message: 'Pick a time in the future.', type: 'info' });
    }
    setBusy(true);
    // Ask for push permission first, while the click still counts as the user's gesture.
    if (askPush && alsoPush) await push.subscribe();
    const res = await apiPost<UserReminder, ReminderInput>('/reminders', {
      slug,
      remind_at: at.toISOString(),
      note: note.trim() || null,
    });
    setBusy(false);
    if (res.status === 401) return router.push('/login');
    if (!res.data) {
      return showAppToast({ message: res.error || 'Could not save the reminder. Please try again.', type: 'info' });
    }
    setOpen(false);
    setNote('');
    showAppToast({
      message: `We'll remind you on ${fmt(at)}.`,
      actionLabel: 'My reminders',
      actionHref: '/saved?tab=reminders',
      type: 'success',
    });
  }

  const ymd = deadline?.replace(/-/g, '');
  const googleCalUrl = deadline
    ? `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
        `Deadline: ${title}`,
      )}&dates=${ymd}T033000Z/${ymd}T040000Z&details=${encodeURIComponent(`Last date to apply for ${title}.`)}`
    : null;

  function downloadIcs() {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//ApplyFields//Application Reminder//EN',
      'BEGIN:VEVENT',
      `UID:${slug}-${ymd}@applyfields.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;VALUE=DATE:${ymd}`,
      `SUMMARY:Last date to apply: ${title}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    link.download = `reminder-${deadline}.ics`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(buttonClass({ variant: 'secondary', size: 'md' }), className)}
        title="Get an ApplyFields reminder at a time you choose"
      >
        <Bell className="size-4" aria-hidden="true" />
        <span>Set reminder</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reminder-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-teal/40 p-4 backdrop-blur-sm animate-in fade-in sm:items-center"
          onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <Card className="w-full max-w-sm p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div id="reminder-title" className="flex items-center gap-2 font-bold text-teal">
                <Bell className="size-5" aria-hidden="true" />
                <span>Set a reminder</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-full p-1 text-teal/60 hover:bg-tea/50 hover:text-teal"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="mt-2 line-clamp-2 text-xs text-teal/80">{title}</p>
            {deadline && (
              <p className="mt-1 text-xs text-teal/80">
                Last date: <strong className="text-teal">{deadline}</strong>
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-1.5">
              {presets.map((p) => {
                const value = toLocalInput(p.at);
                return (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setWhen(value)}
                    aria-pressed={when === value}
                    className={cn(
                      'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                      when === value ? 'bg-teal text-cream' : 'bg-tea/60 text-teal hover:bg-tea',
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>

            <label className="mt-4 block text-xs font-semibold text-teal">
              Date and time
              <input
                type="datetime-local"
                value={when}
                min={toLocalInput(new Date())}
                onChange={(e) => setWhen(e.target.value)}
                className="mt-1 w-full rounded-xl border border-teal/20 bg-white px-3 py-2 text-sm text-teal"
              />
            </label>
            <label className="mt-3 block text-xs font-semibold text-teal">
              Note <span className="font-normal text-teal/60">(optional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                rows={2}
                placeholder="e.g. Keep the fee receipt ready"
                className="mt-1 w-full resize-none rounded-xl border border-teal/20 bg-white px-3 py-2 text-sm text-teal"
              />
            </label>

            {askPush && (
              <label className="mt-3 flex items-center gap-2 text-xs text-teal">
                <input type="checkbox" checked={alsoPush} onChange={(e) => setAlsoPush(e.target.checked)} />
                Also notify me on this device when the tab is closed
              </label>
            )}
            {push.permission === 'denied' && (
              <p className="mt-3 text-[11px] text-teal/70">
                Browser notifications are blocked for this site, so the reminder will show in your notifications
                here and in the app. Allow them in your browser settings to get it on this device.
              </p>
            )}

            <button
              type="button"
              onClick={save}
              disabled={busy}
              className={cn(buttonClass({ variant: 'primary', size: 'md' }), 'mt-5 w-full justify-center')}
            >
              {busy ? 'Saving…' : 'Save reminder'}
            </button>

            {deadline && (
              <div className="mt-4 flex items-center justify-center gap-3 border-t border-teal/10 pt-3 text-xs">
                <a
                  href={googleCalUrl!}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-teal/80 hover:text-teal"
                >
                  <ExternalLink className="size-3.5" /> Google Calendar
                </a>
                <button
                  type="button"
                  onClick={downloadIcs}
                  className="inline-flex items-center gap-1 font-semibold text-teal/80 hover:text-teal"
                >
                  <Calendar className="size-3.5" /> Apple / Outlook (.ics)
                </button>
              </div>
            )}
            <Link href="/saved?tab=reminders" className="mt-2 block text-center text-[11px] text-teal/70 underline">
              See all my reminders
            </Link>
          </Card>
        </div>
      )}
    </>
  );
}
