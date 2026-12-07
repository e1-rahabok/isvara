import Link from '@/user-interface/frame/PageLink';
import { readWording as wording } from '@/site-logic/wording/server';
import { Trail, h1, h2, kicker, label } from '../learn/parts';
import { LeaderActions } from './LeaderActions';
import { LeaderRows, type LeaderRow } from './LeaderRows';

// /leaders (R-SITE-014): the author's answer, then the author's SP5 corrections, one row each. Every word of a correction is the
// author's; a struck line, which Claude drafted, shows only on a row the author has accepted.
export function Leaders({ rows, weekHref }: { rows: LeaderRow[]; weekHref: string }) {
  const sp5 = wording('common', 'sp5-framework');
  return (
    <main style={{ maxWidth: '1100px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <Trail items={[{ name: wording('leaders', 'trail-home'), href: '/' }, { name: wording('leaders', 'trail-page') }]} />
      <div style={{ ...kicker, marginTop: '28px' }}>{wording('leaders', 'trail-page')}</div>
      <h1 style={h1}>{wording('leaders', 'title')}</h1>
      <p style={{ margin: '14px 0 0', maxWidth: '64ch', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        {wording('leaders', 'intro', { sp5 })}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', marginTop: 'clamp(32px,4vw,52px)', alignItems: 'flex-start' }}>
        <section aria-labelledby="corrections-h" style={{ flex: '2 1 460px', minWidth: '0' }}>
          <h2 id="corrections-h" style={{ ...h2, marginBottom: '18px' }}>{wording('leaders', 'corrections-heading')}</h2>
          <LeaderRows rows={rows} readBook={wording('leaders', 'read-book')} />
        </section>
        <aside style={{ flex: '1 1 240px', minWidth: 'min(100%,220px)', display: 'flex', flexDirection: 'column', gap: '36px' }}>
          <div>
            <div style={{ ...label, marginBottom: '12px' }}>{wording('leaders', 'take-away-heading')}</div>
            <LeaderActions labels={{ print: wording('leaders', 'print'), copyLink: wording('leaders', 'copy-link'), copied: wording('leaders', 'copied'), subject: wording('leaders', 'write-subject'), section: wording('leaders', 'write-section') }} />
          </div>
          <div>
            <div style={{ ...label, marginBottom: '8px' }}>{wording('leaders', 'who-heading')}</div>
            <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.6', color: 'var(--ink3)' }}>
              {wording('leaders', 'who-text')}
            </p>
          </div>
        </aside>
      </div>

      <nav aria-label={wording('leaders', 'next-label')} style={{ marginTop: 'clamp(40px,5vw,64px)', paddingTop: '20px', borderTop: '1px solid rgba(var(--line-rgb),.14)', fontSize: '15px', display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
        <Link href={weekHref} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{wording('leaders', 'next-week')}</Link>
        <Link href="/learn/sp5-framework" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{wording('leaders', 'next-sp5')}</Link>
        <Link href="/ask" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>{wording('leaders', 'next-ask')}</Link>
      </nav>
    </main>
  );
}
