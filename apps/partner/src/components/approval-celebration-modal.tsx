'use client';

import { ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ApprovalCelebrationModalProps {
  open: boolean;
  businessName: string;
  isInstitution?: boolean;
  message?: string | null;
  onOpenDashboard: () => void;
  onDismiss: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', delay: '0ms', duration: '1.8s', color: '#18181b', size: 8 },
  { left: '17%', delay: '120ms', duration: '2.0s', color: '#0e7bf4', size: 7 },
  { left: '26%', delay: '60ms', duration: '1.75s', color: '#10b981', size: 8 },
  { left: '36%', delay: '180ms', duration: '2.1s', color: '#f59e0b', size: 7 },
  { left: '47%', delay: '40ms', duration: '1.85s', color: '#18181b', size: 8 },
  { left: '58%', delay: '140ms', duration: '1.9s', color: '#0e7bf4', size: 7 },
  { left: '68%', delay: '90ms', duration: '2.05s', color: '#10b981', size: 8 },
  { left: '78%', delay: '160ms', duration: '1.8s', color: '#f59e0b', size: 7 },
  { left: '88%', delay: '70ms', duration: '1.95s', color: '#18181b', size: 8 },
];

/**
 * Confirmation modal shown to newly verified partners confirming their
 * service desk / institution listing has been approved by Admin.
 */
export function ApprovalCelebrationModal({
  open,
  businessName,
  isInstitution = false,
  message,
  onOpenDashboard,
  onDismiss,
}: ApprovalCelebrationModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="partner-approval-heading"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs animate-[afFadeIn_200ms_ease-out_both]"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white p-7 shadow-xl animate-[afModalPop_260ms_cubic-bezier(0.22,1,0.36,1)_both]">
        {/* One-shot subtle confetti burst (plays once and settles cleanly without flickering) */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-64 overflow-hidden">
          {CONFETTI_PIECES.map((c, idx) => (
            <span
              key={idx}
              style={{
                left: c.left,
                width: `${c.size}px`,
                height: `${Math.round(c.size * 1.4)}px`,
                backgroundColor: c.color,
                animation: `afConfettiOnce ${c.duration} ease-out ${c.delay} 1 both`,
              }}
              className="absolute -top-3 rounded-xs opacity-0"
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close approval notification"
          className="absolute right-4 top-4 z-10 rounded-full border border-zinc-200 bg-[#F7F7F7] p-1.5 text-zinc-500 hover:bg-[#EAEAEA] hover:text-zinc-900 transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative flex flex-col items-center text-center pt-2">
          {/* Icon with single smooth ring pulse */}
          <div className="relative mb-5 flex h-16 w-16 items-center justify-center">
            <span
              aria-hidden
              className="absolute inset-0 rounded-2xl bg-zinc-900/15 animate-[afRingOnce_1.1s_ease-out_1_forwards]"
            />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-sm">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-zinc-900 text-white">
              <Sparkles className="h-3 w-3" />
            </span>
          </div>

          <h2
            id="partner-approval-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900"
          >
            {isInstitution
              ? 'Your Institution Desk Is Approved!'
              : 'Your Service Desk Is Approved!'}
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-zinc-500">
            {message || (
              <>
                <strong className="text-zinc-900">{businessName}</strong> has been verified by the
                ApplyFields Admin team and is now{' '}
                <strong className="text-zinc-900">live in the Services Hub</strong>. A confirmation
                email has also been sent to your registered inbox.
              </>
            )}
          </p>

          <div className="mt-5 grid w-full grid-cols-2 gap-2.5 text-left">
            <div className="rounded-xl border border-zinc-200 bg-[#F7F7F7] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Public Listing
              </p>
              <p className="mt-0.5 text-xs font-semibold text-zinc-900">
                {isInstitution ? 'Admissions profile live' : 'Discoverable by citizens'}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-[#F7F7F7] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                Next Step
              </p>
              <p className="mt-0.5 text-xs font-semibold text-zinc-900">
                {isInstitution ? 'Review leads & courses' : 'Accept bookings & walk-ins'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-zinc-800 transition"
            >
              Open Live Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs font-semibold text-zinc-600 hover:bg-[#F5F5F5] hover:text-zinc-900 transition"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
