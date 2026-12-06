# 11. Checks

## Purpose

A check is a short script that reads two sides of a seam and fails when they disagree. It runs on every pull request, once a day and whenever someone asks. A good check can be read in a few minutes.

![A check reads both sides of a seam](../images/tutorial-check.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = A side of the seam; orange = The check; green = Result.

Boxes, nested as drawn:
- **Export script** (A side of the seam): Its column list
- **Pass** (Result): The lists are equal
- **Check script** (The check): Reads both lists, compares them, runs on every change
- **Dashboard** (A side of the seam): Its expected columns
- **Fail**: Names the column that differs
- **Prove it can fail**: Rename one column on a copy of the script, run the check, expect Fail, restore the copy.

Arrows (from, to, label):
- Export script --> Check script
- Dashboard --> Check script
- Check script --> Pass
- Check script --> Fail

Arrows: `-->` solid, `..>` dashed.

</details>

## Two kinds

The first kind compares definitions. It reads the column list in the export script and the expected columns in the dashboard, and compares them name by name. It connects to nothing and runs in about a second.

The second kind exercises the real thing. It starts the real export against a fake vCenter, loads the CSV with the dashboard's own loader, and checks every field the dashboard reads. It takes seconds. Because it uses the real code on both sides, it catches a change that a comparison of documents misses.

Use the second kind where it is cheap enough. Documentation can say one thing while the code has already moved on.

## Prove that a check can fail

After you write a check, break something on purpose and run it. Change a limit from 200 to 250 and the first check should fail and name the row. Rename a column and the second should fail and name the column. Then undo the changes. It takes ten minutes, and without it you do not know whether the check works.

Plant the break on a copy of the file and restore it from the copy. Do not undo a planted break with a command that also discards your uncommitted edits.

A look by hand needs the same proof. When a lookup answers "not found", ask the same place for something you know is there. A refused request gives the same answer as a missing file, so "not found" alone proves nothing.

## Known gaps

A new check often finds real problems that cannot all be fixed at once. Letting it fail every day until they are fixed teaches everyone to ignore it. Removing it lets the gaps grow.

List the existing gaps in the check as known gaps:

- They are reported but do not fail the run.
- A new gap fails the run.
- A listed gap that has been fixed also fails the run, until someone removes it from the list. The list can only get shorter.
- Each known gap has an open question that names who decides the fix.

## Checks on the specification itself

The same idea applies to the documents:

- One script fails when a requirement has no source or no test scenario, or a scenario belongs to no requirement.
- Another fails when a file reference is not a clickable link, or when a diagram's text no longer matches its picture.
- A third checks the writing of every document meant for people against your writing rules ([chapter 13](13-working-with-the-agent.md)).
- The plan is checked too. A count can show requirements that belong to no milestone, or to two. A check should fail both, and fail a test that needs the lab in a milestone that does not run there.

A check covers only what it reads. A link check that opens relative links never follows a link to another repository by its full address. After a bulk rewrite of paths, search every clone for the old path.

## Checks across repositories

A change that spans repositories can deadlock its own checks. Each pull request fails only because the other has not merged, since each repository's checks read only its own branch. The rules forbid merging on a failing check and loosening a check, so the pair cannot land.

The way through is the same-branch rule:

- **The rule:** a repository's checks take each other repository at the branch with the same name as the pull request's branch, and at its main when there is none. The run prints the ref it used for each repository.
- **A pick that cannot be made fails the run.** A branch lookup that fails for a network or permission reason is never read as "no such branch". A same-named branch that does not contain its repository's current main fails, and says to merge main into it.
- **No check is loosened,** and none exits 0 for a missing part, to let a change that spans repositories pass.
- **A shared workflow merges first,** in a pull request of its own, because every repository reads it at main.
- **Prompt:** "Which repositories does this change touch? Use one branch name in each and link the pull requests."

## Places they run

- Locally, with one command.
- In the hosted checks, on every push and pull request, once a day and on demand.
- On every pull request of every other repository, through one shared workflow they all call, so a break is caught before it merges.

## Words from software teams

Software teams have names for checks that you already run in another form.

- **Continuous integration (CI)** is a hosted service that runs the checks on every proposed change and shows green or red beside it. It is a pre-change health check that nobody has to remember to start.
- **A linter** reads code without running it and flags patterns that usually mean a mistake, or break the house style. It is a compliance scan of a configuration against a standard.
- **A type check** confirms that every value passed between two parts has the kind the receiver expects, such as a number of gigabytes, where a word is refused. It is the wizard that rejects text in a numeric field before the clone starts.
- **A build** turns the source into the thing that runs, much as you export a clean template from a source VM. A build that fails produces nothing to deploy.
- **A build gate** is a rule that blocks the merge until the required checks and the build pass. It is the change record that cannot proceed while the pre-check is red.
- **A dependency audit** (the command `npm audit` does this for JavaScript) lists the libraries the code uses that have a known security flaw. It is the comparison of your host builds against the vendor's security advisories.
- **Dependabot** is a bot that opens a change when a library has a newer version. It is the patch notice that arrives with the change already prepared for review.
- **CodeQL** is a scanner from GitHub that reads the code for patterns of known weakness, such as building a database query from text a visitor typed. It is a hardening review of configuration, run by a machine on every change.

A scanner finds what it was built to find. A clean result says that nothing of that kind was found, and never that the code is safe. Journeys and page scores are checks too ([chapter 10](10-test-plan-and-traceability.md), section Two tests that drive a browser).

## Rules for the agent

- Never weaken, skip or delete a check or a test to make it pass.
- Add a known gap only together with an open question about it.
- Every new seam gets a check, or a line in the roadmap saying when it will.

## Exercise

Pick the seam from the exercise of [chapter 9](09-seams-and-owners.md). Write a script that reads both sides and compares one thing. Break one side on purpose. Did the script fail?
