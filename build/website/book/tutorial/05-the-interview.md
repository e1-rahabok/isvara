# 5. The interview

## Purpose

A goal such as "export the inventory" leaves dozens of things open. Which VMs? What happens to a powered-off one? Which columns? If nobody asks, the agent answers each of these itself while it builds, and you find out which answers you disagree with when you see the result. The interview moves those questions to the start, where an answer costs a few words.

The interview gathers input. It asks you for what only you know: goals, scope, what users expect, field knowledge, constraints, assumptions to confirm, and the reasons behind them. The agent decides everything else.

## Four kinds of finding

The agent reads the repositories and lists four kinds of finding.

| Kind | Meaning | Example |
|---|---|---|
| Conflict | Two documents disagree | One says the dashboard computes totals; another says it only reads them |
| Undecided | Something is marked "later" or left blank | "Columns: to be decided" |
| Unstated assumption | Code relies on something no document states | The dashboard expects memory in GB |
| Missing requirement | An outcome is wanted with no way to check it | "The figures must match vCenter" |

Each finding the agent cannot settle from the files becomes a question. Surveys of separate parts do not depend on each other, so run them in parallel and ask each to link the exact lines that prove a finding.

## Three piles

![Three piles of questions](../images/tutorial-piles.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Reaches the person; blue = The architect decides; grey = Looked up.

Boxes, nested as drawn:
- **Everything the agent found**: Conflicts, undecided items, unstated assumptions, missing requirements
- **Input only you can give** (Reaches the person): Does a template count as a VM? Who reads the dashboard?
- **Design the architect decides** (The architect decides): CSV or JSON for the export? Written with options and reasons
- **Facts to look up** (Looked up): Which file lists the columns? Look the answer up in the files

Arrows (from, to, label):
- Everything the agent found --> Input only you can give
- Everything the agent found --> Design the architect decides
- Everything the agent found --> Facts to look up

Notes on the diagram:
- Only the first pile reaches you, each question with the assumption the agent works on until you answer.

Arrows: `-->` solid, `..>` dashed.

</details>

Before any question reaches you, the agent sorts it:

- **Input only you can give.** Does a template count as a VM?
- **A design the agent decides.** CSV or JSON for the export? The agent writes the options and the reasons, and you read them.
- **A fact it can look up.** Which file lists the columns? The agent reads it.

Only the first pile reaches you. An interview full of questions the agent could answer wastes your time and your trust.

## Questions that ask for input

Do not ask you to approve a recommendation. A question that offers options and a recommended answer gets "Agree" most of the time, and the agent then treats every "Agree" as an order. Ask for knowledge instead.

An example. The agent asks when a figure counts as stale and recommends 15 minutes. You answer with a rule and its reason: "If a figure is older than a day, show it greyed out with its date." The rule is your input. The agent turns it into a number and a design.

## Parts of a good question

Each question has the same parts:

- what the files say now, with links to the lines;
- the input needed, in your words, with no term only the agent knows;
- what it blocks;
- the working assumption the agent uses until you answer, and what it will do with each likely answer;
- an empty `Answer:` line.

The working assumption keeps the work moving and shows you what will be built if you say nothing. Record it as an assumption ([chapter 6](06-constraints-assumptions-risks-dependencies.md)). Your answer confirms it or replaces it.

A question you cannot understand costs a full round trip. If it names a file type, a tool or an ID you have never seen, send it back: "Say that for someone who has not seen the files."

Answer by editing the file in the repository, in your own time. An answer given in chat scrolls away, and the next session cannot see it.

## Data the agent can read

Before it asks, the agent reads whatever it can reach: the documents, the code, the glossary, and any system it has access to. If the answer sits in an analytics account the agent cannot open, the question says where the answer is and offers another way: give access, and the agent reads it. Meanwhile the design rests on a stated assumption.

## Answers and where they go

An answer changes the specification directly. It goes into the goal, scope line, constraint, assumption or requirement it affects, with your words as the reason. Nothing else needs to record it.

Expect more than one round. Writing the requirements from the first round's answers raises smaller and more precise questions: names, exact numbers, limits. Keep each round as a record, with your answers exactly as written, and let requirements cite them by question number.

## Exercise

Ask your agent to survey one of your repositories for the four kinds of finding, with a link to the line for each. Sort its questions into the three piles. Only the first pile should reach you.
