import { WriteButtons } from './WriteButtons';
import { MONO } from '../frame/ui';

// "Write to us" on /team (R-WRITE-002): the kinds of message with the subject line that starts each, the two buttons, and the two
// sentences. The site has no form: every message is an email or a LinkedIn message (R-WRITE-001).
export const KINDS: [string, string][] = [
  ['Feedback:', 'what works and what does not'], ['Correction:', 'a mistake in the Book or the site'], ['Addition:', 'knowledge the Book lacks'],
  ['Question:', 'something the Book does not answer'], ['Compliment:', 'what helped you'], ['Story:', 'how you ran into it, or fixed it'],
];

export function WriteToUsSection() {
  return (
    <section id="write-to-us" data-write-to-us style={{ marginTop: 'clamp(48px,7vw,88px)', scrollMarginTop: '96px' }}>
      <h2 style={{ margin: '0', fontSize: 'clamp(28px,3.4vw,44px)', fontWeight: '500', letterSpacing: '-.03em' }}>Write to us</h2>
      <p style={{ margin: '12px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink2)' }}>
        Send an email or a LinkedIn message. Start the subject with the kind of message:
      </p>
      <ul style={{ margin: '14px 0 0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '8px 24px', maxWidth: '900px' }}>
        {KINDS.map(([kind, what]) => (
          <li key={kind} data-kind style={{ fontSize: '16px', lineHeight: '1.5' }}>
            <b style={{ fontFamily: MONO, fontWeight: '600', color: 'var(--accent)' }}>{kind}</b> {what}
          </li>
        ))}
      </ul>
      <p style={{ margin: '20px 0 0' }}><WriteButtons subject="Feedback: " section="Write to us" /></p>
      <p data-write-rule style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        Remove customer names, host names and IP addresses before sending.
      </p>
      <p data-write-rule style={{ margin: '8px 0 0', maxWidth: '640px', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>
        By sending, you agree that isvara.io may use what you send in Agent E2 and on the site, with credit only if you ask for it.
      </p>
    </section>
  );
}
