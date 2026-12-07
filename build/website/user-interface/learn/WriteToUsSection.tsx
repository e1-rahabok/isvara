import { WriteButtons } from './WriteButtons';
import { MONO } from '../frame/ui';
import { useWording } from '@/site-logic/wording/WordingProvider';

// "Write to us" on /team (R-WRITE-002): the kinds of message with the subject line that starts each, the two buttons, and the two
// sentences. The site has no form: every message is an email or a LinkedIn message (R-WRITE-001).
export function WriteToUsSection() {
  const wording = useWording();
  const heading = wording('team', 'write-heading');
  const kinds: [string, string][] = [
    [wording('team', 'kind-feedback'), wording('team', 'kind-feedback-what')],
    [wording('team', 'kind-correction'), wording('team', 'kind-correction-what')],
    [wording('team', 'kind-addition'), wording('team', 'kind-addition-what')],
    [wording('team', 'kind-question'), wording('team', 'kind-question-what')],
    [wording('team', 'kind-compliment'), wording('team', 'kind-compliment-what')],
    [wording('team', 'kind-story'), wording('team', 'kind-story-what')],
  ];
  return (
    <section id="write-to-us" data-write-to-us style={{ marginTop: 'clamp(48px,7vw,88px)', scrollMarginTop: '96px' }}>
      <h2 style={{ margin: '0', fontSize: 'clamp(28px,3.4vw,44px)', fontWeight: '500', letterSpacing: '-.03em' }}>{heading}</h2>
      <p style={{ margin: '12px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: '1.55', color: 'var(--ink2)' }}>{wording('team', 'write-intro')}</p>
      <ul style={{ margin: '14px 0 0', padding: '0', listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '8px 24px', maxWidth: '900px' }}>
        {kinds.map(([kind, what]) => (
          <li key={kind} data-kind style={{ fontSize: '16px', lineHeight: '1.5' }}>
            <b style={{ fontFamily: MONO, fontWeight: '600', color: 'var(--accent)' }}>{kind}</b> {what}
          </li>
        ))}
      </ul>
      <p style={{ margin: '20px 0 0' }}><WriteButtons subject={`${kinds[0][0]} `} section={heading} label={wording('team', 'email-button')} /></p>
      <p data-write-rule style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>{wording('team', 'write-rule-1')}</p>
      <p data-write-rule style={{ margin: '8px 0 0', maxWidth: '640px', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>{wording('team', 'write-rule-2')}</p>
    </section>
  );
}
