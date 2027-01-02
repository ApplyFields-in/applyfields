'use client';

import { useEffect, useState } from 'react';
import type { SavedList, SaveResult } from '@applyfields/types';
import { LiquidIcon, cn } from '@applyfields/ui';
import { apiDelete, apiGet, apiPut } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useStored } from '@/lib/use-stored';
import { SaveBurst } from '@/components/save-burst';
import { showAppToast } from '@/components/toast-notification-provider';

/** Starred roadmap slugs on this device (newest first), and the account they were last synced with. */
const KEY = 'af_career_starred';
const OWNER = 'af_career_starred_owner';

const parse = (raw: string | null): string[] => {
  try {
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
};
const starPath = (slug: string) => `/saved/roadmap/${encodeURIComponent(slug)}`;

/**
 * Stars show from this device straight away. When signed in, each star is also saved to the account
 * (saved_items, type roadmap). Starring never marks a roadmap as started.
 */
export function useStarred(): [string[], (slug: string) => void] {
  const [raw, setRaw] = useStored(KEY);
  const { user } = useAuth();
  const list = parse(raw);

  const toggle = async (slug: string) => {
    const wasOn = list.includes(slug);
    setRaw(JSON.stringify(wasOn ? list.filter((s) => s !== slug) : [slug, ...list]));
    if (!user) return;
    const res = wasOn ? await apiDelete<SaveResult>(starPath(slug)) : await apiPut<SaveResult>(starPath(slug), {});
    if (res.data || res.status === 401) return; // 401: session ended; the star stays on this device
    setRaw(JSON.stringify(list)); // put it back
    showAppToast({ message: res.error || 'Could not update the star. Please try again.', type: 'info' });
  };
  return [list, toggle];
}

/**
 * Mounted once in the layout. On sign-in: copies this device's stars to the account and brings the
 * account's stars onto this device. Stars left by a different account on this device are dropped, not copied.
 */
export function StarSync() {
  const { user } = useAuth();
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void (async () => {
      const server = await apiGet<SavedList>('/saved?type=roadmap', undefined, { cache: 'no-store' });
      if (!server || cancelled) return; // API down: try again next page load
      const owner = localStorage.getItem(OWNER);
      const local = owner && owner !== userId ? [] : parse(localStorage.getItem(KEY));
      const onServer = server.items.map((i) => i.slug);
      const toUpload = local.filter((s) => !onServer.includes(s));
      // 404 = roadmap no longer published: just drop it.
      const uploaded = await Promise.all(toUpload.map(async (s) => ((await apiPut<SaveResult>(starPath(s), {})).data ? s : null)));
      if (cancelled) return;
      const merged = [...uploaded.filter((s): s is string => Boolean(s)), ...onServer];
      localStorage.setItem(KEY, JSON.stringify(merged));
      localStorage.setItem(OWNER, userId);
      window.dispatchEvent(new Event('af-stored-change')); // same event useStored listens for
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);
  return null;
}

/** Star a roadmap to find it again. `labelled` shows "Star roadmap" / "Starred" next to the icon. */
export function StarButton({ slug, title, className, labelled }: { slug: string; title: string; className?: string; labelled?: boolean }) {
  const [starred, toggle] = useStarred();
  const on = starred.includes(slug);
  // Bumped on every click so the tick replays (0 = none yet, so stars already set on page load stay still).
  const [pulse, setPulse] = useState(0);
  const burst = pulse > 0 && on && <SaveBurst key={pulse} />;
  return (
    <button
      type="button"
      onClick={() => {
        setPulse((n) => n + 1);
        toggle(slug);
      }}
      aria-pressed={on}
      aria-label={labelled ? undefined : on ? `Unstar ${title}` : `Star ${title}`}
      title={on ? 'Starred' : 'Star this roadmap'}
      className={cn(
        'relative shrink-0 rounded-full border transition active:scale-95',
        labelled ? 'inline-flex min-h-9 items-center gap-1.5 px-3.5 text-xs font-bold' : 'grid size-9 place-items-center',
        on ? 'border-[#f5c451] bg-[#fff6dc] text-[#e0a100]' : 'border-[#e3d6bf] bg-white text-[#9a7b4f] hover:border-[#e0a100] hover:text-[#e0a100]',
        className,
      )}
    >
      {!labelled && burst}
      <span className="relative">
        {labelled && burst}
        <LiquidIcon shape="star" filled={on} size={labelled ? 16 : 18} />
      </span>
      {labelled && (on ? 'Starred' : 'Star roadmap')}
    </button>
  );
}
