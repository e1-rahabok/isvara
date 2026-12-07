import { addressOf, canonical, courseView, findPoint, isUnreviewedPoint, nextTopics, pointView, routesOfPoint, startOf, topicName, viewOfSection, shownCourses, visibleCourses } from './bookMap.mjs';
import { isLiveSite } from '@/site-logic/common/deployment.mjs';
import { bookMap, noteTitle, viewData } from './learnData';
import { sp5Door } from '@/site-logic/infographics/diagramData';
import { pageTitle } from './bookPages';
import { addressOfEntry, outlineForBook } from './bookOutline';
import type { CourseModel } from '@/user-interface/learn/Course';
import type { LearnModel } from '@/user-interface/learn/Learn';
import type { FrameworkModel } from '@/user-interface/learn/Framework';
import type { PointModel } from '@/user-interface/learn/Point';
import type { PathsModel } from '@/user-interface/learn/PathsNav';

// Turns the course map into what the three /learn pages draw. Pure given the map and the Book's indexes (bookMap.mjs holds the rules).
const START_NAME: Record<string, string> = { object: 'Object', technology: 'Technology', operation: 'Operations' };
// The parallel site also shows the built courses the author has not reviewed, with no mark; isvara.io shows reviewed ones only (R-CONTENT-012).
const unreviewed = !isLiveSite();
const shown = () => shownCourses(bookMap, { unreviewed }) as { id: string; reviewed?: string }[];
const hasCourse = (topic: string) => shown().some((c) => c.id === topic);

export const courseTopics = (): string[] => shown().map((c) => c.id);

export function learnModel(): LearnModel {
  const v = (s: object) => viewOfSection(viewData, s);
  return {
    diagram: sp5Door(),
    framework: (bookMap.framework ?? []).map((f) => ({ line: f.line, sections: f.sections.map(v) })),
    starts: bookMap.starts.map((st) => ({
      id: st.id,
      name: st.name,
      topics: st.topics.map((t) => ({ id: t.id, name: t.name, href: hasCourse(t.id) ? `/learn/${t.id}` : null })),
    })),
    readFirst: bookMap.readFirst.map(v),
    tools: bookMap.tools.map(v),
    books: viewData.books.map((b) => ({
      id: b.id,
      name: b.id === 'exec-summary' ? b.title : `${b.title}: ${b.altitude}`,
      first: viewData.pages[b.id]?.[0]?.slug,
      // The Part's introduction (it has no number), then the chapters by their numbers, each with its sections (R-CONTENT-028).
      intro: (viewData.pages[b.id] ?? []).filter((p) => !(p as { num?: string }).num).map((p) => ({ slug: p.slug, title: pageTitle(p.title) })),
      chapters: outlineForBook(b.id).map((c) => ({
        num: c.num,
        title: c.title,
        href: addressOfEntry(b.id, c),
        sections: c.sections.map((x) => ({ num: x.num, title: x.title, href: addressOfEntry(b.id, x) })),
      })),
    })),
  };
}

/** The SP5 framework in its order (R-CONTENT-009): the course map's `framework` list, step by step. */
export function frameworkModel(): FrameworkModel {
  const v = (s: object) => viewOfSection(viewData, s);
  return {
    diagram: sp5Door(),
    steps: (bookMap.framework ?? []).map((f, i) => ({ n: i + 1, line: f.line, sections: f.sections.map(v) })),
  };
}

/** The three paths for a route: the topics of the route, the topics the Book lets the reader add, and the rest. */
function pathsOf(route: string[]): PathsModel {
  const offered = new Set<string>(nextTopics(bookMap, route));
  return {
    starts: bookMap.starts.map((st) => ({
      id: st.id,
      name: START_NAME[st.id] ?? st.name,
      topics: st.topics.map((t) => {
        const here = route.includes(t.id);
        return {
          id: t.id,
          name: t.name,
          state: here ? ('here' as const) : offered.has(t.id) ? ('next' as const) : ('off' as const),
          href: here ? (hasCourse(t.id) ? `/learn/${t.id}` : null) : offered.has(t.id) ? addressOf([...route, t.id]) : null,
        };
      }),
    })),
  };
}

const crumbs = (topics: string[]) => [
  { name: 'The Book', href: '/learn' },
  ...topics.map((t) => ({ name: topicName(bookMap, t), href: hasCourse(t) ? `/learn/${t}` : undefined })),
];

export function courseModel(topic: string): CourseModel | null {
  const c = courseView(bookMap, viewData, topic, noteTitle, { unreviewed });
  if (!c) return null;
  const startName = START_NAME[startOf(bookMap, topic) as string] ?? '';
  return {
    name: c.name,
    // The page's title is the topic's plain name; an operation's course adds "Management" (R-CONTENT-010, R-WS-049).
    title: startOf(bookMap, topic) === 'operation' ? `${c.name} Management` : c.name,
    unreviewed: c.unreviewed,
    trail: [{ name: 'The Book', href: '/learn' }, { name: startName }, { name: c.name }],
    lessons: c.lessons,
    paths: pathsOf([topic]),
  };
}

/** The point at a route (any order of its topics), with the canonical address its page names. */
export function pointModel(route: string[]): (PointModel & { canonical: string }) | null {
  const p = pointView(bookMap, viewData, route, noteTitle);
  if (!p) return null;
  const course = route.find(hasCourse);
  return {
    canonical: p.address,
    unreviewed: p.unreviewed,
    title: p.names.join(' · '),
    trail: crumbs(route),
    sections: p.sections,
    notes: p.notes,
    // The address follows the route the reader took.
    paths: pathsOf(route),
    courseHref: course ? `/learn/${course}` : null,
  };
}

/** Every address of a point of two or three topics, for the static build. */
export const pointRoutes = (): string[][] => (bookMap.points ?? []).flatMap((p) => routesOfPoint(p));
export const hasPoint = (route: string[]) => Boolean(findPoint(bookMap, route));
export const canonicalRoute = (route: string[]) => canonical(bookMap, route);

/** The addresses to list in the sitemap: each reviewed course, and each point at its canonical address. */
export const learnAddresses = (): string[] => [
  '/learn/sp5-framework',
  ...(visibleCourses(bookMap) as { id: string }[]).map((c) => c.id).flatMap((t) => [`/learn/${t}`, ...(courseModel(t)?.lessons ?? []).map((l) => `/learn/${t}/lessons/${l.n}`)]),
  // A point built only from unreviewed courses is noindex and not listed (R-CONTENT-012).
  ...(bookMap.points ?? []).filter((p) => !isUnreviewedPoint(bookMap, p)).map((p) => addressOf(canonical(bookMap, p.topics))),
];
