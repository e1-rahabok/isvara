# 11. Checks

## Purpose

A check is a short script that reads two sides of a seam and fails when they disagree. It runs on every pull request, once a day, and whenever someone asks. The checks in this project are in [contract-checks](../contract-checks) and [tools](../tools), and each can be read in a few minutes.

## Two kinds

The first kind compares definitions. [contract-checks/kpi_definitions.py](../contract-checks/kpi_definitions.py) reads the performance definitions in the knowledge service's catalog and in the management pack's code, and compares them row by row, 49 sub-metrics in all: it finds each row by its key, then compares the name, the five limits, one flag and the interval, and also the score bands and the closure levels. It connects to nothing and runs in about a second.

The second kind exercises the real thing. [contract-checks/agent_e2_api.py](../contract-checks/agent_e2_api.py) starts the actual knowledge service with its model switched off, then calls each endpoint using the web app's own client code and checks every field the web app reads. It takes about eight seconds. Because it uses the real code on both sides, it catches a change that a comparison of documents would miss.

Use the second kind where it is cheap enough. Documentation can say one thing while the code has already moved on.

## Make sure a check can fail

After writing a check, break something on purpose and run it. In this project a limit in the catalog was changed from 200 to 250, and the first check failed and named the row. A field in the service's response was renamed, and the second check failed and named the field. Then the changes were undone. It takes ten minutes, and without it you do not know whether the check works at all.

Plant the break on a copy of the file and restore it from the copy. In this project the agent once planned to undo a planted break with `git checkout` on the roadmap, which would also have thrown away its own edits that were not yet committed. The session's permission check refused the command.

A look by hand needs the same proof as a check. When a lookup answers "not found", ask the same place for a thing you know is there. In this project five files of the live site's storage answered "not found". The agent first reported the storage as not checked, because a refused request gives the same answer. A request for a file beside them answered, and only then was "the five files are missing" a fact to report.

## Known gaps

A new check often finds real problems that cannot all be fixed at once. The first check here found 11 sub-metrics whose names differed between the two repositories, although their limits agreed. Letting the check fail every day until all 11 were fixed would have taught everyone to ignore it. Removing it would have let the gaps grow.

Instead the 11 were listed in the check as known gaps. They were reported, but they did not fail the run. Any new gap did fail, and so did a listed gap that had since been fixed, until someone removed it from the list. The list could only get shorter, and in the second milestone of the [roadmap](../ROADMAP.md) it reached zero. Each known gap had an open question that named who decides the fix. The last one, the Cluster Risk closure level, closed when the author answered it: release 1.0 applies one level to every cluster ([the decision log of the time](https://github.com/e1-rahabok/private-cloud-workspace/blob/8677e71/DECISIONS.md#wd-044-one-cluster-risk-closure-level-in-release-10) recorded it).

## Checks on the specification itself

The same idea applies to the documents. One script fails when a requirement has no source or no test scenario, or a scenario belongs to no requirement. Another fails when a file reference is not a clickable link, or when a diagram's text no longer matches its picture. A third checks the writing of every document meant for people against the author's writing rules ([tools](../tools); [chapter 13](13-working-with-the-agent.md)).

The plan itself is checked too. When the roadmap was rebuilt, a count showed that 26 of the 32 requirements of the live demo belonged to no milestone and two belonged to two. Nobody had noticed, because each milestone read well on its own. The review tool now fails when a requirement sits in no milestone or in two, and when a test that needs the lab sits in a milestone that does not run there; the milestone gate fails when two milestones own one file, or when the milestone numbers do not run in order from 1.

A check covers only what it reads. The link check opens relative links; a link to another repository by its full GitHub address is never followed. During the restructure, bulk rewrites of paths broke links twice with every check green: once because a group in a regular expression had been renumbered, once because a pattern missed a "/". After the move, one requirement in PCM-Adapter still pointed at the workspace's deleted SYSTEM.md by its full address, until a later commit repointed it. After a bulk rewrite, search every clone for the old path.

## Checks across repositories

A change that spans repositories can deadlock its own checks. In this project one change to a contract touched two repositories. Each pull request failed only because the other had not merged, since each repository's checks used only its own branch. The rules forbid merging on a failing check and loosening a check, so the pair could not land.

- **The rule:** a repository's checks take each other repository at the branch with the same name as the pull request's branch, and at its main when there is none. The run prints the ref it used for each repository.
- **A pick that cannot be made fails the run.** A branch lookup that fails for a network or permission reason is never read as "no such branch". A same-named branch that does not contain its repository's current main fails, and says to merge main into it.
- **No check is loosened** and none exits 0 for a missing part, to let a change that spans repositories pass. The way through is one branch name in each repository.
- **A shared workflow merges first,** in a pull request of its own, because every repository reads it at main.
- **Prompt:** "Which repositories does this change touch? Use one branch name in each and link the pull requests."

## Folders of the checks

Name the folder for what only it holds. This workspace first kept its checks in `checks/` and its other scripts in [`tools/`](../tools), and [`tools/`](../tools) soon held checks too. A fresh reader, given only the folder names, could not tell the two apart. The checks of contracts between repositories now live in [contract-checks](../contract-checks), with their planted breaks, and every other check, of names, lab addresses, secrets, workflows, words, links or the specification, lives in [tools](../tools).

## Places they run

- Locally, with one command: `uv run contract-checks/run_all.py`.
- In GitHub Actions, on every push and pull request to this repository, once a day, and on demand.
- On every pull request in each of the other repositories, through one shared workflow each of them calls, so a break is caught before it merges, with no wait for the next morning.

## Rules for the agent

- Never weaken, skip or delete a check or a test to make it pass.
- Add a known gap only together with an open question about it.
- Every new seam gets a check, or a line in the roadmap saying when it will.

## Exercise

Pick one seam from chapter 9's exercise. Write a script that reads both sides and compares one thing. Break one side on purpose. Did the script fail?
