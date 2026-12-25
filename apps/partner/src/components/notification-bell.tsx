'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import type { NotificationItem, NotificationList } from '@applyfields/types';
import { apiGet, apiPost } from '@/lib/api';

/** Checked again every minute and whenever the tab comes back; push covers the instant case. */
const REFRESH_MS = 60_000;

const fetchList = () => apiGet<NotificationList>('/notifications').then((res) => res.data);

function timeAgo(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/**
 * Header bell for both workspaces: new bookings, enquiries, chat messages and account notices
 * (the same inbox the partner app shows). Opening one marks it read and goes to its link.
 */
export function NotificationBell() {
  const router = useRouter();
  const [list, setList] = useState<NotificationList>({ unread: 0, items: [] });
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => void fetchList().then((data) => data && setList(data)), []);

  useEffect(() => {
    const refresh = () => void fetchList().then((data) => data && setList(data));
    refresh();
    const timer = setInterval(refresh, REFRESH_MS);
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !boxRef.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function openItem(n: NotificationItem) {
    setOpen(false);
    if (!n.read) {
      setList((l) => ({ unread: Math.max(0, l.unread - 1), items: l.items.map((i) => (i.id === n.id ? { ...i, read: true } : i)) }));
      void apiPost(`/notifications/${n.id}/read`, {});
    }
    if (!n.link) return;
    const url = new URL(n.link, window.location.origin);
    // Links are stored as full URLs (the API's PARTNER_URL); ours open in place, others (service site) navigate.
    if (url.origin === window.location.origin) router.push(`${url.pathname}${url.search}`);
    else window.location.assign(url.href);
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) load();
        }}
        aria-label={list.unread ? `Notifications, ${list.unread} unread` : 'Notifications'}
        aria-expanded={open}
        className="relative rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
      >
        <Bell className="h-4 w-4" />
        {list.unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 min-w-4 rounded-full bg-zinc-900 px-1 text-center text-[10px] font-bold leading-4 text-white">
            {list.unread > 9 ? '9+' : list.unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
          <p className="border-b border-zinc-200 px-4 py-2.5 text-xs font-semibold text-zinc-900">Notifications</p>
          {list.items.length === 0 ? (
            <p className="px-4 py-6 text-center text-xs text-zinc-500">
              Nothing yet. New bookings, enquiries and messages show up here.
            </p>
          ) : (
            <ul className="max-h-96 overflow-y-auto">
              {list.items.map((n) => (
                <li key={n.id}>
                  <button
                    type="button"
                    onClick={() => openItem(n)}
                    className="flex w-full gap-2.5 border-b border-zinc-100 px-4 py-3 text-left hover:bg-zinc-50 transition"
                  >
                    <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${n.read ? 'bg-transparent' : 'bg-zinc-900'}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-xs text-zinc-900 ${n.read ? 'font-medium' : 'font-semibold'}`}>{n.title}</span>
                      {n.body && <span className="mt-0.5 block text-[11px] leading-snug text-zinc-500">{n.body}</span>}
                      <span className="mt-1 block text-[10px] text-zinc-400">{timeAgo(n.created_at)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
