# Home

- Address: `/`
- For: Every visitor

## Purpose

Sends a visitor to the one thing they came for: search the Book, ask a question, read, practise or try a tool.

## Sections, in order

1. Header with the menu (Read, Ask, Applications, Practice, Tools, Downloads), search and the theme switch.
2. One title on one line, across the full width. Under it, two columns: the main text, and the Big Picture beside it, starting at the height of the main text. Under both, the search box and the Ask box, each across the full width.
8. The Big Picture: one drawing of six short names, The Book, The AI Brain, The Site, The Data, The Demo and The Workshop, taken from the names in the drawing of the concept page and with its arrows. The Workshop is the last box, at the right end of the drawing, level with The AI Brain, so that the drawing is wider than tall and fills the card beside the main text (the author, 2026-12-06: "shift 'The Workshop' to the end … the entire diagram becomes shorter yet wider"): The Book, The Site and The Demo each have an arrow into it, and it has none out, and no arrow runs through a box that is not its end. The Site has an arrow from The Book as well as from The AI Brain. The whole drawing is one link to the concept page. It has no other text and no heading. Placed as the 2nd column of the line above.
7. Two application cards: PCM and Your own vCenter, each with a hosted copy and how to get it. No label and no heading above the cards. Each card's title is the application's full name alone, "Private Cloud Manager", with no small line under it (the author, 2026-12-06, workspace spec/author-input/interview-round-9.md). The two cards sit on a row of their own, each half the width of the page's content, of equal height (the author, 2026-12-06, round 9, "The 2 applications should be on their own, 50% of screen width").
11. Tools: a row across the full width, directly under the application cards and above the quote of the week, so above the Book (the author, 2026-12-06, round 9, "Move Tools section up, below the Application row or section. So it's above the book"). Its heading is "Tools" alone, with no small label above it (the author, 2026-12-06, round 9, "Remove the tiny title \"Tools\". Replace the text \"Two tools to start with\" with just \"Tools\". Make 2.5 cards. The last card simply convey there are more tools, and it's a link to the Tools home page."). It holds two and a half cards on one row, the Capacity planner and the TCO calculator, each with its name and one short line, then a third card at half the width of the others that says there are more tools and is one link to the tools page (`/tools`). Claude's reading of "2.5 cards": the third card is half as wide as each of the other two. The Capacity planner card opens `/tools/capacity-planner`. The TCO calculator card opens `/tools/tco-calculator` once that page is in the build, and shows without a link until then. The phone does not show the row.
5. Quote of the week and Quiz of the week, together on one row, each half the width of the page's content and of equal height (the author, 2026-12-06, round 9, "Move Quote of the week + Quiz of the week together forming another row"). The quote has the mistake it corrects shown in red above it, and a link titled "CIO brief: the eleven corrections on one page" to the CIO brief; the link shows its full title, never the words before the colon alone.
6. Quiz of the week: the right half of that row.
3. This week: the Book as pages, technical notes, the whole concept, and What's New.
4. The Book: in its order, the SP5 framework, and the three starts (object, technology, operation), on a row of its own across the full width, with no other box beside it (the author, 2026-12-06, round 9, "The book should be by itself, so it has the full screen width."). Inside the box (the author, 2026-12-06, round 9, "Remove the section tag 'READ' above the title. It serves no purpose. Rename \"the five area framework\" to \"The SP5 Framework\". It should drill down to https://isvara-next.vercel.app/read/part-1/sp5-framework#sp5-framework directly. Change \"From an object\" to \"By Objects\". Do for the other 2. Format to 2 columns. 2nd column relatively smaller. Move the \"In order\" line to a 2nd column altogether, as it's not a peer to the rest of the row.\"): no small label above the title; the left, wider column holds \"The SP5 Framework\", one link to `/read/part-1/sp5-framework#sp5-framework` with no second link text, then \"By Objects\", \"By Technologies\" and \"By Operations\" (Claude's reading for the two other rows: the same plural form); the right, narrower column holds \"Read as a book\", one link to `/learn`, with the Executive Summary and Parts 1 to 4 as a list below it; the box shows from 768 pixels wide, as every section of the home page does; the phone does not show it. The box has no button: it had an Open the Book button, and the author, 2026-12-07, wrote in its wording: \"Remove this line as it's not necessary. Each text above should be individual links.\" Every row of the box is its own link, and the text of the box says \"3 different ways\" (the three starts) and names \"Read as a book\" (workspace spec/author-input/interview-round-10.md, section Home page: notes left in the wording; Claude's reading: \"Read as a book\" is the label of the Parts list that was \"In order\").
9. Spec-driven Development, on the row after the Book, beside the welcome strip on a first visit; on a return it is alone on the row and takes the full width. (The box "Since your last visit" waits until after release 1.0, R-SITE-024.) There is no Download box on the page: Downloads is already in the menu and the footer (the author, 2026-12-06, round 9, "Remove the download card altogether. It already appears 2x. BTW, is it download or downloads?", then "yes" to renaming the label to Downloads). The box has no link line: the whole box is one link to `/how-its-built`, and the text of the box reads "Learn how a multi-repository system (Isvara, Agent E2, Private Cloud Manager, vCommunity adapter) were built using the specification-driven AI development." (the author, 2026-12-07, wording notes: "Remove this line as it's not necessary. The whole card is the link.", workspace spec/author-input/interview-round-10.md).
10. Footer with five links: Downloads, Manual, Spec-driven Development, Write to us, Team, with a thin vertical line between them.

## Main text

The author's wording, 2026-12-06, grammar fixed (workspace, spec/author-input/interview-round-8.md):

- Title: Private Cloud Management
- Text: Best practices for running a VMware-based private cloud for enterprises. This site offers tools, applications and an AI agent to help VMware professionals and IT leaders transform complaint-based, alert-driven IT operations. It gives practical steps to evolve to proactive operations, a necessary step toward automated, self-driving operations based on the four types of service level agreement (SLA).
- The site name and the page title tags keep "Isvara": the author asked for the main text only.
- On a phone the page hides this block and the Big Picture, as before (`.home-intro` in signal.css); the phone keeps the Ask box and search of its own set.

## Actions of the visitor

- Search and Ask from the first screen.
- Click the Big Picture to open the concept page (`/concept`).
- Open any of the three starts, the SP5 framework or the Book in order.
- Open the Capacity planner or the TCO calculator from the Tools row, or follow the "More tools" card to the tools page.
- Open the quote's page, or take the quiz of the week.
- A returning visitor also sees "Continue reading"; a first visit sees one line on what the site is. "Since your last visit" waits until after release 1.0 (R-SITE-024).

## Source of the content

The Book and its starts from the Book files; the quote and quiz from the weekly schedule; search and numbers from Agent E2's export; the rest is fixed text.

The tools' names and lines are the tools page's own words, shown again on the card; the rest of the row's words are in `home.md`.

The words: [`build/website/wording/home.md`](../../build/website/wording/home.md), for the desktop and the phone.

## Notes

On a phone the page shows a shorter set with an invitation to the desktop.

## More detail

- [Wireframes of the first visit and a return](../../design/visitor-experience.md)
- [Home requirements](../site.md)
