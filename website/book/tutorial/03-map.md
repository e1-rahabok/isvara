# 3. The map

## Purpose

Before any work, write down what the system is today: its parts, where each runs, what talks to what, and how each is built and tested. One page is enough. The agent writes it from a survey of the code, and you correct it.

![A sample map: the inventory export](../images/tutorial-map.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Exists today; white = Planned, dashed; orange = Tested only in the lab.

Boxes, nested as drawn:
- **vCenter** (Tested only in the lab): The lab's, read-only account
- **Export script** (Exists today): Writes the inventory Test: a fake vCenter
- **inventory.csv** (Exists today): The file the two parts share
- **Dashboard** (Exists today): Reads the file; test: a page test
- **Written beside the map**: Where each part runs and how it is built and tested, each marked anywhere or needs the lab. The scope says the alert mail is out of the first release.
- **Alert mail** (Planned, dashed): Mails when memory is nearly full

Arrows (from, to, label):
- vCenter --> Export script: reads
- Export script --> inventory.csv: writes
- inventory.csv --> Dashboard: reads
- Dashboard ..> Alert mail: planned

Arrows: `-->` solid, `..>` dashed.

</details>

## Keep today apart from tomorrow

The most useful thing a map does is separate what exists from what is planned. A document that mixes the two misleads the agent. It reads "alerts are mailed", finds no code that mails anything, and either invents the code or stops trusting the document.

Mark every statement as present or planned. Put the plan on its own line and say whether it is in scope. One line saying "the alert mail is planned and out of the first release" stops a whole class of wrong turns.

## Building the map with the agent

Ask the agent to read the repositories and describe the system in its own words, before you give it your description. Its account will be partly wrong. Each wrong part points at a gap in your documentation: a file that is out of date, or a fact that was never written.

Correct the documents as well as the conversation. Otherwise the next session makes the same mistake.

## Contents

- A table of the parts: what each is, where it runs, what it talks to.
- Where each kind of thing comes from: data, definitions, content.
- The modes the system runs in, when there are several, such as sample data and a live lab.
- What exists now and what is planned. The scope itself is in the brief ([chapter 4](04-goals-and-scope.md)).
- The environments: hosts, how they are reached, and where secrets are kept. Never the secrets themselves.
- How to build and test each part, marked "runs anywhere" or "needs the lab".

The last point matters. An agent that works only on GitHub cannot run a test that needs a lab behind a VPN. If the map does not say so, the agent skips the test quietly or reports that it passed.

## Common mistakes

- Writing the map from memory instead of from a survey of the code.
- Describing the plan as if it were the present.
- Leaving unfinished lines marked "to do". Fill them in, or turn them into questions for the interview.

## Exercise

Ask your agent to describe your system without help. Count what it gets wrong, and for each error find the document that misled it.
