import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isIndexed } from './site-logic/common/deployment.mjs';
import { bookMoveRedirects, guideRedirects } from './site-logic/book-reading/oldAddresses.mjs';

// /learn is built when a page.tsx for it exists under app/, in a route group or not.
const learnBuilt = ['app', ...readdirSync('app').filter((d) => /^\(.*\)$/.test(d)).map((d) => `app/${d}`)].some((d) =>
  existsSync(`${d}/learn/page.tsx`),
);
const bookMoves = JSON.parse(readFileSync('book/book-moves.json', 'utf8'));

// The page tests turn BotID's browser script off (it cannot load outside Vercel); a build on Vercel never may.
if (process.env.NEXT_PUBLIC_BOTID_OFF === '1' && process.env.VERCEL) throw new Error('NEXT_PUBLIC_BOTID_OFF is for the page tests and must not be set on Vercel.');

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Ship the books' Markdown with the chat function (it reads book/** at runtime).
  // NOTE: /api/download/[slug] serves the book PDFs (redirecting to Blob in prod, streaming ./Books
  // in dev); those large files are intentionally NOT traced into the function (they would blow the
  // bundle). Works in local dev as-is; in production the PDFs live in Vercel Blob under downloads/.
  outputFileTracingIncludes: {
    // These functions read the book Markdown from book/** at runtime.
    '/api/search': ['./book/**/*'],
    '/api/download/capacity-planning-stage': ['./book/notes/*.xlsx'],
    // The contents page of the tutorial is served on demand (it reads what the deployment has connected): its layout reads the tutorial and the templates, and it reads its words (R-CONTENT-030).
    '/how-its-built': ['./book/tutorial/**/*', './public/tutorial/**/*', './wording/**/*'],
    '/api/[transport]': ['./book/**/*', '../../requirements/site-map.md', './wording/**/*'], // the MCP server (ask_isvara, book resources, the site map tool)
  },
  // The Signal redesign was previewed under /prototype before it became the site. Links shared
  // from that preview land on the same screen at its real URL.
  // The hosted copy of Your own vCenter is a folder of static files in public/ (R-VCENTER-013). A directory
  // address does not open its index.html by itself, so the address answers with it, with or without a slash.
  async rewrites() {
    return [
      { source: '/applications/your-own-vcenter', destination: '/applications/your-own-vcenter/index.html' },
    ];
  },
  async redirects() {
    return [
      { source: '/prototype', destination: '/', permanent: true },
      // The daily question is gone; the quiz of the week replaces it (R-PRACTICE-006).
      { source: '/practice/daily', destination: '/practice/week', permanent: true },
      { source: '/prototype/:path*', destination: '/:path*', permanent: true },
      // The guide map was its own page; it is now the top of the Guide page, then /learn (R-CONTENT-015).
      ...guideRedirects({ learnBuilt }),
      // An address of an earlier edition of the Book leads to the page that holds the text now.
      ...bookMoveRedirects(bookMoves),
      // The health check was at /estate (R-REPO-010). A browser keeps the #live= fragment of an
      // MCP link across the redirect, so links that health_check handed out still open their report.
      { source: '/estate', destination: '/health-check', permanent: true },
      // The tools that left (R-TOOL-001): each old address leads to the tools page.
      ...['ops-score', 'sla-builder', 'cluster-kpi', 'maturity'].map((slug) => ({ source: `/tools/${slug}`, destination: '/tools', permanent: true })),
      // The cost calculator came back as the TCO calculator (R-TOOL-011).
      { source: '/tools/cost-calculator', destination: '/tools/tco-calculator', permanent: true },
      { source: '/assess', destination: '/tools', permanent: true },
      { source: '/result', destination: '/tools', permanent: true },
    ];
  },
  async headers() {
    return [
      // Security headers on every response. Only the site may frame its pages (it frames its own
      // Fleet Console at /fleet); no content sniffing; referrers stop at the origin cross-site; and the
      // browser features the site never uses are switched off. The browser's script policy (R-PROTECT-009)
      // goes out as Content-Security-Policy-Report-Only: scripts/csp-hashes.mjs writes it per built page into
      // the routes manifest after the build, and middleware.ts sets it on the pages drawn per request. The
      // frame rule below stays until the policy is enforced and replaces it with frame-ancestors 'none' (R-PROTECT-010).
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
        ],
      },
      // Non-fingerprinted static assets in public/ default to max-age=0,must-revalidate (a 304
      // round-trip on every repeat visit). The partner logos are effectively immutable, so cache them
      // hard; rename the file if one ever changes content.
      {
        source: '/partner-logos/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // Only isvara.io itself is indexed (R-DEPLOY-002): every other deployment says so on every
      // response, so a page found through a link is still left out of search results.
      ...(isIndexed() ? [] : [{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]),
    ];
  },
};
export default nextConfig;
