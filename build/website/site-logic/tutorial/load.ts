import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { chapterSlug, descriptionOf, orderChapters, titleOf } from './tutorial.mjs';
import { stepsOf } from './method.mjs';

// Reads the tutorial copied by scripts/sync-tutorial.mjs. Server-only: it reads files from disk.
// The pages show each file's text as it is, and declare its SHA-256 so qa/check-tutorial.mjs can
// compare the built page with the pinned chapter (T-CONTENT-022a).

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, 'book/tutorial');
const TEMPLATES = path.join(ROOT, 'public/tutorial/templates');

export type Pin = { repo: string; commit: string; files: Record<string, string> };
export type Chapter = { file: string; slug: string; title: string; text: string; sha: string; description: string };
export type Steps = { before: string[]; steps: { page: string; chapters: string[] }[]; more: string[] };
export type Template = { file: string; name: string; text: string; sha: string };

export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

export function pin(): Pin {
  return JSON.parse(fs.readFileSync(path.join(CONTENT, 'pin.json'), 'utf8')) as Pin;
}

const stepFile = (): Steps => JSON.parse(fs.readFileSync(path.join(CONTENT, 'steps.json'), 'utf8')) as Steps;

/** The six steps, each with its page and its chapters, as page names (R-CONTENT-035). */
export function steps(): Steps {
  return stepsOf(stepFile()) as Steps;
}

/** Workspace paths of the chapters and of the templates, as pinned. */
export function pinnedFiles() {
  const all = Object.keys(pin().files);
  return {
    chapters: orderChapters(all.filter((f) => /^tutorial\/[^/]+\.md$/.test(f)), stepFile()),
    templates: all.filter((f) => /^tutorial\/templates\/[^/]+\.md$/.test(f)).sort(),
  };
}

export function chapters(): Chapter[] {
  return pinnedFiles().chapters.map((file) => {
    const text = fs.readFileSync(path.join(CONTENT, file.replace(/^tutorial\//, '')), 'utf8');
    const slug = chapterSlug(file);
    const title = slug === 'start-here' ? 'Introduction and VMware terms' : titleOf(text, slug);
    return { file, slug, title, text, sha: sha256(text), description: descriptionOf(text, `${title}: a chapter of the tutorial on spec-driven development with an AI agent.`) };
  });
}

export function templates(): Template[] {
  return pinnedFiles().templates.map((file) => {
    const name = file.replace(/^.*\//, '').replace(/\.md$/, '');
    const text = fs.readFileSync(path.join(TEMPLATES, `${name}.md`), 'utf8');
    return { file, name, text, sha: sha256(text) };
  });
}
