'use client';

/**
 * The 6-digit code box: one dark pill, digits roll in as you type, a "Paste code" button under it.
 * One real <input> sits over the pill, so typing, backspace, paste and the phone's SMS autofill
 * all work natively; the digits you see are drawn from `value`.
 *
 * status (from the page): checking → a sheen runs across the pill · success → the digits fold away
 * and a ring spins into a tick · error → the pill shakes (phones also buzz), the digits drop out and
 * the box clears for another try. Any change through onChange should set status back to 'idle'.
 */
import { ClipboardPaste, Loader2 } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

export type OtpStatus = 'idle' | 'checking' | 'success' | 'error';

interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  length?: number;
  status?: OtpStatus;
  /** Called once when the last digit goes in (typed or pasted): check the code straight away. */
  onComplete?: () => void;
}

export function OtpInput({
  value,
  onChange,
  disabled = false,
  length = 6,
  status = 'idle',
  onComplete,
}: OtpInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const busy = disabled || status === 'checking' || status === 'success';
  const full = value.length === length;

  const set = (raw: string) => onChange(raw.replace(/\D/g, '').slice(0, length));

  useEffect(() => {
    input.current?.focus();
  }, []);

  const complete = useEffectEvent(() => {
    if (status === 'idle' && !disabled) onComplete?.();
  });
  useEffect(() => {
    if (full) complete();
  }, [full]);

  async function paste() {
    try {
      set(await navigator.clipboard.readText());
    } catch {
      // Clipboard blocked (permission or http): the field is focused, so Ctrl/⌘+V still works.
    }
    input.current?.focus();
  }

  // Wrong code: after the shake and drop, clear the box and put the cursor back.
  function afterShake(e: React.AnimationEvent) {
    if (e.animationName !== 'af-otp-shake') return;
    onChange('');
    input.current?.focus();
  }

  const half = Math.ceil(length / 2);
  const slots = Array.from({ length }, (_, i) => i);

  return (
    <div>
      <div
        className={`relative flex h-16 items-center justify-center overflow-hidden rounded-full px-4 shadow-[0_14px_30px_-12px_rgba(8,32,70,0.55)] transition-colors duration-300 sm:h-[4.5rem] ${
          status === 'success' ? 'bg-[#0f9d58]' : 'bg-teal'
        } ${status === 'error' ? 'af-otp-shake' : ''} ${focused && status === 'idle' ? 'ring-4 ring-sea/25' : ''}`}
        onAnimationStart={(e) => {
          if (e.animationName === 'af-otp-shake') navigator.vibrate?.([60, 40, 60]);
        }}
        onAnimationEnd={afterShake}
      >
        {status === 'checking' && <span aria-hidden="true" className="af-otp-sheen pointer-events-none absolute inset-0" />}

        {status === 'success' ? (
          <SuccessTick />
        ) : (
          <div className="flex w-full items-center justify-between" aria-hidden="true">
            {slots.map((i) => {
              const digit = value[i];
              const active = focused && !busy && i === Math.min(value.length, length - 1) && !full;
              return (
                <div key={i} className="contents">
                  {i === half && <span className="size-1.5 shrink-0 rounded-full bg-white/35" />}
                  <span className="relative flex h-10 w-[13%] max-w-10 items-center justify-center font-mono text-2xl font-semibold text-white sm:text-3xl">
                    {digit ? (
                      <span
                        key={`${i}-${digit}`}
                        className={status === 'error' && full ? 'af-otp-drop' : 'af-otp-in'}
                        style={status === 'error' ? { animationDelay: `${i * 35}ms` } : undefined}
                      >
                        {digit}
                      </span>
                    ) : active ? (
                      <span className="af-otp-caret h-7 w-0.5 rounded-full bg-sea" />
                    ) : (
                      <span className="h-0.5 w-4 rounded-full bg-white/25" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <input
          ref={input}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={`Verification code, ${length} digits`}
          maxLength={length}
          disabled={busy}
          value={value}
          onChange={(e) => set(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-default"
        />
      </div>

      <div className="mt-3 flex min-h-6 items-center justify-between gap-3 px-2 text-sm">
        <button
          type="button"
          onClick={() => void paste()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 font-semibold text-teal/60 transition hover:text-teal disabled:opacity-40"
        >
          <ClipboardPaste className="size-4" aria-hidden="true" />
          Paste code
        </button>
        <span aria-live="polite" className="font-medium">
          {status === 'checking' && (
            <span className="inline-flex items-center gap-1.5 text-teal/60">
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              Checking…
            </span>
          )}
          {status === 'success' && <span className="text-[#0f9d58]">Verified</span>}
          {status === 'error' && <span className="text-red-600">Wrong code</span>}
        </span>
      </div>
    </div>
  );
}

/** A ring that spins once while it draws itself, then a tick draws inside it. */
function SuccessTick() {
  return (
    <svg viewBox="0 0 48 48" className="af-otp-pop size-11 text-white" aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        className="af-otp-ring"
      />
      <path
        d="M15 24.5l6 6 12-13"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="af-otp-tick"
      />
    </svg>
  );
}
