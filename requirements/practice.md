# Requirements: practice on isvara.io

What the quiz rounds, the quiz of the week, the mastery map and the 2am game must do, and how each part is tested. There is one quiz and one set of questions: Agent E2's short Level 4 questions. Written from the Practice section of the [isvara.io plan](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-plan.md) and the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md). Every requirement here belongs to milestone M6 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write.

### R-PRACTICE-001 Practice has one page

Why: one page lets a reader find every way to practise (SCOPE-9).

Source: SCOPE-9 (a quiz with a mastery map, and the 2am game); the author, 2026-12-02 ("Just have 1 set of fun quiz, not 2."); Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for the one page.

- Given the header's Practice entry
- When it opens `/practice`
- Then the page offers the mastery map, the quiz of the week and the 2am game, and no daily question and no separate Quiz card: a round on a topic starts from the link on the topic's row of the mastery map, and a round on a topic and a lens from a cell of the map; no other page offers a round, and the bare address `/practice/quiz` is the round page, which nothing links to (the author, 2026-12-06: "The map can include the quiz content right?")

Test scenarios:
- T-PRACTICE-001a (anywhere, page test): from the home page, Practice opens `/practice` with three links that resolve.

### R-PRACTICE-002 A quiz round is short and drawn from a pool

Why: a short round fits a few minutes, and a pool keeps repeated rounds fresh.

Source: SCOPE-9 (short rounds on one path or crossing, from a pool, so a visitor can come back); Q-WS-111 (the quiz draws from a pool); R-PRACTICE-009 (the pool is Agent E2's short Level 4 questions, so its size is what they give, which Claude reports per topic); the author, 2026-12-02 ("Just have 1 set of fun quiz, not 2."); the author, 2026-12-02 12:06 UTC, tapping "Derive from file" on the decision card: How does a quiz question get its topic and lens? (the topic comes from the question's main knowledge file); Claude's call: 10 questions a play, because the pool is about 36, so a play of 10 gives several different plays and takes a few minutes.

- Given the pool of R-PRACTICE-009, in which each question has one topic, the first three segments of its `main_knowledge` id from the export (R-E2-036), for example `vsphere/technology/cpu`; a topic offers rounds when it holds at least 3 questions; a crossing is a topic and a lens together (R-PRACTICE-004), and a round on a crossing draws from the questions with that topic and that lens, and a crossing with fewer than 3 offers the round of its topic instead
- When a visitor starts a round on it
- Then the round has 10 questions drawn from the pool, or all of them when the topic or crossing holds fewer, each multiple choice as in Agent E2, with at least four options, as in Agent E2, of which the visitor ticks every one that applies, and counted right only when the ticked options are exactly the correct ones
- And each answer shows its reasoning, with links to the Book, as R-PRACTICE-010 and R-PRACTICE-011 set
- And a second round on the same topic avoids the questions of the first while the pool allows
- And a reader sees a topic by its name: the last folder segment of its id in plain words, hyphens as spaces, with a capital letter on the first word and acronyms in capitals (`cpu` is CPU, `resource-pool` is Resource pool); the names already fixed are in the table below, and the quiz data check of T-PRACTICE-002c prints every topic of the real pool so the table is filled from its output

Names of topics (filled from the output of the quiz data check; a name not yet in the table follows the rule above):

| Last segment of the id | Name |
|---|---|
| `cpu` | CPU |
| `memory` | Memory |
| `storage` | Storage |
| `network` | Network |
| `gpu` | GPU |
| `cluster` | Cluster |
| `esxi` | ESXi host |
| `vm` | Virtual machine |
| `datastore` | Datastore |
| `resource-pool` | Resource pool |
| `esxtop` | esxtop |

Test scenarios:
- T-PRACTICE-002a (anywhere, automated by a unit test of the round drawer, to write): with a pool of 20, two rounds hold 20 different questions; with a pool of 12, the second round holds the 2 questions the first left out and 8 repeats; with a pool of 7, a round holds all 7; with a pool of 3, a round has 3 questions; a crossing of one topic and one lens that holds 2 questions offers no round of its own and links to its topic's round; fixture questions with `main_knowledge` ids under `vsphere/technology/cpu/...` and `vsphere/technology/memory/...` land in the topics `vsphere/technology/cpu` and `vsphere/technology/memory`, and a question with no `main_knowledge` is left out of the quiz.
- T-PRACTICE-002c (anywhere, automated by the quiz data check, to write): count the pool's questions per topic, the first three segments of each `main_knowledge` id, and the questions of each topic in each lens; a topic with fewer than 3 questions offers no round, and the check prints the count of every topic and of every topic-and-lens cell, and the topics the name table lacks, for the author; the build does not fail on a small topic.

