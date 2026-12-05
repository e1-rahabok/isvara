import type { Metadata } from 'next';
import { TEAM } from '@/site-logic/common/team';
import { Team } from '@/user-interface/screens/Team';
import { OG_IMAGE } from '@/site-logic/common/seo';

const TITLE = 'The Team: create, build, challenge';
const DESC =
  'Isvara is built by three people: Iwan drives the book’s content, Samir designs and builds the platform, and Vincent challenges, tests and checks it works.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/team' },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: '/team' },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

const SITE_URL = 'https://isvara.io';

// The same people the screen draws (site-logic/common/team.ts): name = initial + name, role, photo, LinkedIn and blog.
const PEOPLE = TEAM.map((m) => ({ name: m.initial + m.name, role: m.role, image: `${SITE_URL}${m.photo}`, sameAs: [m.linkedin, ...(m.blog ? [m.blog] : [])] }));

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'The Team', item: `${SITE_URL}/team` },
      ],
    },
    {
      '@type': 'AboutPage',
      name: TITLE,
      url: `${SITE_URL}/team`,
      description: DESC,
      inLanguage: 'en-GB',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#org` },
      mainEntity: PEOPLE.map((p) => ({
        '@type': 'Person',
        name: p.name,
        jobTitle: p.role,
        image: p.image,
        sameAs: p.sameAs,
        worksFor: { '@id': `${SITE_URL}/#org` },
      })),
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Team />
    </>
  );
}
