import { PACK_FILES, PACK_HREF, PACK_NAME, PACK_SIZE } from '@/site-logic/common/downloads';
import { Download } from '@/user-interface/screens/Download';

// Title, description and canonical live in the sibling layout.tsx; the structured data is here.
const SITE_URL = 'https://isvara.io';

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Downloads', item: `${SITE_URL}/download` },
      ],
    },
    {
      '@type': 'DataDownload',
      name: PACK_NAME,
      contentUrl: `${SITE_URL}${PACK_HREF}`,
      encodingFormat: 'application/zip',
      description: `Every Isvara download in one archive: the field guide PDFs, the calculator spreadsheets, the draw.io diagrams and the sample VCF Operations reports. ${PACK_FILES} files, ${PACK_SIZE}.`,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <Download />
    </>
  );
}
