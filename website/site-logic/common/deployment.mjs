// Which deployment of isvara's code this is (R-DEPLOY-002, R-DEPLOY-003 in
// spec/requirements/deployment.md). Read from Vercel's own variables, so the live project needs no
// setting of its own, and a missing variable means "not the live site". Plain JavaScript so that
// next.config.mjs can import it as well as the TypeScript code.

const LIVE_HOSTS = ['isvara.io', 'www.isvara.io'];
const LIVE_ORIGIN = 'https://isvara.io';

/** True only for the production deployment of the project that serves isvara.io. */
export function isLiveSite(env = process.env) {
  return env.VERCEL_ENV === 'production' && LIVE_HOSTS.includes(env.VERCEL_PROJECT_PRODUCTION_URL ?? '');
}

/** Search engines may index this deployment: the live site only. */
export function isIndexed(env = process.env) {
  return isLiveSite(env);
}

/**
 * The address a visitor continues on, for links the site hands out (the MCP server's health_check
 * and fleet_view links): the project's production address, a preview's own address, or isvara.io
 * when Vercel gives none (a local server).
 */
export function ownOrigin(env = process.env) {
  const host = env.VERCEL_ENV === 'production' ? env.VERCEL_PROJECT_PRODUCTION_URL : env.VERCEL_URL;
  return host ? `https://${host}` : LIVE_ORIGIN;
}
