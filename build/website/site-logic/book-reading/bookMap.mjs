// The course map (R-CONTENT-009 to R-CONTENT-012): pure functions over book/book-map.json and the chapter index.
// The pages (app/(reading)/learn), the check (qa/check-book-map.mjs), the weekly refresh's report and the
// page tests all import this file, so each reads the map one way.
//
// A section of the map is { book, heading } as the spec fixes it, with three optional keys that tell two
// headings of one name apart: `page` (the page slug of the book), `under` (the heading above it) and, for the
// reader's lists only, `group`. A map with no `courses` array fails and is never read as zero courses.

/** The three starts and the order of a canonical address: object, technology, operation. */
export const START_ORDER = ['object', 'technology', 'operation'];

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Every section the map names, with where it sits, for the check and the refresh report. */
export function sectionsOfMap(map) {
  const out = [];
  const add = (where, list) => (list ?? []).forEach((s, i) => out.push({ where: `${where}, section ${i + 1}`, section: s }));
  for (const [i, c] of (map.courses ?? []).entries()) {
    for (const [n, l] of (c.lessons ?? []).entries()) {
      add(`course ${c.id ?? i}, lesson ${n + 1}`, l.sections);
      add(`course ${c.id ?? i}, lesson ${n + 1}, read first`, l.readFirst);
    }
  }
  for (const [i, p] of (map.points ?? []).entries()) add(`point ${(p.topics ?? [i]).join(' · ')}`, p.sections);
  for (const [i, f] of (map.framework ?? []).entries()) add(`framework line ${i + 1}`, f.sections);
  add('read first', map.readFirst);
  add('tools', map.tools);
  return out;
}

/**
 * Finds the one entry of the chapter index that a section of the map names, or, with `deep`, one heading of level 5 or deeper.
 * @returns {{ entry?: object, error?: string }}
 */
export function resolveSection(index, s, deep) {
  if (!s || typeof s.book !== 'string' || !s.book) return { error: 'has no book' };
  if (typeof s.heading !== 'string' || !s.heading) return { error: 'has no heading' };
  const inBook = index.filter((e) => e.book === s.book);
  if (inBook.length === 0) return { error: `book "${s.book}" is not in the Book` };
  const hits = [];
  for (let i = 0; i < inBook.length; i++) {
    const e = inBook[i];
    if (e.title !== s.heading) continue;
    // `page` names the chapter's page; its sections sit on pages under it (R-CONTENT-031), so a page under it matches too.
    if (s.page && e.page !== s.page && !e.page.startsWith(`${s.page}/`)) continue;
    if (s.under) {
      // The heading above it: the nearest earlier entry of the book with a lower level, which may sit on the chapter's page (R-CONTENT-031); a list names the headings above it, outermost first (R-CONTENT-009).
      const chain = (Array.isArray(s.under) ? [...s.under] : [s.under]).reverse();
      let at = i, level = e.level, ok = true;
      for (const name of chain) {
        let parent = -1;
        for (let j = at - 1; j >= 0; j--) if (inBook[j].level < level) { parent = j; break; }
        if (parent < 0 || inBook[parent].title !== name) { ok = false; break; }
        at = parent; level = inBook[parent].level;
      }
      if (!ok) continue;
    }
    hits.push(e);
  }
  const where = `${s.book}${s.page ? `/${s.page}` : ''}${s.under ? ` under "${[].concat(s.under).join('" under "')}"` : ''}`;
  // The chapter index stops at level 4: a heading of level 5 or deeper is found in the Book's own Markdown (R-CONTENT-011, T-CONTENT-011e).
  if (hits.length === 0 && deep) hits.push(...deep.find(s));
  if (hits.length === 0) return { error: `${where} has no heading "${s.heading}"` };
  if (hits.length > 1) return { error: `${where} has ${hits.length} headings "${s.heading}"; add \`page\` or \`under\` to tell them apart` };
  return { entry: hits[0] };
}

/**
 * The problems of a course map, each naming the file and the entry. `index` is book/chapter-index.json, `bookIds` the ids of
 * book/books.json, `noteIds` the notes' file names without their extension.
 */
