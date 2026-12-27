# Requirements and acceptance criteria

## From a goal to something checkable

"Export the inventory" is a direction. An agent cannot tell when it has finished, so it stops when the work looks finished. A requirement turns a piece of a goal into a statement someone can check. Its acceptance criteria say what must be observably true for it to count as met. Its test scenarios say exactly how that is shown.

## Two kinds

- **Functional requirements** say what the product does: "a stale figure shows No data".
- **Quality requirements** say how well it does it: how fast, how safe, how much it may cost, how long it may be down. Write them with numbers where a number exists: "the dashboard shows its first figure within 2 seconds".

Quality requirements are the ones most often left out, because nobody asks for them until they fail. Ask for them. When the person says "a figure may be a few hours old, but the page must show when it was read", that is a quality requirement and it shapes the design.

## The format

![The parts of a requirement](../images/tutorial-requirement.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Written files.

Boxes, nested as drawn:
- **Memory is exported in GB** (Written files): The title names a behaviour
- **One behaviour, named by what a user sees**
- **Why** (Written files): A total in MB would read 1,024 times too large
- **What goes wrong for a user without it**
- **Source** (Written files): The person's answer to question 2
- **The input it rests on; none means invented**
- **Given, When, Then** (Written files): A VM of 8,192 MB gives memory_gb 8
- **Observable, with a number where one exists**
- **Test scenarios** (Written files): Where it runs, the data, the result
- **At least one fails if the Why is unmet**

Arrows (from, to, label):
- One behaviour, named by what a user sees --> Memory is exported in GB
- What goes wrong for a user without it --> Why
- The input it rests on; none means invented --> Source
- Observable, with a number where one exists --> Given, When, Then
- At least one fails if the Why is unmet --> Test scenarios

Arrows: `-->` solid, `..>` dashed.

</details>

Each requirement has an ID, a short title, its reason, its source, the behaviour as Given, When, Then, and one or more test scenarios. This one belongs to the inventory export:

> **Memory is exported in GB**
>
> Why: the dashboard sums memory in GB, and a figure in MB would show a total 1,024 times too large to the on-call team.
>
> Source: the person's answer to the second question ("capacity is read in GB").
>
> - Given a vCenter that holds a VM with 8,192 MB of memory
> - When the script exports the inventory
> - Then the row of that VM has `memory_gb` equal to 8
> - And the column holds a number with no unit text
>
> Test scenarios:
> - TEST-1a (anywhere, automated, a fake vCenter): the fake holds one VM of 8,192 MB; the CSV has `memory_gb` 8.
> - TEST-1b (anywhere, automated, a page test): the dashboard loads that CSV and its total memory reads 8 GB. The test fails when the script writes MB, because the dashboard then reads 8,192 GB.

Points to notice:

- **The Why line** gives the reason in one sentence, so a reader can judge the requirement without opening anything else.
- **The Source line** points at the input: an answer, a goal, a constraint or a principle. A requirement with no source is the agent's invention, and you should question it. A script can fail the build when a source is missing or points at nothing.
- **A Why written long after the answer** is easy to invent. Cite the input it rests on, or say that it is the agent's reading, so you can tell the two apart.
- **Failure cases are explicit.** What happens when data is missing, late or wrong is where agents guess most, so give those cases their own requirements.
- **Numbers are pinned.** "Stale" means more than 10 minutes old. A test can measure that, and "too old" it could not. Where a number is not yet known, the requirement says so and names the assumption it uses meanwhile.

## Acceptance criteria

The Then and And lines are the acceptance criteria. Each one can be observed and has two outcomes, met or not met. "Shows No data in grey" can be checked. "Handles stale data gracefully" cannot. A requirement whose criteria cannot be observed can be liked but not accepted.

A test scenario is narrower than its criteria. It fixes the data, the steps and the expected result, and it says where it runs. One requirement usually needs more than one scenario. The example has a unit test with a fake and a page test. [Test plan and traceability](test-plan-and-traceability.md) shows how the scenarios of every requirement fit into one test plan.

Write the criteria together. The agent drafts them from your input. You add the cases the field knows and a draft misses, such as a VM that is powered off.

## One scenario must fail if the Why fails

A check that compares the output with the script's own description proves only that the two agree. Write at least one scenario that would fail if the reason were not met. In the example, the second test does that: the dashboard reads the CSV the way a user's total would.

## Writing guidance

- Start from what a user sees. "The tab shows the last 24 hours" can be checked. "Integrate the API" cannot.
- Say what must not change: existing behaviour and defaults that stay.
- Keep each requirement to one behaviour. A requirement with five "and"s is usually three requirements.
- Write the reason in your words where you gave one, and in one plain sentence where the agent derived it.
- Let the agent draft and you review. Reading a requirement takes a minute. Untangling code built from a misunderstood goal takes hours.

## Review on one page

You cannot review forty requirements spread over four files. Have a script build one review page per milestone from the roadmap and the requirements. Write it for yourself as the reader: what the milestone set out to do and why, what changes for you, the facts you confirm, quoted in your words, what was left out on purpose and what could go wrong. Remove every ID, and let a check fail a page that carries one.

## Definition of done

A milestone's definition of done is its list of requirements. It is finished when every scenario of every listed requirement passes, or when you have agreed in writing that a scenario stays manual.

## Exercise

Take one goal from your backlog. Write two requirements for it in Given, When, Then form: one about a failure case, one with a number in it. Give each a source and a reason, and one scenario that runs anywhere. Ask someone who knows the system which line they disagree with.
