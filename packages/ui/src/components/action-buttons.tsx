'use client';

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { Check, UploadCloud } from 'lucide-react';
import { cn } from '../cn';
import { Spinner } from './animated-icons';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/*
 * From Uiverse.io by vinodjangid07 - https://uiverse.io/vinodjangid07/smart-emu-83
 * MIT License, Copyright (c) vinodjangid07 (Vinod Jangid)
 *
 * Round bin that widens into a red "Delete" pill on hover or keyboard focus. The pill opens to the left, over
 * its neighbours, so the row around it never moves. Touch screens have no hover: they get the round bin.
 */
export function DeleteButton({
  label = 'Delete',
  className,
  ...props
}: Omit<ButtonProps, 'children'> & {
  /** The word inside the open pill. Say what is being deleted in aria-label. */
  label?: string;
}) {
  return (
    <span className={cn('af-del', className)}>
      <button type="button" aria-label={label} {...props} data-label={label} className="af-del-btn">
        <svg viewBox="0 0 448 512" className="af-del-icon" aria-hidden="true">
          <path d="M135.2 17.7L128 32H32C14.3 32 0 46.3 0 64S14.3 96 32 96H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H320l-7.2-14.3C307.4 6.8 296.3 0 284.2 0H163.8c-12.1 0-23.2 6.8-28.6 17.7zM416 128H32L53.2 467c1.6 25.3 22.6 45 47.9 45H346.9c25.3 0 46.3-19.7 47.9-45L416 128z" />
        </svg>
      </button>
    </span>
  );
}

const PAY_ICONS = [
  ['card', 'M20,8H4V6H20M20,18H4V12H20M20,4H4C2.89,4 2,4.89 2,6V18C2,19.11 2.89,20 4,20H20C21.11,20 22,19.11 22,18V6C22,4.89 21.11,4 20,4Z'],
  ['payment', 'M2,17H22V21H2V17M6.25,7H9V6H6V3H18V6H15V7H17.75L19,17H5L6.25,7M9,10H15V8H9V10M9,13H15V11H9V13Z'],
  // The original draws a dollar sign here; ApplyFields charges in rupees.
  ['rupee', 'M13.66 7C13.1 5.82 11.9 5 10.5 5H6V3h12v2h-3.26c.48.58.84 1.26 1.05 2H18v2h-2.02c-.25 2.8-2.61 5-5.48 5h-.73l6.73 7h-2.77L7 14v-2h3.5c1.76 0 3.22-1.3 3.46-3H6V7h7.66z'],
  ['wallet', 'M21,18V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5A2,2 0 0,1 5,3H19A2,2 0 0,1 21,5V6H12C10.89,6 10,6.9 10,8V16A2,2 0 0,0 12,18M12,16H22V8H12M16,13.5A1.5,1.5 0 0,1 14.5,12A1.5,1.5 0 0,1 16,10.5A1.5,1.5 0 0,1 17.5,12A1.5,1.5 0 0,1 16,13.5Z'],
  ['check', 'M9,16.17L4.83,12L3.41,13.41L9,19L21,7L19.59,5.59L9,16.17Z'],
] as const;

/*
 * From Uiverse.io by fthisilak - https://uiverse.io/fthisilak/bitter-termite-36
 * MIT License, Copyright (c) fthisilak (Apollo Palette)
 *
 * Pay button: the wallet cycles through card, terminal, rupee and tick on hover. `busy` shows a spinner instead.
 */
export function PayButton({ busy = false, className, children, ...props }: ButtonProps & { busy?: boolean }) {
  return (
    <button type="button" {...props} disabled={props.disabled || busy} aria-busy={busy} className={cn('af-pay', className)}>
      <span className="af-pay-text">{children}</span>
      {busy ? (
        <Spinner size={24} />
      ) : (
        <span className="af-pay-icons" aria-hidden="true">
          {PAY_ICONS.map(([name, d]) => (
            <svg key={name} viewBox="0 0 24 24" className={`af-pay-icon af-pay-${name}`}>
              <path d={d} fill="currentColor" />
            </svg>
          ))}
        </span>
      )}
    </button>
  );
}

/** True for `ms` after `busy` goes from true to false, unless the work failed. */
function useJustDone(busy: boolean, failed: boolean, ms: number) {
  const [done, setDone] = useState(false);
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy && !failed) {
      wasBusy.current = false;
      setDone(true);
      const t = setTimeout(() => setDone(false), ms);
      return () => clearTimeout(t);
    }
    wasBusy.current = busy;
  }, [busy, failed, ms]);
  return done && !busy;
}

/**
 * Download arrow for inside any button: the arrow drops while a ring fills around it, then a green tick.
 * How long the file takes is unknown, so the ring slows down near the end and only closes when `busy` ends.
 */
