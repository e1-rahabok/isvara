import { PACK_FILES, PACK_HREF, PACK_NAME, PACK_SIZE } from '@/site-logic/common/downloads';
import { Download } from '@/user-interface/screens/Download';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { readWording as wording } from '@/site-logic/wording/server';

// Title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: wording('download', 'breadcrumb-home'), item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: wording('download', 'breadcrumb-page'), item: `${SITE_URL}/download` },
      ],
    },
    {
      '@type': 'DataDownload',
      name: PACK_NAME,
      contentUrl: `${SITE_URL}${PACK_HREF}`,
      encodingFormat: 'application/zip',
      description: wording('download', 'archive-description', { files: PACK_FILES, size: PACK_SIZE }),
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <WordingProvider files={loadWording(['download'])}>
        <Download />
      </WordingProvider>
    </>
  );
}
