# Capacity planner

- Address: `/tools/capacity-planner`
- For: Practitioner

## Purpose

Shows how many VMs of a class mix fit on a host, under the allocation, reservation and utilisation models.

## Sections, in order

1. Inputs: host cores, speed, memory, overhead, hosts in the cluster, hosts kept for HA, then the Gold, Silver and Bronze VM classes.
2. Result: percent of the binding model, VMs that fit, usage per class, usable CPU and memory.
3. Where each number comes from, as links to the Book.

## Actions of the visitor

- Change any input; the result follows.
- Ask Agent E2 about the plan, copy the result as Markdown, or print the report.

## On a phone

The page shows an invitation to the desktop instead, with Copy link and Share.

## Source of the content

Ratios, buffers and limits from Agent E2's capacity rows; formulas follow its capacity files.

The words: still in the code of the page. They move to `build/website/wording/tool-capacity-planner.md` in their own pull request (R-WORDING-006).

## More detail

- [Tool requirements](../tools.md)
