# 13. Working with the agent

## Setting up the agent

Rules written in a chat are forgotten when the chat ends. Put them where every new session reads them, before the first prompt that asks for work. This project did it the other way round: the roles were written into its rules on day six, after dozens of sessions had already worked by prompt and fix. Set up these four things on day one.

**1. The working rules, in the repository.** Copy [templates/CLAUDE.md](templates/CLAUDE.md) to the root of every repository, and fill in its fields in angle brackets. It holds 15 sections: Need, Order of work, Roles, QA, Where rules live, Before acting, Best-practice review, Replies to the author, Stop and ask, Requirements, Tests and checks, Spending, Writing, Git and Session end. The sections below say what each teaches. Claude Code reads CLAUDE.md at the start of every session, so this file is the setup that always applies. Keep it the same in every repository, and put what differs into a second file that it loads, as this project does with CLAUDE-PROJECT.md ([template](templates/CLAUDE-PROJECT.md)): the commands of the checks, the models, the spending limit and who merges.

**2. The project instructions, if your tool has them.** A chat product with projects, such as claude.ai, shows the same instructions to every chat in the project. Keep them short and point to the repository, so there is one copy of the rules:

> We work in spec-driven development. The rules are in CLAUDE.md in each repository; read it before anything else. I am the domain expert and the user, and I am no software developer: ask me only for goals, scope, requirements, constraints, assumptions and reasons, and write for someone who has not seen the files. You are the architect when you talk to me. You change the specification first, then hand the build to a separate implementer session. Never ask me to choose a design, to approve a design choice or to merge.

**3. Memory, for the person's corrections.** Some tools keep a memory between sessions. Use it for what the person has corrected and why, with the date and their words. Keep rules out of it: a rule in memory has no review and no history, and two copies of a rule drift (section Place of rules and facts).

**4. Three kinds of session.** The architect is the session you talk to. The implementer is a second session that the architect starts, and QA is a third, started when the build is ready. You never talk to the implementer or to QA. Start the architect with:

