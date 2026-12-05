// The packages the tests use are installed in build's website folder, one level away from qa/: Node looks for a package
// in the folders above the file that asks, so a test asks through this `require`, which starts from build/website/package.json.
// Usage: const ts = req('typescript'); const { chromium } = req('playwright-core')
import { createRequire } from 'node:module'

export const req = createRequire(new URL('../../build/website/package.json', import.meta.url))
