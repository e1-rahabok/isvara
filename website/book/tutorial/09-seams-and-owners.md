# 9. Seams and owners

## Seams

A seam is any place where two parts depend on each other: an API call, a file one part writes and another reads, a definition two parts must agree on. Bugs gather at seams, because each side is tested on its own and nobody tests where they meet. The contracts at the seams belong to the design ([chapter 8](08-design.md)), and the agent writes them.

![Parts, seams and owners](../images/tutorial-seams.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = A part; orange = A contract at a seam.

Boxes, nested as drawn:
- **Export script** (A part): Owns the column list
- **Dashboard** (A part): Reads the columns, applies the limits
- **Limits sheet** (A part): Owns each limit's name and value
- **Contract of seam 1** (A contract at a seam): Owner: the export script Consumer: the dashboard Shape: the column list in the design Check: the two column lists are equal Status: running
- **Contract of seam 2** (A contract at a seam): Owner: the limits sheet Consumers: the dashboard, later the alert mail Shape: names and values in the sheet Check: each copy equals the sheet Status: planned for the next slice

Arrows (from, to, label):
- Export script --> Dashboard: seam 1: the CSV
- Limits sheet --> Dashboard: seam 2: the limits

Notes on the diagram:
- A line between two parts with no owner is a decision not yet made. A listed field that no consumer fills is a promise nobody tests.

Arrows: `-->` solid, `..>` dashed.

</details>

List every seam as a contract with these fields:

| Field | Meaning |
|---|---|
| Owner | The part that defines the shape |
| Consumers | The parts that depend on it |
| Shape | Where the exact definition is written |
| Check | The script that proves both sides agree |
| Status | Running, planned (with its milestone), or none (with the reason) |

In the inventory export the first seam is the CSV: the script owns the column list and the dashboard reads it. The second is the limits sheet: it owns the name and value of each limit, and the dashboard reads it. The alert mail, planned for later, will read it too.

Two kinds of seam are easy to miss:

- **One definition held in several places.** If the limit lives in the sheet, the script and the dashboard, nobody thinks of it as an interface, so nobody checks it.
- **An API hidden by its own error handling.** If the dashboard turns every failure into a polite "unavailable", a renamed column shows up as "unavailable", and nobody notices an error.

## Owners

When a fact exists in more than one place, decide which copy is the master. The others are then generated from it or checked against it. Without that decision, a different session edits each copy and they drift apart.

Once a master is chosen, check it first when two copies disagree. A new design document lists "configuration" where the limits sheet says "value". The agent proposes changing the sheet to match. The sheet is the master, so the newer document is the copy that drifted.

## Seams across repositories

Skip this section until your product spans several repositories. Then one repository, the parent, specifies the seams and nothing inside the parts. It says that two sides are equal and names the check that compares them. It does not restate a formula, which belongs to the part that owns the knowledge, and it does not hold the code that applies the formula, which belongs to the part that runs it.

## Changing a seam safely

Change a contract in three steps:

1. The owner adds the new shape and keeps the old one working.
2. Each consumer moves to the new shape.
3. The owner removes the old shape.

The checks pass after every step, so a change in one repository never breaks another.

Two traps:

- **A field that no consumer fills is a promise nobody tests.** If the contract lists an `include_powered_off` flag and no consumer ever sends it, the script always uses its default. When a contract lists a field, check that some consumer sends it.
- **A document's layout is a contract once a tool reads it.** If a check finds IDs by reading the rows of a table, changing the table breaks the check. Use the same three steps.

## Exercise

Draw your system's parts as boxes, and a line wherever two parts depend on each other. Name the owner of each line. Where you cannot name one, decide who owns it before the build.
