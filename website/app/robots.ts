import type { MetadataRoute } from 'next';
import { isIndexed } from '@/site-logic/common/deployment.mjs';

const SITE_URL = 'https://isvara.io';

// Allow every crawler, including the AI answer-engine bots (GPTBot, ClaudeBot, PerplexityBot,
// Google-Extended, Applebot-Extended, and the rest). For a grounded reference site, being
// readable by generative engines is the point (GEO): we want Ask's cited content to be quotable.
// Only isvara.io itself is indexed (R-DEPLOY-002): the parallel site, previews and local servers
// turn every crawler away.
export default function robots(): MetadataRoute.Robots {
  if (!isIndexed()) return { rules: [{ userAgent: '*', disallow: '/' }] };
  return {
    rules: [{ userAgent: '*', allow: '/' }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
