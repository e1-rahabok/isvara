# 17. Your first project

You have read the method. Now run it once on your own work. Plan a week of evenings.

![The first project in seven days](../images/tutorial-week.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = You lead; blue = Architect leads; grey = Implementer and QA.

Boxes, nested as drawn:
- **Day 1** (You lead): Set up the agent Map and brief
- **Day 2**: Interview Conditions
- **Day 3** (Architect leads): Three requirements, one worked in full
- **Day 4** (Architect leads): Design, test plan, first check
- **Day 5** (Architect leads): Roadmap, merge, hand-offs
- **Day 6** (Implementer and QA): Build, QA, merge, the report
- **Day 7** (You lead): One correction through the spec
- **The loop of day 6 and day 7**: Your input or a correction, the specification changes first, the hand-offs go out, the build, QA's report, a failed test goes back to the implementer, the merge after QA passes, and the architect's report to you.

Arrows (from, to, label):
- Day 1 --> Day 2
- Day 2 --> Day 3
- Day 3 --> Day 4
- Day 4 --> Day 5
- Day 5 --> Day 6
- Day 6 --> Day 7

Arrows: `-->` solid, `..>` dashed.

</details>

In one week you go through every step: your input, the specification, the hand-offs, the build, QA's report, the merge and one correction. The example below is invented. Use your own work in its place.

## Tools

- A GitHub account, and one private repository for the project.
- An AI coding agent that can read and change files in that repository, such as Claude Code. You start three sessions of it, one for each role ([chapter 13](13-working-with-the-agent.md), section Setting up the agent).
- A test environment you may break: a homelab, a nested lab, or a read-only account on a non-production vCenter or VCF Operations. Never give the agent an administrator credential to production.

## A project with one seam

Pick something small that has two parts sharing one thing. Two parts are enough to learn every step, because the shared thing is your first seam. Ideas from an administrator's week:

| Part one | Part two | The seam |
|---|---|---|
| A PowerCLI script that exports VM inventory to CSV | A spreadsheet or dashboard that reads the CSV | The column names, units and order |
| A capacity report script | The threshold sheet it reads | Each threshold's name and value |
| An alert definition in VCF Operations | The runbook the on-call engineer follows | The alert's name and what triggers it |

The rest of this chapter uses the first row: an inventory script and the dashboard that reads its CSV file.

## The week at a glance

| Day | You do | Files that change |
|---|---|---|
| 1 | Set up the agent; map; write goals | CLAUDE.md, DESIGN.md, BRIEF.md |
| 2 | Answer the interview; add constraints | OPEN-QUESTIONS.md, BRIEF.md |
| 3 | Requirements, one worked in full | Requirement file, GLOSSARY.md |
| 4 | Design, test plan, first check | DESIGN.md, TEST-PLAN.md, a check |
| 5 | Roadmap; merge the specification; hand-offs | ROADMAP.md |
| 6 | Build, QA, merge, the architect's report | Code; QA's report |
| 7 | One correction through the specification | The specification, then the code |

## Day 1: setup, map and brief

- Copy the [templates](templates) into the repository. Copy CLAUDE.md and CLAUDE-PROJECT.md as they are and fill in the angle-bracket fields.
- Set up the agent before the first prompt: CLAUDE.md, the project instructions, memory and the three sessions ([chapter 13](13-working-with-the-agent.md), section Setting up the agent). Start the architect session with the prompt in that chapter.
- Prompt to paste into the architect: "Read the script and the dashboard. Draft the structure section of DESIGN.md: the parts, what each reads and writes, and what is shared. Mark each statement as what exists today or what is planned."
- Read its draft. Count what it got wrong, and fix the documents ([chapter 3](03-map.md)). Typical mistakes: it describes what you plan as if it already exists, or it misses that the dashboard expects memory in GB while the script writes MB.
- Write the goals and scope of BRIEF.md yourself, in a few lines ([chapter 4](04-goals-and-scope.md)): who reads the dashboard, what they decide from it, and what is out, for example other vendors' hypervisors.
- Also write the Users table of BRIEF.md: your own background, in your words. The agent writes every reply for it.

## Day 2: the interview and the conditions

- Prompt: "Interview me. List conflicts, undecided items, unstated assumptions and missing requirements. For each question say what you will assume until I answer. Write them in OPEN-QUESTIONS.md. Ask me only for input."
- Answer in OPEN-QUESTIONS.md, in a word where you can ([chapter 5](05-the-interview.md)). Expect questions such as: what happens to a VM that is powered off? Does a template count as a VM?
- Cross out every question the agent could have answered from the code or from general VMware knowledge, and every design question it should have decided. Tell it so; the next round will be shorter.
- Add your constraints to BRIEF.md with their reasons, for example: the script runs with a read-only vCenter account ([chapter 6](06-constraints-assumptions-risks-dependencies.md)). Let the agent add the assumptions it found, each with how it will be checked, and write one risk with its response.

## Day 3: requirements, with one worked in full

- Prompt: "Draft three requirements from my answers, each with Why, Source, Given-When-Then and a test scenario. One is a failure case. Write at least one test scenario for each that would fail if its Why were not met."
- Compare the draft with the worked pair below, and add the case the field knows and the draft missed.

The empty template is in [templates/REQUIREMENTS.md](templates/REQUIREMENTS.md). Here is the first requirement of the invented project, filled in:

> ### Memory is exported in GB
>
> Why: the dashboard's capacity chart sums memory in GB, and a figure in MB would show a total 1,024 times too large to the on-call team.
>
> Source: the person's answer to the second question ("capacity is read in GB").
>
> - Given a vCenter that holds a VM with 8,192 MB of memory
> - When the script exports the inventory
> - Then the row of that VM has `memory_gb` equal to 8
> - And the column holds a number with no unit text
>
> Test scenarios:
> - First test (anywhere, automated by a test against a fake vCenter): the fake holds one VM of 8,192 MB; the script's CSV has `memory_gb` 8.
> - Second test (anywhere, automated by a page test): the dashboard loads that CSV; its total memory reads 8 GB. The test fails when the script writes MB, because the dashboard then reads 8,192 GB. This is the scenario that fails if the Why is not met.

- Read the pair against the questions of [chapter 7](07-requirements-and-acceptance.md): does the reason say what goes wrong for a user, and does one scenario fail when the reason is unmet? A test that compares the CSV with the script's own description only proves that the two agree with each other.
- Add every new ID to GLOSSARY.md with its meaning.

## Day 4: design, test plan and check

- Prompt: "Fill in DESIGN.md: the CSV as a contract with its owner and its consumer, and two or three design choices, each with the options you rejected and why. Then write TEST-PLAN.md: which tests run anywhere, which need my lab, and the data each uses."
- Read each choice and ask "why" where a reason is missing ([chapter 8](08-design.md), [chapter 9](09-seams-and-owners.md)). The master copy of the column list is one of them: the script defines the columns, and the dashboard follows.
- Prompt: "Write a check that reads the script's column list and the dashboard's expected columns, and fails when they differ."
- Rename one column on purpose. The check must fail. Undo it ([chapter 11](11-checks.md)).

## Day 5: roadmap, specification merge and hand-offs

- Prompt: "Write ROADMAP.md with a first milestone: one vCenter, three columns, end to end, with a line for each of the three requirements. Mark the first milestone in progress."
- Open a pull request that holds only the specification: brief, requirements, design, test plan and roadmap. Its description holds the line `Roadmap: M1, <the start of its line>`, where M1 is the first milestone. Ask the agent to merge it.
- Prompt: "The specification is merged. Write the hand-off for the implementer and the hand-off for QA, as chapter 13 shows: requirement IDs, test scenario IDs, the specification commit, the checks to pass, and how to report."
- Open two new sessions and paste one hand-off into each. You talk to neither again; they report to the architect.

## Day 6: build, QA, merge and report

- The implementer builds on its own branch, runs the checks, and lists each test scenario with its result and proof in the pull request. It leaves the pull request unmerged and asks for QA.
- QA runs every scenario itself and posts one report on the pull request: a row for each scenario with what was done, the result and the proof. Read the report with the section on review below.
- The first QA report often fails a build, and that is the method working: the implementer fixes it and asks QA again. Do not step in.
- When QA passes, the implementer merges. The architect checks that every scenario has a row, ticks the roadmap line with a link to QA's report, and reports to you: what went wrong, what the specification now says, and what QA saw.
- Open the result yourself, where its user would: the dashboard in a browser, the CSV in a spreadsheet.

## Day 7: a correction through the specification

- Tell the architect something you know from the field and the specification does not: "A template is not a VM and must never appear in the CSV."
- The architect asks itself why the specification missed it, adds the requirement with its reason and its source, merges the change, and writes new hand-offs. The implementer then searches the files for the fact the requirement states and ignores your words.
- Prompt if it jumps to the code: "Stay in the method. Why did the specification miss this, and what does it say now?"
- Write the lessons of the week in a short case log, as [chapter 16](16-case-study.md) does.

## Reviewing an agent's pull request

You do not need to read code to review an agent's work. You read the proof, ask the agent to explain, and try the result. Open the pull request on GitHub: its Conversation tab holds the description and QA's report, its Files changed tab lists each file, and its Checks list shows a green tick or a red cross for each automatic check.

| Look at | Question to ask | A good answer |
|---|---|---|
| The description | Which line of the roadmap is this? | A `Roadmap:` line that exists |
| The requirements | Which requirements does it serve? | IDs from the hand-off, and no others |
| Files changed | Which specification files did it change? | None, for a build |
| Files changed | Did you weaken, skip or delete a test? | None; each changed test is listed |
| The checks list | Are all checks green? | Every check ticked, none pending |
| The list of scenarios | Where is the proof of each scenario? | A command with its last lines, or a screenshot |
| QA's report | Who ran it, and did it run each scenario itself? | A separate session; a row for each scenario |
| QA's verdict | Which rows failed, and are they fixed? | A pass, after any failed rows are fixed |
| Rows not run | Which rule of the test plan allows that? | A rule that is named |
| Credentials | Does any file hold a password or a private address? | No |
| Warnings | Does a contract change, a choice reverse, a file go? | A warning at the top, when so |

Then do three things yourself:

- **Ask for an explanation:** "Explain each changed file in my words: what it did before, what it does now, and what would break if it were wrong."
- **Try the result where its user will.** Open the dashboard, the page or the report the way the reader would, with a case you know the answer to.
- **Ask for the proof behind any claim.** A claim without proof sends the work back.

Questions that expose a claim without proof:

- "How do you know?"
- "Show me the command and its last lines."
- "Which row of QA's report says that?"
- "What would fail if this were wrong?"
- "What did you not run, and why?"

## Common mistakes of a first project

In the order they appear, each with the prompt that corrects it.

1. **The map describes plans as fact.** "Mark each statement as what exists today or what is planned, and show me the file that proves each."
2. **A rule stays in the chat.** "Write that rule into CLAUDE.md or CLAUDE-PROJECT.md, and tell me which file."
3. **The agent builds before the interview ends.** "Is the interview done? List what is still open."
4. **The agent asks you to choose a design.** "Decide, write the options you rejected and why, and ask me only for input."
5. **A requirement has no reason or no test.** "Add Why, Source and a test scenario that fails if the Why is not met."
6. **A test compares the build with its own description.** "What would this test do if the code were wrong? Write one that fails then."
7. **The agent tests its own build.** "Who tested this, in which session, and where is the proof? Start QA from the hand-off."
8. **The implementer changes the specification.** "Stop. Report to the architect that the specification is wrong or silent."
9. **A correction fixes one sentence.** "Why did the specification miss this? Change it, then search for the fact and ignore my words."
10. **The agent reports work done without proof.** "Read it on the main branch and show me the proof."
11. **Replies are full of IDs and file paths.** "Say that for someone who has not seen the files."
12. **The roadmap lags the work.** "Name every merged pull request on its roadmap line, and tick a line only with QA's report."
13. **A check is weakened to pass.** "Restore the check. A failure is a bug to fix or a question for me."
14. **An administrator credential reaches the agent.** Revoke it, and give the agent a read-only account on a non-production system.

## Worked examples

Each repository below was built with this method. Open the file for the step you are on and compare it with yours.

| Step | Where to look | Repository |
|---|---|---|
| Brief and goals | [spec/brief.md](../spec/brief.md) | private-cloud-workspace |
| Interview | [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md), [spec/author-input](../spec/author-input) | private-cloud-workspace |
| Requirement with Why and tests | [spec/requirements/workspace.md](../spec/requirements/workspace.md) | private-cloud-workspace |
| Design choices | [spec/design/system.md](../spec/design/system.md) | private-cloud-workspace |
| Test plan | [spec/test-plan.md](../spec/test-plan.md) | private-cloud-workspace |
| Roadmap and its ledger | [ROADMAP.md](../ROADMAP.md) | private-cloud-workspace |
| Rules for the agent | [CLAUDE.md](../CLAUDE.md), [CLAUDE-PROJECT.md](../CLAUDE-PROJECT.md) | private-cloud-workspace |
| A check that fails a change | [tools/](../tools) | private-cloud-workspace |
| Requirements of one part | [project/requirements](https://github.com/e1-rahabok/agent-e2/tree/main/project/requirements) | [agent-e2](https://github.com/e1-rahabok/agent-e2) |
| Requirements of an adapter | [spec/requirements](https://github.com/e1-rahabok/PCM-Adapter/tree/main/spec/requirements) | [PCM-Adapter](https://github.com/e1-rahabok/PCM-Adapter) |
| A specification beside generated code | [pcm](https://github.com/e1-rahabok/private-cloud-manager/tree/main/pcm) | [private-cloud-manager](https://github.com/e1-rahabok/private-cloud-manager) |
| A website with its own requirements | [spec/requirements](https://github.com/e1-rahabok/isvara/tree/main/spec/requirements) | [isvara](https://github.com/e1-rahabok/isvara) |

## Signs that it works

- A new session starts work without you explaining the system again.
- The agent asks you fewer questions each round, and better ones.
- A broken seam is caught by the check, before you see it on the dashboard.
- When the agent says it is done, QA's report shows a proof for each scenario.

## Signs that it slips

- The agent builds before the questions are answered. Ask it: "Is the interview done?"
- A file and the code disagree, and nobody noticed. Add a check.
- Your answers stay in the chat. Move them into the files.
- The plan grows past what you meant. Ask what each item is for ([chapter 13](13-working-with-the-agent.md)).
- The agent asks you to choose between designs. Ask it for the reasons and the choice instead, and give it the input it is missing.
- Nobody tested the build but the session that wrote it. Start QA from the hand-off.

## Exercise

Pick your project and fill in this sentence before you start: "Part one is ..., part two is ..., and the thing they share is ...". If you cannot name the shared thing, pick another project.

## Self-check

You have done the method once when all of these are true:

- A requirement of yours changed through the specification first, and the code followed.
- One QA report failed a build, and the implementer fixed it.
- One rule moved from a chat into a file, and a new session obeyed it with no reminder.
- Each requirement has a Why, a Source and a test scenario that would fail if the Why were not met.
- The roadmap names each merged pull request on its line.
