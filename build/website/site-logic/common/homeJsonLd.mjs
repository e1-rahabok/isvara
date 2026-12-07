// The data of the home page for search engines and answer engines (schema.org): the questions Ask is built to answer, and the site
// as an application and as a Book. Its words are read from wording/home.md; `wording` is the read of that file's entries (R-WORDING-001).
// Facts mirror site-logic/answering/tools.ts and the books.

const SITE = 'https://isvara.io';

export function faqJsonLd(wording) {
  const question = (name, text) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } });
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${SITE}/#faq`,
    mainEntity: [
      question(wording('home', 'faq-1-question'), wording('home', 'faq-1-answer')),
      question(wording('home', 'faq-2-question'), wording('home', 'faq-2-answer')),
      question(wording('home', 'faq-3-question'), wording('home', 'faq-3-answer')),
      question(wording('home', 'faq-4-question'), wording('home', 'faq-4-answer')),
    ],
  };
}

// Product and guide data: classify Isvara as a free IT-operations web application, the field guide as an authoritative Book, and
// separate the name from the Sanskrit term Ishvara.
export function productJsonLd(wording, books) {
  const chapterUrls = ['exec-summary', 'part-1', 'part-2', 'part-3', 'part-4'];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['SoftwareApplication', 'WebApplication'],
        '@id': `${SITE}/#app`,
        name: 'Isvara',
        alternateName: wording('home', 'product-alternate-name'),
        applicationCategory: 'BusinessApplication',
        applicationSubCategory: 'IT Operations Management',
        operatingSystem: 'Web',
        url: `${SITE}/`,
        description: wording('home', 'product-description'),
        disambiguatingDescription: wording('home', 'product-disambiguation'),
        isPartOf: { '@id': `${SITE}/#website` },
        publisher: { '@id': `${SITE}/#org` },
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        audience: { '@type': 'Audience', audienceType: wording('home', 'product-audience') },
        featureList: [wording('home', 'product-feature-1'), wording('home', 'product-feature-2'), wording('home', 'product-feature-3'), wording('home', 'product-feature-4')],
      },
      {
        '@type': 'Book',
        '@id': `${SITE}/#guide`,
        name: wording('home', 'guide-name'),
        about: [wording('home', 'guide-subject-1'), wording('home', 'guide-subject-2'), wording('home', 'guide-subject-3'), wording('home', 'guide-subject-4')],
        inLanguage: 'en-GB',
        // The people who wrote it (each book's byline), not an organisation: it is not an official Broadcom publication.
        author: [...new Set(books.flatMap((b) => b.byline.split(',')[0].split(' and ').map((n) => n.trim())))].map((name) => ({ '@type': 'Person', name })),
        publisher: { '@id': `${SITE}/#org` },
        isAccessibleForFree: true,
        url: `${SITE}/guide`,
        hasPart: [wording('home', 'guide-part-1'), wording('home', 'guide-part-2'), wording('home', 'guide-part-3'), wording('home', 'guide-part-4'), wording('home', 'guide-part-5')].map((name, i) => ({ '@type': 'Chapter', name, url: `${SITE}/read/${chapterUrls[i]}` })),
      },
    ],
  };
}
