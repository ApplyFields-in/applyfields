import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

// The preview card WhatsApp, X, LinkedIn etc. show for any shared Services link.
export const alt = 'ApplyFields Services: book MeeSeva, CSC, PAN, Aadhaar and Xerox work at a centre near you';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const mark = await readFile(join(process.cwd(), 'public/icon.png'));

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', gap: 64, padding: '0 80px', background: '#ffffff', color: '#18181b' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/png;base64,${mark.toString('base64')}`} width={280} height={280} alt="" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, flex: 1 }}>
          <div style={{ fontSize: 32, fontWeight: 700 }}>ApplyFields Services</div>
          <div style={{ fontSize: 58, fontWeight: 700, lineHeight: 1.1 }}>Book a slot at a centre near you</div>
          <div style={{ fontSize: 32, color: '#52525b' }}>MeeSeva, CSC, PAN, Aadhaar and Xerox</div>
        </div>
      </div>
    ),
    size,
  );
}
