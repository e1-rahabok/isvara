'use client';

// The two ways to write (R-WRITE-001): an email, built on the click (R-WRITE-004), and a LinkedIn message. Used by the
// "Write to us" section of /team and by "Report a mistake" on a page of the Book (R-WRITE-002, R-WRITE-003). The address is the
// deployment's setting NEXT_PUBLIC_WRITE_TO_EMAIL; without it only the LinkedIn message is offered.
import { writeLink } from '../../site-logic/book-reading/writeLink.mjs';

export const LINKEDIN = 'https://www.linkedin.com/in/e1ang/';

export function WriteButtons({ subject, section, label = 'Email us', address = process.env.NEXT_PUBLIC_WRITE_TO_EMAIL, quiet = false }: {
  subject: string; section: string; label?: string; address?: string; quiet?: boolean;
}) {
  const send = () => {
    // The section in view: the page's own anchor when the address has one, else the section named by the caller.
    const where = window.location.hash ? `${section} (${window.location.hash})` : section;
    const link = writeLink({ address, subject, origin: window.location.origin, pathname: window.location.pathname, section: where });
    if (!link) return;
    // An anchor's click opens the mail program; a test can watch this click, and nothing holds the address before it.
    const a = document.createElement('a');
    a.href = link;
    a.click();
  };
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '6px 16px' }}>
      {address && (
        <button type="button" data-write-email onClick={send} className="sig-btn h-text-accent" style={{ padding: quiet ? '0' : '10px 16px', border: quiet ? '0' : '1px solid var(--accent)', borderRadius: '7px', background: 'none', fontWeight: '600', color: 'var(--accent)' }}>
          {label}
        </button>
      )}
      <a href={LINKEDIN} data-write-linkedin target="_blank" rel="noopener noreferrer" className="h-text-accent" style={{ color: address ? 'var(--ink3)' : 'var(--accent)', fontWeight: address ? '400' : '600' }}>
        {address ? 'or send a LinkedIn message' : 'Send a LinkedIn message →'}
      </a>
    </span>
  );
}
