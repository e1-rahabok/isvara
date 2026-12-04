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
- **Enforced by:** a QA row for each repository, and a search of the full history for secrets and personal data.
- **Prompt:** "Audit this repository before it goes public. Search its whole history for secrets, personal data and files we may not redistribute, and write one row per check."

## The hygiene of a public repository

Strangers read a public repository to judge the work. Anyone can fork it, open a pull request or run its workflows.

- **Documentation:** a README that says what the repository is, how to run it and where the specification is.
- **A security policy file** that says how to report a vulnerability privately. Turn on GitHub's private reporting, or name another private way until you do.
- **A licence file,** or an open question that records your pending decision. A repository with no licence can be read and forked on GitHub, and nobody has the right to reuse it elsewhere.
- **A third-party notices file** that lists each item you ship that someone else owns, with its owner, its licence and where it is used.
- **Scanning:** secret scanning with push protection, alerts for dependencies and automatic security updates. You may defer this setting.
- **A protected main branch:** a rule that requires a pull request and blocks force-push and deletion. Use the same rule in every repository. You may defer this setting.
- **Workflows with least rights:** a read-only token by default, no workflow that runs a fork's code with a secret, and approval before a workflow runs for an outside contributor's pull request.
- **No credential, no private address, no customer name** in any file.
- **Enforced by:** a QA row for each item, read from the file or the setting, and a check that finds private addresses.

## Capability parity before a switch-over

- **Rule:** when a rebuilt site replaces a live one, the switch waits until the rebuild covers every row of a list of what the live site does today, or you waive the row. A row that is partial or missing blocks the switch.
- **Why:** the rebuild's requirements come from the plan, not from what the live site does. A capability that nobody listed disappears at the switch, and nobody decided that. A first list of a live site often shows many rows partial or missing, such as an interface that outside tools use.
- **How to make the list:** from the live site itself, never from memory. Give a row to each address in its sitemap, each tool and resource of its agent interface, each response header, each setting of its hosting project, each workflow and each variable name.
- **A waiver** is your own line with a date and a reason. A line that reads "proposed" or "open for the owner" is no waiver.
- **Make the list twice:** once just before the hand-off to QA, and once before you approve the switch, because the live site keeps changing.
- **Prompt:** "List everything the live site does today, from its sitemap, its headers and its settings, and mark each row covered, partial, missing or waived."

## Fork and deploy

A public repository lets someone else run a copy.

- **The live site changes only at the switch-over.** Work happens in a fork that is served as a parallel site on its own hosting project, with a preview for each pull request. The parallel site is live but not advertised, and it tells search engines not to index it.
- **Its own keys and stores.** The parallel site holds none of the live site's stores or keys. Its telemetry runs without a store, as in local development, and it reaches the model gateway with its own key.
- **A fork follows the original.** A workflow merges the original's main into the fork every week, so the switch-over is a pull request with no surprise.
- **A reader's own copy:** a reader forks the public repository, connects the fork to a hosting project of their own, and sets their own keys. Nothing in the fork needs your secrets to build.
- **Rollback:** the hosting platform's instant rollback, then a revert.
- **The switch-over waits** for the parity list and for your go, after a side-by-side comparison.

## Alerts and spend

- **Someone is told when a public service stops or overspends.** A service that fails its health address for five minutes, a model feature that closes at its daily ceiling and a kill switch that is turned on each send an email that names the service and the reason. A recovery sends one more. The checks run from outside the hosting platform, every five minutes, on an address that makes no model call.
- **Each key has a monthly budget** and an alert at 50% and at 80% of it. A key with no reset and no alert can spend its whole budget before anyone looks. The budget and the alerts are what bound a leaked or looping key.
- **Settings are written down.** The hosting platform holds settings, variables, domains and firewall rules that the repository does not. A recovery record lists them for each project, by the names of the variables and never their values. Make a scratch project from the record once, to find what it lacks.

## Exercise

Take a repository of your own and read its settings against the list in the section on hygiene. Write each gap as a line of your roadmap before you change anything.
