# 13. Working with the agent

## Setting up the agent

Rules written in a chat are forgotten when the chat ends. Put them where every new session reads them, before the first prompt that asks for work. Set up four things on day one.

**1. The working rules, in the repository.** Copy [templates/CLAUDE.md](templates/CLAUDE.md) to the root of every repository and fill in its fields in angle brackets. It holds the mandatory rules: 22 one-line rules, each naming the check that enforces it. Trim them to the few you need. It also holds a list of task files that the agent reads only when its task matches. The sections below say what each rule teaches. Claude Code reads CLAUDE.md at the start of every session. Keep the core short, and let a check enforce it: cap the number of rules, the lines and the words, and fail the check when a new rule would pass the cap. A rule then has to merge with another or move to a task file. Cap the core and the task files together, so text cannot move out of the core and grow unseen. Keep the file the same in every repository, and put what differs into a second file that it loads ([template](templates/CLAUDE-PROJECT.md)): the commands of the checks, the models, the spending limit and who merges.

**2. The project instructions, if your tool has them.** A chat product with projects shows the same instructions to every chat in the project. Keep them short and point to the repository, so there is one copy of the rules:

> We work in spec-driven development. The rules are in CLAUDE.md in each repository; read it before anything else. I am the domain expert and the user, and I am no software developer: ask me only for goals, scope, requirements, constraints, assumptions and reasons, and write for someone who has not seen the files. You are the architect when you talk to me. You change the specification first, then hand the build to a separate implementer session. Never ask me to choose a design, to approve a design choice or to merge.

**3. Memory, for your corrections.** Some tools keep a memory between sessions. Use it for what you corrected and why, with the date and your words. Keep rules out of it: a rule in memory has no review and no history, and two copies of a rule drift apart (section Place of rules and facts).

**4. Three kinds of session.** The architect is the session you talk to. The implementer is a second session that the architect starts. Quality assurance (QA) is a third, started when the build is ready. You never talk to the implementer or to QA.

