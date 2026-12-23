import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { OG_CONTENT_TYPE, OG_SIZE } from '@/lib/og';

// The picture under a texted score: four close-ups from the puzzle's paintings.
// It is the same every day, so it is drawn once at build time, and nothing says
// which bird is up. The heavy title is a stroke of its own colour, as in lib/og.tsx.

export const alt = 'Four close-ups of painted birds. Which bird is this? The daily bird puzzle from Bird League.';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  const strip = await readFile(join(process.cwd(), 'app/daily/close-ups.jpg'), 'base64');
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#1f3557', color: '#ffffff' }}>
        <img src={`data:image/jpeg;base64,${strip}`} width={1200} height={300} alt="" />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px' }}>
          <div style={{ fontSize: 88, letterSpacing: -2, lineHeight: 1.1, WebkitTextStroke: '2.4px #ffffff' }}>Which bird is this?</div>
          <div style={{ marginTop: 14, fontSize: 36, color: 'rgba(255,255,255,0.92)' }}>A new one every day. No account.</div>
          <div style={{ marginTop: 30, fontSize: 28, color: '#f0b429' }}>Bird League daily bird</div>
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
