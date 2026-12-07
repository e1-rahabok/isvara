import type { Metadata } from 'next';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { SitePage } from '@/user-interface/screens/SitePage';
import { WordingMarkdown } from '@/user-interface/reader/WordingMarkdown';
import { readWording as wording } from '@/site-logic/wording/server';

const TITLE = wording('manual', 'browser-title');
const DESC = wording('manual', 'browser-description');

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/manual' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/manual' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';
const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: wording('manual', 'breadcrumb-home'), item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: wording('manual', 'breadcrumb-page'), item: `${SITE_URL}/manual` },
      ],
    },
    { '@type': 'TechArticle', headline: TITLE, url: `${SITE_URL}/manual`, description: DESC, inLanguage: 'en-GB', isPartOf: { '@id': `${SITE_URL}/#website` }, author: { '@id': `${SITE_URL}/#org` } },
  ],
};

// The sentence about the hosted copy of Private Cloud Manager, only where the site has an address for it.
const demoSentence = PCM_DEMO_HREF ? ` ${wording('manual', 'demo-sentence', { label: PCM_DEMO_LABEL, href: PCM_DEMO_HREF })}` : '';

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <SitePage kicker={wording('manual', 'kicker')} title={wording('manual', 'title')} intro={wording('manual', 'intro')}>
        {/* The words of each part are in wording/manual.md; the ids are what the links of the page jump to. */}
        <h2 id="what-you-build">{wording('manual', 'what-you-build-heading')}</h2>
        <WordingMarkdown text={wording('manual', 'what-you-build', { demo: demoSentence })} demoHref={PCM_DEMO_HREF ?? undefined} />
        <WordingMarkdown text={wording('manual', 'on-this-page')} />

        <h2 id="basic-deployment">{wording('manual', 'basic-heading')}</h2>
        <WordingMarkdown text={wording('manual', 'basic-intro')} />
        <h3 id="basic-before">{wording('manual', 'basic-before-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'basic-before')} />
        <h3 id="basic-end">{wording('manual', 'basic-end-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'basic-end')} />
        <h3 id="basic-steps">{wording('manual', 'basic-steps-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'basic-steps')} />

        <h2 id="full-deployment">{wording('manual', 'full-heading')}</h2>
        <WordingMarkdown text={wording('manual', 'full-intro')} />
        <h3 id="full-before">{wording('manual', 'full-before-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'full-before')} />
        <h3 id="full-end">{wording('manual', 'full-end-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'full-end')} />

        <h3 id="full-gitea">{wording('manual', 'step-gitea-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-gitea')} />
        <h3 id="full-copy">{wording('manual', 'step-copy-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-copy')} />
        <h3 id="full-pcm">{wording('manual', 'step-pcm-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-pcm')} />
        <h3 id="full-model">{wording('manual', 'step-model-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-model')} />
        <h3 id="full-agent">{wording('manual', 'step-agent-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-agent')} />
        <h3 id="full-adapter">{wording('manual', 'step-adapter-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-adapter')} />
        <h3 id="full-check">{wording('manual', 'step-check-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-check')} />
        <h3 id="full-guides">{wording('manual', 'step-guides-heading')}</h3>
        <WordingMarkdown text={wording('manual', 'step-guides')} />
      </SitePage>
    </>
  );
}
