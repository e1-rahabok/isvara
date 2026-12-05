'use client';

// "Know this area? Write to us" (R-CONTENT-010, R-WRITE-003, R-WRITE-004). The email address is the deployment's setting
// NEXT_PUBLIC_WRITE_TO_EMAIL and is put into a mailto: link only when the visitor clicks, so no page holds it as text or as a
// link. Without the setting, only the LinkedIn message is offered.
import { writeLink } from '../../site-logic/book-reading/writeLink.mjs';

const LINKEDIN = 'https://www.linkedin.com/in/e1ang/';

export function WriteToUs({ subject, section, address = process.env.NEXT_PUBLIC_WRITE_TO_EMAIL }: { subject: string; section: string; address?: string }) {
  const send = () => {
    const link = writeLink({ address, subject, origin: window.location.origin, pathname: window.location.pathname, section });
    if (link) window.location.href = link;
  };
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 16px' }}>
      {address && (
        <button type="button" onClick={send} className="sig-btn h-text-accent" style={{ padding: '0', border: '0', background: 'none', fontWeight: '600', color: 'var(--accent)' }}>
          Know this area? Write to us →
        </button>
      )}
      <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: address ? 'var(--ink3)' : 'var(--accent)', fontWeight: address ? '400' : '600' }}>
        {address ? 'or send a LinkedIn message' : 'Know this area? Write to us on LinkedIn →'}
      </a>
    </span>
  );
}
