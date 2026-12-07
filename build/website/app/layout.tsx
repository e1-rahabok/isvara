import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import '../user-interface/styles/globals.css';
import '../user-interface/styles/signal.css';
import { ThemeProvider } from '@/user-interface/frame/ThemeProvider';
import { noFlash } from '@/site-logic/common/noFlash';
import { AgentProvider } from '@/user-interface/ask/AgentProvider';
import { SignalShell } from '@/user-interface/frame/Shell';
import { WordingProvider } from '@/site-logic/wording/WordingProvider';
import { loadWording } from '@/site-logic/wording/load';
import { siteJsonLd } from '@/site-logic/common/siteJsonLd.mjs';
import { builtLinks } from '@/site-logic/common/builtPages';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { isLiveSite } from '@/site-logic/common/deployment.mjs';

// The Signal design's type, served from isvara.io's own files (R-PERF-003): IBM Plex Sans for everything
// and Plex Mono for labels and figures, as WOFF2 files of the Latin subset committed under
// public/fonts/. Four files in all: Sans 400, 500 and 600, Mono 400 (a heavier Mono weight
// falls back to the 400 file). Plex Serif, for the 2am story only, is declared in that page's layout.
// The variables are the design's own (--sig-*); user-interface/styles/signal.css bridges the older --font-* names onto them.
const plexSans = localFont({
  src: [
    { path: '../public/fonts/ibm-plex-sans/ibm-plex-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../public/fonts/ibm-plex-sans/ibm-plex-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../public/fonts/ibm-plex-sans/ibm-plex-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--sig-sans',
  display: 'swap',
});
const plexMono = localFont({
  src: [{ path: '../public/fonts/ibm-plex-mono/ibm-plex-mono-latin-400-normal.woff2', weight: '400', style: 'normal' }],
  variable: '--sig-mono',
  display: 'swap',
  preload: false, // short labels and figures: the file loads when the page asks for it, not ahead of the first text (R-PERF-001)
});

const SITE_URL = 'https://isvara.io';
const SITE_NAME = 'Isvara';
// Book figures are served cross-origin from the Vercel Blob store in production; warm that
// connection on every route so clicking into a chapter starts the image fetch sooner. Unset in
// local dev (figures served same-origin from public/), where these render nothing.
const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';
// The words come from wording/frame.md; the server reads them here because the metadata is built before any page renders.
const words = loadWording(['frame', 'common']);
const wording = (file: string, entry: string) => words[file][entry];
// Kept to 25-160 characters: search engines truncate longer meta descriptions and flag them
// (Bing Webmaster "Meta Description too long"). Same bound applies to every page description.
const SITE_DESC = wording('frame', 'site-description');
// The site tagline: the page <title> default and the og:title (which X also uses) shown alongside
// the opengraph-image social card (app/opengraph-image.png).
const TAGLINE = wording('frame', 'site-tagline');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TAGLINE, template: wording('frame', 'tab-title-template') },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: [wording('frame', 'site-keyword-1'), wording('frame', 'site-keyword-2'), wording('frame', 'site-keyword-3'), wording('frame', 'site-keyword-4'), wording('frame', 'site-keyword-5'), wording('frame', 'site-keyword-6'), wording('frame', 'site-keyword-7'), wording('frame', 'site-keyword-8'), wording('frame', 'site-keyword-9'), wording('frame', 'site-keyword-10'), wording('frame', 'site-keyword-11'), wording('frame', 'site-keyword-12'), wording('frame', 'site-keyword-13'), wording('frame', 'site-keyword-14'), wording('frame', 'site-keyword-15')],
  authors: [{ name: 'Iwan Rahabok' }, { name: 'Andrew Richardson' }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: wording('frame', 'site-category'),
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_GB',
    url: SITE_URL,
    title: TAGLINE,
    description: SITE_DESC,
  },
  // Card type only. A title or description here would be inherited by every page that sets its
  // own openGraph but not its own twitter block (most do), so X would show the homepage tagline for
  // them; without one, X falls back to each page's og:title / og:description.
  twitter: { card: 'summary_large_image' },
};

// theme-color paints the browser UI (mobile address bar, PWA) in the design's two backgrounds.
export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0e1014' },
    { media: '(prefers-color-scheme: light)', color: '#f3f4f1' },
  ],
};

// Site-wide structured data, built in site-logic/common/siteJsonLd.mjs from wording/frame.md. Reading pages add their own Article and breadcrumb graph; the home adds an FAQ graph.
const siteJsonLdData = siteJsonLd(wording, { url: SITE_URL, name: SITE_NAME, description: SITE_DESC });

// Apply the stored theme before paint to avoid a dark→light flash for light-mode users.
// Static, trusted literal (no user input), rendered as a plain parser-blocking inline <script> at
// the top of <body>. It must NOT go through next/script's beforeInteractive: in the App Router that
// only queues the code into self.__next_s, executed by the async framework bundle — i.e. long after
// first paint, which is exactly the flash this exists to prevent.
// The whitelist is the theme list (site-logic/common/themes.ts), so a localStorage value naming any other theme
// (such as one of the retired franchise themes) is ignored before paint: the page stays dark.

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="dark" suppressHydrationWarning>
      <body>
        {MEDIA_BASE && (
          <>
            {/* Book figures load as plain (credentialed) <img>, so the preconnect must NOT be
                crossorigin=anonymous — that warms a separate anonymous socket the images never reuse. */}
            <link rel="preconnect" href={MEDIA_BASE} />
            <link rel="dns-prefetch" href={MEDIA_BASE} />
          </>
        )}
        <script id="iops-noflash" dangerouslySetInnerHTML={{ __html: noFlash }} />
        <script type="application/ld+json">{JSON.stringify(siteJsonLdData)}</script>
        <ThemeProvider>
          <AgentProvider>
            {/* The whole site is the Signal design: its tokens are scoped to .sig, and the shell draws the
                header, footer, palette (Cmd/Ctrl K) around every route. */}
            <div className={`sig ${plexSans.variable} ${plexMono.variable}`}>
              <WordingProvider files={words}>
                <SignalShell built={builtLinks()}>{children}</SignalShell>
              </WordingProvider>
            </div>
          </AgentProvider>
        </ThemeProvider>
        {/* Vercel serves the two measurement files only to a project that switched them on: isvara.io. Elsewhere the file answers 404 (R-PROTECT-010). */}
        {isLiveSite() && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
