import Link from '@/user-interface/frame/PageLink';
import { Trail, h1, h2, kicker, label } from '../learn/parts';
import { LeaderActions } from './LeaderActions';
import { LeaderRows, type LeaderRow } from './LeaderRows';

// /leaders (R-SITE-014): the author's answer, then the author's SP5 corrections, one row each. Every word of a correction is the
// author's; a struck line, which Claude drafted, shows only on a row the author has accepted.
export function Leaders({ rows, weekHref }: { rows: LeaderRow[]; weekHref: string }) {
  return (
    <main style={{ maxWidth: '1100px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(16px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <Trail items={[{ name: 'Home', href: '/' }, { name: 'CIO brief' }]} />
      <div style={{ ...kicker, marginTop: '28px' }}>CIO brief</div>
      <h1 style={h1}>From reactive to proactive, from alert-driven to insight-driven.</h1>
      <p style={{ margin: '14px 0 0', maxWidth: '64ch', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        The author’s corrections to the SP5 Framework, the IT business strategy supported by five components: Policy, Pillars, Process, People, Platform. Each is a line to take to the team.
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', marginTop: 'clamp(32px,4vw,52px)', alignItems: 'flex-start' }}>
        <section aria-labelledby="corrections-h" style={{ flex: '2 1 460px', minWidth: '0' }}>
          <h2 id="corrections-h" style={{ ...h2, marginBottom: '18px' }}>The corrections</h2>
          <LeaderRows rows={rows} />
        </section>
        <aside style={{ flex: '1 1 240px', minWidth: 'min(100%,220px)', display: 'flex', flexDirection: 'column', gap: '36px' }}>
          <div>
            <div style={{ ...label, marginBottom: '12px' }}>To take away</div>
            <LeaderActions />
          </div>
          <div>
            <div style={{ ...label, marginBottom: '8px' }}>Who stands behind it</div>
            <p style={{ margin: '0', fontSize: '15px', lineHeight: '1.6', color: 'var(--ink3)' }}>
              Operationalize Your World: a framework, workshops and a curriculum for VCF. The author’s books. Not an official Broadcom publication.
            </p>
          </div>
        </aside>
      </div>

      <nav aria-label="Next" style={{ marginTop: 'clamp(40px,5vw,64px)', paddingTop: '20px', borderTop: '1px solid rgba(var(--line-rgb),.14)', fontSize: '15px', display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
        <Link href={weekHref} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>This week’s quote</Link>
        <Link href="/learn/sp5-framework" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>The SP5 Framework, in order</Link>
        <Link href="/ask" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>Ask Agent E2</Link>
      </nav>
    </main>
  );
}
