# 1. The limits of small chats

## The pattern

Most people start with an AI coding agent one small request at a time: add a column, fix this error, rename that file. Each request works. After a few months you own a system that nobody fully understands, the agent included. Every new chat starts with the agent reading the code to find out what the system is.

## Five problems

![Five problems of small chats, and what fixes each](../images/tutorial-problems.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = Problem; green = What fixes it.

Boxes, nested as drawn:
- **Each chat starts empty** (Problem): The agent forgets yesterday
- **Rules and facts in files** (What fixes it): the agent reads first
- **Gaps are filled silently** (Problem): Guesses get built upon
- **An interview first** (What fixes it): Questions before the build
- **The agent judges its own work** (Problem): "Done" is its opinion
- **A separate QA (quality assurance) session** (What fixes it): Runs every test, shows proof
- **Facts get copied** (Problem): Copies drift apart
- **One master copy** (What fixes it): The rest are checked against it
- **Nobody tests where parts meet** (Problem): Each side passes alone
- **A check on every seam** (What fixes it): It fails when the sides differ

Arrows (from, to, label):
- Each chat starts empty --> Rules and facts in files
- Gaps are filled silently --> An interview first
- The agent judges its own work --> A separate QA (quality assurance) session
- Facts get copied --> One master copy
- Nobody tests where parts meet --> A check on every seam

Arrows: `-->` solid, `..>` dashed.

</details>

**Each chat starts empty.** The agent does not remember yesterday. What it learned is gone unless someone wrote it in a file that it reads.

**Gaps are filled silently.** You ask for an inventory export. The agent decides on its own that powered-off VMs are skipped. The next twenty steps build on that guess, and nobody knows it was one.

**The agent judges its own work.** Without a test, "done" is only what the agent says. A mistake comes back in the same confident tone as a success.

**Facts get copied.** The same memory limit sits in the export script, in the dashboard and in a sheet. Different chats edit different copies, and the copies drift apart.

**Nobody tests where parts meet.** The script has tests and the dashboard has tests. The CSV file between them has none. Rename a column and the dashboard breaks while both test suites pass.

## Weaker remedies

A longer prompt is read once and forgotten in the next chat. A stronger model fills gaps more cleverly, but it still fills them. More small chats add more drift.

## The remedy

Write down the few things that keep the agent on track, in files it reads at the start of every session. Check the places where parts meet with scripts. The other chapters show how, in nine steps.

## Prompting and specifying

Prompting is a good way to find out what you want. The trouble starts when the prototype becomes the product and the parts multiply, because every chat has to rediscover what the others decided. Specifying means writing down what the system is and must do before you ask for the build, and keeping those notes as files.

| | Prompting | Spec-driven development |
|---|---|---|
| Start | Immediate | Days of writing and answering |
| Each change | Small and fast | Slower; the spec may change first |
| Where the system is described | In your head and the code | In files the agent reads |
| Fits | A script or a prototype | Several connected parts |

Spec-driven development has costs:

- **It takes your time.** The agent asks questions, and someone has to read them.
- **A wrong spec is built faithfully.** The agent implements a mistaken requirement as carefully as a correct one. Read the spec as you would read code.
- **Specs need upkeep.** A spec that no longer matches the system misleads every session that reads it. The checks of [chapter 11](11-checks.md) and the habit of writing corrections back keep it true.
- **The agent slips back.** Even with the method written down, it drifts back to building first and asking later. [Chapter 18](18-signs-of-failure.md) lists the signs and the question that brings it back.

## Exercise

Take a project you built with an AI agent. Write down three facts that exist in more than one place. For each, name the copy that is the real one. If you cannot, you have found your first problem.
