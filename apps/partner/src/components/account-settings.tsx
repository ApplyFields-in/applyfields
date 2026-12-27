'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bell, Laptop, Mail, Smartphone } from 'lucide-react';
import type { NotificationPreferences, UserSessionItem } from '@applyfields/types';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';

/**
 * Account settings both workspaces share, the same switches as the partner app's Settings screen.
 * Only what the API really honours:
 * - push and email on/off (GET/PUT /notifications/preferences, account-wide: they cover new
 *   bookings, enquiries, messages and approval notices);
 * - signed-in devices (GET /me/sessions, DELETE /me/sessions/:id, POST /me/sessions/logout-others).
 */
export function AccountSettings() {
  return (
    <>
      <NotificationSwitches />
      <SignedInDevices />
    </>
  );
}

const card = 'rounded-2xl border border-zinc-200 bg-white p-6 space-y-4';
const heading = 'flex items-center gap-2 text-sm font-bold text-zinc-900';

function Switch({
  icon,
  title,
  body,
  checked,
  disabled,
  onChange,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      className={`flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-[#F5F5F5] p-3.5 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}
    >
      <span className="flex items-center gap-3">
        {icon}
        <span>
          <span className="block text-xs font-bold text-zinc-900">{title}</span>
          <span className="text-[11px] text-zinc-500">{body}</span>
        </span>
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0 accent-zinc-900"
      />
    </label>
  );
}

function NotificationSwitches() {
  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void apiGet<NotificationPreferences>('/notifications/preferences').then((res) =>
      res.data ? setPrefs(res.data) : setError(res.error ?? 'Could not load your notification settings.'),
    );
  }, []);

  async function save(change: Partial<Pick<NotificationPreferences, 'push_enabled' | 'email_enabled'>>) {
    if (!prefs) return;
    const before = prefs;
    setPrefs({ ...prefs, ...change }); // flip at once, undo if the save fails
    setError(null);
    const res = await apiPut<NotificationPreferences>('/notifications/preferences', change);
    if (res.data) setPrefs(res.data);
    else {
      setPrefs(before);
      setError(res.error ?? 'Not saved. Check your connection and try again.');
    }
  }

  return (
    <section className={card}>
      <h2 className={heading}>
        <Bell className="h-4 w-4" /> Notifications
      </h2>
      <p className="text-xs text-zinc-500">
        New bookings, student enquiries, chat messages and approval notices. Every alert also shows under the bell at the top.
      </p>
      {!prefs ? (
        <p className="text-xs text-zinc-500">{error ?? 'Loading…'}</p>
      ) : (
        <div className="space-y-3">
          <Switch
            icon={<Smartphone className="h-4 w-4 text-zinc-900" />}
            title="Push notifications"
            body="On the partner app and in browsers where you allowed notifications."
            checked={prefs.push_enabled}
            onChange={(v) => void save({ push_enabled: v })}
          />
          <Switch
            icon={<Mail className="h-4 w-4 text-zinc-900" />}
            title="Email"
            body={
              prefs.email_available
                ? 'New bookings, enquiries and approval decisions by email.'
                : 'Add and verify an email on your account to get email.'
            }
            checked={prefs.email_enabled && prefs.email_available}
            disabled={!prefs.email_available}
            onChange={(v) => void save({ email_enabled: v })}
          />
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
        </div>
      )}
    </section>
  );
}

function ago(iso: string): string {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 60) return mins < 1 ? 'just now' : `${mins} min ago`;
  const hours = Math.round(mins / 60);
  return hours < 24 ? `${hours} h ago` : new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

function SignedInDevices() {
  const [devices, setDevices] = useState<UserSessionItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      void apiGet<UserSessionItem[]>('/me/sessions').then((res) =>
        res.data ? setDevices(res.data) : setError(res.error ?? 'Could not load your devices.'),
      ),
    [],
  );

  useEffect(() => {
    void apiGet<UserSessionItem[]>('/me/sessions').then((res) =>
      res.data ? setDevices(res.data) : setError(res.error ?? 'Could not load your devices.'),
    );
  }, []);

  async function signOut(id: string | null) {
    if (!id && !window.confirm('Sign out all other devices? This one stays signed in.')) return;
    setBusy(true);
    const res = id ? await apiDelete(`/me/sessions/${id}`) : await apiPost('/me/sessions/logout-others', {});
    setBusy(false);
    if (res.error) setError(res.error);
    else load();
  }

  const others = (devices ?? []).filter((d) => !d.isCurrent);
  return (
    <section className={card}>
      <h2 className={heading}>
        <Laptop className="h-4 w-4" /> Signed-in devices
      </h2>
      {!devices ? (
        <p className="text-xs text-zinc-500">{error ?? 'Loading…'}</p>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {devices.map((d) => (
            <li key={d.id} className="flex items-center gap-3 py-3">
              {/android|iphone|ios|mobile/i.test(d.device) ? (
                <Smartphone className="h-4 w-4 shrink-0 text-zinc-900" />
              ) : (
                <Laptop className="h-4 w-4 shrink-0 text-zinc-900" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-zinc-900">
                  {d.device || 'Unknown device'}
                  {d.isCurrent && <span className="font-medium text-zinc-500"> · this device</span>}
                </span>
                <span className="text-[11px] text-zinc-500">
                  {[d.location, d.lastActive ? `active ${ago(d.lastActive)}` : null].filter(Boolean).join(' · ')}
                </span>
              </span>
              {!d.isCurrent && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void signOut(d.id)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                >
                  Sign out
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {others.length > 1 && (
        <button
          type="button"
          disabled={busy}
          onClick={() => void signOut(null)}
          className="rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          Sign out all other devices
        </button>
      )}
      {devices && error && <p className="text-xs font-semibold text-red-600">{error}</p>}
      <p className="text-[11px] text-zinc-500">
        See a device you don’t recognise? Sign it out, then change your password (Forgot password on the sign-in page).
      </p>
    </section>
  );
}
