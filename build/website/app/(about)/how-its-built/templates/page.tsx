import type { Metadata } from 'next';
import { pin, pinnedFiles, templates } from '@/site-logic/tutorial/load';
import { BASE } from '@/site-logic/tutorial/tutorial.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { TutorialText } from '@/user-interface/reader/TutorialText';

const TITLE = 'Templates for spec-driven development';
const DESC = 'Empty versions of the files the method produces, to copy into your own project: the brief, the requirements, the design, the test plan and the working rules.';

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
  return <TutorialText file={t.file} text={t.text} sha={t.sha} chapters={files.chapters} templates={files.templates} commit={pin().commit} />;
}
