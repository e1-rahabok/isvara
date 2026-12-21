import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { chapterSlug, titleOf } from './rules.mjs';

// Reads the chapters copied by scripts/sync-build-your-ai.mjs. Server-only: it reads files from disk.
// The pages declare each chapter's SHA-256 so qa/check-build-your-ai.mjs can compare the built page with the pin.

const DIR = path.join(process.cwd(), 'book/build-your-ai');

export type Pin = { repo: string; commit: string; files: Record<string, string> };
export type Chapter = { file: string; slug: string; title: string; text: string; sha: string };
export type Result = { agent_e2_commit: string; report: string; round: string; rows: { model: string; mode: string; final: number; margin: number }[] };

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const pin = (): Pin => JSON.parse(fs.readFileSync(path.join(DIR, 'pin.json'), 'utf8')) as Pin;
export const result = (): Result => JSON.parse(fs.readFileSync(path.join(DIR, 'result.json'), 'utf8')) as Result;

export function chapters(): Chapter[] {
  return Object.keys(pin().files)
    .filter((f) => /\/\d\d-[a-z0-9-]+\.md$/.test(f))
    .sort()
    .map((file) => {
      const text = fs.readFileSync(path.join(DIR, file.replace(/^.*\//, '')), 'utf8');
      const slug = chapterSlug(file);
      return { file, slug, title: titleOf(text, slug), text, sha: sha256(text) };
    });
}
