import type { Metadata } from 'next';
import { pin, pinnedFiles, templates } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import Link from '@/user-interface/frame/PageLink';
import { TutorialLabel } from '@/user-interface/reader/TutorialLabel';
import { TutorialText } from '@/user-interface/reader/TutorialText';

const TITLE = wording('how-its-built-templates', 'browser-title');
const DESC = wording('how-its-built-templates', 'browser-description');

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${BASE}/templates` },
  openGraph: { images: OG_IMAGE, type: 'website', title: `${TITLE} · Isvara`, url: `${BASE}/templates` },
  twitter: { card: 'summary_large_image', title: `${TITLE} · Isvara`, description: DESC },
};

// The templates' own README, with each template at /how-its-built/templates/<name> (R-CONTENT-022).
export default function Templates() {
  const t = templates().find((x) => x.name === 'README');
  if (!t) throw new Error('the pinned tutorial has no templates/README.md');
  const files = pinnedFiles();
  return (
    <>
      <TutorialLabel><Link href={BASE} className="h-text-accent">{wording('how-its-built', 'page-title')}</Link></TutorialLabel>
      <TutorialText file={t.file} text={t.text} sha={t.sha} chapters={files.chapters} templates={files.templates} commit={pin().commit} />
    </>
  );
}
