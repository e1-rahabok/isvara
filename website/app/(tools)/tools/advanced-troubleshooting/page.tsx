import TalkCanvas from '@/user-interface/tools/advanced-troubleshooting/TalkCanvas';
import { STORY } from '@/user-interface/tools/advanced-troubleshooting/story';
import { ToolFrame } from '@/user-interface/screens/ToolFrame';
import { Actions, AskButton, Cites, Columns, Note, Panel, ToolScreen } from '@/user-interface/tools/kit';
import { MONO } from '@/user-interface/frame/ui';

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
        'An explorable map of private-cloud troubleshooting: the five checks, the three maturity levels for availability and performance, and the operating model that makes diagnosis rare.',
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

const ACT_NOTES: { act: string; blurb: string }[] = [
  { act: 'The incident', blurb: 'The unit of cost. Only the first outage is forgiven, and the RCA has exactly one required output: an alert.' },
  { act: 'Availability', blurb: 'Up or down, input is a log message. Three maturity levels, and the rails get shorter as you climb them.' },
  { act: 'Performance', blurb: 'Up but slow, input is a metric. Any slowness reduces to five checks, and two of them carry the whole branch.' },
  { act: 'The operating model', blurb: 'Reactive and proactive tracks landing on the same finite set of remediations. Each pass moves work out of the reactive track.' },
];

export default function AdvancedTroubleshootingPage() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <ToolScreen
        no="10" name="Advanced Troubleshooting"
        title="Advanced Troubleshooting."
        lede="The best troubleshooting is not having to. Walk the argument as a map."
      >
        {/* The canvas keeps its own world-pixel design and the border-box base it was built on. */}
        <ToolFrame>
          <TalkCanvas />
        </ToolFrame>
        <p style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '12px', lineHeight: 1.6, color: 'var(--mute)' }}>
          {STORY.length} beats: use → and ← to walk them, or tap any card to jump to it. Drag to pan. On a keyboard,
          click the map once to take control, then Space steps forward, 0 fits the whole thing and N shows the presenter
          notes. Present goes fullscreen; End or Escape comes back. The ↗ on a card opens that section of the guide. RCA stands for root cause analysis. IOPS stands for input and output operations per second.
        </p>

        <div style={{ marginTop: 'clamp(36px,5vw,56px)' }}>
          <Panel title="The four regions" note="one argument, left to right">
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
            <AskButton primary seed="Walk me through the five checks for a slow VM, and tell me which one to start with." label="Ask about the five checks" />
          </Actions>
          <Cites links={[{ label: 'The performance chapter', href: '/read/part-2/performance' }]} label="Read in the guide" />
        </div>
      </ToolScreen>
    </>
  );
}
