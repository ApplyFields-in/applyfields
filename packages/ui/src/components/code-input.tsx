'use client';

/**
 * Code entry (sign-in codes and start codes): a pill that opens into one cell per digit. The outline slides to the
 * next cell as you type. One real <input> sits over the cells, so typing, backspace, paste and the phone's SMS
 * autofill all work natively; the digits you see are drawn from `value`.
 *
 * status (from the page): checking → the pill closes up to "Verifying" · success → it turns green with a burst ·
 * error → the digits turn red, shake (phones also buzz), and the box clears for another try. Any typing through
 * onChange should set status back to 'idle'; the clearing after an error calls onChange('').
 */
import { Check, ClipboardPaste } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { cn } from '../cn';
import { Spinner } from './animated-icons';

export type OtpStatus = 'idle' | 'checking' | 'success' | 'error';

const TEXT = { checking: 'Verifying', success: 'Verified', error: 'Wrong code', paste: 'Paste code' };
const SPARKS = Array.from({ length: 16 }, (_, i) => i);

export function OtpInput({
  value,
  onChange,
  disabled = false,
  length = 6,
  status = 'idle',
  onComplete,
  id,
  label,
  autoFocus = true,
  paste: showPaste = true,
  text,
  className,
}: {
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  length?: number;
  status?: OtpStatus;
  /** Called once when the last digit goes in (typed or pasted): check the code straight away. */
  onComplete?: () => void;
  id?: string;
  /** Spoken name of the field; a visible <label htmlFor={id}> works too. */
  label?: string;
  autoFocus?: boolean;
  /** The "Paste code" button and status line under the pill. */
  paste?: boolean;
  text?: Partial<typeof TEXT>;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const words = { ...TEXT, ...text };
  const closed = status === 'checking' || status === 'success';
  const busy = disabled || closed;
  const full = value.length === length;
  const wrong = status === 'error' && full; // a half-typed code is kept: there is nothing wrong with it yet
  const at = Math.min(value.length, length - 1);
  const edge = (i: number) => (i === 0 ? 'start' : i === length - 1 ? 'end' : undefined);

  const set = (raw: string) => onChange(raw.replace(/\D/g, '').slice(0, length));

  const focusFirst = useEffectEvent(() => {
    if (autoFocus) input.current?.focus();
  });
  useEffect(() => focusFirst(), []);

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

  // Wrong code: after the shake, clear the box and put the cursor back.
  function afterShake(e: React.AnimationEvent) {
    if (e.animationName !== 'af-code-shake') return;
    onChange('');
    input.current?.focus();
  }

  return (
    <div className={className}>
      <div className="af-code" data-phase={closed ? status : wrong ? 'error' : 'idle'} style={{ '--n': length } as React.CSSProperties}>
        <div
          className="af-code-pill"
          onAnimationStart={(e) => {
            if (e.animationName === 'af-code-shake') navigator.vibrate?.([60, 40, 60]);
          }}
          onAnimationEnd={afterShake}
        >
          <div className="af-code-cells" aria-hidden="true">
            {Array.from({ length }, (_, i) => (
              <span key={i} className="af-code-cell" data-edge={edge(i)}>
                {value[i] && (
                  <span key={value[i]} className="af-code-digit">
                    {value[i]}
                  </span>
                )}
              </span>
            ))}
            {focused && !busy && !full && (
              <span className="af-code-cursor" data-edge={edge(at)} style={{ transform: `translateX(${at * 100}%)` }}>
                <i />
              </span>
            )}
          </div>
          {closed && (
            <span className="af-code-state" aria-hidden="true">
              {status === 'checking' ? <Spinner size={18} /> : <Check className="size-4" strokeWidth={3} />}
              {status === 'checking' ? words.checking : words.success}
            </span>
          )}
          <input
            ref={input}
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={label ?? (id ? undefined : `Verification code, ${length} digits`)}
            aria-invalid={wrong || undefined}
            maxLength={length}
            disabled={busy}
            value={value}
            onChange={(e) => set(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-default"
          />
        </div>
        {status === 'success' && (
          <span className="af-code-burst" aria-hidden="true">
            {SPARKS.map((i) => (
              <i key={i} style={{ '--a': `${(360 / SPARKS.length) * i}deg`, '--d': `${2.6 + (i % 3) * 0.9}rem` } as React.CSSProperties} />
            ))}
          </span>
        )}
      </div>

      <div className={cn('flex min-h-6 items-center justify-between gap-3 px-2 text-sm', showPaste ? 'mt-3' : 'sr-only')}>
        {showPaste && (
          <button
            type="button"
            onClick={() => void paste()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 font-semibold text-zinc-600 transition hover:text-zinc-900 disabled:opacity-40"
          >
            <ClipboardPaste className="size-4" aria-hidden="true" />
            {words.paste}
          </button>
        )}
        <span aria-live="polite" className="font-medium">
          {closed && <span className="sr-only">{status === 'checking' ? words.checking : words.success}</span>}
          {wrong && <span className="text-red-600">{words.error}</span>}
        </span>
      </div>
    </div>
  );
}
