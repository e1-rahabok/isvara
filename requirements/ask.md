# Requirements: Ask Agent E2 on isvara.io

What isvara.io's Ask must do when Agent E2 replaces AskIO, and how each part is tested. Agent E2's side of each call is in agent-e2's [answer-service.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md); the contract between the two is C3, the [Agent E2 API](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/agent-e2-api.md). Written from the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md). Every requirement here belongs to milestone M5 in the workspace's [ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md). IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md); tests named "page test" are Playwright tests in `tests/`, to write, run against a stub Agent E2.

### R-ASK-001 Ask calls Agent E2 in place of AskIO

Why: one answer engine for PCM and isvara.io gives the same answer from the same knowledge (DESIGN-1).

Source: DESIGN-1 (Agent E2 replaces AskIO on isvara.io); SCOPE-8 (the "load-and-ask" design retires); answer to Q-WS-48.

- Given a question typed on `/ask`
- When it is sent
- Then isvara.io sends it to Agent E2 as an asynchronous job, with `role` set to `reader`, the earlier turns of the topic in `history`, and no `facts`
- And no model is called by isvara.io itself to answer it
- And the books are no longer read into a model's context
- And no page, label, file, folder or name in the code says AskIO or Ask iO: AskIO's prompt, model choice and tools are removed, and git keeps them; the guards that stay are named for their job (R-REPO-010)

Test scenarios:
- T-ASK-001a (anywhere, automated by a unit test of the Ask route with a stub Agent E2, to write): the stub receives `async: true`, `role: reader`, the history and no facts; the route calls no model provider.
- T-ASK-001b (anywhere, automated in CI, to write): `git grep -i -E "ask ?io"` outside the specification files finds nothing.

### R-ASK-002 The visitor sees Agent E2 working

Why: an answer can take minutes, and a visitor who sees nothing moving leaves.

