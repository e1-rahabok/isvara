/** The link to the public PCM demo (R-SITE-011). The demo has its own address, look and feel: this site holds
 *  one setting, its address, and links to it in a new tab. It embeds no page of the demo and copies none of its text.
 *  While the setting is empty or is not an https address, there is no link and no page shows a broken one. */
export const PCM_DEMO_LABEL = 'Try the PCM demo';

/** The address when it is a plain https (or http, for a local test) address, else null. Pure, so a test can run it. */
export function pcmDemoHref(raw: string | undefined): string | null {
  const value = (raw ?? '').trim();
  if (!value) return null;
  try {
    const u = new URL(value);
    if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
}

/** Read at build time: `NEXT_PUBLIC_PCM_DEMO_URL` (the name must start with NEXT_PUBLIC_ to reach the browser). */
export const PCM_DEMO_HREF = pcmDemoHref(process.env.NEXT_PUBLIC_PCM_DEMO_URL);
