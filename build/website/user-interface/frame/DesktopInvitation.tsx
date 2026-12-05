'use client';

import Link from '@/user-interface/frame/PageLink';
import { useState } from 'react';

// The invitation a phone sees in place of a page built for the desktop (R-SITE-008, PRINCIPLE-8): what the page does, a screenshot, Copy link and Share, and the
// pages that suit a phone. It shows below 768 pixels only (globals.css); the desktop layout is hidden there, never squeezed down.
// A link to a page that is not built yet shows only once the page is in the build (R-SITE-008, T-SITE-008c): `whatsNew` comes from the build.
const PHONE_SET = [
  { href: '/learn', label: 'Read the Book' },
  { href: '/ask', label: 'Ask' },
  { href: '/practice/daily', label: "Today's question" },
];
const btn: React.CSSProperties = { padding: '11px 18px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', background: 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer' };

export function DesktopInvitation({ name, what, shot, path, whatsNew }: { name: string; what: string; shot: string; path: string; whatsNew: boolean }) {
  const [copied, setCopied] = useState(false);
  const address = () => `${window.location.origin}${path}`;
  const copy = () => { try { navigator.clipboard.writeText(address()); setCopied(true); } catch {} };
  const share = () => { try { if (navigator.share) navigator.share({ title: name, url: address() }); else copy(); } catch {} };
  return (
    <main className="desktop-invite" data-testid="desktop-invitation" style={{ padding: '28px 16px 64px' }}>
      <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 500, letterSpacing: '-.02em' }}>{name} is best on a desktop</h1>
      <p style={{ margin: '12px 0 0', fontSize: '16px', lineHeight: 1.6, color: 'var(--mute)' }}>{what}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={shot} alt={`${name} on a desktop`} width={1280} height={800} style={{ display: 'block', width: '100%', height: 'auto', marginTop: '18px', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.18)' }} />
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '18px' }}>
        <button type="button" data-testid="invite-copy" style={btn} onClick={copy}>{copied ? 'Link copied' : 'Copy link'}</button>
        <button type="button" data-testid="invite-share" style={btn} onClick={share}>Share</button>
      </div>
      <p style={{ margin: '24px 0 8px', fontSize: '14px', color: 'var(--mute)' }}>On this phone</p>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {(whatsNew ? [...PHONE_SET, { href: '/whats-new', label: "What's New" }] : PHONE_SET).map((p) => <Link key={p.href} href={p.href} style={{ color: 'var(--accent)', fontSize: '16px' }}>{p.label}</Link>)}
      </div>
    </main>
  );
}
