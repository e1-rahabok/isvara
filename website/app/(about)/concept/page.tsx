import type { Metadata } from 'next';
import { concept } from '@/site-logic/concept/load';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { ConceptText } from '@/user-interface/reader/ConceptText';

const TITLE = 'The whole concept';
const DESC = 'How Isvara, Agent E2, the VCF vCommunity Adapter, Private Cloud Manager and the Private Cloud Workspace fit together as one design, in plain words.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/concept' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/concept' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The overview of the whole product (R-CONTENT-023): the workspace's text and drawings unchanged, then the links.
export default function Concept() {
  const c = concept();
  return (
    <main style={{ maxWidth: '980px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <ConceptText text={c.text} sha={c.sha} />
      {PCM_DEMO_HREF && (
        <nav aria-label="The demo" className="sig-site prose sig-prose" style={{ marginTop: '32px' }}>
          <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" data-pcm-demo>{PCM_DEMO_LABEL}</a>
        </nav>
      )}
    </main>
  );
}
