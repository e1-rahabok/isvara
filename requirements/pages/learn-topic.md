# A course on one topic

- Address: `/learn/<topic>`
- For: Reader

## Purpose

Teaches one topic (for example CPU) in lessons, in teaching order, using the Book's own text.

## Sections, in order

1. Trail (The Book, the path, the topic) and the title, for example "CPU: a course in six lessons".
2. Branch links to topics of the other two paths.
3. Lessons in order. Each shows what the reader will be able to do, where it reads in the Book as links, and a link to the lesson's own page (`/learn/<topic>/lessons/<n>`, [learn-lesson.md](learn-lesson.md)). The page holds none of the Book's text.
4. A lesson on what goes wrong, which says so when the Book has no walk-through yet.
5. Check yourself: a practice round on the topic.

## Actions of the visitor

- Read the lessons in order.
- Branch to a topic of another path, which opens a point of the grid.
- Ask about the topic.
- Practise on the topic.

## Source of the content

Book text and technical notes, placed by the course map. The topics are Guest OS, VM, ESXi, Cluster, Datastore, CPU, Memory, Storage, Network, Performance, Capacity, Availability and Configuration.

The words: still in the code of the page. They move to `build/website/wording/learn-topic.md` in their own pull request (R-WORDING-006).

## Notes

Only CPU is a full course today; the other topics are marked draft.

## More detail

- [Content requirements](../content.md)
- [Wireframe of a course](../../design/visitor-experience.md)
