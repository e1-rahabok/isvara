import { ImageResponse } from 'next/og';
import { ogFont as font } from '@/site-logic/common/ogFont';

// The site's share card (og:image + twitter:image), drawn in the Signal design: the mark, the home
// headline and a cited answer chip, on the dark background. Every page that sets its own openGraph
// block points back at this image (see OG_IMAGE in site-logic/common/seo.ts), because a page-level openGraph
// replaces the one this file would otherwise give it. Rendered once at build.

export const alt = 'Isvara: ask iO how to run your private cloud well';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const BG = '#0e1014';
const INK = '#eceee8';
const MUTE = '#9ba0a7';
const DIM = '#6b7078';
const LIME = '#cfef46';

const HEADLINE = 'Ask iO how to run your private cloud well.';
const LEDE = 'The field guide for VMware Cloud Foundation and vSphere, read by an agent that answers from it and cites the section.';
const KICKER = 'PRIVATE CLOUD OPERATIONS';
const QUESTION = 'Is a busy VM the same as a slow one?';
const ANSWER = 'No. Utilisation is not contention: read CPU ready first.';
const CHIP = 'cited · Part 1 · Contention vs Consumption';

export default async function OgImage() {
  const FOOT = 'A private-cloud field guide, in four Parts, with an agent that has read it.';
  const sansText = `Isvara${HEADLINE}${LEDE}${QUESTION}${ANSWER}iO› `;
  const monoText = `${KICKER}${CHIP}${FOOT}isvara.io ready`;
  const [sans, sansMedium, mono] = await Promise.all([
    font('IBM+Plex+Sans', 400, sansText),
    font('IBM+Plex+Sans', 500, sansText),
    font('IBM+Plex+Mono', 400, monoText),
  ]);
  const fonts = [
    sans && { name: 'Plex', data: sans, weight: 400 as const, style: 'normal' as const },
    sansMedium && { name: 'Plex', data: sansMedium, weight: 500 as const, style: 'normal' as const },
    mono && { name: 'Plex Mono', data: mono, weight: 400 as const, style: 'normal' as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));
  const monoFace = mono ? 'Plex Mono' : 'monospace';

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: BG, backgroundImage: 'radial-gradient(circle at 82% 30%, rgba(207,239,70,0.10) 0%, rgba(14,16,20,0) 45%)', color: INK, padding: '56px 64px', fontFamily: sans ? 'Plex' : 'sans-serif' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <svg width="44" height="44" viewBox="0 0 100 100">
              <rect width="100" height="100" rx="22" fill={LIME} />
              <path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" stroke={BG} strokeWidth="8.5" strokeLinecap="round" fill="none" />
              <circle cx="73.33" cy="73.33" r="5" fill={BG} />
              <circle cx="50" cy="50" r="9.5" fill={BG} />
            </svg>
            <span style={{ fontSize: 34, fontWeight: 500, letterSpacing: '-0.02em' }}>Isvara</span>
          </div>
          <span style={{ fontFamily: monoFace, fontSize: 22, color: MUTE }}>isvara.io</span>
        </div>

        <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 48, marginTop: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1.25 }}>
            <span style={{ fontFamily: monoFace, fontSize: 20, letterSpacing: '0.1em', color: LIME }}>{KICKER}</span>
            <span style={{ marginTop: 22, fontSize: 66, fontWeight: 500, lineHeight: 1.02, letterSpacing: '-0.045em' }}>{HEADLINE}</span>
            <span style={{ marginTop: 26, fontSize: 25, lineHeight: 1.45, color: MUTE }}>{LEDE}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, border: '1px solid rgba(236,238,232,0.14)', borderRadius: 22, backgroundColor: '#13161b', padding: '26px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: LIME, color: BG, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 500 }}>iO</span>
                <span style={{ fontSize: 22, fontWeight: 500 }}>Ask iO</span>
              </div>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: monoFace, fontSize: 17, color: MUTE }}>
                <span style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: '#5fd39a' }} />ready
              </span>
            </div>
            <span style={{ marginTop: 22, fontSize: 21, color: MUTE }}>› {QUESTION}</span>
            <span style={{ marginTop: 16, paddingTop: 16, borderTop: '1px dashed rgba(236,238,232,0.16)', fontSize: 24, lineHeight: 1.4 }}>{ANSWER}</span>
            <span style={{ marginTop: 20, alignSelf: 'flex-start', fontFamily: monoFace, fontSize: 15, color: LIME, border: `1px solid rgba(207,239,70,0.5)`, borderRadius: 999, padding: '7px 13px', whiteSpace: 'nowrap' }}>{CHIP}</span>
          </div>
        </div>
        <span style={{ fontFamily: monoFace, fontSize: 18, color: DIM }}>{FOOT}</span>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
