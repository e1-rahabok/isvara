# CLAUDE-PROJECT.md

Rules, tools and paths of <project name>. Loaded with [CLAUDE.md](CLAUDE.md), which holds the method and is the same in every repository.

## Files of the method

- Roadmap: ROADMAP.md. The open milestone is the first heading that ends with neither ": done" nor ": in review".
- Specification: BRIEF.md (goals, scope, constraints, risks), DESIGN.md (contracts and design choices), TEST-PLAN.md, GLOSSARY.md and the requirement files in <folder>.
- Questions for the person: OPEN-QUESTIONS.md.
- Every pull request description holds `Roadmap: M<n>, <the start of its line in ROADMAP.md>` or `Roadmap: none, <reason>`.

## Checks before each commit

- <Command of each check, from which folder.>
- <The same checks run in continuous integration (CI) on every pull request: the file that runs them.>

## Several repositories

- <Delete this section when the project has one repository.>
- Across repositories: the same branch name in each, and each pull request links the others. The checks of a pull request use the same-named branch of a sibling in place of its main.
- Never loosen a check, and never add a clause that exits 0 for a missing part, to let a change that spans repositories pass.
- Merge in the order of ownership: <the owner of each contract first>.

## Sessions

- The person writes in the project chat, which relays each message, unchanged, to one architect thread. That thread is the architect.
- Models: <the model for build and quality assurance (QA) sessions, and the one for design sessions the person allows>.
- The platform's memory and project instructions hold only a pointer to CLAUDE.md and CLAUDE-PROJECT.md, the repositories' names, and the person's standing permissions in the person's own words.

## Spending

- <The standing limit below which a paid step starts without asking, in the person's words and with their date.>
- <Where each key lives, and its monthly budget and alert.>

## Git

- <Who merges, and when. Put the person's standing permission to merge here, in their words and with its date.>

## Secrets

- <Where credentials live.> Never print, log or commit one.
