# A page of the Book

- Address: `/read/<book>/<page>`, where the page is a chapter, `<chapter>`, or one of its sections, `<chapter>/<section>` (R-CONTENT-031)
- For: Reader

## Purpose

Shows one section of the Book, or the opening of a chapter with the list of its sections, as the author wrote it, with its place in the Book.

## Sections, in order

1. Left column, 420 to 440 px wide from 1024 px up, so that no title of the Book or of a technical note wraps: The Guide, with the Part, the chapter and the section in view marked, and under the section in view the headings below it. Folded to "Headings in this section" above 8 headings (R-CONTENT-031).
2. Title, the first heading of the page text, at 33 px, against 26, 22 and 19 px for the headings under it at the second, third and fourth level: 1.5 times the third-level headings that most pages use under it (E1, 2026-12-07, [round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). No trail, no line of courses or diagrams, no "Report a mistake", no dates above it.
3. The page text, with its tables and figures as in Word; a figure opens full size. It takes the width of the page after the list. On a chapter's own page, the list of its sections.
4. Under the text: the lesson and next lesson when the reader came from a course, a technical note, previous and next section.
5. Footer: the edition, the download, and thanks to people whose corrections were accepted.

## Actions of the visitor

- Select text and choose Ask about this. (The card "Ask about this chapter" is not drawn until E1 decides, R-CONTENT-031.)
- Follow a link wherever the text names another chapter.
- Open a technical note.

The meta tags above the title (trail, "Report a mistake", courses, diagrams, "Last changed") are removed by E1's ruling of 2026-12-07 ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)); a correction goes through "Write to us" in the footer, the dates of a changed or corrected page are on `/whats-new`, and a page that has not changed shows no date anywhere (a gap that the ruling accepts), and the courses are reached from `/learn`, and the drawings only by their own address and, for the SP5 drawing, from `/learn` (a gap that the ruling accepts).

The right column ("On this page", "Ask about this chapter") is removed by E1's ruling of 2026-12-07 on two columns ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)), and the section is a page of its own (R-CONTENT-031).

## Source of the content

The Word book converted by Agent E2. The words are the author's; no page is written by a model. A bare `/read/<book>` redirects to the first page of that book.

The words: still in the code of the page. They move to `build/website/wording/read-page.md` in their own pull request (R-WORDING-006).

## More detail

- [Content requirements](../content.md)
- [Write to us](../write-to-us.md)
- [Wireframe of a page](../../design/visitor-experience.md)
