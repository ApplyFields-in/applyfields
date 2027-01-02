'use client';

/** One save: the button turns into a tick for a moment, with a ring and dots around it. Re-mount (key) to replay. */
export function SaveBurst() {
  return (
    <span className="af-save-fx pointer-events-none absolute inset-0 z-30 flex items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 36 36" className="af-save-tick absolute size-full">
        <circle cx="18" cy="18" r="18" fill="#0e7bf4" />
        <path className="af-progress-check" d="M11 18.5l5 5 9.5-10" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span
        className="absolute inset-0 rounded-full border-2 border-[#0e7bf4]"
        style={{ animation: 'af-save-ring 0.6s ease-out forwards' }}
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
        <span
          key={deg}
          className="absolute size-2 rounded-full"
          style={{
            ['--deg' as string]: `${deg}deg`,
            backgroundColor: ['#0e7bf4', '#38bdf8', '#082046', '#f59e0b'][i % 4],
            animation: 'af-save-dot 0.7s cubic-bezier(0.25, 0.7, 0.3, 1) forwards',
          }}
        />
      ))}
    </span>
  );
}
