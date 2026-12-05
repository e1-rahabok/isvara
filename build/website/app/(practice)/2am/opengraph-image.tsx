import { ImageResponse } from 'next/og';
import { ogFont } from '@/site-logic/common/ogFont';

// Bespoke share card for /2am (og:image + twitter:image via the file convention): the dark cover
// distilled to 1200x630 — mark, PAGER LIVE chip, the buzzing-phone headline and the amber incident
// scroll. Colours are the site's dark palette (user-interface/styles/signal.css, the 2am screen in
// user-interface/screens/TwoAm.tsx); the share card always shows the night-shift look.

export const alt = 'The 2am incident game: a game by Isvara';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const LIME = '#cfef46';

function Mark({ size: s, opacity = 1 }: { size: number; opacity?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" fill="none" style={{ opacity }}>
      <path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" stroke={LIME} strokeWidth="7.5" strokeLinecap="round" />
      <circle cx="73.33" cy="73.33" r="4.4" fill={LIME} />
      <circle cx="50" cy="50" r="8.5" fill={LIME} />
    </svg>
  );
}

const TOP = '2AM · A GAME BY ISVARA';
const LIVE = 'PAGER LIVE';
const SHIFT = 'NIGHT SHIFT // 02:07';
const HEADLINE = 'Your phone is buzzing.';
const BODY = 'Three incidents, a pager and a counter board. Find each cause in as few reads as you can, then post your shift to tonight’s board.';
const TICKER = 'INC-40817 · VDI-FIN crawling · P2 /// INC-40611 · payroll at 06:00 · P2 ///';
const URL_TEXT = 'isvara.io/2am';

export default async function OgImage() {
  // The site's type, as on the site card: IBM Plex Sans for the story, Plex Mono for the HUD lines.
  const monoText = `${TOP}${LIVE}${SHIFT}${TICKER}${URL_TEXT}`;
  const [sans, sansBold, mono] = await Promise.all([ogFont('IBM+Plex+Sans', 400, BODY), ogFont('IBM+Plex+Sans', 700, HEADLINE), ogFont('IBM+Plex+Mono', 400, monoText)]);
  const fonts = [
    sans && { name: 'Plex', data: sans, weight: 400 as const, style: 'normal' as const },
    sansBold && { name: 'Plex', data: sansBold, weight: 700 as const, style: 'normal' as const },
    mono && { name: 'Plex Mono', data: mono, weight: 400 as const, style: 'normal' as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));
  const MONO_FACE = mono ? 'Plex Mono' : 'monospace';

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: '#0e1014', backgroundImage: 'radial-gradient(circle at 50% 35%, #15181e 0%, #0a0b0e 70%)', color: '#eceee8', padding: '56px 64px 0', position: 'relative', fontFamily: 'Plex' }}>
        <div style={{ position: 'absolute', right: -50, top: 100, display: 'flex' }}>
          <Mark size={430} opacity={0.08} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Mark size={46} />
          <div style={{ display: 'flex', fontFamily: MONO_FACE, fontSize: 23, letterSpacing: 4, color: LIME }}>{TOP}</div>
          <div style={{ display: 'flex', marginLeft: 'auto', alignItems: 'center', gap: 10, fontFamily: MONO_FACE, color: LIME, fontSize: 19, letterSpacing: 3 }}>
            <div style={{ display: 'flex', width: 12, height: 12, borderRadius: 6, backgroundColor: LIME }} />
            <div style={{ display: 'flex' }}>{LIVE}</div>
          </div>
        </div>
        <div style={{ display: 'flex', fontFamily: MONO_FACE, fontSize: 22, letterSpacing: 5, color: '#7d828a', marginTop: 64 }}>{SHIFT}</div>
        <div style={{ display: 'flex', fontSize: 82, fontWeight: 700, letterSpacing: -3, marginTop: 12 }}>{HEADLINE}</div>
        <div style={{ display: 'flex', fontSize: 27, lineHeight: 1.5, color: '#9ba0a7', marginTop: 18, maxWidth: 780 }}>
          {BODY}
        </div>
        <div style={{ display: 'flex', marginTop: 'auto', alignItems: 'center', borderTop: '1px solid rgba(236,238,232,0.14)', padding: '22px 0 26px' }}>
          <div style={{ display: 'flex', fontFamily: MONO_FACE, color: '#ee8a45', fontSize: 18, flex: 1 }}>{TICKER}</div>
          <div style={{ display: 'flex', fontFamily: MONO_FACE, color: LIME, fontSize: 20 }}>{URL_TEXT}</div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
