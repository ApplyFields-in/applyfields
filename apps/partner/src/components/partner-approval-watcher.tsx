'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import type { NotificationList } from '@applyfields/types';
import { apiGet, apiPost } from '@/lib/api';
import { partnerHome, usePartnerAuth } from '@/lib/auth-context';
import { ApprovalCelebrationModal } from './approval-celebration-modal';

const STORAGE_KEY_PREFIX = 'af_partner_approval_seen_';
const PUBLIC_OR_AUTH_PREFIXES = ['/login', '/signup', '/sso', '/onboard', '/institution/onboard'];

function isCollegeType(type?: string | null): boolean {
  return type === 'college' || type === 'university' || type === 'edtech_institution';
}

function isProtectedPartnerRoute(pathname: string | null): boolean {
  if (!pathname || pathname === '/') return false;
  return !PUBLIC_OR_AUTH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/**
 * Watches for partner approval across:
 * 1) Live notification SSE events (/api/v1/notifications/stream)
 * 2) Unread approval notifications fetched on session load
 * 3) Gentle status polling while a partner application is still pending
 *
 * Only active when signed into a partner/institution route (never on /login, /signup, /sso, or /).
 */
export function PartnerApprovalWatcher() {
  const router = useRouter();
  const pathname = usePathname();
  const { partner, status, refreshSession } = usePartnerAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState<string | null>(null);
  const [unreadNotifId, setUnreadNotifId] = useState<string | null>(null);

  const prevStatusRef = useRef<string | null>(null);

  const partnerId = partner?.id ?? null;
  const verificationStatus = partner?.verification_status ?? null;
  const activeRoute = isProtectedPartnerRoute(pathname);
  const eligibleSession = Boolean(partnerId) && (status === 'pending_verification' || status === 'verified');

  const markSeen = useCallback(
    (id: string, notifId: string | null) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem(`${STORAGE_KEY_PREFIX}${id}`, '1');
      }
      if (notifId) {
        void apiPost(`/notifications/${notifId}/read`, {});
      }
    },
    [],
  );

  // Never leave the modal visible on public/auth routes or after logout
  useEffect(() => {
    if (!activeRoute || !eligibleSession) {
      queueMicrotask(() => {
        setModalOpen(false);
      });
    }
  }, [activeRoute, eligibleSession]);

  // Detect live pending -> verified status transition
  useEffect(() => {
    if (!activeRoute || !eligibleSession || !verificationStatus) {
      prevStatusRef.current = null;
      return;
    }

    const prev = prevStatusRef.current;
    prevStatusRef.current = verificationStatus;

    if (prev === 'pending' && verificationStatus === 'verified') {
      queueMicrotask(() => {
        setModalMessage(null);
        setModalOpen(true);
      });
    }
  }, [activeRoute, eligibleSession, verificationStatus]);

  // Check unread approval notification when authenticated & verified on a workspace route
  useEffect(() => {
    if (!activeRoute || !partnerId || status !== 'verified' || verificationStatus !== 'verified') {
      return;
    }

    const seenKey = `${STORAGE_KEY_PREFIX}${partnerId}`;
    if (typeof window !== 'undefined' && localStorage.getItem(seenKey)) {
      return;
    }

    let cancelled = false;
    void (async () => {
      const res = await apiGet<NotificationList>('/notifications');
      if (cancelled || !res.data?.items) return;
      const match = res.data.items.find(
        (n) =>
          !n.read &&
          /approved/i.test(n.title) &&
          /partner|centre|college|desk|service/i.test(`${n.title} ${n.body ?? ''}`),
      );
      if (match) {
        setUnreadNotifId(match.id);
        setModalMessage(match.body);
        setModalOpen(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeRoute, partnerId, status, verificationStatus]);

  // Poll /partners/me while pending so an open browser tab promotes as soon as Admin approves
  useEffect(() => {
    if (!activeRoute || !partnerId || status !== 'pending_verification' || verificationStatus !== 'pending') {
      return;
    }
    const timer = setInterval(() => {
      void refreshSession();
    }, 12000);
    return () => clearInterval(timer);
  }, [activeRoute, partnerId, refreshSession, status, verificationStatus]);

  // Real-time SSE notification listener for instant popup without waiting for the poll interval
  useEffect(() => {
    if (!activeRoute || !partnerId || !eligibleSession) return;
    if (typeof window === 'undefined' || typeof EventSource === 'undefined') return;

    const es = new EventSource('/api/v1/notifications/stream', { withCredentials: true });
    const onNotification = (ev: MessageEvent) => {
      try {
        const data = JSON.parse(ev.data) as {
          id?: string;
          title?: string;
          body?: string | null;
          dedupe_key?: string | null;
        };
        const isApproval =
          (data.dedupe_key &&
            data.dedupe_key.startsWith('partner_status:') &&
            data.dedupe_key.includes(':verified:')) ||
          (data.title ? /approved/i.test(data.title) : false);
        if (isApproval) {
          if (data.id) setUnreadNotifId(data.id);
          if (data.body) setModalMessage(data.body);
          setModalOpen(true);
          void refreshSession();
        }
      } catch {
        // Ignore malformed SSE keepalive payloads
      }
    };

    es.addEventListener('notification', onNotification as EventListener);
    return () => {
      es.removeEventListener('notification', onNotification as EventListener);
      es.close();
    };
  }, [activeRoute, eligibleSession, partnerId, refreshSession]);

  if (!activeRoute || !eligibleSession || !partner) return null;

  const handleDismiss = () => {
    markSeen(partner.id, unreadNotifId);
    setModalOpen(false);
  };

  const handleOpenDashboard = () => {
    markSeen(partner.id, unreadNotifId);
    setModalOpen(false);
    router.push(partnerHome(partner));
  };

  return (
    <ApprovalCelebrationModal
      open={modalOpen}
      businessName={partner.business_name}
      isInstitution={isCollegeType(partner.type)}
      message={modalMessage}
      onOpenDashboard={handleOpenDashboard}
      onDismiss={handleDismiss}
    />
  );
}
