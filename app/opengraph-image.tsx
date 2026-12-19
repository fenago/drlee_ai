import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'DrLee.ai. Everyone else uses AI. You will build it.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div style={{ height: '100%', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', backgroundColor: '#FF5CAD', color: '#0D1117', padding: '72px 80px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: '98px', fontWeight: 700, lineHeight: 1.02, letterSpacing: '-5px' }}>
          <span>Everyone else</span>
          <span>uses AI. You’ll build it.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '36px', fontWeight: 600 }}>
          <span>Masterclasses with Dr. Ernesto Lee</span>
          <span style={{ backgroundColor: '#0D1117', color: '#FFFFFF', padding: '18px 30px', borderRadius: '18px' }}>DrLee.ai</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
