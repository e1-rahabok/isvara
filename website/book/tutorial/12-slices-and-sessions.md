# 12. Slices and sessions

## Slices

Build in thin slices. A slice goes end to end through every part it touches but covers only a narrow case, for example one cluster and one score, rather than all of them. After each slice the whole system still works and every check passes.

Order the slices by how much is unknown, and start with the most. In this project, connecting the web app to the live lab held the most unknowns: the API had never been called against a live instance, the metric keys had never been read for real, and nobody knew whether the web app's server could reach the lab at all. Whatever that slice teaches changes the later ones. Extending the same pattern to more scores has few unknowns, so it comes after.

Where the work can run limits the order too. The lab sits behind a VPN that only the author's laptop reaches, and the agent's cloud sessions cannot. Spread over three milestones, the lab tests would have held each of them open until the author had time for a lab session. The author chose to gather every lab test into the live demo's milestone and put it last, accepting that its unknowns surface later. Its first slice is still one cluster and one score.

Finishing one repository before starting the next sounds tidy, but it pushes every problem between repositories to the end, where it is most expensive to fix.

## Sessions

Work in one long session per slice, rather than many small ones. Each session follows the same shape:

1. The agent reads the map, the contracts, the roadmap and the requirements, and the working rules of each repository the slice touches.
2. It names the milestone and the requirement IDs it is working on. If the request belongs to none, it says so before starting.
3. It lists anything the requirements leave open, and the person answers. Questions that can wait go into the open questions file.
4. It builds, runs every check with the changed branches in place, and runs each repository's own tests.
5. When the specification leaves open something only the person can supply, it writes a question that asks for that input, with the assumption it works on meanwhile, and stops that line of work.
6. At the end it marks the finished requirements in the roadmap with their pull request, and writes corrections back into the brief, the requirements and the design.
7. It adds the session's lessons to the case log and to the chapter of the method each belongs to. In this project the agent forgot this until the author asked, so it is now a written rule.
8. When work remains, it writes a prompt the person can paste into the next session: the files to read, the scope already settled, the tasks, and how to report.

Before asking the person to review a milestone, the agent checks that every other item of it is done. In this project the agent once asked for the review of the second milestone while four items of the first were open, any of which could still change the second.

## Order of work

- **One milestone at a time.** Work only on the earliest milestone that is not done. A request that belongs to a later one is listed in one line as parked, and nothing in it is started.
- **A suggestion gets a reply first.** Unless the person says "do it" or "decide", the agent answers a suggestion with strengths, weaknesses, gaps and a recommendation, and changes a file only after the person agrees.
- **A milestone is done when the person has reviewed it,** from its review page, and the agent writes `: done` on its heading only then.
- **Every approved ask gets a milestone heading** in the roadmap, with its status in the heading, before any work starts.

## Milestone states

A milestone has four states, written at the end of its heading in the roadmap: not started, in progress, in review and done. The state exists because work finishes before the person has time to review it.

- **In progress:** the open milestone, the first one that is neither in review nor done. The status check, the roadmap drawing and the review page all read it.
- **In review:** the work is finished and the person has not yet reviewed it. The next milestone may open on the person's word while this one waits. A milestone in review has no unticked line, except a line that carries the person's word that it waits, with the reason.
- **Done:** the person has reviewed it.
- **Why a fourth state:** in this project the author started a milestone while the one before waited for review. The check, the drawing, its text and the review page all took the first milestone not done as the only open one, so they said the new milestone had not started while nine merged pull requests said it had. The person's word and the tools disagreed, and the person found it from the drawing.
- **Prompt:** "Which milestone is open, which are in review, and does the roadmap drawing show the same?"

## Ledger of merged pull requests

The roadmap is also the ledger: each pull request that merges is named in it, by repository and number, on the line of the work it did. Two rules keep it complete.

- **A pull request names its line.** Its description holds one line, `Roadmap: M3, <the start of a work line>`, where M3 is the third milestone, or `Roadmap: none, <a reason>`. A check fails the pull request when the line is missing or names a line that does not exist, so a build cannot start before its line is written.
- **A daily check reads the merges.** Every pull request merged more than 24 hours ago is named in the roadmap or carries `Roadmap: none` with its reason.
- **A tick needs proof.** A line is ticked only with a link to QA's report, or with the words that it changes the specification alone. A line ticked while its own pull request listed a test as not run is the failure this stops.
- **Why:** the rule "the architect updates the roadmap after each merge" has no trigger in a project that runs one thread for each step, so it failed, and the author found nine unrecorded merges from a drawing. A rule the agent must remember is a check waiting to be written.