export function DownloadIcon({ busy, failed = false, size = 18 }: { busy: boolean; failed?: boolean; size?: number }) {
  const done = useJustDone(busy, failed, 1400);
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="af-dl shrink-0" data-phase={busy ? 'busy' : done ? 'done' : 'idle'}>
      <circle className="af-dl-track" cx="12" cy="12" r="10.5" />
      <circle className="af-dl-ring" cx="12" cy="12" r="10.5" pathLength={1} />
      <path className="af-dl-arrow" d="M12 6.5v10M7.8 12.6l4.2 4.2 4.2-4.2" />
      <path className="af-dl-tick" d="M7.3 12.4l3.2 3.2 6.2-6.6" pathLength={1} />
    </svg>
  );
}

/**
 * Submit button that shows each real step as it happens: the current step sits in the button, finished steps roll
 * up with a tick, the next ones wait below. `step` is the index of the step running now; null = not started.
 * Pass steps.length once everything is finished to show `doneLabel`.
 */
export function StepsButton({
  steps,
  step,
  doneLabel,
  className,
  children,
  ...props
}: ButtonProps & { steps: string[]; step: number | null; doneLabel: string }) {
  const rows = [...steps, doneLabel];
  return (
    <button type="button" {...props} disabled={props.disabled || step !== null} aria-busy={step !== null && step < steps.length} className={cn('af-steps', className)} data-running={step !== null}>
      <span className={cn('inline-flex items-center gap-2', step !== null && 'invisible')}>{children}</span>
      {step !== null && (
        <>
          <span className="sr-only" role="status">{rows[step]}</span>
          <span aria-hidden="true" className="af-steps-reel">
            {rows.map((label, i) => {
              const gap = i - step;
              const finished = i < step || i === steps.length;
              return (
                <span
                  key={label}
                  className="af-steps-row"
                  data-now={gap === 0}
                  style={{
                    transform: `translateY(${gap * 2.35}rem) scale(${gap === 0 ? 1 : 0.9})`,
                    // The done row stays hidden until it is reached: it is a result, not a step.
                    opacity: gap === 0 ? 1 : i === steps.length || step === steps.length || Math.abs(gap) > 2 ? 0 : 1 - Math.abs(gap) * 0.35,
                  }}
                >
                  <span className={cn('grid size-5 shrink-0 place-items-center rounded-md text-white', finished ? 'bg-emerald-600' : 'bg-zinc-500')}>
                    {finished ? <Check className="size-3.5" strokeWidth={3} /> : gap === 0 ? <Spinner size={12} /> : <span className="size-1.5 rounded-full bg-white" />}
                  </span>
                  {label}
                </span>
              );
            })}
          </span>
        </>
      )}
    </button>
  );
}

/**
 * Upload pill: click it or drop a file on it. While the file uploads, a page travels through the pill and the pill
 * bulges around it; then it turns green. `onFile` does the upload and resolves to true when it worked.
 */
export function UploadPill({
  onFile,
  accept,
  disabled = false,
  label = 'Upload',
  dropLabel = 'Release to upload',
  doneLabel = 'Uploaded',
  what,
  className,
}: {
  onFile: (file: File) => Promise<boolean>;
  accept?: string;
  disabled?: boolean;
  label?: string;
  dropLabel?: string;
  doneLabel?: string;
  /** What is being uploaded, for screen readers: "Trade licence". */
  what?: string;
  className?: string;
}) {
  const [file, setFile] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [over, setOver] = useState(false);
  const done = useJustDone(file !== null, failed, 1800);
  const phase = file ? 'busy' : done ? 'done' : over ? 'over' : 'idle';

  async function take(picked: File | undefined) {
    if (!picked || disabled || file) return;
    setFailed(false);
    setFile(picked.name);
    let ok = false;
    try {
      ok = await onFile(picked);
    } finally {
      setFailed(!ok);
      setFile(null);
    }
  }

  return (
    <label
      data-phase={phase}
      className={cn('af-up', disabled && 'pointer-events-none opacity-50', className)}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void take(e.dataTransfer.files[0]);
      }}
    >
      <span className="af-up-skin" aria-hidden="true">
        <span className="af-up-base" />
        <span className="af-up-bulge" />
      </span>
      <span className="af-up-doc" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="af-up-text" aria-live="polite">
        {phase === 'done' ? <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden="true" /> : <UploadCloud className="size-4 shrink-0" aria-hidden="true" />}
        <span className="truncate">{file ?? (phase === 'done' ? doneLabel : phase === 'over' ? dropLabel : label)}</span>
      </span>
      <input
        type="file"
        accept={accept}
        disabled={disabled || file !== null}
        aria-label={what ? `${label}: ${what}` : label}
        className="sr-only"
        onChange={(e) => {
          void take(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      {/* Blur + contrast melts the bulge into the pill, so its edge stretches instead of overlapping. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="af-up-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
    </label>
  );
}

