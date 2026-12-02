# 18. Signs of failure

The method slips back into prompt and fix without anyone deciding it should. Each sign below is something the person can see, the question to ask the architect, and the rule or check that stops it happening again. The rules are in the [CLAUDE.md template](templates/CLAUDE.md); a check is a script that fails a change ([chapter 11](11-checks.md)). The examples come from this project.

## Building before thinking

- **Sign:** the session you talk to replies to a suggestion by changing files in the same turn.
- **Question:** "What is strong and weak in my idea, and what do you recommend?"
- **Prevention:** the rule that a suggestion gets strengths, weaknesses, gaps and a recommendation before any file changes, and three roles in separate sessions, so the one you talk to, the architect, has no code to change ([chapter 13](13-working-with-the-agent.md), section Setting up the agent).
- **Example:** asked to move a milestone earlier, the agent renumbered every later milestone in five repositories; a half number between the two kept every existing name.

## Fixing the sentence instead of the specification

- **Sign:** after a correction, the same wrong fact turns up in another file.
- **Question:** "Why did the specification miss this, and what does it say now?"
- **Prevention:** the architect changes the specification first, then the implementer searches for the fact it states, in any wording ([chapter 13](13-working-with-the-agent.md), section The architect, then the implementer).
- **Example:** a corrected sentence about where the books are kept left three other sentences that said the same thing in different words.

## Asking the person to decide the design

- **Sign:** a question offers options, or asks the person to approve a design choice or to merge.
- **Question:** "What input do you need from me to decide this yourself?"
- **Prevention:** the rule to ask the person only for input, with the working assumption stated ([chapter 5](05-the-interview.md)).
- **Example:** the agent asked the author to merge a pull request whose checks had passed; the author does not read branches.

## Two answers to one question

- **Sign:** two documents, or a document and its picture, disagree.
- **Question:** "Which file is the master, and what checks the copies?"
- **Prevention:** one master for each fact, every copy drawn from it by a script, and a check that fails when they differ ([chapter 9](09-seams-and-owners.md)).
- **Example:** the roadmap said a milestone was done while its image said not started; the image is now drawn from the roadmap's headings, and a check compares them.

## Spending without a need

- **Sign:** a paid run is proposed because it fits the budget.
- **Question:** "Which requirement or change does this run prove?"
- **Prevention:** need before cost, the smallest test for the change, and a limit on every paid run ([chapter 13](13-working-with-the-agent.md), section Need before cost).
- **Example:** three full test rounds in one week spent about US$350, mostly on questions that had not changed.

## Work reported done that nobody saw working

- **Sign:** the architect reports work done, and the person is the first to open it the way a user would.
- **Question:** "Who tested this, in which session, and where is the proof?"
- **Prevention:** a test at the level the user meets it, such as a page test in a real browser or a strict read of a drawing, in the checks of every change ([chapter 10](10-test-plan-and-traceability.md)), and a QA session that tests every build before it merges and shows a proof for each test ([chapter 13](13-working-with-the-agent.md), section Setting up the agent).
- **Example:** drawings that a forgiving viewer showed failed to appear on GitHub; a check now reads every drawing the strict way.

## Replies the person cannot read

- **Sign:** replies full of IDs, abbreviations, file paths and tool names.
- **Question:** "What does this mean for me? Explain it for someone who has not seen the files."
- **Prevention:** the rule to write for the person's background, as the brief's users section states it, and to name each thing by what it does ([chapter 13](13-working-with-the-agent.md)).

## A roadmap that lags the work

- **Sign:** the roadmap drawing says a milestone has not started while pull requests for it have merged, or a line is ticked while its pull request lists a test as not run.
- **Question:** "Which pull requests merged this week, and which roadmap line names each?"
- **Prevention:** the four states of a milestone, a `Roadmap:` line in every pull request description that a check reads, a daily check of the merges, and a tick only with a link to QA's report ([chapter 12](12-slices-and-sessions.md), sections Milestone states and Ledger of merged pull requests).
- **Example:** nine pull requests merged for two milestones in a day, and none was on the roadmap. The author found it from the drawing.

## Rules kept in two places

- **Sign:** the agent's memory or the project instructions hold rules that the repository's files do not, or hold a different version.
- **Question:** "List every rule in your memory and project instructions that CLAUDE.md or the specification does not hold."
- **Prevention:** every rule lives in the repository file that owns it, and memory holds only pointers ([chapter 13](13-working-with-the-agent.md), section Place of rules and facts).
- **Example:** 21 memory files stood beside the project instructions, with lines gone stale, and nothing checked them.

## A milestone shown with tests still to write

- **Sign:** a milestone is shown to you for review while a test scenario of it reads "to write".
- **Question:** "Which scenarios of this milestone are not written, and which requirements do they leave unchecked?"
- **Prevention:** a check that lists every such scenario and fails a milestone in review or done that has one ([chapter 12](12-slices-and-sessions.md), section Tests still to write).

## A check loosened to let a change land

- **Sign:** a pull request passes because a check now skips a missing part, or a failing check was dropped from the required list.
- **Question:** "What did you change in a check, and why did it fail before?"
- **Prevention:** the rule never to weaken, skip or delete a check, and the same-branch rule so that a change across repositories needs no loosening ([chapter 11](11-checks.md), section Checks across repositories).
- **Example:** two pull requests that changed one contract each failed because the other had not merged. The fix was a rule that picks the sibling's same-named branch.

## A repository made public with no audit

- **Sign:** a repository is public and nobody can show its audit, its security policy or its protected main branch.
- **Question:** "Show me the audit row of each check for this repository."
- **Prevention:** the audit before anything is public, and the hygiene list ([chapter 20](20-making-it-public.md)).
- **Example:** four of five repositories were public with no audit on record, one holding a vendor's PDFs.

## A switch-over that drops a feature

- **Sign:** a rebuilt site is about to replace the live one, and nobody can list what the live one does.
- **Question:** "Show me the list of what the live site does today, made from the live site, and the status of each row."
- **Prevention:** the capability-parity list, made from the live site twice, with every row covered or waived by the person ([chapter 20](20-making-it-public.md), section Capability parity before a switch-over).

## The same explanation every session

- **Sign:** each new session needs the system explained again.
- **Question:** "Which file should have told you this?"
- **Prevention:** every answer goes into the file it changes, and every session starts by reading the files ([chapter 12](12-slices-and-sessions.md)).
