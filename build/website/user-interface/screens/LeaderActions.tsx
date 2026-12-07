'use client';

import { useState } from 'react';
import { WriteToUs } from '../learn/WriteToUs';

// "To take away" (R-SITE-014): print the page, copy its address for a team, write to the author. Nothing to type.
const btn: React.CSSProperties = { padding: '10px 16px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '8px', background: 'none', fontSize: '15px', fontWeight: '500', color: 'var(--ink)', cursor: 'pointer' };

export type LeaderActionLabels = { print: string; copyLink: string; copied: string; subject: string; section: string };

export function LeaderActions({ labels }: { labels: LeaderActionLabels }) {
  const [copied, setCopied] = useState(false);
  const copy = () => { try { navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard unavailable */ } };
  return (
    <div data-leader-actions className="leaders-screen" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '14px' }}>
      <button type="button" className="sig-btn h-soft12" style={btn} onClick={() => window.print()}>{labels.print}</button>
      <button type="button" className="sig-btn h-soft12" style={btn} onClick={copy}>{copied ? labels.copied : labels.copyLink}</button>
      <WriteToUs subject={labels.subject} section={labels.section} />
    </div>
  );
}
