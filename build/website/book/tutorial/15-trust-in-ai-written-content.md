# 15. Trust in AI-written content

## The problem

Suppose you publish runbooks, guides or reports that an AI writes from your own notes. Readers trust them because your name is on them. One confident error under your name costs more than many good pages earn.

This problem is old. Publishers, documentation teams and encyclopedias always had more to publish than they could check. AI changes the balance: writing becomes almost free, so checking becomes the bottleneck. The question is where to spend a small amount of checking so that it counts.

## Two different risks

![Two risks of AI-written content](../images/tutorial-risks.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = Risk; green = Measure.

Boxes, nested as drawn:
- **The source is wrong** (Risk): A fact in your notes is false
- **The derivation is wrong** (Risk): A correct fact is changed on its way into a page or a summary
- **Measures** (Measure): Expert review of the exposed pages Citations to vendor documents Reader reports, with evidence
- **Measures** (Measure): Test each rewrite against its source file Numbers in one list, checked by script Examples every build must reproduce

Arrows (from, to, label):
- The source is wrong --> Measures
- The derivation is wrong --> Measures

Arrows: `-->` solid, `..>` dashed.

</details>

They need different fixes, so separate them.

1. **The source is wrong.** A fact in your notes is false. Pages written by hand carry this risk too.
2. **The derivation is wrong.** A correct fact is changed on its way into a runbook, a summary or a checklist: something added, dropped or bent. AI adds this risk, and it grows with every new form the same knowledge is published in.

## Practices without AI

The established practices still apply:

- review by named experts before publishing;
- the date and source of each page, and when it was last checked;
- citations to primary sources, such as vendor documentation, so readers can verify;
- a public corrections policy, with errors fixed in the open;
- a way for readers to report a problem on any page;
- honest labels such as "draft" or "last reviewed on";
- publishing less, and better.

None of these scales to hundreds of pages with one reviewer who has no time.

## Practices with AI

AI cannot replace an expert's judgement, but it can reduce how much judgement each page needs.

- **Rule on disagreements instead of reviewing everything.** An AI sweep reads all your notes and lists only the doubtful places: two files with different numbers for the same thing, a claim that contradicts current vendor documentation, a statement with no support. The expert rules on forty flags instead of three hundred files. A second, independent model checks the first one's flags, to cut false alarms.
- **Let scripts check what scripts can check.** Numbers, limits and formulas live in one list, and every page and calculator is checked against it automatically.
- **Test every rewrite.** Extract the claims from a generated page and compare them with the source file. Anything added or missing fails the page.
- **Review in order of exposure.** Start with the pages people read most. A small number of pages carries most of the risk.
- **Prepare the reviewer's work.** AI gathers the claims, their sources and the open flags into a short packet, so a review takes minutes.
- **Use the readers.** Put a "report a problem" link on every section. AI sorts the reports and drafts fixes, and the expert approves them.

## Calculators are not automatically safe

A calculator has no AI in it, and it is the easiest part to make trustworthy. Three things must hold: its formula matches the current knowledge, its code matches the formula, and it answers the question it was built for. A calculator ported from an old spreadsheet that still uses a ratio the current knowledge has since changed is precise and wrong. Take its numbers from that list, and keep worked examples that every build must reproduce.

## Community

The strongest answer to the review bottleneck is other experts. Practitioners who report errors, suggest corrections with evidence and review the area they know turn one tired reviewer into many. Two rules make it work:

- Contributors are identified. Anonymous reading is fine, and anonymous editing is not.
- Every correction carries evidence, such as a vendor document, a measurement or a screenshot.

You stay the editor who rules on disputes.

## Exercise

Pick ten pages of something you publish. For each, name which of the two risks applies and which measure above would catch an error in it.