export function checkBookMap(map, { index, bookIds, noteIds = [], file = 'book/book-map.json', deep }) {
  const problems = [];
  const say = (m) => problems.push(`${file}: ${m}`);
  if (!map || typeof map !== 'object' || Array.isArray(map)) { say('is not an object'); return problems; }
  if (!Array.isArray(map.courses)) { say('has no `courses` array'); return problems; }
  const topicIds = new Set((map.starts ?? []).flatMap((st) => (st.topics ?? []).map((t) => t.id)));
  const checkList = (where, list) => {
    if (!Array.isArray(list)) { say(`${where}: sections is not a list`); return; }
    list.forEach((s, i) => {
      if (!s || typeof s !== 'object') { say(`${where}, section ${i + 1}: is not an object`); return; }
      if (typeof s.book !== 'string' || !s.book) { say(`${where}, section ${i + 1}: has no \`book\``); return; }
      if (!bookIds.includes(s.book)) { say(`${where}, section ${i + 1}: book "${s.book}" is not an id of book/books.json`); return; }
      if (typeof s.heading !== 'string' || !s.heading) { say(`${where}, section ${i + 1}: has no \`heading\``); return; }
      const r = resolveSection(index, s, deep);
      if (r.error) say(`${where}, section ${i + 1}: ${r.error}`);
    });
  };
  const checkNotes = (where, notes) => { for (const n of notes ?? []) if (!noteIds.includes(n)) say(`${where}: the note "${n}" is not in book/notes`); };

  const seenCourse = new Set();
  map.courses.forEach((c, ci) => {
    const w = `course ${c?.id ?? ci + 1}`;
    if (!c || typeof c.id !== 'string' || !c.id) { say(`course ${ci + 1}: has no \`id\``); return; }
    if (seenCourse.has(c.id)) say(`${w}: listed twice`);
    seenCourse.add(c.id);
    if (c.reviewed !== undefined && !DATE.test(c.reviewed)) say(`${w}: \`reviewed\` is "${c.reviewed}", not YYYY-MM-DD`);
    if (map.starts && !topicIds.has(c.id)) say(`${w}: is not a topic of \`starts\``);
    if (!Array.isArray(c.lessons) || c.lessons.length === 0) { say(`${w}: has no lessons`); return; }
    c.lessons.forEach((l, li) => {
      const lw = `${w}, lesson ${li + 1}`;
      checkList(lw, l?.sections);
      if (l?.readFirst) checkList(`${lw}, read first`, l.readFirst);
      checkNotes(lw, l?.notes);
      if (Array.isArray(l?.sections) && l.sections.length === 0 && !l.gap) say(`${lw}: has no section and no \`gap\``);
    });
  });
  (map.points ?? []).forEach((p, pi) => {
    const w = `point ${(p?.topics ?? [pi + 1]).join(' · ')}`;
    if (!Array.isArray(p?.topics) || p.topics.length < 2 || p.topics.length > 3) { say(`${w}: \`topics\` is not two or three topics`); return; }
    if (new Set(p.topics).size !== p.topics.length) say(`${w}: names a topic twice`);
    for (const t of p.topics) if (!topicIds.has(t)) say(`${w}: "${t}" is not a topic of \`starts\``);
    const starts = p.topics.map((t) => START_ORDER.indexOf(startOf(map, t)));
    if (new Set(starts).size !== starts.length) say(`${w}: two topics of one start`);
    else if (starts.some((s, i) => i > 0 && s < starts[i - 1])) say(`${w}: \`topics\` is not in the order object, technology, operation`);
    checkList(w, p.sections ?? []);
    checkNotes(w, p.notes);
    if ((p.sections ?? []).length === 0 && p.topics.length === 2) say(`${w}: a point of two topics has no section`);
  });
  (map.framework ?? []).forEach((f, i) => checkList(`framework line ${i + 1}`, f?.sections));
  checkList('read first', map.readFirst ?? []);
  checkList('tools', map.tools ?? []);
  return problems;
}

export const startOf = (map, topic) => (map.starts ?? []).find((st) => (st.topics ?? []).some((t) => t.id === topic))?.id;
export const topicName = (map, topic) => (map.starts ?? []).flatMap((st) => st.topics ?? []).find((t) => t.id === topic)?.name ?? topic;

/** The courses a visitor sees: a course with no review date is left out (R-CONTENT-012). */
export const visibleCourses = (map) => (map.courses ?? []).filter((c) => typeof c.reviewed === 'string' && DATE.test(c.reviewed));
/**
 * The courses a deployment shows (R-CONTENT-012): isvara.io only the reviewed ones; the parallel site also the built ones the author
 * has not reviewed, with no mark. Only the author's word sets `reviewed`.
 */
export const shownCourses = (map, { unreviewed = false } = {}) => (unreviewed ? (map.courses ?? []) : visibleCourses(map));

const sameSet = (a, b) => a.length === b.length && a.every((t) => b.includes(t));

/** The point of the grid for these topics, in any order; undefined when the Book lists none. */
export const findPoint = (map, topics) => (map.points ?? []).find((p) => sameSet(p.topics, topics));

/** The canonical order of topics: object, technology, operation. */
export function canonical(map, topics) {
  return [...topics].sort((a, b) => START_ORDER.indexOf(startOf(map, a)) - START_ORDER.indexOf(startOf(map, b)));
}
export const addressOf = (topics) => `/learn/${topics.join('/')}`;

