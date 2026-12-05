import Link from '@/user-interface/frame/PageLink';
import { MONO } from '@/user-interface/frame/ui';

// The site's 404, inside the shell (header, footer, palette). Reached by any unknown URL and by
// unknown book or chapter slugs (notFound() in the reader and guide routes).
export default function NotFound() {
  const btn: React.CSSProperties = { padding: '13px 20px', borderRadius: '9px', fontSize: '15px', fontWeight: 500, whiteSpace: 'nowrap' };
  return (
    <main style={{ maxWidth: '1360px', minHeight: 'calc(100vh - 180px)', margin: '0 auto', padding: 'clamp(56px,9vw,120px) clamp(18px,4vw,56px)', boxSizing: 'border-box' }}>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>404 · off the map</div>
      <h1 style={{ margin: '16px 0 0', maxWidth: '16ch', fontSize: 'clamp(44px,6vw,84px)', fontWeight: 500, letterSpacing: '-.045em', lineHeight: 0.98, textWrap: 'balance' }}>
        This page isn’t in the guide.
      </h1>
      <p style={{ margin: '22px 0 0', maxWidth: '560px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>
        The link may be old, or the chapter may have moved when the books were refreshed. Start from the map, or ask for what you were after.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '32px' }}>
        <Link href="/" className="h-fill" style={{ ...btn, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 }}>Back to Isvara</Link>
        <Link href="/map" className="h-accent" style={{ ...btn, border: '1px solid rgba(var(--line-rgb),.2)' }}>Open the guide map</Link>
        <Link href="/ask" className="h-accent" style={{ ...btn, border: '1px solid rgba(var(--line-rgb),.2)' }}>Ask</Link>
      </div>
    </main>
  );
}
