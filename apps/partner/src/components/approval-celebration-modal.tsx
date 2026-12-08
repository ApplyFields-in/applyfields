'use client';

import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, X } from 'lucide-react';

interface ApprovalCelebrationModalProps {
  open: boolean;
  businessName: string;
  isInstitution?: boolean;
  message?: string | null;
  onOpenDashboard: () => void;
  onDismiss: () => void;
}

const CONFETTI_PIECES = [
  { left: '8%', delay: '0s', duration: '2.8s', color: '#00a884', size: 9, rotate: '12deg' },
  { left: '16%', delay: '0.2s', duration: '3.1s', color: '#0e7bf4', size: 8, rotate: '-25deg' },
  { left: '25%', delay: '0.1s', duration: '2.6s', color: '#f59e0b', size: 10, rotate: '35deg' },
  { left: '34%', delay: '0.35s', duration: '3.2s', color: '#10b981', size: 7, rotate: '-15deg' },
  { left: '46%', delay: '0.05s', duration: '2.9s', color: '#38bdf8', size: 9, rotate: '20deg' },
  { left: '58%', delay: '0.25s', duration: '2.7s', color: '#f43f5e', size: 8, rotate: '-30deg' },
  { left: '68%', delay: '0.15s', duration: '3.0s', color: '#00a884', size: 10, rotate: '18deg' },
  { left: '78%', delay: '0.3s', duration: '2.8s', color: '#0e7bf4', size: 8, rotate: '-22deg' },
  { left: '88%', delay: '0.08s', duration: '3.1s', color: '#f59e0b', size: 9, rotate: '28deg' },
  { left: '93%', delay: '0.22s', duration: '2.65s', color: '#10b981', size: 7, rotate: '-12deg' },
];

/**
 * Animated confirmation modal shown to newly verified partners confirming
 * their service desk / institution listing has been approved by Admin.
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#082046]/55 p-4 backdrop-blur-sm animate-[afFadeIn_240ms_ease-out]"
    >
      <style>{`
        @keyframes afFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes afModalPop {
          0% { opacity: 0; transform: scale(0.86) translateY(18px); }
          65% { opacity: 1; transform: scale(1.02) translateY(-2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes afRingPulse {
          0% { transform: scale(0.9); opacity: 0.75; }
          70% { transform: scale(1.45); opacity: 0; }
          100% { transform: scale(1.45); opacity: 0; }
        }
        @keyframes afBadgeBounce {
          0%, 100% { transform: translateY(0) scale(1); }
          50% { transform: translateY(-4px) scale(1.04); }
        }
        @keyframes afConfettiDrop {
          0% { transform: translateY(-24px) rotate(0deg); opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 0.9; }
          100% { transform: translateY(340px) rotate(300deg); opacity: 0; }
        }
      `}</style>

      <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] border border-[#d5deea] bg-white p-7 shadow-2xl animate-[afModalPop_420ms_cubic-bezier(0.22,1,0.36,1)]">
        {/* Confetti burst overlay */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden">
          {CONFETTI_PIECES.map((c, idx) => (
            <span
              key={idx}
              style={{
                left: c.left,
                width: `${c.size}px`,
                height: `${Math.round(c.size * 1.4)}px`,
                backgroundColor: c.color,
                animation: `afConfettiDrop ${c.duration} ease-out ${c.delay} infinite`,
                transform: `rotate(${c.rotate})`,
              }}
              className="absolute -top-3 rounded-sm opacity-90"
            />
          ))}
        </div>

        {/* Soft gradient halo behind badge */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-gradient-to-b from-emerald-200/60 via-sky-100/50 to-transparent blur-2xl"
        />

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close approval notification"
          className="absolute right-4 top-4 z-10 rounded-full border border-[#d5deea] bg-[#F7F9FC] p-1.5 text-[#536780] hover:bg-[#eef3f9] hover:text-[#082046] transition"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative flex flex-col items-center text-center pt-2">
          {/* Animated pulse + seal icon */}
          <div className="relative mb-5 flex h-20 w-20 items-center justify-center">
            <span
              aria-hidden
              className="absolute inset-0 rounded-3xl bg-emerald-400/35 animate-[afRingPulse_1.9s_ease-out_infinite]"
            />
            <span
              aria-hidden
              className="absolute inset-1 rounded-3xl bg-emerald-400/25 animate-[afRingPulse_1.9s_ease-out_0.5s_infinite]"
            />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#00a884] to-[#0e7bf4] text-white shadow-xl shadow-emerald-500/25 animate-[afBadgeBounce_2.4s_ease-in-out_infinite]">
              <ShieldCheck className="h-10 w-10" />
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-amber-400 text-[#082046] shadow">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#00876a]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Admin Verified · Seal Active
          </span>

          <h2
            id="partner-approval-heading"
            className="mt-3 text-xl sm:text-2xl font-extrabold tracking-tight text-[#082046]"
          >
            {isInstitution
              ? 'Your Institution Desk Is Approved!'
              : 'Your Service Desk Is Approved!'}
          </h2>

          <p className="mt-2.5 text-sm leading-relaxed text-[#536780]">
            {message || (
              <>
                <strong className="text-[#082046]">{businessName}</strong> has been verified by the
                ApplyFields Admin team and is now{' '}
                <strong className="text-[#00876a]">live in the Services Hub</strong>. A confirmation
                email has also been sent to your registered inbox.
              </>
            )}
          </p>

          <div className="mt-5 grid w-full grid-cols-2 gap-2.5 text-left">
            <div className="rounded-2xl border border-[#d5deea] bg-[#F7F9FC] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#00876a]">
                Public Listing
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#082046]">
                {isInstitution ? 'Admissions profile live' : 'Discoverable by citizens'}
              </p>
            </div>
            <div className="rounded-2xl border border-[#d5deea] bg-[#F7F9FC] p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0e7bf4]">
                Next Step
              </p>
              <p className="mt-0.5 text-xs font-semibold text-[#082046]">
                {isInstitution ? 'Review leads & courses' : 'Accept bookings & walk-ins'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex w-full flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#00a884] to-[#0e7bf4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:opacity-95 transition"
            >
              Open Live Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-2xl border border-[#d5deea] bg-white px-4 py-3 text-xs font-bold text-[#536780] hover:bg-[#F7F9FC] hover:text-[#082046] transition"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
