// The six steps of the tutorial (R-CONTENT-035): pure rules over the step file, which the workspace keeps as tutorial/steps.json
// and scripts/sync-tutorial.mjs copies to book/tutorial/steps.json. It holds { before, steps: [{ page, chapters }], more }, each a
// file name of tutorial/ without .md.
import { chapterSlug } from './tutorial.mjs';

const slug = (name) => chapterSlug(`tutorial/${name}.md`);

/** The step file with page names in place of file names. */
export function stepsOf(file) {
  return {
    before: file.before.map(slug),
    steps: file.steps.map((s) => ({ page: slug(s.page), chapters: s.chapters.map(slug) })),
    more: file.more.map(slug),
  };
}

/** The chapters in reading order, without the step pages: before the steps, under each step, then the rest. */
export function readingOrder(steps) {
  return [...steps.before, ...steps.steps.flatMap((s) => s.chapters), ...steps.more];
}

/** Where a page stands: `step` is the index of its step or -1, `isStep` says that it is the step's own page. */
export function placeOf(page, steps) {
  const step = steps.steps.findIndex((s) => s.page === page || s.chapters.includes(page));
  return { step, isStep: step >= 0 && steps.steps[step].page === page };
}

/** The previous and the next page: a step page leads to the next step, a chapter to the next chapter. */
export function neighboursOf(page, steps) {
  const chain = placeOf(page, steps).isStep ? steps.steps.map((s) => s.page) : readingOrder(steps);
  const i = chain.indexOf(page);
  return { prev: i > 0 ? chain[i - 1] : null, next: i >= 0 && i < chain.length - 1 ? chain[i + 1] : null };
}
