# Visitor experience of the rebuilt isvara.io

What a visitor sees and does on the rebuilt isvara.io in release 1.0: who comes and why, how a first visit and a return differ, the addresses a visitor can keep, the header and menu, a wireframe of each page, and the journeys a visitor takes through them. The look is set by [design-directions.md](design-directions.md), which replaces the Signal design at the author's request (SCOPE-8 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)); this document fixes the layout, the order of what each page shows, the menus and the flows. The features come from the workspace's [isvara plan](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-plan.md) and its [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md); the requirements of each page are in [`requirements/`](../requirements), and the journeys are tested by [journeys.md](../requirements/journeys.md). IDs are explained in the workspace's [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md).

Claude owns this design (the workspace's [roles-and-order-of-work.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/method/roles-and-order-of-work.md)). The wireframes are rough on purpose: grey boxes on the real screen grid, so what lines up with what is fixed, and never colours, fonts or exact text, which the look and the writing rules set. Each is drawn by [build/website/scripts/draw-wireframes.mjs](../build/website/scripts/draw-wireframes.mjs) from one list of parts, and the same list is written as text under each image, so a reviewer and the model read the same parts. A page test checks each wireframe's parts and their order; a journey test walks each journey on the Vercel preview.

## Philosophy, strategy and plan

The author, 2026-11-29, reviewing the whole experience: "A VMware Admin comes to the site to solve his problem." The full message is in the workspace's [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md).

### Philosophy

- A visitor comes with a problem. They search, they ask, or they read, in that order of time spent: a search takes seconds, Ask a minute, reading as long as they have.
- Read is the main content: the Book. It takes most of the screen. It is one coherent guide, the Word book made for the screen, never a collection of separate articles (the author, 2026-11-29). It is read in its own order, as the SP5 framework in its order, or entered from an object, a technology or an operation, each branching to the other two ([the Book's page](#the-book-the-framework-and-three-starts)). Every way opens the same pages, and each page links to every page it names, so no reader has to follow one path. It shows no Level 100 to 400 labels: the levels check Agent E2's knowledge. It replaces the old Guide, which offered the book only in its order. Its text is the Word book's own (the author, 2026-11-29); its structure, with the courses, is in [book-structure.md](../requirements/book-structure.md), for the author's review. The sidebar and the panel that lists the Book number its chapters and sections as the Word books do ([book-numbering.md](../requirements/book-numbering.md)).
- The visitor does not know what else is there. The home page shows the two demos and the big picture once, beside the reading.
- A weekly reason to come back: the quote of the week makes the visitor think, and the quiz of the week is fun ([design-directions.md](design-directions.md), section The rhythm of a visit).
- The look is the correction direction: a reference-book page that opens with the answer ([design-directions.md](design-directions.md)).

### Strategy

- **First, the three ways to solve a problem:** search (results include figures), Ask Agent E2, Read.
- **Second, what the visitor does not know:** Demo PCM, Demo Your own vCenter, and the big picture: the six parts and how they fit (`/concept`).
- **Third, a reason to return each week:** the quote of the week, with a page of detail; the quiz of the week, with a score to share.
- **Fourth, what the visitor takes away:** Downloads, the book and its files (in the menu and the footer, not a box on the home page); Spec-driven Development, the tutorial on spec-driven development, which also shows how the site's technical parts work together; Team.
- **Kept, below the first screen and in the menus:** Practice (the mastery map with its quiz rounds, the quiz of the week, the 2am game), Tools (the calculators and the health check), What's New, Write to us, MCP. They serve readers who come back; none competes with the three ways.

### Plan

| Part | What it does | Milestone | The author's note, 2026-11-29 |
|---|---|---|---|
| Search | One box over the Book, tools, tutorial and applications (R-CONTENT-013, R-SEARCH-001 to R-SEARCH-012) | M4 | "Can it return image": yes, figures are results |
| Ask | Agent E2 answers, with sources (R-ASK-001) | M5 | Agent E2 |
| Read | The Book, in its order, as the SP5 framework, or from three starts (R-CONTENT-009) | M4 | The main content, read as one book |
| Demo PCM | A link to PCM's public demo (R-SITE-011) | M3.5 | Shown on the home page |
| Demo Your own vCenter | A rebuilt vCenter on sample data (R-VCENTER-001) | M9 | Shown on the home page |
| The big picture | The six parts and how they fit (R-CONTENT-023) | M4 | Shown on the home page |
| Quote of the week | A line to think over; a page of detail (R-SITE-012) | M6 | Text, infographics, links |
| Quiz of the week | Five questions, a score to share (R-PRACTICE-008) | M6 | Fun |
| Downloads | The book and its files (R-SITE-005) | M4 | Kept |
| Spec-driven Development | The tutorial, with "How Isvara works" (R-CONTENT-022, R-CONTENT-030); in the footer only | M3.6 | Kept |
| Team (before: About us) | `/team`, as it is today; in the footer only | M7 | "Keep the current one" |
| Health check | The RVTools health check, as it is today | After 1.0 | Outdated; left as it is, changed later |
| 2am game | The game, as it is today (R-PRACTICE-007 after 1.0) | After 1.0 | Outdated; left as it is, changed later |
| Guest book, stories by email | Ideas for after release 1.0 ([design-directions.md](design-directions.md), section Ideas kept for later) | After 1.0 | Later |

- **Name of the menu entry:** Read. Its page keeps the address `/learn`, because `/read/…` are the old book pages' addresses, which redirect.
- **Write to us:** every message comes by email or a LinkedIn message: feedback, corrections, additions, questions, compliments and stories (the author, 2026-11-29). The site has no Contribute page, no queue and no form for it (R-WRITE-001). Surveys are LinkedIn polls.

## Visitors and why they come

The visitors are those of the brief's Users table, and the reasons are the plan's four return reasons (SCOPE-9): learning, an expert to ask, tools, and knowing what changed. Each comes once from a search, a post or a link, and comes back only if the first visit gave them a reason to.

| Visitor | First visit: arrives at, and wants | Return visit: comes back to, and wants | Journey |
|---|---|---|---|
| Administrator or architect learning the field | A page of the Book, from a search: one answer, then the next read | A bookmarked course: the next lesson | J1, J2 |
| VMware administrator with a live problem | `/ask`: an answer about their screenshot, with sources | `/ask`: the kept thread, or a new question | J3 |
| Weekly reader | The home page, from the author's post: what this site is | What's New, opened from the menu (R-SITE-024 waits) | J4 |
| Learner testing themselves | The quiz of the week, from a share card: answer it at once | Practice or the mastery map: the topics not yet proven | J5 |
| vCommunity member | A page with a mistake: send a correction | "With thanks to" on the page they corrected | J6 |
| CIO or another leader | The home page: the answer and one correction, in three minutes | The quote of the week; the page for leaders, sent to the team | J8 |
| Administrator with an RVTools export or a capacity question | A tool, from a search: a result and its sources | A bookmarked tool, with their inputs in the address | J7 |

## First visit and return

isvara.io has no accounts and no forms that ask for an address (R-WRITE-001), so a visit is told from a return by the visitor's own browser, never by the server (R-SITE-009).

- **How a return is known:** the first page a browser opens writes one value to its local storage, `iops:lastVisit`, the date of that visit. On the next visit, a page that finds the value treats the visitor as returning, shows what is new since that date, and then writes today's date. A browser with no value is a first visit.
- **What stays in the browser:** the date of the last visit, the last page of the Book read and its section, the Ask thread, the quiz progress and the mastery map. Nothing of these goes to the server: no cookie, no identifier, no fingerprint. The site counts page views for the admin page only, shows no count to visitors, and stores no visitor.
- **The trade-off:** the same person on a second browser or a private window is a first visitor there, and clearing the browser's data forgets them. That is accepted: an account or a cookie would know more, but asks for an address or a consent banner the site does not want, and a first visitor loses nothing, since every page works on a first visit.
- **Same address, same page:** the server sends the home page the same way to everyone, so search engines, the cache and a shared link see one page; the browser then adds the first-visit or the return parts. A page never hides its main content until the browser has read its storage.
- **The first visit:** the home page shows no welcome box (the author, 2026-12-23); the hero, the Search and Ask boxes already say what the site is. Ask shows four sample questions answered at once from a cache. They do not show again once the visitor has used them.
- **A return:** the home page shows "Continue reading" with the last page at its section. Ask reopens the kept thread. The box "Since your last visit", with the titles of the newest changes since that date, waits until after release 1.0 (R-SITE-024).

## Addresses to bookmark

Every page a visitor may want again has an address of its own that keeps working, so a bookmark, a shared link and a search result all open the same page (R-SITE-010).

| To come back to | Address | Kept for good |
|---|---|---|
| A page of the Book, at a section | `/read/<book>/<page>#<section>` | Today's addresses, kept; a chapter that an edition moves redirects |
| A technical note | `/read/notes/<note>` | One per note |
| A course | `/learn/<topic>` | One per topic |
| A point of the grid | `/learn/<topic>/<topic>[/<topic>]`, the route taken, for example `/learn/cpu/vm/performance`, with the canonical address `/learn/vm/cpu/performance` | One page per point, whatever the route; its canonical link names the one address |
| A week of What's New | `/whats-new/<year>-w<week>`, for example `/whats-new/2026-w48` | One address per week, never reused |
| A tool with its inputs | `/tools/<tool>?…`, the inputs in the address | Opening it shows the same result |
| A health check result from VCF Operations | `/health-check#live=…`, the link the MCP server returns | The data stays in the fragment and never reaches the server |
| The quiz of the week, the quiz, the 2am game | `/practice/week`, `/practice/quiz`, `/2am` | Fixed |
| Ask | `/ask` | The thread itself stays in the browser, so it is not shared by a link |

- An address that stops being true redirects with a 308 to the page that covers it (R-CONTENT-015); none answers 404. A chapter the Book leaves out, such as Automation, redirects to its Part's opening page, which names it and the download.
- A page in the browser's back history shows the state it had: a filter, an input or a tab lives in the address, never only in memory.

## Site map

The list of every page, with who it is for, its milestone and whether it exists, is [site-map.md](../requirements/site-map.md). It is the one place that lists pages; this document draws them and their menus and journeys. A page added, moved or removed changes its row there in the same pull request (R-SITE-015).

## Entry pages

The pages a visitor is meant to arrive on, by where they come from. These are the design: the site is built so that each source lands on the page listed, and that page leads on by itself (answer to Q-ISVARA-2).

| Comes from | Lands on | The page must |
|---|---|---|
| A search engine | A page of the Book, a course or a tool | Answer the search, then lead to the next read |
| The author's weekly post | What's New, this week's entry | List the week's changes, each a link |
| A share card | The quiz of the week or a quiz round | Let the visitor answer at once |
| A link to Ask in the author's posts or slides | `/ask` | Take a question with no other step |
| A typed address or a bookmark | The home page | Offer Ask, search, the paths and this week |

On a phone, a share card opens the invitation, whose Copy link and Share let the visitor send it to a desktop.

- A page of the Book is the main door: search engines are the first measure of GOAL-6, and every chapter is one.
- Every entry page works on a first visit: no sign-in, no tour, no step before its content.


## On a phone

isvara.io is built for the desktop (PRINCIPLE-8). Below 768 pixels a page offers only what suits a small screen. Every other page shows one card that invites the visitor to the desktop. No desktop layout is squeezed down.

| On a phone | What it holds |
|---|---|
| Home | The Ask box, search, this week, the invitation |
| A page of the Book | The section in one column; its lower headings folded in the list above it |
| The whole concept | One column; each drawing scaled to the screen |
| Tutorial chapter | One column; the contents list opens from the top; previous and next at the end |
| A course and `/learn` | The ways in as a list; a course's lessons in order |
| Ask | A typed question and a photo; no CSV file |
| What's New and search | As on the desktop, in one column |
| Advanced troubleshooting | The boxes in one column; a tap opens a box in place (R-TOOL-010) |

Built for the desktop, shown on a phone as the invitation: the lessons of a course, the tools other than Advanced troubleshooting and the health check, the quiz and its rounds, the mastery map, the 2am game, the manual and the downloads.


<!-- wireframe phone-home: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Home on a phone, phone](wireframes/phone-home.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Search · Menu
2. **Ask box** (columns 1 to 4 of 4, to use): A typed question or a photo
3. **Search** (columns 1 to 4 of 4, to use)
4. **This week** (columns 1 to 4 of 4): The three newest titles
5. **The invitation** (columns 1 to 4 of 4): Tools, Practice and the health check; are built for a desktop screen; Copy link · Share

</details>
<!-- end wireframe phone-home -->

<!-- wireframe phone-invitation: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![A desktop page opened on a phone, phone](wireframes/phone-invitation.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Search · Menu
2. **What the page does** (columns 1 to 4 of 4): The capacity planner is built; for a desktop screen. It sizes; a cluster and cites each number.
3. **Screenshot of the tool** (columns 1 to 4 of 4)
4. **Copy link** (columns 1 to 2 of 4, to use)
5. **Share** (columns 3 to 4 of 4, to use)
6. **On this phone** (columns 1 to 4 of 4): Read the Book · Ask

</details>
<!-- end wireframe phone-invitation -->

- The phone menu: Learn, Ask, What's New, then "Best on a desktop": Tools, Practice, Write to us, Manual, Downloads. The tutorial chapters read on a phone (R-CONTENT-022), so "Spec-driven Development" sits with the phone set.
- "Share" opens the phone's own share sheet, so a visitor can send the link to their desktop; isvara.io asks for no address (R-WRITE-001).


## Header, menu and footer

The header is the top band of every desktop wireframe below.

- **Desktop, 1,300 pixels and wider:** isvara, then Read, Ask, Applications, Practice, Tools and Downloads, then Search (⌘K) and the theme switch. Read opens the three paths at `/learn`; Applications opens `/applications` (R-SITE-021) and lists PCM and, from the day its hosted copy is live, Your own vCenter (R-VCENTER-013).
- **768 to 1,300 pixels:** isvara, Search and Menu. The menu holds Read, Ask, Applications, Practice, Tools and Downloads, then What's New, Write to us, Manual, The whole concept, Try the PCM demo and MCP, then the theme switch.
- **Below 768 pixels:** the phone menu of section On a phone.
- **Footer, on every page:** Downloads · Manual · Spec-driven Development · Write to us · Team. The author, 2026-12-06, asked for these five and no more, so no link repeats the header's. "How Isvara works" is a section of the Spec-driven Development contents page, no longer a footer button.
- The header holds the three ways a visitor solves a problem (search, Ask, Read), then what they may not know is there (R-SITE-001). Every entry is a link.
- ⌘K opens search from any page; ⌘I and the header's Ask entry open Ask from any page, naming the page of the Book when the visitor is on one (R-ASK-005). No Ask button floats over a page (R-SITE-022).


## Pages

Each desktop wireframe is a 1,440 by 900 pixel screen on a 12-column grid; each phone wireframe is 390 pixels wide on 4 columns. A dashed box shows only in the case its title names; a darker box is something the visitor uses.

### Home

The home page is one address for everyone. A first visit and a return differ only in the dashed parts (section First visit and return).

<!-- wireframe home-first-visit: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Home, first visit, desktop](wireframes/home-first-visit.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title on one line** (columns 1 to 12 of 12): Private Cloud Management
3. **Main text (the text is in requirements/pages/home.md)** (columns 1 to 7 of 12): Best practices for running a VMware-based private cloud for enterprises. This site offers tools, applications and an AI agent …
4. **The Big Picture (second column, at the height of the main text)** (columns 8 to 12 of 12): One drawing: The Book · The AI Brain · The Site · The Data · The Demo · The Workshop, last, at the right end; the drawing is wider than tall; One link to the whole concept
5. **Search and Ask, each across the full width** (columns 1 to 12 of 12, to use): Search box: the Book, figures, metrics, misreadings; Ask box: "Ask Agent E2 about your environment"  [Ask]
6. **Application card: Private Cloud Manager (half the width)** (columns 1 to 6 of 12): The KPIs of a lab, explained by Agent E2; One link as a whole; a small screenshot of the real application on the right, the text beside it
7. **Application card: Your own vCenter (half the width, once its hosted copy is live)** (columns 7 to 12 of 12): A rebuilt vCenter, sample data; One link as a whole; a small screenshot of the real application on the right, the text beside it
8. **Tools: Capacity planner card (desktop only), inside the large Tools section** (columns 1 to 5 of 12): Heading "Tools" at the top of the section, no small label; A picture of the tool, a name and one line; The whole card is one link
9. **Tools: TCO calculator card (desktop only)** (columns 6 to 10 of 12): A picture of the tool, a name and one line; The whole card is one link
10. **Tools: "More tools" card, half the width (desktop only)** (columns 11 to 12 of 12): A picture, says there are more tools; The whole card is one link to /tools
11. **Quote of the week (half the width, as high as the quiz)** (columns 1 to 6 of 12, to use): One quote: the common belief, in red; Correction block: "The above is wrong. Reason is …", two to three sentences, no label; Click: the detail; CIO brief: the eleven corrections on one page
12. **Test your skills: quiz of the week (half the width, as high as the quote)** (columns 7 to 12 of 12, to use): Five questions for the week; A score to share
13. **The Book** (columns 1 to 12 of 12): Left, wide: The SP5 Framework · By Objects: Guest OS · VM · ESXi · Cluster · Datastore; By Technologies: CPU · Memory · Storage · Network · By Operations: Performance · Capacity · Availability · Configuration; Right, narrow: Read as a book (a link): Executive Summary · Part 1 · Part 2 · Part 3 · Part 4
14. **Spec-driven Development (full width)** (columns 1 to 12 of 12): Tutorial on building; with an AI agent; Diagram: Set up, State the need, Specify, Build, Test, Correct; The whole box is one link
15. **Build Your AI (full width, desktop only)** (columns 1 to 12 of 12): Label, title and two sentences; Diagram: Find, Recall, Shape, Share; The whole box is one link to /build-your-ai

</details>
<!-- end wireframe home-first-visit -->

<!-- wireframe home-return: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Home, return visit, desktop](wireframes/home-return.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title on one line** (columns 1 to 12 of 12): Private Cloud Management
3. **Main text** (columns 1 to 7 of 12): Best practices for running a VMware-based private cloud for enterprises. …
4. **The Big Picture (second column, at the height of the main text)** (columns 8 to 12 of 12): One drawing of six names, one link to the whole concept
5. **Search and Ask, each across the full width** (columns 1 to 12 of 12, to use): Search box  ·  Ask box, with "Continue your last thread" when one is kept
6. **Application card: Private Cloud Manager (half the width)** (columns 1 to 6 of 12): One link as a whole; a small screenshot of the real application on the right, the text beside it
7. **Application card: Your own vCenter (half the width, once its hosted copy is live)** (columns 7 to 12 of 12): One link as a whole; a small screenshot of the real application on the right, the text beside it
8. **Tools: Capacity planner card (desktop only), inside the large Tools section** (columns 1 to 5 of 12): Heading "Tools" at the top of the section, no small label; A picture of the tool, a name and one line; The whole card is one link
9. **Tools: TCO calculator card (desktop only)** (columns 6 to 10 of 12): A picture of the tool, a name and one line; The whole card is one link
10. **Tools: "More tools" card, half the width (desktop only)** (columns 11 to 12 of 12): A picture, says there are more tools; The whole card is one link to /tools
11. **Quote of the week (half the width, as high as the quiz)** (columns 1 to 6 of 12, to use): One quote: the common belief, in red; Correction block: "The above is wrong. Reason is …", two to three sentences, no label; Click: the detail; CIO brief: the eleven corrections on one page
12. **Test your skills: quiz of the week (half the width, as high as the quote)** (columns 7 to 12 of 12, to use): Five questions for the week; Your last score
13. **Continue reading (return visit only)** (columns 1 to 12 of 12, only in that case): The last page of the Book read, at its section
14. **The Book** (columns 1 to 12 of 12): The SP5 Framework · By Objects · By Technologies · By Operations · Read as a book (right)
15. **Spec-driven Development (full width)** (columns 1 to 12 of 12): The tutorial; Diagram: Set up, State the need, Specify, Build, Test, Correct; The whole box is one link
16. **Build Your AI (full width, desktop only)** (columns 1 to 12 of 12): Label, title and two sentences; Diagram: Find, Recall, Shape, Share; The whole box is one link to /build-your-ai

</details>
<!-- end wireframe home-return -->

### The Book: the framework and three starts

<!-- wireframe learn: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![The Book: the framework and three starts, desktop](wireframes/learn.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title and trail** (columns 1 to 12 of 12): The Book · in its order, the SP5 framework, or from three starts that branch into each other
3. **The SP5 framework, in order** (columns 1 to 3 of 12): Executive Summary; Strategy, SLA, SP5 framework; Value management; Proactive operations, roles; SDDC vs IaaS, Epilogue
4. **Start from an object** (columns 4 to 6 of 12): Guest OS; VM; ESXi; Cluster; Datastore
5. **Start from a technology** (columns 7 to 9 of 12): CPU; Memory; Storage; Network
6. **Start from an operation** (columns 10 to 12 of 12): Performance; Capacity; Availability; Configuration
7. **Read first, and the tools** (columns 1 to 12 of 12): The World of Metrics · VM, it is not what you think  ·  Dashboards · Reports · Logs · esxtop
8. **One book** (columns 1 to 12 of 12): Every route opens the same pages; each page links to the pages it names; In the Book's own order: Executive Summary, Parts 1 to 4, then the technical notes

</details>
<!-- end wireframe learn -->

### A course

<!-- wireframe topic: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![A course: CPU, desktop](wireframes/topic.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Trail and title** (columns 1 to 9 of 12): The Book / Technology / CPU
3. **Ask about CPU** (columns 10 to 12 of 12, to use): Opens Ask about the topic
4. **Branch to** (columns 1 to 12 of 12, to use): An object: Guest OS · VM · ESXi · Cluster · Datastore   An operation: Performance · Capacity …; Lessons: each with its group names and technical notes as links into the lesson
5. **How CPU works in a virtual world** (columns 1 to 12 of 12): You will be able to: tell the Guest OS CPU from the VM and the host; Part 3, CPU: Architecture  ·  Technical note: NUMA →
6. **How CPU is measured, at each layer** (columns 1 to 12 of 12): You will be able to: read contention, wait and consumption counters; Part 3, CPU: VM, ESXi  ·  MS Windows: CPU  ·  esxtop →
7. **How CPU performance is managed** (columns 1 to 12 of 12): You will be able to: set and score a CPU promise per class of service; Part 1, Performance Management  ·  Part 3, Consumer Objects, Provider Objects →
8. **How CPU capacity is managed** (columns 1 to 12 of 12): You will be able to: rightsize a VM and size a cluster; Part 1, Capacity Management  ·  Part 3, Capacity  ·  Technical notes: VM CPU sizing, NUMA →
9. **When CPU goes wrong** (columns 1 to 12 of 12): Part 3: Performance Troubleshooting, Imbalance →; No walk-through from symptom to cause yet. Know this area? Write to us →
10. **Check yourself** (columns 1 to 12 of 12): The Book's quizzes · a practice round on CPU

</details>
<!-- end wireframe topic -->

### CIO brief

The page a CIO reads in three minutes ([design-directions.md](design-directions.md), section A CIO's first three minutes). It holds the author's SP5 corrections, each the author's own line with the mistake it corrects struck above it, and nothing to type or test. The struck lines are drafted by Claude and shown once the author has accepted them (CONSTRAINT-11 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)).

<!-- wireframe leaders: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![CIO brief, desktop](wireframes/leaders.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **The answer** (columns 1 to 12 of 12): From reactive to proactive, from alert-driven to insight-driven; The author's SP5 corrections, on one page
3. **The corrections, one row each** (columns 1 to 8 of 12): The mistake, struck through (a method shows none); The author's line, word for word; Read it in the Book →; … eleven rows, the SLA first
4. **To take away** (columns 9 to 12 of 12, to use): Print this page; Send to my team: copy the link; Write to us
5. **Who stands behind it** (columns 9 to 12 of 12): Operationalize Your World: a framework,; workshops and a curriculum for VCF; The author's books; Not an official Broadcom publication
6. **Next** (columns 1 to 12 of 12): This week's quote · The SP5 framework, in order · Ask Agent E2

</details>
<!-- end wireframe leaders -->

### A page of the Book

<!-- wireframe article: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![A page of the Book, desktop](wireframes/article.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Left column: The Guide** (columns 1 to 3 of 12): Parts, chapters and the sections of the open chapter, on one line each; Under the section in view: its lower headings, folded to "Headings in this section" above 8
3. **Title** (columns 4 to 12 of 12): Baseline Profiling, 33 px, 1.5 times the headings below it
4. **The page** (columns 4 to 12 of 12): The section's text, with a link wherever it names another page; Its tables and figures, as in Word; a figure opens full size; Previous and next section; the lesson and next lesson from a course
5. **Footer of the page** (columns 1 to 12 of 12): With thanks to: the senders of accepted corrections; Part 1 Concepts, from the Word book · Downloads

</details>
<!-- end wireframe article -->

- Selecting text shows "Ask about this" (select-to-ask, kept).

### Ask

<!-- wireframe ask: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Ask, desktop](wireframes/ask.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title** (columns 1 to 9 of 12): Ask Agent E2 · Day 2 operations of VCF and vSphere
3. **New thread** (columns 10 to 12 of 12, to use)
4. **About: CPU Ready (opened from a page of the Book)** (columns 1 to 12 of 12, only in that case)
5. **The thread** (columns 1 to 12 of 12): You: Why is this VM slow? [screenshot.png]; Agent E2: Reading the knowledge base · 1 min 20 s; Agent E2: the answer; Sources: [CPU Ready] [Co-stop] · thumbs up, thumbs down; Agent E2 asks: can you add the 7-day chart?
6. **First visit: four sample questions, answered at once** (columns 1 to 12 of 12, only in that case)
7. **Question box** (columns 1 to 10 of 12, to use): Ask a question…
8. **Send** (columns 11 to 12 of 12, to use)
9. **Files and the privacy box** (columns 1 to 12 of 12, to use): + Screenshot (up to 5 × 5 MB) · + CSV (up to 3 × 2 MB); I removed IP addresses and host names (Send stays off until ticked)
10. **Link under the page** (columns 1 to 12 of 12): How Ask is kept safe (shown once that page is built)

</details>
<!-- end wireframe ask -->

- A Day 0 or Day 1 question gets the short reply and a link to Broadcom's documentation.
- When Ask is closed or the visitor's limit is reached, the page says so and when it reopens.

### Practice

<!-- wireframe practice: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Practice, desktop](wireframes/practice.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title** (columns 1 to 12 of 12): Practice · quizzes and a game on private cloud operations
3. **Mastery map** (columns 1 to 4 of 12, to use): Paths × lenses; pick a cell to play up to 10 questions; Open
4. **Quiz of the week** (columns 5 to 8 of 12, to use): Five questions for the week; Play
5. **2am game** (columns 9 to 12 of 12, to use): Three incidents; Play

</details>
<!-- end wireframe practice -->

- A quiz round: question 3 of 10, the options of the question as in Agent E2 (tick all that apply), Check. A wrong answer shows the correct option, why, and a link to the section that explains it. The end shows the score, "you beat 78% of visitors on this round", a share card, and the mastery map updated.

### Tools

- `/tools` lists the tools in three groups. Plan and prove: Capacity planner (first), TCO calculator, Failover capacity. Measure and operate: Super metric builder, Dashboard blueprint, RVTools health check. Diagnose: Advanced troubleshooting (the author's talk).
- Every tool page has its inputs on the left and its result on the right; each number cites the section of the Book and catalog row it comes from.

<!-- wireframe tool: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![A tool page, desktop](wireframes/tool.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Trail and title** (columns 1 to 12 of 12): Tools / Capacity planner
3. **Inputs** (columns 1 to 5 of 12, to use): Hosts, cores, memory; Class of service; The values are kept in the address
4. **Result** (columns 6 to 12 of 12): VMs per cluster, headroom, the verdict
5. **Where each number comes from** (columns 6 to 12 of 12): The page and catalog row behind each number; Ask about this result · Copy link · PDF

</details>
<!-- end wireframe tool -->

The Advanced troubleshooting page (R-TOOL-010):

<!-- wireframe tool-advanced-troubleshooting: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Advanced troubleshooting, desktop](wireframes/tool-advanced-troubleshooting.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Trail and title** (columns 1 to 12 of 12): Tools / Advanced Troubleshooting; Click a box to read more
3. **The premise box** (columns 1 to 12 of 12, to use): Click to open the detail in place
4. **Region 01, the incident: one box** (columns 1 to 4 of 12, to use): Click to open
5. **Region 02, availability: two boxes** (columns 1 to 4 of 12, to use): Each with its link to the Book
6. **Region 03, performance: nine boxes** (columns 5 to 8 of 12, to use): Three to a row
7. **Region 04, the operating model: two boxes** (columns 9 to 12 of 12, to use): A box opens one at a time
8. **The four regions in short, and the link to ask** (columns 1 to 12 of 12): No frame, no Present button, no timer, no bottom menu

</details>
<!-- end wireframe tool-advanced-troubleshooting -->

- The TCO calculator at `/tools/tco-calculator` follows the author's one workbook, as a flow. A map of six steps stays at the top, and one step shows at a time. Each step reads from the one before it, with no "Takes from" or "Gives" line. Every number shows its formula with the values filled in.

<!-- wireframe tool-flow: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![The TCO calculator, a flow of six steps, desktop](wireframes/tool-flow.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Trail and title** (columns 1 to 12 of 12): Tools / TCO calculator
3. **The map** (columns 1 to 12 of 12): Public price → Host → VMs per host → Budget of a host → Cost and price of a VM → Saving; Each box shows its headline number and opens its step
4. **Step 1, What the public cloud charges** (columns 1 to 12 of 12, to use): Price of the reference VM at three providers · extras · service plan · standard VM
5. **Steps 2 and 3, One host and the VMs on it** (columns 1 to 12 of 12, to use): Cores, memory, tiering, HA, buffer · overcommit
6. **Steps 4 and 5, Budget and price** (columns 1 to 12 of 12, to use): Years, discount, licence, server, network, admin, support, facility; Each number shows its formula with the values filled in, and a drawing that follows the numbers
7. **Step 6, What you save** (columns 1 to 12 of 12, to use): Number of VMs · hosts, public and private cost, the saving a year; Last update of the cloud prices and the next one
8. **Exports** (columns 1 to 12 of 12): Ask about this result · Copy as Markdown · Print report · Reset to the defaults

</details>
<!-- end wireframe tool-flow -->

The Spec-driven Development contents page (R-CONTENT-022, R-CONTENT-030):

<!-- wireframe how-its-built: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Spec-driven Development contents, desktop](wireframes/how-its-built.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Read · Ask · Applications · Practice · Tools · Downloads · Search ⌘K · theme
2. **Title and introduction** (columns 1 to 12 of 12): Spec-driven Development; One line on what it is, a short paragraph · Start with step 1
3. **Six step cards, with no sidebar** (columns 1 to 12 of 12, to use): Once, at the start: Set up the agent · Say what you need; Again for each piece of work: Write the specification · Build one slice · Test before the merge · Correct and repeat; Each card: number, small drawing, one sentence, links to its chapters; More to read: one line of links
4. **How Isvara works: heading and one sentence** (columns 1 to 12 of 12): Replaces Powered by. Two pictures; open a box to read more
5. **Picture 1, from files to a running site** (columns 1 to 12 of 12): Key of the four system colours; Written: The Book, as above · Agent E2 knowledge · The specification; Built and checked: The pinned copies · The site code · Checks · Hosting; Straight lines in rounded corners, with an arrowhead and a shaft
6. **Picture 2, what runs when a visitor arrives** (columns 1 to 12 of 12): Key of the four system colours; Where it runs: Hosting · Served and used: Reading, Tools, MCP server, Ask guard; Kept and answered: Stores · Agent E2 answers · Agent E2 knowledge
7. **The same, as text (closed)** (columns 1 to 12 of 12, to use): Every box and every arrow as plain text
8. **Built with** (columns 1 to 12 of 12): Next.js · React · Vercel · Upstash Redis · GitHub · SheetJS · Model Context Protocol SDK: owner, use, licence

</details>
<!-- end wireframe how-its-built -->

On a phone, the page stacks the bands:

<!-- wireframe phone-how-its-built: generated by build/website/scripts/draw-wireframes.mjs, do not edit -->
![Spec-driven Development contents on a phone, phone](wireframes/phone-how-its-built.svg)

<details><summary>The parts, top to bottom</summary>

1. **Header** (full width): isvara · Search · Menu
2. **Title and introduction** (columns 1 to 4 of 4): Spec-driven Development
3. **Six step cards in one column** (columns 1 to 4 of 4, to use): Each links to its page and its chapters
4. **How Isvara works** (columns 1 to 4 of 4): Open a box to read more
5. **Picture 1: bands Written and Built and checked, boxes full width** (columns 1 to 4 of 4, to use): Key of colours; arrow down between bands
6. **Picture 2: bands Served and used and Kept and answered** (columns 1 to 4 of 4, to use): Key of colours; arrow down between bands
7. **The same, as text, and Built with** (columns 1 to 4 of 4, to use): No lines on a phone

</details>
<!-- end wireframe phone-how-its-built -->

### The smaller pages

```text
/how-its-built  The tutorial: a contents list of the chapters in order, then one chapter per page,
             with previous and next at its end. Text, images and templates stay on the site.
/whats-new   One entry per week, newest first: added, changed, corrected (marked), site changes,
             and questions "Asked by a reader". Each title links to its page.
/team#write-to-us  Write to us: the six kinds with their subject lines (Feedback, Correction,
             Addition, Question, Compliment, Story), [Email] [LinkedIn message], and two sentences:
             remove customer names, host names and IP addresses; credit only if you ask.
             No form. The address is put together by the browser on click (R-WRITE-004).
/manual      Build your own private cloud on premises: Basic Deployment (just the pak) and Full
             Deployment (Gitea, a Linux VM, a local model), numbered steps with a check for each.
/download    The books, the spreadsheets, the diagrams and the sample reports, each with its date.
```


## Journeys

Each journey is a path through the pages above, tested end to end by [journeys.md](../requirements/journeys.md): J1 by R-JOURNEY-001, and so on to J7 by R-JOURNEY-007, then J8 by R-JOURNEY-009. A journey that starts at the home page is first tested from its own first page, and from the home page once M7 builds it (R-JOURNEY-008).

```text
J1 First visit from a search
   a page of the Book (from a search engine) > Next > a course the page belongs to
   ends on: the course, with its lessons in order
J2 Learning a topic
   home > a path > a course > narrowed by a second path > lesson 1 > "Next lesson"
   ends on: two lessons of the same course, in order
J3 A live problem
   home > question in the Ask box > screenshot attached > box ticked > stage and time shown > answer > a source
   ends on: the source, in the Book or as a knowledge file
J4 What changed
   home > "This week" > What's New > a corrected page
   ends on: What's New, showing the correction with its date and a link to the page
J5 Testing myself
   home > Practice > a quiz round on CPU > a wrong answer's link
   ends on: the section that explains it, and the mastery map updated
J6 Correcting a page
   a page of the Book > footer "Write to us" > the visitor's own mail program
   ends on: the email sent by the visitor, with nothing stored by the site
J7 A capacity question
   Tools > Capacity planner > a cluster entered > the result > its citation
   ends on: the cited section of the Book
J8 A leader's three minutes
   home > the quote of the week > the quote's page > CIO brief > print, or copy the link for the team
   ends on: the page for leaders, with every correction one click from its page of the Book
```


## Design choices

- **The header carries the four return reasons and Practice.** Why: a visitor returns for learning, an expert, tools and what changed (SCOPE-9), and Practice is the way back for learners. Rejected: one entry per feature, as today's header has seven, because the menu then lists features and the reasons disappear among them; a single "Explore" entry, because it hides the reasons. Serves: R-SITE-001, GOAL-6.
- **The home page asks and searches first, and the three paths come next.** Why: the visitor with a live problem (J3) and the visitor with one question (J1) want the shortest way to an answer; the learner (J2) is one click lower. Rejected: the paths first and Ask below them, because the visitor with a problem then has to scroll. Serves: R-SITE-002, J1, J3.
- **A topic is a course of six lessons in teaching order: how it works, how it is measured, how its performance is managed, how its capacity is managed, when it goes wrong, check yourself.** Why: the Book needs proper training material; the four lenses give the order, with the lens of management taken as performance and capacity, and a lesson the Book lacks shows as a gap. Rejected: four lens columns of pages side by side, because they read as a catalogue with no order to follow. Serves: R-CONTENT-010, R-CONTENT-012, J2.
- **A page of the Book has two columns, the list of the Book at the left and the text, and each section has a page and an address of its own. Nothing sits above the title and no third column stands at the right.** Why: a reader shares or keeps one section by its address, and a third column showed the same headings twice and squeezed the text (E1, 2026-12-07, round 10 of the author's input); the next step is the previous and next section under the text, and the download link in the footer of the page (J3). The "Ask about this chapter" card is not drawn until E1 decides. E1 removed the trail, "Report a mistake", the courses, the diagrams and the dates above the title (E1, 2026-12-07, round 10 of the author's input). Rejected: a right column of the headings of the page, because the left list holds them; one long page per chapter with anchors, because a section then has no address that can be sent. Serves: R-CONTENT-006, R-CONTENT-031, R-ASK-005, J1.
- **Ask keeps one thread across pages, as AskIO does today.** Why: a visitor moves between pages while asking. Rejected: a new thread per page, because the context is lost. Serves: R-ASK-001, J3.
- **Practice is one page of four tiles.** Why: one place to find every way to practise (R-PRACTICE-001). Rejected: separate header entries for the quiz and the 2am game, because the header is for return reasons. Serves: R-PRACTICE-001, J5.
- **The Book is one guide: the SP5 framework read in its order, and a technical grid entered from three starts.** Why: the author wrote one coherent book, and a reader keeps its thread when every page sits in the book's order and links to the pages it names; the framework is explained best one way, and a technical reader starts from an object, a technology or an operation and branches to the other two (the author, 2026-11-29). The grid is one map of points, each with one page, and the routes are ways through it, so a point reached six ways is written and indexed once. Rejected: separate articles, one per knowledge file, each standing alone, because the reader loses the book's argument; three separate trees, one per start, because the same point would get six pages that drift apart; a Product path, because the Book is written by object and technology, and the products fold into the objects they hold; Level 100 to 400 labels on pages, because the levels are Agent E2's check of its own knowledge and the Book is read as a whole. Serves: R-CONTENT-009, J1, J2.
- **A leader reaches the corrections from the home page's first screen, through the quote of the week.** Why: a CIO decides in three minutes whether the site is credible and does not read the mechanism of a counter (design-directions.md, section A CIO's first three minutes); the answer and one correction on the first screen, then all eleven on one printable page, give that without typing. Rejected: a header entry, because the header is for the administrator's return reasons and the home page already leads to the page; a separate site or a sign-in for leaders, because the corrections link into the same Book; a quote of the day, because the author's corrections and the 20 quotes from the Book last 20 weeks at one a week and a few weeks at one a day, and a leader does not visit daily. Serves: R-SITE-014, R-JOURNEY-009, GOAL-6.
- **Write to us is in the footer and the compact menu, and the header leaves it out.** A page of the Book no longer carries "Report a mistake" (E1, 2026-12-07, round 10 of the author's input). Why: the footer is on every page, and a correction names its page in the visitor's own words (J6). Rejected: a header entry, because the header is for return reasons; a Contribute page with a form and a private queue, because the author expects few messages and a form is what bots attack. Serves: R-WRITE-001, R-WRITE-003, J6.
- **A phone shows an invitation in place of a desktop page.** Why: the author asked for the desktop to be the product and the phone to invite visitors to it (PRINCIPLE-8); a calculator or the quiz squeezed into 375 pixels teaches less than a card that says what waits on the desktop. Rejected: a responsive layout of every page, because it puts the same features on a screen where they do not work; hiding the desktop pages from the phone, because a shared link would then lead nowhere. Serves: R-SITE-008, R-CONTENT-019.
- **The entry pages are chosen by where a visitor comes from.** Why: each source brings a visitor with a different first need, and the page they land on must meet it alone (Q-ISVARA-2). Rejected: sending every visitor to the home page, because a search result that opens a home page loses the reader. Serves: R-JOURNEY-001, R-JOURNEY-004, R-JOURNEY-005, GOAL-6.
- **The wireframes are drawn from one list of parts.** Why: a reviewer judges a layout by what lines up with what, which text art cannot show, and the author asked for drawn wireframes (round 6 in the workspace's [author input](https://github.com/e1-rahabok/private-cloud-workspace/tree/main/spec/author-input)). The list in [build/website/scripts/draw-wireframes.mjs](../build/website/scripts/draw-wireframes.mjs) places each part on the real screen grid, draws the SVG, and writes the same parts as text under it, and `node build/website/scripts/draw-wireframes.mjs --check` fails in CI when the two differ, so the drawing cannot drift from the text the page tests read. Rejected: text art in the file, because it cannot show alignment and reads as a puzzle; hand-drawn images or a design tool's export, because nothing checks them against the text; high-fidelity mock-ups, because they fix colours and copy that the look and the build decide, and invite surprise when the page differs. Serves: R-SITE-002, R-SITE-008, R-JOURNEY-001 to R-JOURNEY-008.

- **A return is known by the visitor's browser alone.** Why: the site has no accounts and asks for no address, and a first visitor must lose nothing. Rejected: an account, because it asks for an address (R-WRITE-001); a cookie with an identifier, because it needs a consent banner and tracks a person; a server-side guess from the IP address, because it tracks a person and is wrong behind a company proxy. Serves: R-SITE-009, GOAL-6.
- **Every page a visitor may want again has an address that keeps working.** Why: a returning visitor comes back through a bookmark, a link in the weekly post or a search result, and each must open the same page. Rejected: state kept only in the browser's memory, because a bookmark then opens an empty page. Serves: R-SITE-010, R-CONTENT-015.

## Not decided here

- The visual style: [design-directions.md](design-directions.md), which chooses direction 2, the correction. The home page and page wireframes above are redrawn from it after the author's review.
- The texts of each page beyond the labels in the wireframes: written when each page is built, under the writing rules.
