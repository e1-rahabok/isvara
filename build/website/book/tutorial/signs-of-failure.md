# Signs of failure

The method slips back into prompt and fix without anyone deciding it should. Each sign below is something you can see. Each comes with the question to ask the architect and the rule or check that stops it. The rules are in the [CLAUDE.md template](templates/CLAUDE.md). A check is a script that fails a change ([Checks](checks.md)).

## Building before thinking

- **Sign:** you make a suggestion, and the session answers by changing files in the same turn.
- **Question:** "What is strong and weak in my idea, and what do you recommend?"
- **Rule:** a suggestion gets strengths, weaknesses, gaps and a recommendation before any file changes. The roles run in separate sessions, so the architect you talk to has no code to change ([Working with the agent](working-with-the-agent.md), section Setting up the agent).

## Fixing the sentence instead of the specification

- **Sign:** after a correction, the same wrong fact turns up in another file.
- **Question:** "Why did the specification miss this, and what does it say now?"
- **Rule:** the architect changes the specification first. The implementer then searches for the fact in any wording ([Working with the agent](working-with-the-agent.md), section The architect, then the implementer).

## Asking you to decide the design

- **Sign:** a question offers options, or asks you to approve a design choice or to merge.
- **Question:** "What input do you need from me to decide this yourself?"
- **Rule:** the agent asks you for input only, and states the assumption it works with meanwhile ([The interview](the-interview.md)).

## Two answers to one question

- **Sign:** two documents, or a document and its drawing, disagree.
- **Question:** "Which file is the master, and what checks the copies?"
- **Rule:** one master for each fact. A script draws every copy from it, and a check fails when they differ ([Seams and owners](seams-and-owners.md)).

## Spending without a need

- **Sign:** a paid run is proposed because it fits the budget.
- **Question:** "Which requirement or change does this run prove?"
- **Rule:** need before cost. Run the smallest test for the change, with a limit on every paid run ([Working with the agent](working-with-the-agent.md), section Need before cost).

## Work reported done that nobody saw working

- **Sign:** the architect says the work is done, and you are the first to open it the way a user would.
- **Question:** "Who tested this, in which session, and where is the proof?"
- **Rule:** every change has a test at the level where its user meets it, such as a page test in a real browser ([Test plan and traceability](test-plan-and-traceability.md)). A quality assurance (QA) session tests every build before it merges and shows a proof for each test ([Working with the agent](working-with-the-agent.md), section Setting up the agent).

## Replies you cannot read

- **Sign:** replies full of IDs, abbreviations, file paths and tool names.
- **Question:** "What does this mean for me? Explain it for someone who has not seen the files."
- **Rule:** the agent writes for the background that your users table states, and names each thing by what it does ([Working with the agent](working-with-the-agent.md), section Replies to the person).

## A roadmap that lags the work

- **Sign:** the roadmap says a milestone has not started while pull requests for it have merged. Or a line is ticked while its pull request lists a test as not run.
- **Question:** "Which pull requests merged this week, and which roadmap line names each?"
- **Rule:** four states for a milestone. Every pull request description holds a `Roadmap:` line that a check reads. A line is ticked only with a link to QA's report ([Slices and sessions](slices-and-sessions.md), sections Milestone states and Ledger of merged pull requests).

## Rules kept in two places

- **Sign:** the agent's memory or the project instructions hold a rule that the repository's files lack, or hold a different version of it.
- **Question:** "List every rule in your memory and project instructions that CLAUDE.md or the specification does not hold."
- **Rule:** every rule lives in the repository file that owns it, and memory holds only pointers ([Working with the agent](working-with-the-agent.md), section Place of rules and facts).

## A milestone shown with tests still to write

- **Sign:** a milestone is put in front of you for review while one of its test scenarios reads "to write".
- **Question:** "Which scenarios of this milestone are not written, and which requirements does that leave unchecked?"
- **Rule:** a check lists every such scenario and fails a milestone in review or done that has one ([Slices and sessions](slices-and-sessions.md), section Tests still to write).

## A check loosened to let a change land

- **Sign:** a pull request passes because a check now skips a missing part, or a failing check was dropped from the required list.
- **Question:** "What did you change in a check, and why did it fail before?"
- **Rule:** never weaken, skip or delete a check. A change that spans repositories uses branches of the same name, so that no check needs loosening ([Checks](checks.md), section Checks across repositories).

## A repository made public with no audit

- **Sign:** a repository is public and nobody can show its audit, its security policy or its protected main branch.
- **Question:** "Show me the audit row of each check for this repository."
- **Rule:** audit before anything goes public, and keep the hygiene list ([Making it public](making-it-public.md)).

## A switch-over that drops a feature

- **Sign:** a rebuilt site is about to replace the live one, and nobody can list what the live one does.
- **Question:** "Show me the list of what the live site does today, made from the live site, and the status of each row."
- **Rule:** a capability list made from the live site, with every row covered or waived by you ([Making it public](making-it-public.md), section Capability parity before a switch-over).

## The same explanation every session

- **Sign:** each new session needs the system explained again.
- **Question:** "Which file should have told you this?"
- **Rule:** every answer goes into the file it changes, and every session starts by reading the files ([Slices and sessions](slices-and-sessions.md)).