## Tests still to write

A milestone cannot go to review while a test scenario of its requirements still reads "to write" or "to extend". A requirement with no test yet passes the traceability check, because a scenario exists in words, and the build can pass QA with nothing checking that requirement. A check lists every such scenario, by milestone, in each run, and fails a milestone in review or done that has one. A scenario that the test plan allows to stay unrun, such as a lab test before the lab milestone, reads "not run before <milestone>" and is not on the list.

## Best-practice review

At the start of each milestone, and before a repository or a site is made public or switched over, the architect reads a list of areas that a professional team already has, against the repositories, the platforms and the lab.

- **The areas:** source control, supply chain, secrets, web security, AI features, applications on premises, data protection, reliability, cost, performance, release process and documentation.
- **The output:** each gap, with its severity, written into the list, and the requirement or roadmap line that covers it. A gap that costs money or opens access goes to the person in the same session, with its context, options and a recommendation.
- **Why:** on 2026-12-01 the author found that branch protection, security policies and update settings were missing, and that nobody had named them. Every earlier check had answered a request. Nobody owned the question of what a professional team already has, and the author had asked it each time: "What else do you miss?"
- **A new area:** when a gap shows that the list lacks an area, add the area.
- **Prompt:** "Read the best-practice list against our repositories and write each gap with its severity. What did we not think of?"

## Stop conditions

These go into [CLAUDE.md](../CLAUDE.md), so every session follows them:

- the specification does not decide something, or two documents disagree;
- a requirement cannot be tested as written;
- a fix would change a contract's shape or reverse a design choice or requirement;
- a test needs the lab and the lab cannot be reached, in which case it says so and never reports the test as passed;
- the work would delete data or change a live system.

## Git

- One branch and one pull request per change, per repository.
- A change across repositories uses the same branch name in each, and the pull requests link to each other. [Chapter 11](11-checks.md), section Checks across repositories, says why that rule needs a check.
- Merge in order of ownership: the owner of a contract first, then the parts that depend on it.

Merge only when the checks have reported and passed, and for a build only after QA has passed it ([chapter 13](13-working-with-the-agent.md)). Who merges depends on the stage of the project. Early on, while most changes are scope and documentation, the agent merges its own pull requests once the checks pass, and warns the person when a change is major: a contract's shape changes, a design choice or requirement is reversed, files are deleted, or several repositories change together. Waiting for a review of every documentation change would cost more than it saves. Once the product has users, routine work still merges on passing checks, and a change to a contract's shape waits for a person's review.

The checks are what make the early rule safe. Without them, merging unreviewed work is a gamble. With them, the person can read the warnings and the roadmap instead of every change.

A conversation that settles several questions in a row produces several pull requests that touch the same files, such as the roadmap. Opened side by side, they conflict. Build each one on top of the one before it instead. Merging the last one then merges the whole stack.

What a requirement cites goes in before the requirement. The specification check refuses a requirement whose source names an ID that does not exist yet, and each repository's CI reads those IDs from the parent's main branch. So when the author answered six questions on one day, the parent recorded the answers in a pull request of its own and merged it first. Then each child repository's pull request could cite them.

A check that runs in one repository only sets the order too. The check that every repository holds the same [CLAUDE.md](../CLAUDE.md) runs in the workspace's CI and compares the workspace's copy with each child's main branch. When the method changed on 2026-11-28, the new CLAUDE.md went into the four children first, where nothing compares it, and into the workspace last, whose pull request then found all five copies equal. In the other order, the workspace's pull request would have failed until every child had caught up.

Branches pile up. A branch whose commits main already holds only adds to what a reviewer must look at, and a branch ahead of main holds commits found nowhere else. In this project each repository runs a branch cleanup inside GitHub: it deletes every branch that is not ahead of main, keeps the others with the reason, and names each deleted branch with its last commit so it can be made again. The agent's cloud sessions cannot delete a branch, so before the cleanup this work fell to the person.

One more lesson from this project: wait for the checks to actually report before merging. Once, the command that waits for them returned before the checks had even started, and the merge went through unchecked. The checks passed afterwards, but that was luck.

## Exercise

List your goals and order them by how much is unknown. Which one would teach you the most if you built a thin version of it first?
