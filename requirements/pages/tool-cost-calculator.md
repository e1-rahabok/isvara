# Cost and Price calculator

- Address: `/tools/cost-calculator`
- For: Practitioner

## Purpose

Shows what a VM costs in your private cloud, in each class of service, and how that compares with the public cloud, as a flow of six steps in which each step shows the numbers it takes from the step before.

## Sections, in order

1. The map: the six steps as boxes joined by arrows, each with its headline number.
2. Step 1, Your VMs: how many, the split across Gold, Silver and Bronze, the standard VM, and a drop zone for an RVTools export.
3. Step 2, VMs per host: the host, the cluster, and how many VMs of each class fit on one host and which limit binds.
4. Step 3, Cost of one host: licence, hardware, network, staff, support and install, data centre, over the years you set.
5. Step 4, Cost of one VM: the cost of one VM a year in each class, beside Agent E2's price guideline.
6. Step 5, Your private cloud: hosts to buy and the total cost.
7. Step 6, Public cloud, and the saving: the public price, the saving as a range, and what the comparison leaves out.
8. Where each number comes from, as links to the Book and to the knowledge files.

Each step has a question as its title, "Takes from", its inputs, and "Gives".

## Actions of the visitor

- Change any input; every step after it follows, and the numbers that moved are marked.
- Follow a "Takes from" link to the number it names.
- Drop an RVTools export on step 1; nothing leaves the browser.
- Open the host in the capacity planner.
- Ask Agent E2 about the result, copy the result as Markdown, or print the report.

## On a phone

The page shows an invitation to the desktop instead, with Copy link and Share.

## Source of the content

Ratios, overheads, limits, the price of each class relative to Gold and the licence minimum from Agent E2's rows; the method from the author's workbook; each price is an input with an example default.

The words: drafted in full in [design/wording-drafts/tool-cost-calculator.md](../../design/wording-drafts/tool-cost-calculator.md), 110 entries in the format of R-WORDING-002. The wording check fails a file in `build/website/wording/` that no code reads (R-WORDING-003), so the build's pull request moves the draft there, unchanged, in the same pull request as the code that reads each entry, and adds the file's row to the folder's README (R-WORDING-006). The page has no word typed in its code.

## More detail

- [Tool requirements](../tools.md), R-TOOL-010 to R-TOOL-013
- [Wireframe](../../design/visitor-experience.md), section Tools
