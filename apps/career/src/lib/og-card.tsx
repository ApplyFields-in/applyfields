import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

/** Share card for one job / exam / college page (WhatsApp, X, LinkedIn previews). */
export const ogSize = { width: 1200, height: 630 };

export function ogDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export async function ogCard({ kicker, title, facts }: { kicker: string; title: string; facts: (string | null | undefined)[] }) {
  const logo = await readFile(join(process.cwd(), 'public/logo.png'));
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;
  const line = facts.filter(Boolean).join('  ·  ');
  const titleSize = title.length > 110 ? 44 : title.length > 70 ? 54 : 64;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 72px',
          background: 'linear-gradient(135deg, #ffffff 0%, #eef4ff 100%)',
          color: '#082046',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={109} height={80} alt="" />
          <div style={{ fontSize: 28, fontWeight: 700, color: '#1f63e0', textTransform: 'uppercase', letterSpacing: 1 }}>
            {kicker}
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 700, lineHeight: 1.15 }}>
          {title.length > 160 ? `${title.slice(0, 157)}…` : title}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32 }}>
          <div style={{ display: 'flex', fontSize: 30, color: '#3b4a66' }}>{line}</div>
          <div style={{ display: 'flex', fontSize: 28, fontWeight: 700, color: '#1f63e0' }}>applyfields.com</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
