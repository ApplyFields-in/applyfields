'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { cn } from '@applyfields/ui';
import { Cookie, X } from 'lucide-react';
import Link from 'next/link';
import { ModalPortal } from '@/components/ui/modal-portal';
import {
  getStoredConsent,
  openCookiePreferencesModal,
  useCookieConsent,
} from '@/lib/cookies/use-cookie-consent';

const button = 'inline-flex min-h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors';
const plain = cn(button, 'border border-[#c4d2e3] bg-white text-[#082046] hover:border-[#0e7bf4] hover:text-[#0e7bf4]');
const strong = cn(button, 'bg-linear-135 from-[#082046] to-[#0b4fae] text-white hover:from-[#0b4fae] hover:to-[#0e7bf4]');
const textLink = 'font-semibold text-[#0b62c4] underline underline-offset-2 hover:text-[#082046]';

/** The first-visit cookie card (bottom left, above the tabs on phones) and the "Cookie preferences" pop-up. */
export function CookieConsentBanner() {
  const { loaded, hasConsented, acceptAll, rejectNonEssential, saveConsent } = useCookieConsent();
  const [open, setOpen] = useState(false);
  // Optional cookies start off: nobody has agreed to them yet.
  const [functional, setFunctional] = useState(false);
  const [analytics, setAnalytics] = useState(false);

  // Opened from the card, the footer, or the cookie policy page.
  useEffect(() => {
    const show = () => {
      const saved = getStoredConsent();
      setFunctional(saved?.functional ?? false);
      setAnalytics(saved?.analytics ?? false);
      setOpen(true);
    };
    window.addEventListener('open-cookie-preferences', show);
    return () => window.removeEventListener('open-cookie-preferences', show);
  }, []);

  if (!loaded) return null;
  const close = () => setOpen(false);

  return (
    <>
      {!hasConsented && !open && (
        <aside
          aria-label="Cookie choices"
          className="fixed inset-x-3 bottom-[calc(5rem+var(--apply-bar,0px))] z-50 animate-rise rounded-2xl border border-[#d5e1ef] bg-white p-4 text-[#082046] shadow-[0_18px_44px_-16px_rgba(8,32,70,0.45)] sm:inset-x-auto sm:bottom-5 sm:left-5 sm:w-96 sm:p-5"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e0edfb] text-[#0e7bf4]">
              <Cookie className="size-5" aria-hidden="true" />
            </span>
            <h2 className="text-base font-extrabold">Your cookie choice</h2>
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[#435775]">
            A few cookies keep you signed in and safe. If you allow it, we also remember your choices and see which pages get used. No ads.{' '}
            <Link href="/cookie-policy" className={textLink}>Cookie policy</Link>
          </p>
          <div className="mt-4 flex gap-2.5">
            <button type="button" onClick={rejectNonEssential} className={plain}>Only needed</button>
            <button type="button" onClick={acceptAll} className={strong}>Allow all</button>
          </div>
          <button type="button" onClick={openCookiePreferencesModal} className="mt-1 min-h-10 w-full text-[13px] font-semibold text-[#435775] hover:text-[#0b62c4]">
            Choose one by one
          </button>
        </aside>
      )}

      <ModalPortal open={open} onClose={close}>
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-title"
          className="my-auto w-full max-w-md rounded-3xl bg-white p-5 text-[#082046] shadow-2xl sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="cookie-title" className="text-lg font-extrabold">Cookie preferences</h2>
              <p className="mt-0.5 text-[13px] text-[#435775]">You can change this any time from the footer.</p>
            </div>
            <button
              type="button"
              autoFocus
              onClick={close}
              aria-label="Close"
              className="-mt-1.5 -mr-1.5 grid size-11 shrink-0 place-items-center rounded-full text-[#536780] hover:bg-[#F0F4F8] hover:text-[#082046]"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 divide-y divide-[#e2eaf4] rounded-2xl border border-[#d5e1ef]">
            <div className="flex items-start justify-between gap-4 p-4">
              <Text title="Needed">Sign-in, security, and remembering this choice.</Text>
              <span className="shrink-0 rounded-full bg-[#e0edfb] px-2.5 py-1 text-[11px] font-bold text-[#0b4fae]">Always on</span>
            </div>
            <Switch title="Remember my choices" checked={functional} onChange={setFunctional}>
              Your language and similar settings, for your next visit.
            </Switch>
            <Switch title="Usage counts" checked={analytics} onChange={setAnalytics}>
              Which pages and searches get used, without your name. It shows us what to fix.
            </Switch>
          </div>

          <div className="mt-5 flex gap-2.5">
            <button type="button" onClick={() => { acceptAll(); close(); }} className={plain}>Allow all</button>
            <button type="button" onClick={() => { saveConsent({ functional, analytics }); close(); }} className={strong}>Save my choices</button>
          </div>
          <p className="mt-4 text-center text-[13px]">
            <Link href="/cookie-policy" onClick={close} className={textLink}>Read the cookie policy</Link>
          </p>
        </div>
      </ModalPortal>
    </>
  );
}

function Text({ title, children }: { title: string; children: ReactNode }) {
  return (
    <span className="min-w-0">
      <span className="block text-sm font-bold">{title}</span>
      <span className="mt-0.5 block text-[13px] leading-snug text-[#435775]">{children}</span>
    </span>
  );
}

/** The whole row is the label, so tapping anywhere on it flips the switch. */
function Switch({ title, checked, onChange, children }: { title: string; checked: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 p-4">
      <Text title={title}>{children}</Text>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-6 w-11 shrink-0 rounded-full bg-[#8fa3bd] transition-colors peer-checked:bg-[#0e7bf4] peer-focus-visible:ring-2 peer-focus-visible:ring-[#0e7bf4] peer-focus-visible:ring-offset-2 after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}

/** Standalone button to open the cookie preferences from anywhere */
export function CookiePreferencesTrigger({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <button type="button" onClick={openCookiePreferencesModal} className={className || 'hover:text-white transition-colors'}>
      {children || 'Cookie Preferences'}
    </button>
  );
}
