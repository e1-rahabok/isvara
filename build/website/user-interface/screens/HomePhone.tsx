'use client';

import Link from '@/user-interface/frame/PageLink';
import { useState } from 'react';
import { newestSince, type Entry } from '@/site-logic/weekly-changes/whatsNew';
import { MONO } from '../frame/ui';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The parts of the phone's home page below the Ask box and search (R-SITE-008, section On a phone of the visitor experience document):
// this week, today's question, and the invitation to the desktop. It shows below 768 pixels only (signal.css).
const box: React.CSSProperties = { marginTop: '14px', padding: '18px 18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };
const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const btn: React.CSSProperties = { padding: '11px 18px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', background: 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer' };

// Draft pages stay unlinked from the home page (T-CONTENT-014b).
const DRAFT_PAGES = ['/infographics/io-path'];

export function HomePhone({ entries }: { entries: Entry[] }) {
  const [copied, setCopied] = useState(false);
  const wording = useWording();
  const recent = newestSince('0000-01-01', 12, entries).filter((r) => !DRAFT_PAGES.includes(r.href)).slice(0, 3);
  const address = () => `${window.location.origin}/`;
  const copy = () => { try { navigator.clipboard.writeText(address()); setCopied(true); } catch { /* clipboard blocked */ } };
  const share = () => { try { if (navigator.share) navigator.share({ title: 'Isvara', url: address() }); else copy(); } catch { /* sharing cancelled */ } };
  return (
    <section className="home-phone" data-home-phone aria-label={wording('home', 'phone-section-label')} style={{ padding: '0 16px 40px' }}>
      {recent.length > 0 && (
        <div data-home-week style={box}>
          <div style={label}>{wording('home', 'week-label')}</div>
          <ul style={{ margin: '10px 0 0', padding: '0', listStyle: 'none' }}>
            {recent.map((r) => (
              <li key={r.week + r.title} style={{ padding: '6px 0', fontSize: '16px', lineHeight: 1.45 }}>
                <Link href={r.href} style={{ color: 'var(--ink)' }}>{r.title}</Link>
                {r.correction && <span style={{ marginLeft: '8px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{wording('home', 'correction-tag')}</span>}
              </li>
            ))}
          </ul>
          <Link href="/whats-new" style={{ display: 'inline-block', marginTop: '8px', fontSize: '15px', fontWeight: 500, color: 'var(--accent)' }}>{wording('home', 'whats-new-link')}</Link>
        </div>
      )}
      <div data-home-today style={box}>
        <div style={label}>{wording('home', 'today-label')}</div>
        <p style={{ margin: '10px 0 0', fontSize: '16px', lineHeight: 1.55, color: 'var(--mute)' }}>{wording('home', 'today-text')}</p>
        <Link href="/practice/daily" style={{ display: 'inline-block', marginTop: '12px', fontSize: '15px', fontWeight: 500, color: 'var(--accent)' }}>{wording('home', 'today-link')}</Link>
      </div>
      <div data-home-invitation style={box}>
        <div style={label}>{wording('home', 'desktop-label')}</div>
        <p style={{ margin: '10px 0 0', fontSize: '16px', lineHeight: 1.55, color: 'var(--mute)' }}>{wording('home', 'desktop-text')}</p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
          <button type="button" data-testid="home-copy" style={btn} onClick={copy}>{copied ? wording('common', 'link-copied') : wording('common', 'copy-link')}</button>
          <button type="button" data-testid="home-share" style={btn} onClick={share}>{wording('common', 'share')}</button>
        </div>
      </div>
    </section>
  );
}