/** Every address that opens a point: its canonical one, and each other order of its topics. */
export function routesOfPoint(point) {
  const perms = (xs) => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => perms([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
  return perms(point.topics);
}

/**
 * The topics to offer next from a route: a topic is offered only when the Book lists the point it makes (R-CONTENT-011).
 * From one topic, the second topics; from two, the third.
 */
export function nextTopics(map, topics) {
  const have = new Set(topics);
  const out = new Set();
  for (const p of map.points ?? []) {
    if (p.topics.length !== topics.length + 1) continue;
    if (!topics.every((t) => p.topics.includes(t))) continue;
    for (const t of p.topics) if (!have.has(t)) out.add(t);
  }
  return canonical(map, [...out]);
}

/** The sections a point shows: its own, or, when it has none, those of its points of two topics. */
export function sectionsOfPoint(map, point) {
  if ((point.sections ?? []).length > 0) return point.sections;
  const subs = point.topics.length === 3
    ? [[0, 1], [0, 2], [1, 2]].map(([i, j]) => findPoint(map, [point.topics[i], point.topics[j]])).filter(Boolean)
    : [];
  return subs.flatMap((p) => p.sections ?? []);
}

/**
 * A section of the map as the pages show it: where it opens, its heading, where it sits in the Book, and the headings inside it.
 * `data` is { index, books, pages } (the chapter index, books.json, book-pages.json).
 */
export function viewOfSection(data, s) {
  const r = resolveSection(data.index, s, data.deep);
  if (r.error) throw new Error(`${s.book}: ${r.error}`);
  const e = r.entry;
  const book = data.books.find((b) => b.id === e.book);
  const page = (data.pages[e.book] ?? []).find((p) => p.slug === e.page);
  const i = data.index.indexOf(e);
  const inside = e.deep ? e.inside : [];
  for (let j = i + 1; !e.deep && j < data.index.length; j++) {
    const n = data.index[j];
    if (n.book !== e.book || n.page !== e.page || n.level <= e.level) break;
    if (n.level === e.level + 1) inside.push(n.title);
  }
  const pageTitle = page && page.title !== e.title ? page.title : null;
  const caption = [book?.id === 'exec-summary' ? book.title : book?.title, pageTitle, s.under].filter(Boolean).join(' · ');
  return { href: e.href ?? `/read/${e.book}/${e.page}#${e.anchor}`, book: e.book, page: e.page, anchor: e.anchor, heading: e.title, level: e.level, caption, inside, group: s.group ?? null };
}

/** A course as the page shows it (R-CONTENT-010): its lessons in order, each with its line, its sections, its notes and its gap. */
export function courseView(map, data, courseId, noteTitle = (id) => id, { unreviewed = false } = {}) {
  const course = shownCourses(map, { unreviewed }).find((c) => c.id === courseId);
  if (!course) return null;
  return {
    id: course.id,
    name: topicName(map, course.id),
    unreviewed: !(typeof course.reviewed === 'string' && DATE.test(course.reviewed)),
    lessons: course.lessons.map((l, n) => ({
      n: n + 1,
      title: l.title,
      // The line "you will be able to" is Claude's draft: it shows once the author has accepted the course (CONSTRAINT-11).
      line: course.reviewed ? (l.line ?? null) : null,
      check: l.check === true,
      readFirst: (l.readFirst ?? []).map((s) => viewOfSection(data, s)),
      sections: (l.sections ?? []).map((s) => viewOfSection(data, s)),
      notes: (l.notes ?? []).map((id) => ({ id, title: noteTitle(id) })),
      gap: l.gap ?? (!l.sections || l.sections.length === 0 ? 'The Book does not cover this lesson.' : null),
    })),
  };
}

const sameSection = (a, b) => a.book === b.book && a.heading === b.heading
  && (!a.page || !b.page || a.page === b.page) && (!a.under || !b.under || a.under === b.under);

/**
 * Whether a point is unreviewed (R-CONTENT-012): its sections come only from courses with no review date. A point that a reviewed
 * course lists is not unreviewed, and a point no course lists has no course order to review.
 */
export function isUnreviewedPoint(map, point) {
  const own = sectionsOfPoint(map, point);
  const listing = (map.courses ?? []).filter((c) => (c.lessons ?? []).some((l) => (l.sections ?? []).some((s) => own.some((x) => sameSection(x, s)))));
  return listing.length > 0 && listing.every((c) => !(typeof c.reviewed === 'string' && DATE.test(c.reviewed)));
}

/** A point of the grid as the page shows it (R-CONTENT-011). `topics` come in any order. */
export function pointView(map, data, topics, noteTitle = (id) => id) {
  const point = findPoint(map, topics);
  if (!point) return null;
  const order = canonical(map, point.topics);
  return {
    topics: order,
    address: addressOf(order),
    unreviewed: isUnreviewedPoint(map, point),
    names: order.map((t) => topicName(map, t)),
    sections: sectionsOfPoint(map, point).map((s) => viewOfSection(data, s)),
    notes: (point.notes ?? []).map((id) => ({ id, title: noteTitle(id) })),
    next: nextTopics(map, order).map((t) => ({ id: t, name: topicName(map, t), address: addressOf(canonical(map, [...order, t])) })),
  };
}
