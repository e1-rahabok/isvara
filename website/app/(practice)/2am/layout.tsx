import type { Metadata } from 'next';
import localFont from 'next/font/local';

// Plex Serif is the 2am story's type and nothing else uses it, so it is declared here and no other page
// requests it (R-PERF-003).
const plexSerif = localFont({
  src: [
    { path: '../../../public/fonts/ibm-plex-serif/ibm-plex-serif-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../../public/fonts/ibm-plex-serif/ibm-plex-serif-latin-400-italic.woff2', weight: '400', style: 'italic' },
    { path: '../../../public/fonts/ibm-plex-serif/ibm-plex-serif-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../../../public/fonts/ibm-plex-serif/ibm-plex-serif-latin-500-italic.woff2', weight: '500', style: 'italic' },
  ],
  variable: '--sig-serif',
  preload: false,
  display: 'swap',
});

// The 2am game is a client component, so its metadata lives here (the same sibling-layout pattern
// as the tool pages). Title comfortably over the 15-char floor; description inside 25-160.
export const metadata: Metadata = {
  title: 'The 2am incident game',
  description:
    'Three private-cloud incidents, a pager and a counter board: find each cause in as few reads as you can, then post your shift score to tonight’s board.',
  alternates: { canonical: '/2am' },
  openGraph: { type: 'website', title: 'The 2am incident game · Isvara', url: '/2am' },
};

export default function TwoAmLayout({ children }: { children: React.ReactNode }) {
  return <div className={plexSerif.variable}>{children}</div>;
}
