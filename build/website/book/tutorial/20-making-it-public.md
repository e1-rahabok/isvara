# 20. Making it public

A repository or a site that strangers can open needs rules that a private one does not. This chapter gives them. Each section says what the rule is, why it holds, and which check or prompt enforces it.

## The audit before anything is public

![Before a repository goes public](../images/tutorial-public.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = Audit; blue = Gate; green = The person's go.

Boxes, nested as drawn:
- **Audit, on the full history** (Audit): Secrets · personal data Third-party material · licence Security policy · branch protection Scanning · workflows Documentation · code quality
- **Gate** (Gate): Every row passes, or the person waived it with a date and a reason
- **The person's go** (The person's go): Given after the audit, never before

Arrows (from, to, label):
- Audit, on the full history --> Gate
- Gate --> The person's go

Notes on the diagram:
- A public repository cannot be made private again with its copies, forks and caches. A secret stays readable in its history.

Arrows: `-->` solid, `..>` dashed.

</details>

- **Rule:** a repository goes public only when every row of its audit passes, or you have waived the row with a date and a reason. The visibility changes only on your explicit go, given after the audit.
- **Why:** you cannot take a public repository back. Copies, forks and caches stay out there. A secret, or a document you may not redistribute, stays readable in the history.
- **Rows:** secrets, personal data, third-party material, licence, security policy, branch protection, scanning, workflows, documentation and code quality. Read each on the full history as well as on the main branch.
- **A repository that is public already:** list each failed row in the roadmap with its fix.
- **Enforced by:** a quality assurance (QA) row for each repository, and a search of the full history for secrets and personal data.
- **Prompt:** "Audit this repository before it goes public. Search its whole history for secrets, personal data and files we may not redistribute, and write one row per check."

## The hygiene of a public repository

Strangers read a public repository to judge the work. Anyone can fork it, open a pull request or run its workflows.

- **Documentation:** a README.md file that says what the repository is, how to run it and where the specification is.
- **A security policy file** that says how to report a vulnerability privately. Turn on GitHub's private reporting, or name another private way until you do.
- **A licence file,** or an open question that records your pending decision. A repository with no licence can be read and forked on GitHub, and nobody has the right to reuse it elsewhere.
- **A third-party notices file** that lists each item you ship that someone else owns, with its owner, its licence and where it is used.
- **Scanning:** secret scanning with push protection, alerts for dependencies and automatic security updates. You may defer this setting.
- **A protected main branch:** a rule that requires a pull request and blocks force-push and deletion. Use the same rule in every repository. You may defer this setting.
- **Workflows with least rights:** a read-only token by default, no workflow that runs a fork's code with a secret, and approval before a workflow runs for an outside contributor's pull request.
- **No credential, no private address, no customer name** in any file.
- **Enforced by:** a QA row for each item, read from the file or the setting, and a check that finds private addresses.

## Capability parity before a switch-over

- **Rule:** when a rebuilt service replaces a live one, the switch waits until the rebuild covers every row of a list of what the live one does today, or you waive the row.
- **Why:** the rebuild's requirements come from the plan and ignore what the live service does. A capability that nobody listed disappears at the switch, and nobody decided that.
- **How to make the list:** from the live service itself, never from memory. If the old dashboard also exported a PDF and sent a mail on a stale figure, the plan never mentioned either.
- **A waiver** is your own line with a date and a reason. "Proposed" is no waiver.
- **Make the list twice:** before the hand-off to QA and before you approve the switch, because the live service keeps changing.
- **Prompt:** "List everything the live dashboard does today, from its pages, its settings and its scheduled jobs, and mark each row covered, partial, missing or waived."

## Test copy and rollback

- **Work on a copy.** Serve the rebuilt dashboard on a test host with its own settings and its own read-only key. The live one changes only at the switch.
- **Keep the copy out of search results.** Tell search engines not to index it.
- **Plan the way back.** Before the switch, write how to restore the old version, and try it once.

## Preview copies and the root directory

- **A preview deployment:** for each pull request the host builds a temporary copy of the site at its own address. You click through the changed pages before the merge, as on a test cluster that exists for one change and is deleted after it.
- **Mark previews as not for search,** like the test copy above, and keep their keys apart from the live ones.
- **The root directory:** when a repository holds several projects in folders, the host must know which folder to build. That setting is the root directory. If it names the wrong folder, the build fails or deploys the wrong project, so write it down with the other settings.

## Fork and deploy

- **A reader's own copy:** a reader forks the public repository, connects the fork to a host of their own, and sets their own keys. Nothing in the fork needs your secrets to build.
- **A fork follows the original.** A scheduled job merges the original's main into the fork, so the switch is a pull request with no surprise.

## Alerts and spend

- **Someone is told when a public service stops.** A check from outside the host calls its health address every five minutes and sends a mail that names the service when it fails, and another when it recovers.
- **Each key has a budget.** A key with no limit and no alert can spend its whole budget before anyone looks. Set a monthly limit and an alert at 50% and at 80% of it.
- **Settings are written down.** The host holds settings, variables and domains that the repository does not. Record them by name, never by value, and rebuild a scratch copy from the record once to find what it lacks.

## Exercise

Take a repository of your own and read its settings against the list in the section on hygiene. Write each gap as a line of your roadmap before you change anything.
