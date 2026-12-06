import Link from '@/user-interface/frame/PageLink';
import { MONO } from '../frame/ui';

/** The part "Two applications" of the home page (R-SITE-021): two cards of equal size, in the order PCM, Your own vCenter.
 *  Each holds the full name, one sentence, "Runs in your private cloud" and two links. `pcmDemo` is the address of PCM's hosted copy
 *  (the link is left out while it is empty); `vcenter` is the address of Your own vCenter's hosted copy and of its source, or null
 *  before the hosted copy is in the build, when the card is left out. */
export type CardsProps = { pcmDemo: string | null; vcenter: { hosted: string; source: string } | null };

const card: React.CSSProperties = { display: 'flex', flexDirection: 'column', minWidth: '0', padding: '22px 24px 24px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)' };
const linkStyle: React.CSSProperties = { fontSize: '15px', fontWeight: '500', color: 'var(--accent)' };

export function ApplicationCards({ pcmDemo, vcenter }: CardsProps) {
  return (
    <div data-applications style={{ display: 'grid', gridTemplateColumns: vcenter ? 'repeat(auto-fit,minmax(min(100%,300px),1fr))' : 'minmax(0,1fr)', gap: '14px', maxWidth: vcenter ? undefined : '520px' }}>
      <div data-app="pcm" style={card}>
        <h3 style={{ margin: '0', fontSize: '24px', fontWeight: '500', letterSpacing: '-.025em' }}>Private Cloud Manager</h3>
        <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', marginTop: '4px' }}>Private Cloud Manager</div>
        <p style={{ margin: '12px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--mute)' }}>A rebuilt VCF Operations screen for performance and capacity, with Agent E2 explaining each score.</p>
        <div style={{ marginTop: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>Runs in your private cloud</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', marginTop: 'auto', paddingTop: '16px' }}>
          {!pcmDemo && <span data-pcm-closed style={{ fontSize: '15px', color: 'var(--mute)' }}>The hosted copy is not open yet.</span>}
          {pcmDemo && <a href={pcmDemo} target="_blank" rel="noopener" data-pcm-demo className="h-text-accent" style={linkStyle}>Try the hosted copy</a>}
          <Link href="/manual" className="h-text-accent" style={linkStyle}>How to get it</Link>
        </div>
      </div>
      {vcenter && (
        <div data-app="your-own-vcenter" style={card}>
          <h3 style={{ margin: '0', fontSize: '24px', fontWeight: '500', letterSpacing: '-.025em' }}>Your own vCenter</h3>
          <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', marginTop: '4px' }}>&nbsp;</div>
          <p style={{ margin: '12px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--mute)' }}>A rebuilt vCenter screen with an overview of all your vCenters above it, which you fork and change with an AI assistant.</p>
          <div style={{ marginTop: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>Runs in your private cloud</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 20px', marginTop: 'auto', paddingTop: '16px' }}>
            <a href={vcenter.hosted} target="_blank" rel="noopener" className="h-text-accent" style={linkStyle}>Try the hosted copy</a>
            <a href={vcenter.source} target="_blank" rel="noopener" className="h-text-accent" style={linkStyle}>How to get it</a>
          </div>
        </div>
      )}
    </div>
  );
}
