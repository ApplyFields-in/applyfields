'use client';

import type { ApplicationTrackerItem } from '@applyfields/types';
import { ClipboardCheck, ClipboardList } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiPost } from '@/lib/api';
import { showAppToast } from '@/components/toast-notification-provider';
import { askForNotifications } from '@/components/notification-permission-prompt';

/**
 * "Track my application" (same as the app's job page): adds this opportunity to My applications.
 * Once it's there the button opens the tracker instead, so it is never added twice.
 * Logged out → login page.
 */
export function TrackApplicationButton({ slug, title, initial = false }: { slug: string; title: string; initial?: boolean }) {
  const router = useRouter();
  const [tracked, setTracked] = useState(initial);
  const [busy, setBusy] = useState(false);

  async function track() {
    if (tracked) return router.push('/applications');
    if (busy) return;
    setBusy(true);
    const res = await apiPost<ApplicationTrackerItem>('/applications', { opportunity_slug: slug });
    setBusy(false);
    if (res.status === 401) return router.push('/login');
    if (!res.data) {
      return showAppToast({ message: res.error || 'Could not add it right now. Please try again.', type: 'info' });
    }
    setTracked(true);
    showAppToast({
      message: 'Added to My applications. Move it along as you apply.',
      actionLabel: 'Open tracker →',
      actionHref: '/applications',
      type: 'success',
    });
    askForNotifications(title);
  }

  return (
    <button type="button" onClick={() => void track()} aria-pressed={tracked} disabled={busy}>
      {tracked ? <ClipboardCheck className="size-4" /> : <ClipboardList className="size-4" />}
      {tracked ? 'In my applications' : 'Track my application'}
    </button>
  );
}
