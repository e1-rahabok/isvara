import type { ReactNode } from 'react';
import { MONO } from '../frame/ui';

/** The frame of a page of plain text: a label, a title, one introductory paragraph and the body.
 *  The body is drawn with the site's prose styles. Used by What's New, the manual and the applications page. */
export function SitePage({ kicker, title, intro, wide = false, children }: { kicker?: string; title: string; intro?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <main style={{ maxWidth: wide ? '1180px' : '860px', margin: '0 auto', padding: 'clamp(32px,5vw,72px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      {kicker && <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>{kicker}</div>}
      <h1 style={{ margin: kicker ? '14px 0 0' : '0', fontSize: 'clamp(34px,4.6vw,60px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1.04', textWrap: 'balance' }}>{title}</h1>
      {intro && <p style={{ margin: '20px 0 0', maxWidth: '680px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>{intro}</p>}
      <div className="sig-site prose sig-prose" style={{ marginTop: 'clamp(24px,3vw,40px)', overflowWrap: 'anywhere', maxWidth: '100%' }}>{children}</div>
    </main>
  );
}
