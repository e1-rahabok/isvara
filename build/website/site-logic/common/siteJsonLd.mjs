// The data of the whole site for search engines and answer engines (schema.org): the site itself and the organisation behind it.
// Its words are read from wording/frame.md; `wording` is the read of that file's entries (R-WORDING-001). Reading pages add their own graph.

export function siteJsonLd(wording, { url, name, description }) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url,
        name,
        description,
        publisher: { '@id': `${url}/#org` },
        inLanguage: 'en-GB',
      },
      {
        '@type': 'Organization',
        '@id': `${url}/#org`,
        name,
        url,
        logo: { '@type': 'ImageObject', url: `${url}/icon.svg`, width: 512, height: 512 },
        alternateName: wording('frame', 'org-alternate-name'),
        description: wording('frame', 'org-description'),
        // Entity disambiguation for answer engines: separate this brand from the Sanskrit term Ishvara.
        disambiguatingDescription: wording('frame', 'org-disambiguation'),
        // Entity and topic signals for answer engines: what this site is authoritative about. Invisible to readers.
        knowsAbout: [wording('frame', 'org-subject-1'), wording('frame', 'org-subject-2'), wording('frame', 'org-subject-3'), wording('frame', 'org-subject-4'), wording('frame', 'org-subject-5'), wording('frame', 'org-subject-6'), wording('frame', 'org-subject-7'), wording('frame', 'org-subject-8'), wording('frame', 'org-subject-9'), wording('frame', 'org-subject-10'), wording('frame', 'org-subject-11'), wording('frame', 'org-subject-12'), wording('frame', 'org-subject-13')],
      },
    ],
  };
}
