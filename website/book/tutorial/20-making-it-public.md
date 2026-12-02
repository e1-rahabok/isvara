# 20. Making it public

A repository or a site that strangers can open needs rules that a private one does not. This chapter teaches the rules this project added after it found, on 2026-12-01, that four of its five repositories were public with no audit on record. Each section says what the rule is, why, and which check or prompt enforces it.

## The audit before anything is public

- **The rule:** a repository is made public only when every row of its audit passes, or the person has waived the row with a date and a reason. The visibility changes only on the person's explicit go, given after the audit.
- **Why:** a repository made public cannot be made private again without its copies, forks and caches staying out there. A secret or a document you may not redistribute stays readable in its history.
- **The rows:** secrets, personal data, third-party material, licence, security policy, branch protection, scanning, workflows, documentation and code quality. Each is read on the full history as well as on the main branch.
- **A repository that is public already:** a failed row is listed in the roadmap with its fix.
- **Enforced by:** a QA row for each repository, and a search of the full history for secrets and personal data.
- **Prompt:** "Audit this repository before it goes public: search its whole history for secrets, personal data and files we may not redistribute, and write one row per check."

## The hygiene of a public repository

Strangers read a public repository to judge the work, and anyone can fork it, open a pull request or run its workflows.

- **Documentation:** a README that says what the repository is, how to run it and where the specification is.
- **A security policy file** that says how to report a vulnerability privately, and, when the private reporting switch is on, that channel. Until then the policy names another private way to report.
- **A licence file,** or a question that records the owner's pending decision. A repository with no licence can be read and forked on GitHub, and nobody has the right to reuse it elsewhere.
- **A third-party notices file** that lists each item the repository ships that someone else owns, with its owner, its licence and where it is used.
- **Scanning (a setting the owner may defer):** secret scanning and push protection, alerts for dependencies and automatic security updates.
- **A protected main branch (a setting the owner may defer):** a rule that requires a pull request, blocks force-push and deletion, and lets the owner's admin role bypass it. Name the rule once and use the same body in every repository.
- **Workflows with least rights:** read-only token by default, no workflow that runs a fork's code with a secret, and approval required before a workflow runs for a pull request from an outside contributor.
- **No credential, no private address, no customer name** in any file.
- **Enforced by:** a QA row for each item, read from the file or the setting, and by a check that finds private addresses.

## Capability parity before a switch-over

- **The rule:** when a rebuilt site replaces a live one, the switch waits until a list of what the live site does today is covered by the rebuild or waived by the owner. A row that is partial or missing blocks the switch.
- **Why:** the rebuild's requirements were written from the plan and never from what the live site does. A capability that nobody listed disappears at the switch with no one having decided it. The audit of this project found more than half of 31 rows partial or missing, among them an agent interface the site offered to outside tools.
- **How the list is made:** from the live site itself and never from memory: each address in its sitemap, each tool and resource its agent interface offers, each response header, each setting of its hosting project, each workflow and each variable name has a row.
- **A waiver** is the owner's own line with a date and a reason. A line that reads "proposed" or "open for the owner" is no waiver.
- **Twice:** the list is made again from the live site just before the hand-off to QA, and again before the owner approves the switch, because the live site keeps changing.
- **Prompt:** "List everything the live site does today, from its sitemap, its headers and its settings, and mark each row covered, partial, missing or waived."

## Fork and deploy

A public repository lets someone else run their own copy.

- **The owner's live site changes only at the switch-over.** Work happens in a fork that is served as a parallel site on its own hosting project, with a preview for each pull request. The parallel site is live but not advertised, and tells search engines not to index it.
- **Its own keys and stores.** The parallel site holds none of the live site's stores or keys, except the write token of the live file store, which the owner chose to keep for a demo. Its telemetry runs without a store, as in local development, and it reaches the model gateway with its own key.
- **A fork follows the original.** A workflow merges the original's main into the fork every week, so the switch-over is a pull request with no surprise.
- **A reader's own copy:** a reader forks the public repository, connects the fork to a hosting project of their own, and sets their own keys. Nothing in the fork needs the owner's secrets to build.
- **Rollback:** the hosting platform's instant rollback, then a revert.
- **The switch-over waits** for the parity list and for the owner's go, after a side-by-side comparison.

## Alerts and spend

- **Someone is told when a public service stops or spends.** A service that fails its health address for five minutes, a model feature that closes at its daily ceiling and a kill switch that is turned on each send an email that names the service and the reason, and a recovery sends one more. The checks run from outside the hosting platform, every five minutes, on an address that makes no model call. On 2026-12-01 nothing would have told the owner of a stopped site until a visitor did.
- **The key should have a monthly budget** (planned after release 1.0 in this project) and an alert at 50% and at 80% of the budget. One key had spent US$373.92 of US$400 with no reset and no alert, and three of six budgets had no alert. For a demo the owner kept the one existing key and did not make a key for each use; the budget and the alerts are what bound a leaked or looping key. The team's monthly cap stays within the figure the owner set.
- **Settings are written down.** The hosting platform holds settings, variables, domains and firewall rules that the repository does not. A recovery record lists them per project, by the names of the variables and never their values, and a scratch project is made from the record once, to find what it lacks.

## Exercise

Take a repository of your own and read its settings against the list in the section on hygiene. Write each gap as a line of your roadmap before you change anything.