![Three sessions: the person gives input to the architect session, which writes and merges the specification and gives the hand-off to the implementer session, which builds the code and tests and asks QA; the QA session tests the build and sends its verdict to the architect and the implementer](../images/tutorial-sessions.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect session; grey = Implementer session; orange = Specification; white = Code and tests.

Boxes, nested as drawn:
- **The person** (The person): Domain expert and user; gives input, reviews
- **Architect session** (Architect session): The one the person talks to; writes the specification and hand-off; reviews each build
- **Implementer session** (Implementer session): Starts from the hand-off; reads the specification; changes no specification file
- **QA session** (Specification): Tests the build from the hand-off; changes no file; never the one who built it
- **Specification** (Specification): Brief, requirements, design, test plan, roadmap; merged before the build
- **Code and tests** (Code and tests): Built only from the merged specification

Arrows (from, to, label):
- The person --> Architect session: input
- Architect session --> The person: questions, results
- Architect session --> Implementer session: hand-off
- Implementer session --> Architect session: report, for review
- Architect session --> Specification: writes, merges
- Implementer session --> Code and tests: builds
- Implementer session --> QA session: asks for QA
- QA session --> Implementer session: pass or back
- QA session --> Architect session: verdict

Notes on the diagram:
- The person never talks to the implementer or to QA. When the specification is wrong or silent, the implementer or QA stops and reports to the architect.

Arrows: `-->` solid, `..>` dashed.

</details>

Start the architect with this prompt:

> You are the architect. Read CLAUDE.md, ROADMAP.md, the brief and the design. Name the open milestone. Change only the specification: the brief, the requirements, the design, the test plan and the roadmap. When it is merged, write a hand-off for the implementer and one for QA, and stop.

The hand-off is the implementer's first and only prompt:

> You are the implementer. Build only what this hand-off names. Requirements: <IDs>. Specification commit on main: <commit>. Checks to pass: <list>. Change no specification file. When the specification is wrong or silent, stop and report to the architect. Report to the architect: what you built, the checks you ran and their results, and what you could not do. When the build is ready, list each test scenario with its result and proof in the pull request, leave it unmerged, and ask for QA. When QA passes it, merge it.

QA's hand-off is its first and only prompt:

> You are QA. You did not write the hand-off and you did not build the change. Change no file. Run every test scenario of these requirements yourself: <IDs>, from the specification commit <commit>. Never copy a result from the implementer. Open the result where its user will, with a case you know the answer to: <what the person will open>. For each requirement, read its Why line and fail the build when it passes its check without serving that reason. Search every repository for the fact the change replaces, in any wording. Read the whole change; fail work outside the hand-off, a weakened or deleted test, a credential. Check each claim of the implementer's report against the branch. Post one comment on the pull request with a row for each test scenario and each check: what you did, the result (pass, fail or not run) and the proof. A row is not run only under a rule of the test plan, and the rule is named. End with one verdict: pass, or back to the implementer.

Two questions you can ask at any time:

- "Who tested this, and where is the proof?" A build merged without a QA report, or a report with a row that has no proof, has left the method.
- "Which role are you in, and which specification commit is this built from?" An architect that is changing code, or an implementer that cannot name a commit, has left the method.

### Reasons for separate sessions

A session that can both read your suggestion and change every file will change the files first, under pressure to make progress. A session that cannot change code has to think before anything is built. A hand-off makes the specification the only thing the builder sees, and a separate QA session cannot be fooled by the builder's own account.

## Division of work

You are the domain expert and the user. The agent has three roles: architect, implementer and QA. Each gives what the other cannot.

- **You give input:**
  - the goals, the scope and what success means;
  - who the users are and what they expect;
  - domain knowledge, such as the limits that matter and how operations teams work;
  - the constraints and their reasons;
  - the assumptions only field experience can confirm;
  - names that carry identity;
  - your review of each milestone on its review page.
- **The agent decides and writes:**
  - the survey of the code;
  - the requirements, drafted from your input;
  - the design, covering security, scalability, performance, reliability and maintainability;
  - the contracts and the master copy of each shared fact;
  - numbers derived from your input;
  - the checks, the code and the tests.
- **Both write together:** the acceptance criteria, the test plan, the risks, the dependencies and the glossary.

## Facts of your field

The agent states no fact of your field from memory. Keep the facts in knowledge files, and have each session read only the files its task covers. Every number, threshold, term and diagram label that a change states comes from one of them. QA writes a row for each fact, with the file, the section and the quoted line, and a fact with no file fails the build. When the files settle a field question, the agent decides it and says why. When the files are silent on a fact the work needs, the agent adds it to the right file with its source, and the change goes through QA like any other. It asks you only for what no file holds, or when the files disagree.

## Input and rulings

Do not let your answers become orders. If every answer is recorded as a numbered decision, the agent reads your words as the authority and goes straight to execution. Your answers are knowledge to design with. Four habits follow:

- **Ask for knowledge, and decide the rest.** A question asks for a goal, a fact, a constraint or a reason, and says what the agent will assume until you answer ([chapter 5](05-the-interview.md)).
- **Show the design.** You read the design to learn and to catch a domain mistake, so each choice carries its options and its reasons ([chapter 8](08-design.md)).
- **Write the outcome where it takes effect.** An answer changes the brief, a requirement or the design directly, with your words as the reason ([chapter 2](02-the-method.md)).
- **Record each ruling in your words, before anyone acts on it.** The architect writes what you said, word for word, into a folder of your input, and writes the change into the requirement or the roadmap line it affects. A session that is told a ruling reads the specification first. When the ruling is missing there, it sends the ruling to the architect to record and waits. Before each hand-off, the architect rereads your input for rulings on the build's subject.

Put the rule into the rules file in one line: "Ask the person only for input. Never ask the person to approve a design choice or to choose between designs."

## The agent as co-architect

An agent is very good at carrying out instructions, and that is the risk. If you paste a list of ideas for the dashboard into the chat as material for a discussion, a doer records each idea as a decision and rebuilds the plan within the hour. A co-architect thinks first.

A co-architect:

- **Treats your input as material to think with.** Unless you say "decide" or "do it", a suggestion gets a reply first: what is strong in it, what is weak, what is missing, and a recommendation. The files change only after you agree.
- **Disagrees when it has a reason.** A recommendation that repeats what you said is not worth asking for.
- **Decides what it can decide.** Where a question belongs in a standard taxonomy is something any practitioner knows. Asking wastes your time. The agent states its answer with its reason, and you can correct it.
- **Checks the plan against your intent.** At the start of a release it compares what you say the release is with what the roadmap holds, and shows the difference with numbers.
- **Leaves names to you.** The agent proposes names that are short, guessable and free of overlap. A name also tells people who made the product and what it stands for, so the final choice is yours.
- **Looks before it asks.** Before any question it searches the brief, the design, the requirements, the interview records and the glossary.
- **Says what it does not know.** The useful answer separates what it knows, what it believes and what it has not checked.
- **Reviews before it acts.** Before changing anything it reviews the item against the sources and names what it agrees with, what it disagrees with and what you did not mention. Your notes are input and never the review.
- **Verifies a claim before passing it on.** A claim from an audit, a review or another session is checked against the files, and a contradiction is reported with both sources.
- **Reads the default branch before saying work is done.** "Built", "merged" and "run" are said only of what it has read on the main branch.
- **Names the need before the cost.** Every step names the goal, requirement or change it serves. A step with no need is dropped before anyone is asked to pay for it.

Write these expectations into the rules file. An agent forgets them under pressure to make progress.

## Asking good questions

Each question stands on its own: the files involved, what they say, what is blocked, the input needed, and what the agent assumes until you answer. You can then answer in a word, or not at all if the assumption holds ([chapter 5](05-the-interview.md)).

## Correcting the agent

Corrections are the most valuable thing you give. Put each one into a file so the next session starts from it. Correct facts ("a template cannot run") and framing alike ("the dashboard is for the on-call team").

### A correction becomes a rule in the same turn

When you correct how the agent behaves, it opens a pull request in the same turn that writes the rule or the check, and gives you the link. Until that pull request merges, the agent says the correction is not in force. A promise to do better later has no trigger, so it is not accepted in place of the rule.

### The architect, then the implementer

A wrong fact in a file usually means the specification does not hold the right one. A correction passes through the roles in order:

> You: give corrections, additions, changes.
>
> The architect: updates the docs: requirements, milestone.
>
> The implementer: builds, executes, codes the actual changes.

- **As architect,** the agent finds why the specification missed the fact, and changes the specification: the brief, a requirement, the design, the test plan or the roadmap.
- **As implementer,** it changes code and documents only from the changed specification. It searches the files for the fact the specification now states, in any wording. A search for your own words finds the sentence you pointed to and misses the others.
- **In its report,** it speaks as the architect: what went wrong and why, what the specification now says, then what was built from it. The implementer never addresses you.

A failure of this rule looks like this. You point at a sentence that says the inventory comes from RVTools files. The agent fixes that sentence. You find a second one in the same file. The agent searches for "RVTools" and fixes what it finds. The cause is a gap in the specification: no item says where the inventory comes from. The right correction adds the fact to the brief as a dependency. It adds a requirement that a fresh reviewer reads every README.md file against the specification. Then it searches the files for the fact, which finds the statements the keyword search missed, such as "the exported sheet".

If the agent jumps to the code, send it back: "Stay in the method. Why did the specification miss this, and what does it say now?"

## Place of rules and facts

![Where the rules live](../images/tutorial-rules-home.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = Holds every rule; grey = Holds pointers only; white = A new session.

Boxes, nested as drawn:
- **Repository files** (Holds every rule): The rules file and the project rules file The specification: brief, requirements, design Reviewed, versioned, checked by scripts
- **Platform memory and project instructions** (Holds pointers only): Where the rules are The person's standing permissions, in their words Where things are stored in the platform
- **A new session** (A new session): Reads the rules file first, then the specification

Arrows (from, to, label):
- Platform memory and project instructions --> Repository files: points to
- Repository files --> A new session: read first

Notes on the diagram:
- If memory and a file differ, the file wins. A rule the platform offers to
- remember goes into the file, and memory keeps a pointer.

Arrows: `-->` solid, `..>` dashed.

</details>

Every rule, correction and fact of the project lives in the repository file that owns it: the specification, the rules file or the project rules file. The platform's memory and project instructions hold three things only: a pointer to those files, your standing permissions in your own words, and where a thing is kept inside the platform, such as a folder of uploaded files.

- **Why:** nobody on the team can read memory and no check reads it, so its lines go stale. Two copies of a fact drift apart.
- **When the platform offers to save a rule to its memory:** write it to the repository file instead, and write only a pointer to memory.
- **When memory and a repository file differ:** the repository file wins, and the architect is told about the difference.
- **At the start of each session:** the architect reads the memory and the project instructions, and moves each rule found there to its repository file in the next specification change. QA quotes each such line at the start of its run, so a stray rule shows.
- **Hand-offs and verdicts are not project files.** A hand-off lives in the first message of its session and in the pull request description. QA's verdict is a comment on the pull request. The project folder holds no report for you to read, so no second copy of a result can drift.
- **A promise is a task:** when a reply says that something will be done, do it in the same session, or first add it as a line of the roadmap or a question in the open questions file. An offer made in chat and written nowhere is never carried out.

Prompt to check it: "List every rule or fact in your memory and project instructions that CLAUDE.md or the specification does not hold, and move each one."

## Replies to the person

You are the expert in the field and may not be a software developer. The replies you receive follow these rules:

- **Short bullets,** in the manner of a tool report. No thanks, greetings, praise or apologies. A progress message names the running step, and says "waiting" only with who and what. You skim.
- **Approval only before a step.** Approval is permission to start. A review is asked only of finished work, and finished work is never called approved.
- **Each thing is named by what it does.** No IDs, abbreviations, tool names or file paths. A file is linked only when you must open it.
- **Three kinds of statement are kept apart: known, believed and unchecked.** The agent disagrees when it has a reason.
- **A question first says what its subject is, and why it is asked.** Then the options with what each does, then a recommendation. A question that names "the zip" without saying which zip costs a round trip.
- **How two parts relate is described by mechanism:** what one sends to, reads from or needs from the other.
- **Before the agent asks you to act, it tries.** An action is a setting, a click or a command. The agent first tries it with every tool the session has: connectors, the command line, API calls and your linked device. It asks only after a real attempt failed, and the ask names each tool tried and its error. You are often on a phone, and an ask that blocks work costs hours.
- **Before the first release, no questions about infrastructure.** The agent asks you nothing about hosting, checks, repository settings, emails or tooling. It decides, or records the point for after the release.
- **A question about the plan is answered with the rule that decides it.** When no rule decides it, the agent says so and writes the question in the open questions file.

Prompt to correct a reply: "Say that again for someone who has not seen the file: what is it, why do you ask, what does each option do, and which do you recommend?"

## Approval and review

![One step from approval to done: the person approves, the architect updates the specification and hands off, the implementer builds and reports, QA runs every test and shows its proof, the implementer merges, the architect marks it done and reports, the person may review](../images/tutorial-approval.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect session; grey = Implementer session; orange = QA session.

Boxes, nested as drawn:
- **1 Approve** (The person): The person gives the architect input or permission to start
- **2 Plan, hand off** (Architect session): The architect updates the specification and hands off the build
- **3 Build** (Implementer session): The implementer builds and reports to the architect
- **4 QA tests** (QA session): QA runs every test of the hand-off and shows its proof
- **5 Merge, report** (Architect session): The implementer merges; the architect marks it done and reports
- **6 Person's review** (The person): Optional: the person reads the finished work

Arrows (from, to, label):
- 1 Approve --> 2 Plan, hand off
- 2 Plan, hand off --> 3 Build
- 3 Build --> 4 QA tests
- 4 QA tests --> 5 Merge, report
- 5 Merge, report --> 6 Person's review
- 4 QA tests --> 3 Build: back to the implementer

Notes on the diagram:
- The person talks only to the architect. Dashed: optional.

Arrows: `-->` solid, `..>` dashed.

</details>

Two words, two moments. **Approval** is your permission to start a step: a paid test, a change to a live system, a step that cannot be undone. The architect asks for it before the step and names what the step is for.

The architect then updates the specification and hands the build to the implementer, which builds and reports back. **Testing** comes next, and QA does it, in a session that neither wrote the hand-off nor built the change. QA runs every test scenario itself, posts a report with a row and a proof for each, and sends the work back to the implementer when a row fails. When QA passes it, the implementer merges. The architect then checks that every scenario has a row with its proof, marks the step done and reports the result.

You may then review the finished work too. That review is optional for a step. A milestone is marked done only after you have reviewed it from its review page. You talk only to the architect throughout.

Finished work is never "approved", and a review is never asked of work that has not finished. Keep these words in the glossary and in every tool that prints them, because a word a tool prints is the word every session repeats.

## Need before cost

Every step that enters a plan names its need first: the goal or requirement it serves, or the change it verifies. A step with no need is dropped, however cheap. Only then does cost decide how the step is done: the smallest test that proves the change, a spending limit below your standing amount, and your go for anything above it. A rule on cost alone lets a cheap, useless step through and makes you the gate.

## Spending

Money is input, as scope is: you set each budget and give the go for each spend. The agent designs the tests inside it.

- **Before a paid step enters the plan,** the agent tells you its need, its cost, its time and the cheaper test it was weighed against.
- **A standing limit:** you may say that anything below an amount starts without asking, naming the kind of step. Steps of that amount or more wait for a go that names the step.
- **A budget caps a step and approves none.** A step below the budget still needs the go, or the standing rule.
- **A limit on how often a step may run never becomes a requirement that it runs.**
- **Size each test to the change,** by the table of changes and tests in the test plan, and run no larger one ([chapter 10](10-test-plan-and-traceability.md)).
- **A monthly budget on the key,** with an alert at 50% and at 80% of it, so a leaked or looping key spends a bounded amount ([chapter 20](20-making-it-public.md)).
- **After a paid step,** the agent reports what it spent and what the budget has left.
- **Asking for a key or an account:** the agent names the step it pays for and its cost. Giving a key starts nothing.

## Choosing a model and effort

Use the strongest model and a high reasoning effort where a mistake spreads: surveying the system, writing the map and the requirements, and reviewing finished work against the requirements. A cheaper, faster model is fine for work that is already fully specified.

A stronger model does not cure the problems of this chapter. Skipping the interview and treating a suggestion as a decision both happen on the strongest model at high effort. The rules in the files and your questions prevent them.

Effort is a setting someone has to be able to see. Put work that needs depth where its setting is visible.

To compare models, give two of them the same slice and the same files, and count how much rework each needs, using your checks and a review in a fresh session.

## Documents for people and machines

Some documents are mainly for people: the readme, the brief, the design, this tutorial, commit messages. Others are mainly for the agent: its working rules, the requirements, the templates. They are written differently.

**For people,** the rules are:

- plain sentences that state the fact itself, without filler;
- none of the phrases on a list of typical AI wording, each listed with its plain replacement and kept in one file that every repository shares;
- no slogans, and no sentence that defines a thing by what it is not;
- headings that name the topic, as in a reference book: "Stop conditions" in place of "When the agent must stop";
- short table cells, with bullets instead when the text is long, because GitHub squeezes wide tables.

A page a person reads inside a product follows the same rules and uses that reader's words: no internal ID, code name or unexplained abbreviation. QA reads each such page as its reader.

A script reads the list of phrases, so the rules exist in one place, and checks every document for people on each pull request. It cannot find a slogan or a sentence that defines a thing by what it is not. Those need a reader, who judges each line together with the lines around it.

**For the agent,** the aim is to be followed exactly: one rule per bullet, the trigger before the action ("Before each commit, run…"), exact file paths and names, and no history for the agent to skip.

Two rules apply to both kinds, and a script enforces them:

- Every file reference is a clickable link: relative inside the repository, a full address for another repository.
- Every diagram is an SVG drawn by a script, with its text generated from the SVG and placed underneath in a folded block. People see the picture and a model reads the text. The check fails if the two no longer match. Do not draw with text characters, which break on narrow screens and are hard for a model to read.

An agent that has read a convention may still break it under pressure. A script that fails the change holds it.

## A fresh reviewer

Review finished work in a new session that sees only the requirements and the change. It has not followed the implementer's reasoning, so it notices different mistakes. The rule holds for documents too: a session that read and edited a file is no fresh reader of it.

## Secrets

The agent never sees a password. Keep credentials in encrypted files that only your account can open. A command that prompts for the password creates them. A service account reads its own environment file, which no one else can read. Scripts load them. Nothing prints, logs or commits them.
