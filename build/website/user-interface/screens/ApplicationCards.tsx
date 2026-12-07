import { useWording } from '@/site-logic/wording/WordingProvider';

/** The part "Two applications" of the home page (R-SITE-021): two cards of equal size, in the order PCM, Your own vCenter.
 *  Each card is one link, as a whole, to the application's hosted copy, and holds the full name, one sentence and a small screenshot of the real
 *  application on the right, with the text beside it (the author, 2026-12-07). `pcmDemo` is the address of PCM's hosted copy (the card is
 *  not a link while it is empty); `vcenter` is the address of Your own vCenter's hosted copy and of its source, or null before the hosted
 *  copy is in the build, when the card is left out. */
export type CardsProps = { pcmDemo: string | null; vcenter: { hosted: string; source: string } | null };

const card: React.CSSProperties = { display: 'flow-root', minWidth: '0', padding: '22px 24px 24px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', color: 'var(--ink)', textDecoration: 'none' };
const title: React.CSSProperties = { margin: '0', fontSize: '24px', fontWeight: '500', letterSpacing: '-.025em' };
const text: React.CSSProperties = { margin: '12px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--mute)' };

function Shot({ src, alt }: { src: string; alt: string }) {
  // 640 by 480 pixels, a WebP under 40 kB; below the first screen, so it loads when it comes near.
  return <img className="app-shot" src={src} alt={alt} width={640} height={480} loading="lazy" decoding="async" />;
}

export function ApplicationCards({ pcmDemo, vcenter }: CardsProps) {
  const wording = useWording();
  const pcmBody = (
    <>
      <Shot src="/home/pcm.webp" alt={wording('home', 'app-pcm-alt')} />
      <h3 style={title}>Private Cloud Manager</h3>
      <p style={text}>A rebuilt VCF Operations screen for performance and capacity, with Agent E2 explaining each score.</p>
      {!pcmDemo && <p data-pcm-closed style={{ ...text, marginTop: '12px' }}>The hosted copy is not open yet.</p>}
    </>
  );
  return (
    <div data-applications style={{ display: 'grid', gridTemplateColumns: vcenter ? 'repeat(auto-fit,minmax(min(100%,300px),1fr))' : 'minmax(0,1fr)', gap: 'var(--cards-gap,14px)', maxWidth: vcenter ? undefined : '520px' }}>
      {pcmDemo
        ? <a href={pcmDemo} target="_blank" rel="noopener" data-app="pcm" data-pcm-demo className="home-card" style={card}>{pcmBody}</a>
        : <div data-app="pcm" style={card}>{pcmBody}</div>}
      {vcenter && (
        <a href={vcenter.hosted} target="_blank" rel="noopener" data-app="your-own-vcenter" className="home-card" style={card}>
          <Shot src="/home/vcenter.webp" alt={wording('home', 'app-vcenter-alt')} />
          <h3 style={title}>Your own vCenter</h3>
          <p style={text}>A rebuilt vCenter screen with an overview of all your vCenters above it, which you fork and change with an AI assistant.</p>
        </a>
      )}
    </div>
  );
}
