import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';

const wording = (file: string, entry: string) => loadWording([file])[file][entry];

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
  title: wording('2am', 'browser-title'),
  description: wording('2am', 'browser-description'),
  alternates: { canonical: '/2am' },
  openGraph: { type: 'website', title: `${wording('2am', 'browser-title')} · Isvara`, url: '/2am' },
};

export default function TwoAmLayout({ children }: { children: React.ReactNode }) {
  return (
    <WordingProvider files={loadWording(['2am', 'common'])}>
      <div className={plexSerif.variable}>{children}</div>
    </WordingProvider>
  );
}
