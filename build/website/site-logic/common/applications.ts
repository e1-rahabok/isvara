import fs from 'node:fs';
import path from 'node:path';

// The two applications meant to run in a visitor's own private cloud (R-SITE-021): PCM and Your own vCenter.
// Server code: it reads the disk at build time. The home page and /applications show the Your own vCenter card
// only when its hosted copy is in the build, so no link reaches a page that is not there (R-VCENTER-013).

export const VCENTER_PATH = '/applications/your-own-vcenter';
/** The application's source: a folder of the isvara repository, with its README (R-VCENTER-011). The repository is public. */
export const VCENTER_SOURCE = 'https://github.com/e1-rahabok/isvara/tree/main/build/your-own-vcenter';

/** True when the build holds the hosted copy of Your own vCenter. */
export function vcenterLive(): boolean {
  return fs.existsSync(path.join(process.cwd(), 'public/applications/your-own-vcenter/index.html'));
}
