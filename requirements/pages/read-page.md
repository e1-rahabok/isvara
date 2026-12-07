# A page of the Book

- Address: `/read/<book>/<page>`
- For: Reader

## Purpose

Shows one chapter of the Book as the author wrote it, with its place in the Book.

## Sections, in order

1. Left column, 420 to 440 px wide from 1024 px up, so that no title of the Book or of a technical note wraps: The Guide, with the Part and the chapter in view marked.
2. Title, the first heading of the page text, at 33 px, against 26, 22 and 19 px for the headings under it at the second, third and fourth level: 1.5 times the third-level headings that most pages use under it (E1, 2026-12-07, [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). No trail, no line of courses or diagrams, no "Report a mistake", no dates above it.
3. The page text, with its tables and figures as in Word; a figure opens full size.
4. Right column, against the right edge of the page: On this page (contents), the lesson and next lesson when the reader came from a course, a technical note, previous and next chapter.
5. Actions: Ask about this, download the Book.
6. Footer: the edition, the download, and thanks to people whose corrections were accepted.

## Actions of the visitor

- Select text and choose Ask about this.
- Follow a link wherever the text names another chapter.
- Open a technical note.

The meta tags above the title (trail, "Report a mistake", courses, diagrams, "Last changed") are removed by E1's ruling of 2026-12-07 ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)); a correction goes through "Write to us" in the footer, the dates of a changed or corrected page are on `/whats-new`, and a page that has not changed shows no date anywhere (a gap that the ruling accepts), and the the courses are reached from `/learn`, and the drawings only by their own address and, for the SP5 drawing, from `/learn` (a gap that the ruling accepts).

## Source of the content

The Word book converted by Agent E2. The words are the author's; no page is written by a model. A bare `/read/<book>` redirects to the first page of that book.

The words: still in the code of the page. They move to `build/website/wording/read-page.md` in their own pull request (R-WORDING-006).

## More detail

- [Content requirements](../content.md)
- [Write to us](../write-to-us.md)
- [Wireframe of a page](../../design/visitor-experience.md)
