import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'

// Reads the overview copied by scripts/take-concept.mjs. Server-only. The page declares the SHA-256 of the text,
// so tests/check-concept.mjs can compare the built page with the pin (T-CONTENT-023a).
const ROOT = process.cwd()

export function concept() {
  const text = fs.readFileSync(path.join(ROOT, 'book/concept/concept.md'), 'utf8')
  const pin = JSON.parse(fs.readFileSync(path.join(ROOT, 'book/concept/pin.json'), 'utf8')) as { commit: string }
  return { text, sha: createHash('sha256').update(text).digest('hex'), commit: pin.commit }
}
