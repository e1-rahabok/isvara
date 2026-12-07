# Requirements: writing to isvara.io

How a visitor writes to isvara.io, and how each part is tested. Every way to write is an email or a LinkedIn message; the site has no form for it, stores nothing a visitor writes and needs no queue. Written from DESIGN-11 in the workspace's [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md). R-WRITE-001 to R-WRITE-004 belong to milestone M5, and R-WRITE-005 to milestone M7 (it needs the What's New page of R-SITE-003), in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

### R-WRITE-001 Every message reaches the author by email or LinkedIn

Why: isvara.io is run by a small team that expects few messages, and a site with no form gives a bot nothing to send, nothing to store and nothing to screen.

Source: the author, 2026-11-29 ("Since isvara is a small team, can feedback simply come as email and LinkedIn message? I don't envisage a lot of feedback."; the kinds: "feedback, contribution, errata, compliment, surveys, share a story"); DESIGN-11.

- Given any page of the site
- When a visitor wants to send feedback, a correction, an addition, a question, a compliment or a story
- Then the site offers two ways: an email to isvara.io's address, and a LinkedIn message to the author
- And the site holds no form for messages, no upload for them, no survey and no guest book
- And a survey is a LinkedIn poll that the author posts, never a page of the site

Test scenarios:
- T-WRITE-001a (anywhere, page test): every page of the sitemap holds no form other than those of `/ask`, search and the practice pages, and no file input other than Ask's.

### R-WRITE-002 About us says how to write, and what not to send

Why: a visitor needs one place that lists the kinds of message and warns against customer data before it leaves their computer.

Source: the author, 2026-11-29 (the kinds of message); ASSUMPTION-5 (visitors remove host names and addresses); RISK-9.

- Given `/team`, section "Write to us", linked from the footer and the compact menu as "Write to us"
- When it opens
- Then it lists the kinds with the subject line that starts each: "Feedback:", "Correction:", "Addition:", "Question:", "Compliment:", "Story:"
- And it shows an email button and a LinkedIn button
- And it says, in one sentence each: remove customer names, host names and IP addresses before sending; by sending, you agree that isvara.io may use what you send in Agent E2 and on the site, with credit only if you ask for it

Test scenarios:
- T-WRITE-002a (anywhere, page test): `/team#write-to-us` shows the six kinds, both buttons and both sentences word for word; the footer's "Write to us" opens it.

### R-WRITE-003 A lesson the Book does not cover opens an addition with its address filled in

Why: an addition starts from the lesson being read, and it must arrive with its lesson named. Corrections of a page of the Book go through "Write to us" in the footer, since E1 took "Report a mistake" off the page (E1, 2026-12-07).

Source: DESIGN-11 ("Report a mistake" opens the visitor's mail program); J6 in [visitor-experience.md](../design/visitor-experience.md); the author, 2026-11-29 (errata by email); E1, 2026-12-07, on the page of the Book, with a screenshot of `/read/part-1/performance-management` and red rectangles: "Shift the \"on this page\" to the right, as there is empty space. See red rectangle. Remove the meta tags entirely. See red rectangle. Widen the table of content so it does not wrap to 2 lines. There is space on the left as the whole website does not fully occupies the whole laptop screen. Reduce the size of the page heading. It's way too big relative to children headings" ([round 10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-10.md)). The ruling removes "Report a mistake" from the page of the Book; the footer's "Write to us" (`/team#write-to-us`) is the way to report one. The lesson's "Know this area? Write to us" stays.

- Given a lesson of a course that the Book does not cover
- When the visitor picks "Know this area? Write to us" in the lesson
- Then the visitor's own mail program opens with the subject "Addition: <topic>, <lesson>", and a body that holds the lesson's address and the section in view
- And a page of the Book shows no "Report a mistake"; a correction goes through "Write to us" in the footer
- And beside it, "or send a LinkedIn message" opens the author's LinkedIn profile

Test scenarios:
- T-WRITE-003a (anywhere, page test): a page of the Book holds no `data-report-mistake`; on a fixture course with a lesson the Book does not cover, the lesson builds "Addition: <topic>, how it fails".

### R-WRITE-004 The email address is kept from address collectors

Why: a published email address draws spam, and most collectors read a page's HTML without running its script.

Source: the author, 2026-11-29 ("I worry about spam."); the author, 2026-11-30 (the address is the author's public email, and the LinkedIn profile is the author's own; Q-ISVARA-7); DESIGN-11.

- Given the email address iwan.ang@gmail.com, the author's public email, set as a setting of the deployment, and the LinkedIn profile https://www.linkedin.com/in/e1ang/ (the author's profile, already in the team page)
- When a page is built
- Then no page's HTML, sitemap, `llms.txt` or MCP answer holds the email address, whole or as a `mailto:` link
- And the address is in no HTML the server sends; the page's script may hold it and opens the `mailto:` link only when the visitor clicks an email button (a collector that runs scripts is outside the reason above)
- And the site's source holds the address only as that setting's value, so it can be replaced by changing one setting when spam grows

Test scenarios:
- T-WRITE-004a (anywhere, page test on a build with a fixture address): the built HTML of every page in the sitemap, `llms.txt` and `robots.txt` holds neither the fixture address nor `mailto:`; the answers of the MCP server's `isvara://index` resource, its tool list and its `ops_score` tool hold neither either (no model call); clicking the email button on `/team` opens a `mailto:` link with the fixture address.

### R-WRITE-005 Credit is given on request, and a reader's question reaches the site only as reviewed knowledge

Why: public credit tied to a real profile builds the community and keeps it civil, and only reviewed knowledge reaches readers, so a sender's own words never do.

Source: DESIGN-11; the author, 2026-11-28 ("LinkedIn is much more civil"; the author reviews before anything is shown).

- Given a message the author accepts
- When the author takes it into the knowledge
- Then the author corrects the Word book, and agent-e2 when the knowledge is affected; its content reaches the site only through the next edition of the Book
- And when the sender asked for credit, the page it changed shows "With thanks to" with the name they gave, linked to their profile, and that week's What's New entry names them
- And a question is listed in What's New as "Asked by a reader", reworded, with a link to the section of the Book that answers it, or to Agent E2's knowledge file where the Book has none
- And the weekly post (R-SITE-003) tags a sender only when they asked to be tagged
- And the sender's own words and images are shown on no page

Test scenarios:
- T-WRITE-005a (anywhere, page test on a preview built with a fixture week): a fixture correction with credit shows "With thanks to" on its page of the Book and in What's New; one without credit shows "a reader"; the fixture question's original text appears on no page of the sitemap.
