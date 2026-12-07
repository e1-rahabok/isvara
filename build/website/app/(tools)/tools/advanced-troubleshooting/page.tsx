import Infographic from '@/user-interface/tools/advanced-troubleshooting/Infographic';
import { ToolFrame } from '@/user-interface/screens/ToolFrame';
import { Actions, AskButton, Cites, Columns, Note, Panel, ToolScreen } from '@/user-interface/tools/kit';
import { MONO } from '@/user-interface/frame/ui';
import { readWording as wording } from '@/site-logic/wording/server';

// The Advanced Troubleshooting map. Unlike the other nine tools this one computes nothing: it is the
// guide's troubleshooting argument laid out as a walkable map, ported from the conference talk. The
// canvas itself is a client component; everything around it renders on the server so the card copy
// is in the HTML for search engines. Title, description and canonical live in layout.tsx.

const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'Advanced Troubleshooting map',
      url: `${SITE_URL}/tools/advanced-troubleshooting`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      browserRequirements: 'Requires JavaScript',
      description:
        'An infographic of private-cloud troubleshooting: the five checks, the three maturity levels for availability and performance, and the operating model that makes diagnosis rare.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
        { '@type': 'ListItem', position: 3, name: 'Advanced Troubleshooting', item: `${SITE_URL}/tools/advanced-troubleshooting` },
      ],
    },
  ],
};

export default function AdvancedTroubleshootingPage() {
  const ACT_NOTES: { act: string; blurb: string }[] = [
    { act: wording('tool-advanced-troubleshooting', 'region-incident'), blurb: wording('tool-advanced-troubleshooting', 'region-incident-note') },
    { act: wording('tool-advanced-troubleshooting', 'region-availability'), blurb: wording('tool-advanced-troubleshooting', 'region-availability-note') },
    { act: wording('tool-advanced-troubleshooting', 'region-performance'), blurb: wording('tool-advanced-troubleshooting', 'region-performance-note') },
    { act: wording('tool-advanced-troubleshooting', 'region-model'), blurb: wording('tool-advanced-troubleshooting', 'region-model-note') },
  ];
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <ToolScreen
        no="10" name={wording('tool-advanced-troubleshooting', 'page-name')}
        title={wording('tool-advanced-troubleshooting', 'page-title')}
        lede={wording('tool-advanced-troubleshooting', 'page-intro')}
      >
        <ToolFrame>
          <Infographic />
        </ToolFrame>
        <p style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: 1.6, color: 'var(--mute)' }}>
          {wording('tool-advanced-troubleshooting', 'map-hint')}
        </p>

        <div style={{ marginTop: 'clamp(36px,5vw,56px)' }}>
          <Panel title={wording('tool-advanced-troubleshooting', 'regions-title')} note={wording('tool-advanced-troubleshooting', 'regions-tag')}>
            <Columns min={230}>
              {ACT_NOTES.map((a, i) => (
                <div key={a.act} style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.1em', color: 'var(--dim)' }}>{String(i + 1).padStart(2, '0')}</div>
                  <div style={{ marginTop: '6px', fontSize: '16.5px', fontWeight: 600, letterSpacing: '-.01em' }}>{a.act}</div>
                  <Note style={{ marginTop: '6px' }}>{a.blurb}</Note>
                </div>
              ))}
            </Columns>
          </Panel>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px 32px', alignItems: 'flex-end', marginTop: '24px' }}>
          <Actions>
            <AskButton primary seed="Walk me through the five checks for a slow VM, and tell me which one to start with." label={wording('tool-advanced-troubleshooting', 'ask-label')} />
          </Actions>
          <Cites links={[{ label: 'The performance chapter', href: '/read/part-2/performance' }]} label={wording('tool-advanced-troubleshooting', 'cites-label')} />
        </div>
      </ToolScreen>
    </>
  );
}
