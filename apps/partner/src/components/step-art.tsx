/** Small moving pictures for the partner site. Decorative: the text beside each one says the same thing. Motion is in globals.css (.pa-*). */

const INK = '#18181b';
const LINE = '#d4d4d8';
const GREEN = '#16914f';

export type StepArtKind = 'register' | 'documents' | 'verified' | 'live' | 'college' | 'chat';

export function StepArt({ kind, className }: { kind: StepArtKind; className?: string }) {
  return (
    <svg viewBox="0 0 160 110" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {ART[kind]}
    </svg>
  );
}

const ART: Record<StepArtKind, React.ReactNode> = {
  // A form filling itself in, line by line
  register: (
    <>
      <rect x="36" y="12" width="88" height="88" rx="10" fill="#fff" stroke={LINE} strokeWidth="2" />
      <rect x="48" y="25" width="30" height="6" rx="3" fill={INK} />
      {[44, 58, 72].map((y, i) => (
        <g key={y}>
          <rect x="48" y={y} width="64" height="8" rx="4" fill="#f4f4f5" />
          <rect x="48" y={y} width={[64, 46, 54][i]} height="8" rx="4" fill={i === 2 ? GREEN : INK} className="pa-fill" style={{ animationDelay: `${i * 0.45}s` }} />
        </g>
      ))}
      <g className="pa-pen">
        <path d="M112 34l12-12 7 7-12 12-9 2z" fill={INK} stroke="#fff" strokeWidth="2" />
      </g>
    </>
  ),
  // Two papers rising into the tray
  documents: (
    <>
      <g className="pa-rise">
        <rect x="50" y="22" width="38" height="50" rx="5" fill="#fff" stroke={LINE} strokeWidth="2" transform="rotate(-7 69 47)" />
        <path d="M59 38l18-2M60 47l18-2" stroke={LINE} strokeWidth="3" />
      </g>
      <g className="pa-rise" style={{ animationDelay: '0.35s' }}>
        <rect x="76" y="18" width="38" height="52" rx="5" fill="#fff" stroke={INK} strokeWidth="2" transform="rotate(5 95 44)" />
        <circle cx="97" cy="33" r="6" fill={INK} />
        <path d="M87 47l18 1.6M86 56l12 1" stroke={LINE} strokeWidth="3" />
      </g>
      <path d="M30 62h26l6 10h36l6-10h26v28a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8z" fill="#f4f4f5" stroke={INK} strokeWidth="2.5" />
    </>
  ),
  // A shield whose tick draws itself
  verified: (
    <>
      <circle cx="80" cy="55" r="34" stroke={GREEN} strokeWidth="2" className="pa-ring" />
      <path d="M80 16l32 11v25c0 20-13 34-32 42-19-8-32-22-32-42V27z" fill={INK} />
      <path d="M66 54l10 10 19-20" stroke="#fff" strokeWidth="6" pathLength={1} className="pa-draw" />
    </>
  ),
  // A shop with its map pin dropping in
  live: (
    <>
      <path d="M46 58h68v36a4 4 0 0 1-4 4H50a4 4 0 0 1-4-4z" fill="#fff" stroke={LINE} strokeWidth="2" />
      <path d="M42 44h76l5 14a9.5 9.5 0 0 1-17.2 4 9.5 9.5 0 0 1-17.2 0 9.5 9.5 0 0 1-17.2 0 9.5 9.5 0 0 1-17.2 0A9.5 9.5 0 0 1 37 58z" fill={INK} />
      <rect x="72" y="74" width="16" height="24" rx="2" fill={INK} />
      <rect x="53" y="74" width="12" height="11" rx="2" fill="#f4f4f5" stroke={LINE} strokeWidth="2" />
      <rect x="95" y="74" width="12" height="11" rx="2" fill="#f4f4f5" stroke={LINE} strokeWidth="2" />
      <ellipse cx="80" cy="42" rx="12" ry="4" stroke={GREEN} strokeWidth="2" className="pa-ring" />
      <g className="pa-pin">
        <path d="M80 41c-9-10-14-16-14-23a14 14 0 1 1 28 0c0 7-5 13-14 23z" fill={GREEN} />
        <circle cx="80" cy="18" r="5" fill="#fff" />
      </g>
    </>
  ),
  // A campus with student questions arriving
  college: (
    <>
      <path d="M34 52l46-24 46 24z" fill={INK} />
      <path d="M80 28V14l14 4.500L80 23" fill={GREEN} stroke={GREEN} strokeWidth="2" className="pa-flag" />
      <path d="M42 58h76M38 98h84" stroke={INK} strokeWidth="4" />
      {[50, 68, 92, 110].map((x) => (
        <path key={x} d={`M${x} 60v34`} stroke={LINE} strokeWidth="7" />
      ))}
      <rect x="74" y="74" width="12" height="22" rx="6" fill={INK} />
      {[
        [8, 24, 0],
        [122, 14, 0.8],
      ].map(([x, y, d]) => (
        <g key={x} className="pa-pop" style={{ animationDelay: `${d}s` }}>
          <path d={`M${x + 5} ${y}h20a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-11l-6 5v-5h-3a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5z`} fill="#fff" stroke={LINE} strokeWidth="2" />
          <path d={`M${x + 9} ${y + 9}h12`} stroke={INK} strokeWidth="3" />
        </g>
      ))}
    </>
  ),
  // A chat with a reply on its way
  chat: (
    <>
      <path d="M34 20h52a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9H52l-11 9v-9h-7a9 9 0 0 1-9-9V29a9 9 0 0 1 9-9z" fill={INK} />
      <path d="M40 33h38M40 43h24" stroke="#fff" strokeWidth="4" />
      <path d="M78 54h48a9 9 0 0 1 9 9v14a9 9 0 0 1-9 9h-5v9l-11-9H78a9 9 0 0 1-9-9V63a9 9 0 0 1 9-9z" fill="#fff" stroke={LINE} strokeWidth="2.5" />
      {[90, 102, 114].map((x, i) => (
        <circle key={x} cx={x} cy="70" r="3.5" fill={GREEN} className="pa-dot" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </>
  ),
};
