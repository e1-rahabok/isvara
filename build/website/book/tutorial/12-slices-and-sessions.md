# 12. Slices and sessions

## Slices

Build in thin slices. A slice goes through every part it touches but covers only a narrow case, such as one VM and one column. After each slice the whole system still works and every check passes.

![A thin slice against one part at a time](../images/tutorial-slices.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Built; white = Not built yet.

Boxes, nested as drawn:
- **memory** (Built)
- **memory** (Not built yet)
- **memory** (Not built yet)
- **memory** (Built)
- **memory** (Built)
- **memory** (Built)
- **cpu** (Built)
- **cpu** (Not built yet)
- **cpu** (Not built yet)
- **cpu** (Not built yet)
- **cpu** (Not built yet)
- **cpu** (Not built yet)
- **datastore** (Built)
- **datastore** (Not built yet)
- **datastore** (Not built yet)
- **datastore** (Not built yet)
- **datastore** (Not built yet)
- **datastore** (Not built yet)

Notes on the diagram:
- One part at a time
- A thin slice
- Script
- CSV
- Dashboard
- Script
- CSV
- Dashboard
- A slice goes end to end across every part but covers one narrow case. After each slice the whole system works and every check passes.

Arrows: `-->` solid, `..>` dashed.

</details>

Order the slices by how much is unknown, and start with the most unknown. Connecting the dashboard to the real vCenter holds the most unknowns: nobody has called the API for real, read the real metric keys, or checked that the page's server can reach the lab. What that slice teaches changes the later ones. Extending the same pattern to more columns has few unknowns, so it comes after.

Where the work can run limits the order too. If the lab sits behind a VPN that only your laptop reaches, the agent's cloud sessions cannot test against it. Gather every lab test into one late milestone, so the others do not wait for a lab session.

Finishing one repository before starting the next sounds tidy, but it pushes every problem between repositories to the end, where it costs the most.

## Sessions

Each slice runs in three sessions, one for each role of [chapter 13](13-working-with-the-agent.md). Each session follows the same shape.

**The architect, before the build:**

1. Reads the map, the contracts, the roadmap, the requirements and the working rules of each repository the slice touches.
2. Names the milestone and the requirements the slice serves. If the request belongs to none, says so before starting.
3. Lists anything the requirements leave open. You answer the questions that block the slice; the others go into the open questions file.
4. When the specification leaves open something only you can supply, writes a question that asks for that input, with the assumption it works on meanwhile, and stops that line of work.
5. Changes the specification, merges that change, and writes the two hand-offs.

**The implementer:**

6. Starts from its hand-off, builds on a branch, runs every check with the changed branches in place, and runs each repository's own tests.
7. Checks its own build before asking for quality assurance (QA), and lists the proof in the pull request:
   - lint, type check, build and page tests, run locally before the first push;
   - a search of every repository for each old wording the change replaces;
   - a `Roadmap:` line that names an existing work line;
   - each touched page, checked at the standard widths and themes;
   - the checks green, and the default branch merged in.

   A pull request with an item missing goes back unread.
8. Lists each test scenario with its result and proof in the pull request, and asks for QA.

**QA** starts when the checks are green, runs every scenario itself and reports. It sends one numbered list of fixes, so the implementer fixes once and asks again. After QA passes, the implementer merges.

**The architect, after the merge:**

9. Marks the finished requirements in the roadmap with their pull request, links QA's report, and writes corrections back into the brief, the requirements and the design.
10. Adds the lessons of the slice to the project's own log, and to the rules file when a lesson is a rule.
11. When work remains, writes a prompt you can paste into the next session: the files to read, the scope already settled, the tasks, and how to report.

Before the architect asks you to review a milestone, it checks that every other item of the milestone is done. An open item can still change what you review.

## Order of work

- **One milestone at a time.** Work only on the earliest milestone that is not done. A request that belongs to a later one is listed in one line as parked, and nothing in it is started.
- **Rulings on one page go in one pull request.** Pull requests that edit the same files merge in turn: the first names the order, and the next rebases when the previous one merges.
- **A suggestion gets a reply first.** Unless you say "do it" or "decide", the agent answers a suggestion with strengths, weaknesses, gaps and a recommendation, and changes a file only after you agree.
- **A milestone is done when you have reviewed it,** from its review page. The agent writes `: done` on its heading only then.
- **Every approved ask gets a milestone heading** in the roadmap before any work starts.

## Milestone states

![The four states of a milestone](../images/tutorial-states.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: white = Not started; orange = In progress; blue = In review; green = Done.

Boxes, nested as drawn:
- **Not started** (Not started): Nothing built; work waits its turn
- **In progress** (In progress): The open one: the first that is neither in review nor done
- **In review** (In review): Finished; waits for the person. The next one may open
- **Done** (Done): The person reviewed it; the heading says so

Arrows (from, to, label):
- Not started --> In progress: starts
- In progress --> In review: finishes
- In review --> Done: reviewed

Arrows: `-->` solid, `..>` dashed.

</details>

A milestone has four states, written at the end of its heading: not started, in progress, in review and done. The fourth state exists because work finishes before you have time to review it.

- **In progress:** the open milestone, the first one that is neither in review nor done. The status check, the roadmap drawing and the review page all read it.
- **In review:** the work is finished and you have not yet reviewed it. The next milestone may open on your word while this one waits. A milestone in review has no unticked line, except a line that carries your word that it waits, with the reason.
- **Done:** you reviewed it.
- **Why four states:** if a tool takes the first milestone that is not done as the only open one, it says a new milestone has not started while merged pull requests say it has. Your word and the tools then disagree.
- **Prompt:** "Which milestone is open, which are in review, and does the roadmap drawing show the same?"

## Ledger of merged pull requests

The roadmap is also the ledger: each pull request that merges is named in it, by repository and number, on the line of the work it did. Six rules keep it complete.

- **A pull request names its line.** Its description holds one line, `Roadmap: M3, <the start of a work line>`, where M3 is the third milestone, or `Roadmap: none, <a reason>`. A check fails the pull request when the line is missing or names a line that does not exist, so a build cannot start before its line is written.
- **A daily check reads the merges.** Every pull request merged more than 24 hours ago is named in the roadmap or carries `Roadmap: none` with its reason.
- **A pull request starts with its attribution lines.** They name who asked for the work and which session did it, and sit above the `Roadmap:` line, so every merged change can be traced to its request.
- **A ruling that moves work edits the roadmap.** When your answer moves, defers, adds or drops work, the same pull request edits the roadmap, with your words quoted. A check reads every requirement whose milestone line says "after the first release" and fails when the roadmap section for later work does not name it.
- **A tick needs proof.** A line is ticked only with a link to QA's report, or with the words that it changes the specification alone.
- **Why:** a requirement that waits in its own file and sits in no plan is forgotten. The rule "the architect updates the roadmap after each merge" has no trigger when each step runs in its own session, so it fails. Write such a rule as a check.

## Tests still to write

A milestone cannot go to review while a test scenario of its requirements still reads "to write". A requirement with no test yet passes the traceability check, because a scenario exists in words, and the build can pass QA with nothing checking that requirement. A check lists every such scenario, by milestone, in each run, and fails a milestone in review or done that has one. A scenario the test plan allows to stay unrun, such as a lab test before the lab milestone, reads "not run before <milestone>" and is not on the list.

## Best-practice review

At the start of each milestone, and before a repository or a site is made public or switched over, the architect reads a list of areas that a professional team already has against the repositories, the platforms and the lab.

- **The areas:** source control, supply chain, secrets, web security, AI features, applications on premises, data protection, reliability, cost, performance, release process and documentation.
- **The output:** each gap, with its severity, written into the list, and the requirement or roadmap line that covers it. A gap that costs money or opens access goes to you in the same session, with its context, options and a recommendation.
- **Why:** every earlier check answered a request. Nobody owned the question of what a professional team has that you do not.
- **A new area:** when a gap shows that the list lacks an area, add the area.
- **Prompt:** "Read the best-practice list against our repositories and write each gap with its severity. What did we not think of?"

## Stop conditions

Put these into the rules file so every session follows them:

- the specification does not decide something, or two documents disagree;
- a requirement cannot be tested as written;
- a fix would change a contract's shape or reverse a design choice or requirement;
- a test needs the lab and the lab cannot be reached: the session says so and never reports the test as passed;
- the work would delete data or change a live system.

## Branch, pull request and merge

Three words carry all of the agent's work, and each has a counterpart in change management.

- **The main branch** holds the accepted version of every file, like the production configuration.
- **A branch** is a copy of the files on which one change is made, with `main` untouched. It is the clone you modify before touching the real VM.
- **A pull request** asks for a branch to be accepted. It shows what changed line by line, the results of the checks and the comments. It is a change request with the evidence attached.
- **A merge** applies the branch to `main`. It is the approval and the change window in one step. To undo it, you merge a change that reverts it, and the history keeps both.

Read a pull request from the top: its description, then the checks, then the changed files. [Chapter 17](17-your-first-project.md) shows how to review one without reading code.

## Git

- One branch and one pull request per change, per repository.
- A change across repositories uses the same branch name in each, and the pull requests link to each other ([chapter 11](11-checks.md), section Checks across repositories).
- Merge in order of ownership: the owner of a contract first, then the parts that depend on it.
- Merge only when the checks have reported and passed, and for a build only after QA has passed it ([chapter 13](13-working-with-the-agent.md)). Wait until the checks actually report: a command that waits for them can return before they have started.

Who merges depends on the stage of the project. Early on, most changes are scope and documentation. The agent merges its own pull requests once the checks pass, and warns you when a change is major. A change is major when a contract's shape changes, a design choice or requirement is reversed, files are deleted, or several repositories change together. Once the product has users, routine work still merges on passing checks, and a change to a contract's shape waits for a person's review. The checks make the early rule safe. Without them, merging unreviewed work is a gamble.

Further habits:

- A conversation that settles several questions produces several pull requests that touch the same files. Build each one on top of the one before it, so merging the last merges the stack.
- What a requirement cites goes in before the requirement. Record your answers in a pull request of its own and merge it first, so the requirements that cite them pass the check.
- A check that runs in one repository only sets the order too. If the check that every repository holds the same rules file runs in the parent, update the children first and the parent last.
- Every branch ends with a pull request. The agent opens the pull request of each branch it pushes, a test branch included. When the work ends without a merge, it closes the pull request with a comment, and the cleanup then deletes the branch. The cleanup run fails and names a branch that is ahead of main, has no pull request and is a day old. The agent never deletes a branch itself and never asks you to.
- Branches pile up. A branch whose commits main already holds only adds noise, and a branch ahead of main holds commits found nowhere else. Run a branch cleanup that deletes the first kind, keeps the second with the reason, and names each deleted branch with its last commit.

## Exercise

List your goals and order them by how much is unknown. Which one would teach you the most if you built a thin version of it first?