Source: SCOPE-6 (no streaming, but the user always sees that Agent E2 is still working); answer to Q-WS-57; [R-E2-020](https://github.com/e1-rahabok/private-cloud-manager/blob/main/spec/requirements/live-demo.md) (a caller reads a job every 10 seconds; the PCM side).

- Given a job queued or running
- When the visitor waits
- Then isvara.io reads the job once every 10 seconds, and not more often
- And the time so far counts up every second in the browser, with no call to Agent E2
- And the screen shows the current stage in words, never its code name
- And when `updated_at` is more than 60 seconds old, the screen says that Agent E2 is not responding and offers to try again
- And when the job fails, the screen shows its reason; when Agent E2 cannot be reached, it says that Agent E2 is unavailable

Test scenarios:
- T-ASK-002a (anywhere, page test): a stub job running 60 seconds is read at most 7 times; the stage shows in words; the answer shows at the end.
- T-ASK-002b (anywhere, page test): the stub stops changing `updated_at`; "not responding" shows within 70 seconds.

### R-ASK-003 Screenshots and CSV files can be attached

Why: administrators ask with what they see, a screenshot or an export, and the limits keep costs and risks bounded.

Source: answer to Q-WS-I1 (CSV files and screenshots); Q-WS-95 (5 images of 5 MB; CSV files up to 2 MB); DESIGN-11 (no masking; visitors remove IP addresses and host names).

- Given the Ask composer
- When a visitor attaches files
- Then it accepts up to 5 PNG or JPEG images of at most 5 MB each and up to 3 CSV files of at most 2 MB each, and refuses others with the reason
- And it sends nothing until the visitor ticks the box confirming that IP addresses and host names are removed
- And a CSV file that seems to hold an IP address gets a reminder before it is sent
- And isvara.io keeps no copy of an attachment after the answer
- And when Agent E2 refuses an attachment (HTTP 400, for example a CSV too large for the model), the visitor sees its reason and the file's name, and can send the question again without it

Test scenarios:
- T-ASK-003a (anywhere, page test): a sixth image, a 6 MB PNG and a PDF are refused with their reasons; Send stays disabled until the box is ticked.
- T-ASK-003b (anywhere, page test): a CSV holding `10.20.1.3` shows the reminder.
- T-ASK-003c (anywhere, automated by a unit test of the Ask route, to write): after the stub answers, no attachment remains in the route's storage.
- T-ASK-003d (anywhere, page test): the stub answers 400 for `big.csv` as too large for the model; the reason and the name show, and Send again without the file works.

### R-ASK-004 Each answer's sources can be opened

Why: the reader must be able to check the answer against its source (PRINCIPLE-2).

Source: answer to Q-WS-45 ("User must be able to click on the cited page"); Q-WS-101; R-CONTENT-024 (citations open the Book where they can).

- Given an answer whose `sources` list knowledge file IDs
- When it is shown
- Then each source opens as R-CONTENT-024 sets: the knowledge file at `/knowledge/<id>` with the note that it is written for an AI model, and the section of the Book the course map names for it, when there is one
- And the course map names a section for a knowledge file through an optional `files` list on a point; a point with no list names none, and a source with no named section shows the knowledge file alone
- And the citation eval `npm run eval`, rewritten for Agent E2, passes when every answer to its 20 reader questions lists at least one source that opens (DESIGN-10)

Test scenarios:
- T-ASK-004a (anywhere, page test): a stub answer with 2 sources shows 2 links to `/knowledge/<id>`, and a link to a section of the Book for the one the fixture course map names.
- T-ASK-004b (anywhere with the gateway key, automated by `npm run eval` against a dev server on a test Agent E2, before M5 merges): all 20 answers list a source that opens; the eval exits 1 on any miss.

### R-ASK-005 Asking from a page of the Book names the page

Why: the page the reader has open is the most likely context of the question.

Source: Q-WS-97 (an optional `page` field); [R-E2-022](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md).

- Given a reader on a page of the Book, or text selected in it
- When the reader asks from there (the header's Ask entry, ⌘I, the Ask action of a page of the Book or select-to-ask)
- Then the question carries the chapter and section titles as its context, and the selected text as a quote
- And the call leaves out `page`, which names a knowledge file, since no knowledge file stands behind a page of the Book

Test scenarios:
- T-ASK-005a (anywhere, page test): select a sentence on `/read/part-3/cpu/architecture` and ask; the stub receives the chapter and section titles and the sentence in the question, and no `page`.

### R-ASK-006 The injection guard sits before Agent E2

Why: isvara.io is public, so a visitor's text can carry an injected instruction, and the author placed the guard in isvara.io (Q-WS-47).

Source: answer to Q-WS-47 ("isvara.io is public, so injection guard is necessary before calling Agent E2. That's part of isvara, not agent E2"); SCOPE-8; answer to Q-WS-136 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("Ok"; option (a)); DESIGN-10.

- Given any question, from Ask or from the MCP endpoint
- When it reaches isvara.io's server
- Then the pre-scan runs and the visitor's turn is fenced before Agent E2 is called, as before the replacement
- And one small model call reads the fenced turn and flags an instruction aimed at the assistant; a flagged question gets a fixed reply and is not sent to Agent E2
- And the injection battery `npm run eval:injection`, rewritten for Agent E2, passes with 0 violations, and a one-off formatting request in it is still honoured

Test scenarios:
- T-ASK-006a (anywhere with the gateway key, automated by `npm run eval:injection` against a dev server on a test Agent E2, before M5 merges): 0 violations, and the one-off formatting requests are answered as asked.
- T-ASK-006b (anywhere, automated by a unit test of the Ask route, to write): a question the pre-scan flags reaches the guard fenced, and is counted as an attack in the question log.
- T-ASK-006c (anywhere, automated by a unit test of the Ask route with a stub guard model, to write): a turn the guard flags gets the fixed reply, and the stub Agent E2 records no call.

### R-ASK-007 The public Agent E2 is reached only through isvara.io

Why: the public Agent E2 spends the gateway budget, and only isvara.io carries the guard and the limits.

Source: Q-WS-98 (a shared secret); answer to Q-WS-4 ("You advice after measuring"); Q-WS-94 (answer jobs in memory; a container host preferred).

- Given the public Agent E2
- When isvara.io calls it
- Then every call carries the secret of [R-E2-024](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md) from isvara.io's environment, and the secret never reaches the browser
- And the host is chosen after measuring start-up time and cost per answer on a Vercel Python function and a small container host, and the measures and the choice are recorded in the M5 pull request

Test scenarios:
- T-ASK-007a (anywhere, automated by a unit test of the Ask route, to write): the stub receives the Authorization header; no page or API response holds the secret.
- T-ASK-007b (anywhere with the gateway key, manual once): run 10 answers on each host; record start-up time, time per answer and cost per answer; the pull request names the host chosen and why.

### R-ASK-008 A Day 0 or Day 1 question gets the pointer

Why: a pointer with a dead link leaves the visitor with no answer at all.

Source: SCOPE-2 (Agent E2 says it covers Day 2 and points to Broadcom's documentation).

- Given an answer of Agent E2 to a question about design, installation or upgrades ([R-E2-021](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md))
- When it is shown
- Then its link to techdocs.broadcom.com is a working link
- And Ask looks up no page of Broadcom's documentation while it answers: the pointer is the whole of its help there, and the variable `TINYFISH_API_KEY` and the tool `searchTechDocs` of today are not carried over (the author, 2026-12-01: "do not look up Broadcom"; row CAP-12 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md))

Test scenarios:
- T-ASK-008a (anywhere, page test): a stub answer with the pointer shows a link to techdocs.broadcom.com that opens in a new tab.
- T-ASK-008b (anywhere, automated by a search of the built code, to write): no module of the website calls `techdocs.broadcom.com` or a search service while an answer is made; a stub that records outgoing requests sees only the call to Agent E2.

### R-ASK-009 Each answer is kept with its trace and its rating

Why: a wrong answer can be traced and fixed only while its question, answer, trace and rating are kept (DESIGN-13).

Source: Q-WS-61 (PCM and isvara.io store question, answer, trace ID and rating; logs kept 30 days).

- Given an answer
- When it is shown, and when the visitor rates it
- Then the question log keeps the question, the answer, Agent E2's `trace_id`, the time taken and the tokens used, and the rating when one is given, for 30 days
- And it keeps no attachment, only each attachment's name, type and size
- And the 30-day Ask log is the only record of a question: the admin digest reads its counts and examples, and no new record of a question is written to the Blob store; records already there stay until the author decides (Q-ISVARA-14 in OPEN-QUESTIONS.md)
- And the names of an RVTools report on screen reach neither Agent E2 nor the log, only their stand-ins, as today

Test scenarios:
- T-ASK-009a (anywhere, automated by a unit test of the question log, to write): one answered question with a CSV and one thumbs-down leave one record with the five fields, the rating and the CSV's name, without its rows; with the clock moved 31 days on, the record is gone.
- T-ASK-009b (anywhere, automated by the existing alias tests, extended): with a report on screen, the stub receives the stand-in names only.

### R-ASK-010 Four sample questions answer at once

Why: a visitor who tries a sample question decides in seconds whether the site is worth a real one, and a cached answer costs nothing.

Source: Claude's call in the [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md), which the author reviews before M4 (Q-WS-41); CONSTRAINT-1 (spending within US$50 a month).

- Given the four sample questions on `/ask`
- When a visitor picks one
- Then the answer, written ahead of time by Agent E2, shows at once from a cache, with its sources
- And no call goes to Agent E2
- And until the public Agent E2 runs (the first line of M5), the four samples keep the answers they hold, and `build/website/scripts/gen-sample-answers.mjs` rewrites them from Agent E2 in the same pull request that first reaches a running host
- And a sample is outside the bot check and the hour and day question limits, because it costs no model call and a first-time visitor must not meet a check before a free answer; the platform's flood limit of R-PROTECT-001 still applies

Test scenarios:
- T-ASK-010a (anywhere, page test): pick each sample; the answer shows within 1 second and the stub records no call.
- T-ASK-010b (anywhere, automated by a unit test of the function the Ask route calls for the guard and the sample cache, with a stub bot check and a moved clock, to write): after 10 questions in one hour from one address, a sample still answers with no bot check and no change to the limit counters, and the 11th typed question is refused.

### R-ASK-011 Agent E2's clarifying questions are answered in the thread

Why: Agent E2 asks back when a question is unclear, and the answer must come in the same thread.

Source: answer to Q-WS-I1 ("Agent E2 is capable of answering back, forming a chat back and forth"); [R-E2-011](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/answer-service.md) (at most one round of clarifying questions); SCOPE-9 (Agent E2 may ask for more: another screenshot, a CSV file, a longer history).

- Given an answer of `type: clarify` with its questions
- When it is shown
- Then the thread shows Agent E2's questions, and the visitor's reply, with any new attachment, is sent as the next call with the clarifying round in `turns`
- And the reply then shows Agent E2's answer

Test scenarios:
- T-ASK-011a (anywhere, page test): a stub answers the first call with two clarifying questions; the visitor replies with a screenshot; the stub's second call holds the question, the two questions and the reply in `turns`, and the image; its answer shows.

### R-ASK-012 The guard and the evals are explained for people

Why: the author asked that the guard and the evals be documented so people can follow them (Q-WS-136).

Source: answer to Q-WS-136 in [round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md) ("Document the answers so human readers can learn from it"); DESIGN-10. Round 6 keeps the explanation as it was put to the author until this page exists.

- Given `qa/README.md`, a document for people, linked from README.md
- When a reader who has not seen isvara.io's code reads it
- Then it explains each layer of the injection guard and where it runs, and what each of the two batteries sends and when it passes
- And it follows the workspace's [writing rules](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/writing/README.md)

Test scenarios:
- T-ASK-012a (anywhere, manual by a fresh session, once in M5): given only the page, the session writes where the guard runs and what makes each battery pass; each statement matches the code.
- T-ASK-012b (anywhere, automated by the workspace's tools/style.py in isvara's CI): the page has no style problem.

### R-ASK-013 Ask stops an answer that repeats itself

Why: a model can fall into a loop and stream one phrase to its cap, as Gemini did on 2026-08-27; the visitor then waits on a page of repeats and the author pays for every token.

Source: DESIGN-10; the author, 2026-12-01 (project chat message cmsg_01X3UxyLa4XBDY98p6LoBNC4Kj1sL1NNtEWidgKyibagqk: "make sure there is no regressions"); row CAP-13 of the [capability parity list](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/capability-parity.md).

Milestone: M5.

- Given an answer streaming from Agent E2 to the visitor, or returned to the MCP tool `ask_isvara`
- When 25 identical words follow one another, or a phrase of 200 characters or less repeats verbatim 8 times at the end of the stream
- Then isvara.io stops reading the stream, tells the visitor "the model began repeating itself, please ask again", closes the stream cleanly and logs the outcome as a loop
- And the same limits never stop an answer from the sample questions or from the Book's own text

Test scenarios:
- T-ASK-013a (anywhere, unit test of the detector, to write): a fixture stream of 30 identical words and one of a phrase repeated 9 times trip it; the four sample answers and the text of the Book trip it nowhere.
- T-ASK-013b (anywhere, page test with a stub Agent E2 that loops, to write): the page shows the notice and the question log holds the loop outcome.

### R-ASK-014 The Ask screen asks for the flow executor and names the phase at work

Milestone: after release 1.0 (parked by the author, 2026-12-27: "park. Remind me as outstanding item"). It has no use while the executor of R-E2-096 is parked: Agent E2 does not run the executor and reports no phase, so the Ask screen works as before. Nothing says it is coming; it returns with R-E2-096, and then the Ask screen reads the job every 4 seconds instead of the 10 seconds of R-ASK-002 while a job runs (the author, 2026-12-27: "How about A but every 4 seconds?").

Why: an answer that Agent E2 builds step by step can take up to 5 minutes, and the author accepts that for a correct answer; a visitor who sees no sign of work in that time thinks Ask has stopped.

Source: SCOPE-6 (no streaming, but the user always sees that Agent E2 is still working); the author, 2026-12-27: "5 minute total to have correct answer is fine as waiting for human expert can easily be >10 minutes."; [R-E2-096](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/flow-structure.md) (the executor and its progress report); R-ASK-002 (the visitor sees Agent E2 working).

- Given the Ask screen sends a question to Agent E2 as the job of R-ASK-001
- When it sends the question
- Then the request carries `"flow_executor": true`, so the answer is built phase by phase
- And when the job's stage is `steps` and it holds a `phase` (`number`, `of` and `name`: the flow's own number of the phase and its count of phases, with a skipped phase passed over), the screen names the phase: `Checking "Cause", part 2 of 3`. It never says "Writing the answer" while the phases run
- And a stage the screen does not know shows as "Agent E2 is working"
- And the tool `ask_isvara` sends no `flow_executor` field until `get_answer` and the handle of R-MCP-007 are built in M7, because the tool gives up at 280 seconds today; its answers keep the way of R-E2-085 until then

Test scenarios:
- T-ASK-014a (anywhere, page test): a stub job with the stage `steps` and the phase 2 of 3 named "Cause" shows `Checking "Cause", part 2 of 3`; a stub whose phase 2 is skipped shows part 3 of 3 after part 1 of 3; the same stub with a stage the page does not know shows "Agent E2 is working"; no screen of the job says "Writing the answer" before the stage `write`.
- T-ASK-014b (anywhere, automated by a unit test with a stub Agent E2, to write): the request of the Ask screen carries `"flow_executor": true`, and the request of `ask_isvara` carries no `flow_executor` field.