### R-PRACTICE-009 Quiz questions come from Agent E2's question set

Why: Agent E2 holds 167 reviewed Level 4 questions, so a second set written for the site costs tokens, drifts from the first and adds a review the author has already done (the author, 2026-12-02: "Why did you waste time and token to generate 20 questions when Agent E2 has 300?... Why did you ignore your own document?").

Source: SCOPE-10; the author, 2026-12-02 ("pick Level 400 but short, as human can't read long questions"; the quiz uses Agent E2's Level 4 questions, short ones; no question is written fresh unless the author says so); R-E2-036 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md); the author, 2026-12-02 ("Just have 1 set of fun quiz, not 2."). The benchmark is an AI benchmark with no prize, so publishing its questions needs no protection (the author, 2026-12-02: "Even if VMware Admin knows the answer, he is only cheating himself. There is no prize here."). Claude's calls: the pool is every export question marked short (scenario and question at most 100 words, each option at most 25) that lists a knowledge file and has no attachment (the page shows text only), which is about 36 of the 167 today, counted as R-E2-036 counts; a play draws 10 of them (R-PRACTICE-002).

- Given the quiz pool
- When the site is built
- Then every question in them names the identifier of one short Level 4 question of Agent E2's export, and its scenario, question, options, correct options and explanation equal that question's text word for word
- And a question with a screenshot, chart or table, which the export counts as an attachment, is never in the pool in release 1.0: showing it and the export step that carries its images are after release 1.0 (the author, 2026-12-03: "If yes defer screenshot question to after release 1. Focus on delivering the new isvara site for my manual side by side comparison. I need to see the whole thing first. Details can follow later")
- And a question written for the site, an edited copy of one, an identifier missing from the export, a question that is not short or a question that has an attachment fails the build and is named
- And a question the author wants written fresh comes from the author's word and is marked so in the data file with the date of that word

Test scenarios:
- T-PRACTICE-009a (anywhere, automated by the quiz data check, to write): a fixture question with one attachment fails and names the question; a fixture question with an export identifier and one changed word fails and names the question; a fixture with fresh text fails; a fixture with an unknown identifier fails; a fixture marked as written on the author's word with a date passes; the real pool passes.
- T-PRACTICE-009b (anywhere, automated by the same check): the check prints, for the real pool, the number of questions per topic and the number of Agent E2 questions left out because they are not short, cite no file or have an attachment.

### R-PRACTICE-003 Quiz questions stay true to the knowledge files

Why: a question written from a file that has changed may now be wrong (DESIGN-2).

Source: Q-WS-112 (fingerprints; the build stops when a cited file changes; the author's word of 2026-12-03 drops the model judge; the questions are no longer written from misconception lines but taken from Agent E2: R-PRACTICE-009); DESIGN-2.

- Given each quiz question, with the knowledge files its `knowledge:` list names in Agent E2 and their fingerprints from the export
- When the site is built with a newer export
- Then the build fails when a cited file changed or no longer exists, and names the question and the file
- And the build passes again only after the question has been checked against the new file and its fingerprints updated, and the author approves only the questions that changed (Q-WS-112)
- And no model judge runs in release 1.0: it moves after release 1.0 (the author, 2026-12-03: "Move after release 1. I've been saying this again and again. Why you keep ignoring the spec? Always update the spec."; the workspace's ROADMAP.md, section After release 1.0), and no release 1.0 gate reads it. Meanwhile Agent E2's reviewed questions are the proof that the marked option is right, and the fingerprints are the proof that it is still right by the files

Test scenarios:
- T-PRACTICE-003a (anywhere, automated by the quiz data check, to write): a fixture with a changed fingerprint fails and names the question; a fixture with a missing file fails; a fixture with every cited file unchanged passes.

### R-PRACTICE-010 The reasoning is shown after each answer, and the answer is then locked

Why: the quiz teaches as well as tests, and a locked answer keeps the score honest once the reasoning is seen.

Source: SCOPE-10; answer to Q-WS-56; the author, 2026-12-02 ("Just have 1 set of fun quiz, not 2.").

- Given a quiz question on screen
- When the reader checks the ticked options
- Then the correct options are marked, with why each is correct
- And when a ticked option is wrong, why it is wrong, with a link to the section of the Book that explains it (R-CONTENT-024)
- And the reader's choice can no longer be changed

Test scenarios:
- T-PRACTICE-010a (anywhere, page test, to write): tick a wrong option on question 2 and check; the correct options and both explanations appear; the link opens the Book at that section; ticking another option changes nothing; the result counts question 2 as wrong.
- T-PRACTICE-010b (anywhere, page test, to write): tick exactly the correct options on question 3 and check; it is marked right with its explanation.

### R-PRACTICE-011 The reasoning links to the knowledge it rests on

Why: the reader must be able to check the reasoning against the knowledge it rests on.

Source: SCOPE-8 ("a cited source opens the knowledge file"); answers to Q-WS-45 and Q-WS-I5.

- Given a question's reasoning on screen
- When the reader follows a source link in it
- Then it opens as R-CONTENT-024 sets: the section of the Book that explains it, and beside it the knowledge file itself, with the note that it is written for an AI model (Q-WS-45)
- And every question lists at least one knowledge file

Test scenarios:
- T-PRACTICE-011a (anywhere, automated by the quiz data check, to write): every knowledge file named by a question exists in the export, and every section of the Book it names exists; a fixture that names a missing file fails the build.
- T-PRACTICE-011b (anywhere, page test, to write): after answering question 1, follow its first source link; the section of the Book or the knowledge file it names opens.

### R-PRACTICE-012 Questions test a mechanism and need no calculation

Why: the quiz tests understanding of mechanisms, and arithmetic tests something else.

Source: SCOPE-10 ("test depth of understanding, not calculation"); the author, 2026-12-03: "Why do we need the judge? What is the problem you are trying to solve? Agent E2  questions are proven" and "You already updated the spec that a judge is not needed. That's after release 1.".

- Given the pool of R-PRACTICE-009, which is every short Agent E2 question that cites a file and has no attachment, about 36 today
- When the quiz is built
- Then every question of the pool is published, and no model, QA reading or hand-written list keeps a question out for arithmetic
- And the left-out list the build prints and writes is generated from the free rules of R-PRACTICE-009 only (too long, cites no file, has an attachment), is output only, and is never read back as input
- And the rule "no calculation" of SCOPE-10 is not enforced in release 1.0: it rests on Agent E2's review of its questions; a question found to need a computed value is corrected in Agent E2, which owns it, and the quiz takes the corrected text with the next export

Test scenarios:
- T-PRACTICE-012a (anywhere, automated by the quiz data check, to write): the pool holds every short question of the export that cites a file and has no attachment, and the real pool is the 36 questions of today's export.
- T-PRACTICE-012b (anywhere, automated by the quiz data check, to write): the generated left-out list holds exactly the questions the free rules of R-PRACTICE-009 exclude, each with its reason; deleting the list and building again gives the same pool.

### R-PRACTICE-013 The quiz keeps the site's look

Why: the quiz is part of the site, and readers expect one look.

Source: SCOPE-8 ("same look and feel"); answer to Q-WS-44; PRINCIPLE-8 (the quiz is built for the desktop).

- Given the dark and the light theme, and a desktop screen
- When `/practice/quiz` opens and a question is answered
- Then the page uses the site's design in both themes
- And on a screen 375 pixels wide `/practice/quiz` and `/practice/week` (the quiz of the week, R-PRACTICE-008, a round of the quiz) show the invitation of R-SITE-008
- And a question shows as Agent E2 wrote it, on `/practice/quiz` and `/practice/week`: a fenced block (three backticks), such as an esxtop table, shows as a code block in a monospace font with its spaces kept and no fence marks, scrolling inside its own box when it is wide; a word between single backticks shows in monospace with no backtick marks; a line that starts with a dash shows as a list item
- And the question's options and the reasons after the answer follow the same rule

Test scenarios:
- T-PRACTICE-013a (anywhere, automated by a page test with screenshots, to write): open `/practice/quiz` at desktop width in both themes and answer one question; at 375 pixels the invitation shows, on `/practice/week` too; the screenshots are kept for review.
- T-PRACTICE-013b (anywhere, automated by a page test with the question pinned, and by a unit check of the pool): the pool holds questions with a fenced block (12 of the export's 167 today, 3 of the 36 questions of the pool); on `/practice/quiz` and `/practice/week` such a question shows its block as monospace with `white-space: pre`, holds its lines as written, shows no three-backtick mark anywhere on the page and keeps the page inside a 375-pixel screen; a unit check, `npm run test:quiz-data`, lists every pool question whose fenced block never closes or whose option, explanation or scenario line holds a fence mark the screen cannot draw, and the list is empty.

### R-PRACTICE-014 Progress stays in the reader's browser

Why: a reader who closes the tab must not lose the answers given, and nothing about the reader is stored on a server.

Source: Q-WS-118 (progress kept in the browser, no time limit; the page says that clearing the browser clears it).

- Given a reader who answered 4 questions of a round and closed the page
- When the reader opens the quiz again in the same browser
- Then the round continues at question 5, with the 4 answers locked
- And there is no time limit
- And the page says that the progress lives in this browser and goes when its data is cleared

Test scenarios:
- T-PRACTICE-014a (anywhere, page test, to write): answer 4 questions, reload; question 5 shows and the 4 answers are locked; clear the site's storage and reload; question 1 shows.

### R-PRACTICE-004 The mastery map shows strong and weak lenses

Why: the reader sees which lenses to study next, and the map replaces the self-assessment (SCOPE-9).

Source: SCOPE-9 (the mastery map: the paths as a grid, filled in as the visitor proves each part, showing which lens is weak; kept in the browser); the four lenses of the knowledge model (agent-e2's KNOWLEDGE-ENGINEERING.md, section Four lenses as a completeness check); the author, 2026-12-02 12:06 UTC, tapping "Derive from file" on the decision card: How does a quiz question get its topic and lens? (the lens comes from the folder of the question's main knowledge file).

- Given a visitor's answered quiz questions, each with its topic (R-PRACTICE-002) and its lens, which comes from its `main_knowledge` id (R-E2-036) by this table: an id that contains `/metrics/` or starts with `catalog/` is "how it is measured"; one that contains `/concepts/` or `/architecture/` is "how it works"; one that contains `/troubleshooting/` is "how it fails"; one that starts with `sp5-framework/` or contains `/configuration/` or `/decision-tree/` is "how it is managed"; any other id has no lens
- When `/practice/mastery` opens
- Then it shows a grid of topics against the four lenses, each cell coloured by the share answered right, and blank where nothing was answered; a question with no lens counts in its topic's total and colours no lens cell
- And it names the weakest lens of the strongest topic, for example "strong in how CPU works, weak in how it is measured"
- And the record lives only in the visitor's browser, and the page says so

Test scenarios:
- T-PRACTICE-004b (anywhere, automated by a unit test of the lens function, to write): one fixture id for each row of the table (`vsphere/technology/cpu/metrics/x`, `catalog/x`, `vsphere/technology/cpu/concepts/x`, `vsphere/architecture/x`, `guest-os/system/troubleshooting/x`, `sp5-framework/x`, `vsphere/x/configuration/y`, `vsphere/x/decision-tree/y`) lands in the lens of its row; an id that matches no row has no lens and colours no cell; an id that fits two rows takes the first row of the table in the order written.
- T-PRACTICE-004c (anywhere, automated by the quiz data check, to write): print, for the real pool, the number of questions per lens and the number with no lens, and the topic-and-lens grid; QA reads the printed table against the real knowledge files' folders.
- T-PRACTICE-004a (anywhere, page test): answer 5 CPU questions of how it works right and 5 of how it is measured wrong; the grid colours both cells and names the weak lens; reload keeps it; clearing the site's storage clears it.

### R-PRACTICE-005 Scores compare as percentiles, with a share card

Why: comparison motivates readers, and anonymous percentiles keep no profile of anyone.

Source: SCOPE-9 (anonymous percentiles, a share card; no global board); the author, 2026-11-28 (no board for an event: "Drop VMUG event").

- Given a finished quiz round
- When the result shows
- Then it says what share of visitors scored lower on that topic, once 20 rounds exist, and offers a share card with the score, the topic and the percentile
- And there is no board of quiz scores across all visitors

Test scenarios:
- T-PRACTICE-005a (anywhere, automated by a unit test of the percentile store, to write): with 30 stored scores, a score's percentile is right; with 19 it says too few.
- T-PRACTICE-005b (anywhere, page test with a stub store): a finished round shows the percentile and the share card, and no page offers a board of scores or a room code.

### R-PRACTICE-006 There is no daily question

Why: the daily question and the quiz of the week test the same topic, so one of them is a duplicate; the quiz of the week stays because it comes with the quote of the week and a score to share (the author, 2026-12-06: "Why do we have Quiz of the week, today question and quiz? They are redundant as the topic is the same. Just have quiz of the week.").

Source: the author, 2026-12-06 (above), recorded in the workspace's spec/author-input/interview-round-9.md. Claude's call: the quiz rounds (R-PRACTICE-002) stay, because a reader picks its topic and the mastery map (R-PRACTICE-004) is filled from its rounds, which the quiz of the week does not give. It replaces the former requirement of a daily question (SCOPE-9).

- Given the site
- When any page, menu or link is read
- Then none offers a daily question or "Today's question", and no store keeps daily counts
- And `/practice/daily` answers with a permanent redirect to `/practice/week`

Test scenarios:
- T-PRACTICE-006a (anywhere, automated by `qa/test-practice-page.mjs`): `/practice` has no link to `/practice/daily`, and `/practice/daily` answers 308 to `/practice/week`.
- T-PRACTICE-006b (anywhere, automated by `qa/test-menu.mjs` and `qa/test-home.mjs`): the phone menu holds Learn, Ask and What's New before the desktop pages, and the phone home page holds no daily question box.

### R-PRACTICE-008 A quiz of the week on the quote of the week

Milestone: M6.

Why: the site is designed for a weekly visit, and a short quiz for the week is the fun reason to come back each week; the author: "the quote is deep and the quiz is fun".

Source: SCOPE-9 (the quiz, with anonymous percentiles and a share card); the author, 2026-11-29 ([round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md)); [design-directions.md](../design/design-directions.md), section The rhythm of a visit. Claude's call (a design call, no author input needed): each week of [quote-of-the-week.md](quote-of-the-week.md) names a `Topic file:` (the Agent E2 knowledge file that holds the quote's idea) and a `Topic:` derived from that path; the five questions are drawn from the pool by a fixed seed from the ISO week, so no database, no random number and no visitor state decide them. Options rejected: a random draw on each visit (two visitors would see different quizzes and a shared score would mean nothing); a draw stored on a server (needs a store, which R-PRACTICE-015 keeps out of the quiz).

- Given the quote of the week, chosen in the weekly workflow, and its `Topic:` line in [quote-of-the-week.md](quote-of-the-week.md) (R-SITE-013)
- When a visitor opens the quiz of the week from the home page or `/practice/week`
- Then they get five questions, the same five for every visitor that ISO week and for every load of the page, each an Agent E2 short Level 4 question (R-PRACTICE-009)
- And the five are chosen by this rule, with no random number and no clock besides the week:
  - The week is the ISO week of the Singapore time of R-SITE-013, written as the ISO week-year and the week number, for example 2026 and 49.
  - The seed is the integer ISO week-year times 100 plus the week number (202649 for 2026-W49), so the same week number of another year gives another draw, and a quote that comes round again after week 20 gets a new five.
  - The candidates are the pool's questions of the week's topic (the first three segments of `main_knowledge`, R-PRACTICE-002), sorted by question id by UTF-16 code unit, as `a < b` compares two strings in JavaScript (not `localeCompare`).
  - When the week's `Topic:` is `any`, or the topic holds fewer than five questions, the candidates are the whole pool (36 questions today: CPU 14, Memory 8, esxtop 3, and 11 others), sorted the same way.
  - The five are the first five of a partial Fisher-Yates shuffle of the candidates: for position i from 0 to 4, j is i plus the floor of r times (n minus i), with r the next number of the generator below started on the seed, and the questions at i and j swap. The five show in that order.
  - The generator is mulberry32, in 32-bit integer arithmetic:
    ```
    function mulberry32(seed) {
      let a = seed | 0
      return () => {
        a = (a + 0x6D2B79F5) | 0
        let t = Math.imul(a ^ (a >>> 15), 1 | a)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
      }
    }
    ```
  - Only the week's topic decides the pool; a week whose `Topic:` is `any` gives a pool of 36 and a topic of the pool gives its own, so most weeks today draw from the whole pool, and the page says which (the topic's name, or "all topics").
- And after the fifth answer they see their score, the right answers with their reasons, and a share card; the share of visitors who scored lower shows once 20 rounds exist (R-PRACTICE-005)
- And the quiz needs no sign-in, and keeps no profile

Test scenarios:
- T-PRACTICE-008a (anywhere, automated by a unit test, to write): with the topic `vsphere/technology/cpu` set by the test, not by the schedule, the five questions picked for 2026-W49 are the same in two runs, differ from the five of 2026-W50, and all are short Level 4 questions of the export whose topic is `vsphere/technology/cpu`.
- T-PRACTICE-008c (anywhere, automated by a page test, to write): open `/practice/week` twice in the same week, and once as a second visitor with empty browser storage; the five questions and their order are the same in all three.
- T-PRACTICE-008d (anywhere, automated by a unit test, to write): with the topic `any`, the five for 2026-W49 are drawn from the whole pool, and over the weeks 2026-W01 to 2026-W52 they come from at least three topics of the pool.
- T-PRACTICE-008e (anywhere, automated by a unit test, to write): with the topic `vsphere/tools/esxtop`, which holds 3 questions, the five are drawn from the whole pool and equal the five of the topic `any` for the same week; with a topic of exactly five questions in a fixture pool, the five are those five.
- T-PRACTICE-008f (anywhere, automated by `npm run check:quotes`, extended, to write): a fixture week with no `Topic:` line fails and names the week; a fixture week whose `Topic file:` is missing, or whose `Topic:` is not the one the file's path gives by the rule of the schedule (the first three segments when a topic of the pool, else `any`), fails and names the week; the real schedule passes.
- T-PRACTICE-008b (anywhere, page test with a stub store): answer five; the score, the reasons and the share card show; with 20 stored rounds the percentile shows.
- Note on T-PRACTICE-008: the test of the invitation at 375 pixels on `/practice/week` is T-PRACTICE-013a, and it is built together with the quiz of the week.

### R-PRACTICE-007 The 2am game cites the Book

Milestone: after release 1.0.

Why: the game teaches the same knowledge, so its debriefs lead to the Book.

Source: SCOPE-9 (2am game kept; debriefs cite the Book; numbers checked against the knowledge); Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41) for its board; until then the game stays as it is today: the author, 2026-11-29 ("The current health check and the 2 AM game are basically outdated. Leave them as they are. We will change them later on.").

- Given the 2am game's debriefs
- When a debrief names a concept
- Then its citation is a link to the section of the Book that explains it (R-CONTENT-024)
- And every number in an incident (a counter's value against its limit) agrees with the catalog row of that counter in the export
- And its nightly board stays as it is today, one board per UTC day that resets; SCOPE-9's dropped global board is the quiz's

Test scenarios:
- T-PRACTICE-007a (anywhere, automated by the link check, extended, to write): every citation of the game resolves to a section of the Book.
- T-PRACTICE-007b (anywhere, automated by a unit test, to write): every incident value said to be over a limit is over that counter's catalog limit for the band named.

### R-PRACTICE-015 Playing the quiz calls no service

Why: a quiz that calls no service costs nothing per reader and cannot fail with the gateway (CONSTRAINT-1).

Source: Q-WS-56 (the author's answer, "Keep the exams at isvara.io"); SCOPE-10; CONSTRAINT-1 (the US$50 a month limit on Vercel AI Gateway); the retired R-EXAM-007, whose rule the quiz keeps; SCOPE-9 (anonymous percentiles, no global board).

- Given the site is built and served
- When a visitor plays a quiz round to its end
- Then the questions, options, correct options, explanations and marks come only from the quiz data file (R-PRACTICE-009)
- And a played quiz calls no service: not the AI Gateway, not Agent E2, not any other; the one anonymous score record of R-PRACTICE-005 to the site's own store (the topic and the score; no answer, name or address) is the only request. The site's visit counter (POST /api/visits, sent by the page shell) is not the quiz's request and is not counted.

Test scenarios:
- T-PRACTICE-015a (anywhere, automated by a page test that records network requests, to write): play a whole round; after the page loads, the only request is the one score record on finishing, which carries the topic and the score and nothing else; the visit counter's POST /api/visits, sent by the page shell, is not counted.
- T-PRACTICE-015b (anywhere, automated by a page test with a stub, to write): with a stub that fails any request except that record, a played round passes; a request to the gateway or to Agent E2's address fails the test.
