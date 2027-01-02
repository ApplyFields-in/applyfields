'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../cn';

const SHAPES = {
  star: 'M12 2.6l2.9 5.9 6.5.95-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.05 1.1-6.5-4.7-4.6 6.5-.95z',
  bookmark: 'M6 3.5h12a1 1 0 0 1 1 1v16l-7-4.2-7 4.2v-16a1 1 0 0 1 1-1z',
} as const;

/**
 * Star or bookmark that fills like liquid rising inside it when `filled` turns on, and drains when
 * it turns off. Colour follows currentColor. The surrounding <button> handles the click.
 */
export function LiquidIcon({
  shape,
  filled,
  size = 18,
  className,
}: {
  shape: keyof typeof SHAPES;
  filled: boolean;
  size?: number;
  className?: string;
}) {
  const clip = useId();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={cn('af-liquid', className)} aria-hidden="true">
      <clipPath id={clip}>
        <path d={SHAPES[shape]} />
      </clipPath>
      <g clipPath={`url(#${clip})`}>
        {/* Wave surface: twice as wide as the icon so it can slide sideways while it rises. */}
        <g className="af-liquid-level" style={{ transform: `translateY(${filled ? -2 : 24}px)` }}>
          <path
            className="af-liquid-wave"
            d="M0 3 Q3 0 6 3 T12 3 T18 3 T24 3 T30 3 T36 3 T42 3 T48 3 V30 H0 Z"
            fill="currentColor"
          />
        </g>
      </g>
      <path d={SHAPES[shape]} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A button that must be held down (pointer, Space or Enter) for `duration` ms before `onConfirm` runs.
 * A fill sweeps across while held and runs back on release, so a stray tap never deletes anything.
 */
export function HoldToConfirmButton({
  onConfirm,
  duration = 1800,
  disabled,
  children,
  holdingLabel = 'Keep holding…',
  className,
  fillClassName = 'bg-black/25',
}: {
  onConfirm: () => void;
  duration?: number;
  disabled?: boolean;
  children: ReactNode;
  holdingLabel?: ReactNode;
  className?: string;
  fillClassName?: string;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const start = () => {
    if (disabled || timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = undefined;
      setHolding(false);
      navigator.vibrate?.(40);
      onConfirm();
    }, duration);
  };
  const stop = () => {
    clearTimeout(timer.current);
    timer.current = undefined;
    setHolding(false);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => (e.key === ' ' || e.key === 'Enter') && stop()}
      onBlur={stop}
      aria-label={typeof children === 'string' ? `${children} (press and hold to confirm)` : undefined}
      className={cn('relative touch-none overflow-hidden select-none', className)}
    >
      <span
        aria-hidden="true"
        className={cn('absolute inset-y-0 left-0', fillClassName)}
        style={{
          width: holding ? '100%' : '0%',
          transition: holding ? `width ${duration}ms linear` : 'width 250ms ease-out',
        }}
      />
      <span className="relative">{holding ? holdingLabel : children}</span>
    </button>
  );
}

/**
 * A button that turns into a progress bar while `busy`, fills to the end when the work finishes,
 * shows a tick and `doneLabel` for a moment, then turns back into the button. Set `failed` in the same
 * update that clears `busy` and the tick is skipped. Pass any normal button props.
 */
export function ProgressButton({
  busy,
  failed = false,
  children,
  busyLabel = 'Working…',
  doneLabel = 'Done',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  busy: boolean;
  failed?: boolean;
  busyLabel?: ReactNode;
  doneLabel?: ReactNode;
}) {
  const [done, setDone] = useState(false);
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy) {
      if (failed) {
        wasBusy.current = false;
        return;
      }
      setDone(true);
      const t = setTimeout(() => setDone(false), 1100);
      wasBusy.current = false;
      return () => clearTimeout(t);
    }
    wasBusy.current = busy;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `failed` is only read when `busy` changes
  }, [busy]);

  const phase = busy ? 'busy' : done ? 'done' : 'idle';
  return (
    <button
      {...props}
      disabled={props.disabled || phase !== 'idle'}
      aria-busy={busy}
      data-phase={phase}
      className={cn('af-progress-btn relative overflow-hidden', className)}
    >
      {phase !== 'idle' && (
        <span aria-hidden="true" className="af-progress-fill absolute inset-y-0 left-0 bg-white/25" />
      )}
      <span className="relative inline-flex items-center justify-center gap-1.5" aria-live="polite">
        {phase === 'busy' ? busyLabel : phase === 'done' ? (
          <>
            <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden="true">
              <path className="af-progress-check" d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {doneLabel}
          </>
        ) : children}
      </span>
    </button>
  );
}

/**
 * "Tap pill glide" for a row of nav links: one pill (absolutely placed inside the links' positioned
 * parent) slides to the current link, and jumps to a link the moment it is tapped, before the next page
 * arrives. `activeKey` is the current page's link; `pathname` lets a stale tap be forgotten after navigation.
 * Links are found by their `data-glide` attribute, so the hook holds no refs.
 *
 *   const { pill, lit, press } = useGlide(activeHref, pathname);
 *   <nav className="relative"><span ref={pill} className={`${GLIDE_PILL_CLASS} h-full …`} />
 *     <Link data-glide={href} onClick={() => press(href)} …/>
 */
export function useGlide(activeKey: string | null | undefined, pathname: string) {
  const [pill, setPill] = useState<HTMLSpanElement | null>(null);
  const [pressed, setPressed] = useState<{ key: string; from: string } | null>(null);
  const lit = (pressed?.from === pathname ? pressed.key : null) ?? activeKey ?? null;

  useLayoutEffect(() => {
    const row = pill?.parentElement;
    if (!pill || !row) return;
    const place = () => {
      const el = lit ? row.querySelector<HTMLElement>(`[data-glide="${CSS.escape(lit)}"]`) : null;
      const shown = Boolean(el && el.offsetWidth);
      pill.style.opacity = shown ? '1' : '0';
      if (el && shown) {
        pill.style.transform = `translateX(${el.offsetLeft}px)`;
        pill.style.width = `${el.offsetWidth}px`;
      }
    };
    place();
    // Labels can change width (translations, breakpoints that show/hide text): follow the row's size.
    const ro = new ResizeObserver(place);
    ro.observe(row);
    return () => ro.disconnect();
  }, [lit, pill]);

  return { pill: setPill, lit, press: (key: string) => setPressed({ key, from: pathname }) };
}

/** Classes for the gliding pill's motion (add size/colour classes next to these). */
export const GLIDE_PILL_CLASS =
  'pointer-events-none absolute top-0 left-0 opacity-0 transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.34,1.4,0.5,1)] motion-reduce:transition-none';
