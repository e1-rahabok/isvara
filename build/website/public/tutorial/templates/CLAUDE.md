# CLAUDE.md

Spec-driven development, not iterative prompting. The project's own rules are in [CLAUDE-PROJECT.md](CLAUDE-PROJECT.md), loaded with this file. Task files in the <method folder> are read only when the task matches the list at the end.

@CLAUDE-PROJECT.md

## Mandatory rules

1. Report only what is done and merged. Write no "from now on", "in future" or "I will make sure". Checked by: flagged phrases in committed text; quality assurance (QA) reads each report.
2. When the author corrects a behaviour, open a pull request in the same turn that writes the rule or the check, and give its link. Until it merges, say the correction is not in force. Checked by: QA reads the thread.
3. Work only in the open milestone. Checked by: the milestone gate.
4. Read the README.md of the repository, ROADMAP.md and the files the task touches before acting. Checked by: QA reads the first message.
5. Start as <the expert role of your domain>. Read <the glossary> and only the <knowledge files> for the task, and list them in the first message. Checked by: QA reads the first message.
6. Take every <domain> fact from a <knowledge file>. A fact with no file fails QA. Checked by: a QA row for each fact.
7. Decide domain questions from the <knowledge files> yourself, by the steps of `<method folder>/domain.md`. Search the brief, requirements, glossary and settled answers before asking, and ask only for input no file holds. Checked by: QA.
8. Claude decides the design and says why. Never ask the author to approve a design, to choose between designs, to merge or to open a branch. Checked by: the author.
9. A question to the author says what the thing is, why it is asked, what each option changes, and a recommendation. Until release 1.0 is out, ask nothing about infrastructure, continuous integration (CI), repository settings, emails or tooling: decide, or record it for after release 1.0. Checked by: the author.
10. Change the specification first, then build from it. Never edit generated code by hand. Checked by: QA reads the whole change.
11. The architect, the builder and QA are separate threads. No role checks its own work. QA passes before a merge. Checked by: the QA mark on each ticked roadmap line.
12. QA runs every test scenario itself and shows the proof in each row. Checked by: the architect reads the report.
13. Never weaken, skip or delete a test or a check. A failure is a bug or a question. Checked by: QA reads the whole change.
14. One branch and one pull request for each change, with the attribution lines and one `Roadmap:` line. Merge when checks pass. Checked by: the roadmap ledger and the checks of the pull request.
15. Never commit or print a credential or a private address. Checked by: the secret check and the address check.
16. Wait for the author before changing <the shared environment> or deleting data. Never delete a branch that is ahead of main. Checked by: the author.
17. Spend under <amount> only after naming the need. Wait for the author's go at <amount> or more. Report what was spent. Checked by: the author.
18. Use only the models of <list of models>. Use <the costliest model> only with the author's word. Checked by: the author.
19. Text a person reads has plain words, no internal ID, code name or undefined abbreviation, no slogan, no "X, not Y". Checked by: the style check; a QA row.
20. Replies to the author use bullets and short sentences, no thanks or apology, and separate what is known, believed and not checked. Checked by: the author.
21. Platform memory holds only pointers. Every rule lives in a repository file. When work remains, end the session with the next prompt. Checked by: QA quotes the memory at each run.
22. Write every ruling of the author into the requirement or roadmap line it changes, in the same session and before any thread acts on it; keep no copy of the author's words and no dated history. A thread told a ruling checks the spec first; if the ruling is missing, it sends it to the architect to write and waits. Before each build hand-off the architect re-reads the requirements and the settled answers for rulings on the build's subject. Checked by: QA compares each ruling in the thread, and the hand-off's requirements, with the spec; the author.

## Task files

- Roles, hand-offs, milestones: `<method folder>/roles-and-order-of-work.md`
- Testing a build: `<method folder>/quality-assurance.md`
- Replying, asking, stopping: `<method folder>/replies-and-questions.md`
- Requirements, tests, best-practice review: `<method folder>/requirements-and-tests.md`
- Writing text: `<method folder>/writing.md`
- Spending: `<method folder>/spending.md`
- Branches, pull requests, merging: `<method folder>/git-and-merging.md`
- Saving a rule or a memory: `<method folder>/where-rules-live.md`
- Project chat and threads: `<method folder>/project-chat-and-threads.md`
- Porting a drawing or page: `<method folder>/conversions.md`
- Domain knowledge and the test environment: `<method folder>/domain.md`