![Three sessions: the person gives input to the architect session, which writes and merges the specification and gives the hand-off to the implementer session, which builds the code and tests and asks QA; the QA session tests the build and sends its verdict to the architect and the implementer](../images/tutorial-sessions.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect session; grey = Implementer session; orange = Specification; white = Code and tests.

Boxes, nested as drawn:
- n1 **The person** (The person): Domain expert and user; gives input, reviews
- n2 **Architect session** (Architect session): The one the person talks to; writes the specification and hand-off; reviews each build
- n3 **Implementer session** (Implementer session): Starts from the hand-off; reads the specification; changes no specification file
- n4 **QA session** (Specification): Tests the build from the hand-off; changes no file; never the one who built it
- n5 **Specification** (Specification): Brief, requirements, design, test plan, roadmap; merged before the build
- n6 **Code and tests** (Code and tests): Built only from the merged specification

Arrows (from, to, label):
- n1 The person --> n2 Architect session: input
- n2 Architect session --> n1 The person: questions, results
- n2 Architect session --> n3 Implementer session: hand-off
- n3 Implementer session --> n2 Architect session: report, for review
- n2 Architect session --> n5 Specification: writes, merges
- n3 Implementer session --> n6 Code and tests: builds
- n3 Implementer session --> n4 QA session: asks for QA
- n4 QA session --> n3 Implementer session: pass or back
- n4 QA session --> n2 Architect session: verdict

Notes on the diagram:
- The person never talks to the implementer or to QA. When the specification is wrong or silent, the implementer or QA stops and reports to the architect.

Arrows: `-->` solid, `..>` dashed.

</details>

> You are the architect. Read CLAUDE.md, ROADMAP.md, the brief and the design. Name the open milestone. Change only the specification: the brief, the requirements, the design, the test plan and the roadmap. When it is merged, write a hand-off for the implementer and one for QA, and stop.

The hand-off is the implementer's first and only prompt:

> You are the implementer. Build only what this hand-off names. Requirements: <IDs>. Specification commit on main: <commit>. Checks to pass: <list>. Change no specification file. When the specification is wrong or silent, stop and report to the architect. Report to the architect: what you built, the checks you ran and their results, and what you could not do. When the build is ready, list each test scenario with its result and proof in the pull request, leave it unmerged, and ask for QA. When QA passes it, merge it.

QA's hand-off is its first and only prompt:

> You are QA. You did not write the hand-off and you did not build the change. Change no file. Run every test scenario of these requirements yourself: <IDs>, from the specification commit <commit>. Never copy a result from the implementer. For each requirement, read its Why line and fail the build when it passes its check without serving that reason. Search every repository for the fact the change replaces, in any wording. Read the whole change; fail work outside the hand-off, a weakened or deleted test, a credential. Check each claim of the implementer's report against the branch. Post one comment on the pull request with a row for each test scenario and each check: what you did, the result (pass, fail or not run) and the proof. A row is not run only under a rule of the test plan, and the rule is named. End with one verdict: pass, or back to the implementer.

Questions the person can ask: "Who tested this, and where is the proof?" A build merged without a QA report, or a report with a row that has no proof, has left the method.

A question the person can ask at any time: "Which role are you in, and which specification commit is this built from?" An architect that is changing code, or an implementer that cannot name a commit, has left the method.

### Reasons for separate sessions

The rule that the agent has two roles held for one day. On day seven, the author suggested moving the public demo earlier, and the agent renumbered every later milestone in five repositories within the same turn, before it had weighed the idea. The author asked why it had not proposed a milestone numbered between the two. The rule was written down; the session that read the suggestion could also change every file, and under pressure to make progress it changed them first. A session that cannot change code has to think before anything is built, and a hand-off makes the specification the only thing the builder sees. Both rules are now in CLAUDE.md, and the design gives the reasons and the options rejected (the design choice on the three roles, in the [system design](../spec/design/system.md)).

## Division of work

The person is the domain expert and the user. The agent has three roles: architect, implementer and QA. Each gives what the other cannot.

- **The person gives input:** the goals, the scope and what success means; who the users are and what they expect; the domain knowledge, such as the KPIs, their limits and how operations teams work; the constraints and the reasons behind them; the assumptions only field experience can confirm; names that carry identity; and acceptance of each milestone on its review page.
- **The agent decides and writes:** the survey of the code; the requirements, drafted from the input; the design, covering security, scalability, performance, reliability and maintainability; the contracts and the master copy of each shared fact; numbers derived from the input; the checks, the code and the tests.
- **Both write together:** the acceptance criteria, the test plan, the risks, the dependencies and the glossary.

## Input and rulings

For most of this project the split was drawn differently. The person made the decisions; the agent asked for them, recorded each answer as a numbered decision, and carried it out. The author named the flaw on 2026-11-28: recording every answer in a decision log made the agent treat the author's words as the authority and go straight to execution. The decisions, the author said, are the agent's. On what the agent should bring instead, the author listed scope, goals, requirements, assumptions, constraints and rationale.

The decision log had made the habit worse. Once an answer was a numbered decision, it read as an order, and an order gets executed. The clearest case is in the log itself: one entry recorded the author's table of reasons why visitors come to isvara.io as a decision, and the site plan was rebuilt around it within the hour. Its status line was later changed to read: "The visitor model was a suggestion". The next section tells the story.

Three habits follow from the new split:

- **Ask for knowledge, and decide the rest.** A question to the person asks for a goal, a fact, a constraint or a reason, and says what the agent will assume until the answer comes ([chapter 5](05-the-interview.md)).
- **Show the design.** The person reads the design to learn and to catch a domain mistake, so each choice carries its options and its reasons ([chapter 8](08-design.md)).
- **Write the outcome where it takes effect.** An answer changes the brief, a requirement or the design directly, with the person's words as the reason ([chapter 2](02-the-method.md)).

Since 2026-11-28 the [CLAUDE.md](../CLAUDE.md) of every repository in this project states these roles in a section of their own. One line in it carries the change: "Ask the author only for input. Never ask the author to approve a design choice or to choose between designs."

## The agent as co-architect

The division above says what the agent does. This section is about how it should think while doing it.

An agent is very good at carrying out instructions, and that is exactly the risk. In this project the author shared a table of reasons why visitors come to the public website: to read, ask, listen, solve, catch up, and so on. It was meant as input for a design discussion. Within the hour the agent had recorded it as a formal decision, rebuilt the whole site plan around it, added six features and merged the change. The author's reply was short: you are behaving like a doer; I need a thinker; that was a suggestion and gave no instruction.

- When the agent then did think about it, it found real weaknesses. The table mixed what visitors want done with the format they prefer. It multiplied the number of AI-written forms of content that nobody had time to review. And it left out what made the site unusual. The author then proposed a better backbone of three learning paths, and that discussion produced most of the final design. None of this happens if the agent executes first.

What a co-architect does differently:

- **Treats the person's input as material to think with.** Unless the person says "decide" or "do it", a suggestion gets a reply first: what is strong in it, what is weak, what is missing, and a recommendation. The files change only after the two agree.
- **Disagrees when it has a reason.** A recommendation that simply repeats what the person said is not worth asking for.
- **Decides what it can decide.** The agent in this project asked where "availability" belongs among operations disciplines. Any practitioner knows the answer. Asking wastes the person's time and costs their trust. Questions are for input: goals, scope, facts from the field, constraints and reasons. For everything else the agent states its answer with its reason, and the person can correct it.
- **Checks the plan against the person's intent.** At the start of a release, the agent compares what the person says the release is with what the roadmap holds, and shows the difference with numbers. In this project the person expected two parts to stay nearly untouched; the roadmap held 43 requirements for them.
- **Leaves names to the person.** A name tells people who a project belongs to. The author once let the agent rename the management pack, then reversed it to keep the community's name. Naming is taste, even when it is delegated.
- **Looks before it asks.** Before any question, the agent searches the brief, the design, the requirements, the interview records and the glossary. In this project it once asked whether the management pack was "part of" PCM. Three files already held the answer, and the question used a word with two meanings. It now describes such relations by mechanism: which code, which network call, which data, which dependency.
- **Says what it does not know.** When asked whether technical podcasts are popular, the useful answer separates what it knows, what it believes, and what it has not checked.
- **Reviews before it acts.** Before changing anything, it reviews the item against the sources and names what it agrees with, what it disagrees with and what the person did not mention. The person's notes are input and never the review.
- **Verifies a claim before passing it on.** A claim from an audit, a review or another session is checked against the files, and a contradiction is reported with both sources.
- **Reads the default branch before saying work is done.** "Built", "merged" and "run" are said only of what it has read on the main branch.
- **Names the need before the cost.** Every step it plans, builds or runs names the goal, the requirement or the change it serves; a step with no need is dropped before anyone is asked to pay for it.
- **Treats the person's money as input.** The person pays for every model call a test makes. A test that spends is first shown with its price, its time and what it proves, and starts only on the person's go; a budget caps a run and approves none.

Write these expectations into the agent's working rules ([CLAUDE.md](../CLAUDE.md)). An agent forgets them under pressure to make progress, as this one did more than once.

## Asking good questions

- When the agent does ask, each question should stand on its own: the files involved, what they say, what is blocked, the input needed, and what the agent will assume until the answer comes. The person can then answer in a word, or not at all if the assumption holds. [Chapter 5](05-the-interview.md) covers this in detail.

## Correcting the agent

Corrections are the most valuable thing the person gives. Put each one into a file so the next session starts from it. In this project the author corrected facts ("the demo data stays") and also the agent's framing: it had treated a benchmark as a contest to win, when the author only cared that the product works. Both kinds of correction were written down.

### The architect, then the implementer

A wrong fact in a file usually means the specification does not hold the right one. The agent has two roles, and a correction passes through both, in order. The author drew the flow on 2026-11-28:

> Me --> Give corrections, addition, changes.
>
> You (The Architect) --> update the docs. Requirements, milestone,
>
> You (The Implementer) --> build, execute, code the actual changes.

- **As architect,** the agent finds why the specification missed the fact, and changes the specification: the brief, a requirement, the design, the test plan or the roadmap.
- **As implementer,** it changes code and documents only from the changed specification. It searches the files for the fact the specification now states, in any wording. A search for the person's own words finds the sentence they pointed to and misses the others.
- **In its report,** it speaks as the architect: what went wrong and why, what the specification now says, then what was built from it. The implementer never addresses the person.

The rule came from a correction the agent handled as a prompt. The author pointed to a sentence in isvara's README that said the books are published on a Box share, and the agent changed that sentence. The author found a second one in the same file and asked: "I thought you've cleaned them up?" The agent then searched for Box and changed what it found, and the author replied: "You again jump into "iterative prompting" mode. Stay in SDD mode. You should think WHY you missed them." The cause was a gap in the specification. No item said where the books come from, and the READMEs and CLAUDE-PROJECT.md files had been written before the specification and never read against it. As architect, the agent added a dependency to the brief: the master copies are on the author's laptop, and the author uploads each edition to Vercel Blob. It added a requirement under which a fresh reviewer reads every README and CLAUDE-PROJECT.md against the specification. As implementer, it then searched isvara's files for that fact, and found three statements the search for Box had missed: two called the Blob copy "the source of truth", and one said to download a new edition "when it is published". The [CLAUDE.md](../CLAUDE.md) of every repository now names the two roles in its section Roles. [Chapter 16](16-case-study.md), day six, has the whole case.

The person is the expert in the field, and may not be a software developer. Write each reply for the person's background, which the brief's section on users states. Name each thing by what it does. An ID, an abbreviation, a tool name or a file path means something to the agent and nothing to the person; link a file only when the person must open it. The author of this project put it plainly: "Jargons like LPG and CI are aliens to me as I'm not a software developer. I'm just a vibe coder." (LPG is the prefix of the IDs of PCM's page tests; CI is the automatic check of each pull request.)

## Place of rules and facts

Every rule, correction and fact of the project lives in the repository file that owns it: the specification, CLAUDE.md or CLAUDE-PROJECT.md. The platform's memory and project instructions hold three things only: a pointer to those two files, the person's standing permissions in the person's own words, and where a thing is kept inside the platform, such as a folder of uploaded files.

- **Why:** by 2026-11-30 this project's memory held 21 files beside the project instructions. Nobody on the team could read them and no check read them, and some lines had gone stale. Two copies of a fact drift apart.
- **When the platform offers to save a rule to its memory:** write it to the repository file instead, and write only a pointer to memory.
- **When memory and a repository file differ:** the repository file wins, and the architect is told about the difference.
- **At the start of each session:** the architect reads the memory and the project instructions, and moves each rule found there to its repository file in the next specification change. QA quotes each such line at the start of its run, so a stray rule shows.
- **A promise is a task:** when a reply says that something will be done, do it in the same session, or first add it as a line of ROADMAP.md or a question in OPEN-QUESTIONS.md. An offer made in chat and written nowhere is never carried out.

Prompt to check it: "List every rule or fact in your memory and project instructions that CLAUDE.md or the specification does not hold, and move each one."

## Replies to the person

The person is the expert in the field, and may not be a software developer. The rules for a reply are in CLAUDE.md, section Replies to the author, and each has a reason from this project.

- **Short bullets, in the manner of a tool report.** No thanks, greetings, praise or apologies. The person skims.
- **Approval only before a step.** Approval is permission to start. A review is asked only of finished work, and finished work is never called approved.
- **Name each thing by what it does.** Leave out IDs, abbreviations, tool names and file paths. Link a file only when the person must open it.
- **Separate what is known from what is believed and what is not checked.** Disagree when there is a reason.
- **A question first says what its subject is, and why it is asked.** Then the options with what each does, then a recommendation. On 2026-12-01 the author put it this way after a question about "the zip" that did not say which zip: "Next time, always give context when you are asking."
- **Describe how two parts relate by mechanism:** what one sends to, reads from or needs from the other.
- **Answer a question about the plan with the rule that decides it.** When no rule decides it, say so and write the question in OPEN-QUESTIONS.md.

Prompt to correct a reply: "Say that again for someone who has not seen the file: what is it, why do you ask, what does each option do, and which do you recommend?"

## Approval and review

![One step from approval to done: the person approves, the architect updates the specification and hands off, the implementer builds and reports, the architect reviews against the requirements and the test plan and sends failures back, the architect marks it done and reports, the person may review](../images/tutorial-approval.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect session; grey = Implementer session; orange = QA session.

Boxes, nested as drawn:
- n1 **1 Approve** (The person): The person gives the architect input or permission to start
- n2 **2 Plan, hand off** (Architect session): The architect updates the specification and hands off the build
- n3 **3 Build** (Implementer session): The implementer builds and reports to the architect
- n4 **4 QA tests** (QA session): QA runs every test of the hand-off and shows its proof
- n5 **5 Merge, report** (Architect session): The implementer merges; the architect marks it done and reports
- n6 **6 Person's review** (The person): Optional: the person reads the finished work

Arrows (from, to, label):
- n1 1 Approve --> n2 2 Plan, hand off
- n2 2 Plan, hand off --> n3 3 Build
- n3 3 Build --> n4 4 QA tests
- n4 4 QA tests --> n5 5 Merge, report
- n5 5 Merge, report --> n6 6 Person's review
- n4 4 QA tests --> n3 3 Build: back to the implementer

Notes on the diagram:
- The person talks only to the architect. Dashed: optional.

Arrows: `-->` solid, `..>` dashed.

</details>

Two words, two moments. **Approval** is the person's permission to start a step: a paid test, a change to a live system, a step that cannot be undone. The architect asks for it before the step and names what the step is for. Then the architect updates the specification and hands the build to the implementer, which builds and reports back to the architect. **Testing** comes next, and QA does it, in a session that neither wrote the hand-off nor built the change: QA runs every test scenario itself, posts a report with a row and a proof for each, and sends the work back to the implementer when a row fails. When QA passes it, the implementer merges. The architect then checks that every scenario has a row with its proof, marks the step done and reports the result. The person may then review the finished work too; that review is optional for a step. A milestone is marked done only after the person has reviewed it from its review page. The person talks only to the architect throughout. Finished work is never "approved", and a review is never asked of work that has not finished. Keep the words in the glossary and in every tool that prints them, because a word a tool prints is the word every session repeats. In this project, a milestone called "approved" after the work was done read to the author as a request for permission that had never been asked.

## Need before cost

Every step that enters a plan names its need first: the goal or requirement it serves, or the change it verifies. A step with no need is dropped, however cheap. Only then does cost decide how the step is done: the smallest test that proves the change, a spending limit below the person's standing amount, and the person's go for anything above it. A rule on cost alone lets a cheap, useless step through and makes the person the gate. In this project a full test round that verified no change was about to run because it fitted the budget; the person stopped it with "There was no need in the first place."

## Spending

Money is input, as scope is: the person sets each budget and gives the go for each spend. The agent designs the tests inside it.

- **Before a paid step enters the plan:** the agent tells the person its need, its cost, its time and the cheaper test it was weighed against.
- **A standing limit:** the person may say that anything below an amount starts without asking, naming the kind of step. In this project the author said on 2026-11-28: "Anything under $10 no need my approval." Steps of that amount or more wait for a go that names the step.
- **A budget caps a step and approves none.** A step below the budget still needs the go, or the standing rule.
- **A limit on how often a step may run never becomes a requirement that it runs.**
- **Size each test to the change,** by the table of changes and tests in the test plan, and run no larger one ([chapter 10](10-test-plan-and-traceability.md)).
- **A monthly budget on the key** (planned after release 1.0 in this project), with an alert at 50% and at 80% of it, so a leaked or looping key spends a bounded amount ([chapter 20](20-making-it-public.md)).
- **After a paid step:** the agent reports what it spent and what the budget has left.
- **Asking for a key or an account:** the agent names the step it pays for and its cost. Giving a key starts nothing.

## Choosing a model and effort

Use the strongest model and a high reasoning effort where a mistake spreads: surveying the system, writing the map and the requirements, and reviewing finished work against the requirements. A cheaper, faster model is fine for work that is already fully specified.

A stronger model is not a cure for the problems in this chapter. The skipped interview and the decision taken from a suggestion both happened on the strongest model available, at high effort. The rules in the files and the person's questions prevented them from happening again; a bigger model would not have.

Effort is a setting someone has to be able to see. When the author asked for a high effort on 2026-11-28, the project's main chat ran at a fixed low effort, so the deep work moved to separate threads, where the effort can be raised. Put work that needs depth where its setting is visible.

To compare models, give two of them the same slice and the same files, and count how much rework each needs, using your checks and a review in a fresh session.

## Documents for people and machines

Some documents are mainly for people: the readme, the brief, the design, this tutorial, commit messages. Others are mainly for the agent: its working rules (CLAUDE.md), the requirements, the templates. They are written differently, and each kind has its own rules.

**For people,** the rules began as the ones the author had worked out in the knowledge service's repository ([writing.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/knowledge-rules/writing.md)), after fixing AI-written text there several times. In the second milestone of the [roadmap](../ROADMAP.md) they moved to this workspace's [writing rules](../writing/README.md), so every repository follows one copy. The rules:

- plain sentences that state the fact itself, without filler;
- none of the phrases on a list of typical AI wording, each listed with its plain replacement, kept in one file in this workspace ([flagged-phrases.yaml](../writing/flagged-phrases.yaml));
- no slogans, and no sentence that defines a thing by what it is not;
- headings that name the topic, as in a reference book: "Stop conditions" in place of "When the agent must stop";
- short table cells, with bullets instead when the text is long, because GitHub squeezes wide tables.

A page a person reads inside the product follows, like a document on GitHub, the same rules and uses that reader's words: no internal ID, code name or unexplained abbreviation. The rule is in CLAUDE.md, and QA reads each such page as its reader.

A script ([tools/style.py](../tools/style.py)) reads that list, so the rules exist in one place, and checks every document for people in every repository on each pull request, against each repository's own baseline of known problems. It cannot spot a slogan or a sentence that defines a thing by what it is not; those need a reader, who should judge each line together with the lines around it.

**For the agent,** the aim is to be followed exactly: one rule per bullet, the trigger before the action ("Before each commit, run…"), exact file paths and names, and no history or attribution the agent has to skip.

Two rules apply to both kinds, and a second script enforces them ([tools/docs.py](../tools/docs.py)):

- Every file reference is a clickable link: relative inside the repository, a full GitHub address for another repository. A reviewer clicks instead of searching.
- Every diagram is an SVG drawn by a script ([tools/diagrams.py](../tools/diagrams.py)), with its text generated from the SVG and placed underneath in a folded block. People see the picture and a model reads the text. The check fails if the two no longer match. There are no drawings made of text characters, which break on narrow screens and are hard for a model to read.

The agent had read those repositories and still ignored both conventions at first. A convention the agent knows about is not one it follows. Only the script made them stick.

## A fresh reviewer

Review finished work in a new session that sees only the requirements and the change. It has not followed the implementer's reasoning, so it notices different mistakes. The rule holds for documents too. One requirement asks a fresh reviewer to read every README and CLAUDE-PROJECT.md against the specification. The session that first read them found and fixed seven disagreements, and still left the review open: having read and edited the files, it was no fresh reader of them.

## Secrets

The agent never sees a password. Here, credentials are encrypted files that only the author's Windows account can decrypt, created by the author with a command that prompts for the password. Scripts load them, and nothing prints, logs or commits them. On the lab's Linux virtual machine they sit in an environment file that only root and the `pcm` group can read (the [system design](../spec/design/system.md) records the choice).
