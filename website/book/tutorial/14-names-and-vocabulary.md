# 14. Names and vocabulary

## Names and the agent

Every session reads your files with no memory of the last one. A name that needs explaining costs every reader, every time, and an agent that guesses a name wrong builds on the wrong guess. A name that explains itself needs no page about it.

You already know this from naming conventions. A VM called `sg1-prd-sql-03` tells you the site, the environment, the role and the instance at 2 a.m., without a spreadsheet. Files, folders, IDs and terms deserve the same care, because the agent reads them all day.

## One word per concept

Two words for one thing, or one word for two things, both make the agent guess. If "stage 1" and "release 1.0" name the same scope, and "stage" also names a step in a pipeline, three meanings share two words. Fix it:

- Pick one word for the scope and use it everywhere.
- Let the other meaning keep its word, because it is a different concept.
- Map the old words to the new ones in the glossary, so old notes can still be read.

Before adding a term, check that it overlaps with no existing one.

## IDs a reader can guess

Make an ID say what it names. A bare letter that nobody can decode, sitting next to another series that starts with a different letter, makes readers guess. Name the kind in the prefix:

| Kind | Means | Form |
|---|---|---|
| Goal | An outcome the product must bring about | GOAL-n |
| Constraint | A limit the design must accept | CONSTRAINT-n |
| Risk | What could go wrong, and who acts on it | RISK-n |
| Design choice | A choice with its reason and rejected options | DESIGN-n |
| Question | A question for you; letters name the repository | Q-repository-n |
| Requirement | A requirement; letters name the repository | R-repository-n |
| Test scenario | A test of one requirement | T-repository-n and a letter |

Put the owner in the ID. Question 120 of the parent repository and question 120 of a child repository read differently when each carries its repository's letters.

Retiring an ID is a rename in which one old name can become two new ones. A search and replace cannot make that choice. Each file that cites the old ID needs its own look. Keep a glossary row for the old prefix that points to its new home.

## Numbers in the order of work

Number milestones in the order of work. A milestone added later between two takes a half number, such as M3.5, so no other number changes. Do not number a milestone that comes before the first: work that prepares the agent is done before the milestones and is not one of them. The first milestone is called Milestone 1, and the gate fails when the numbers do not run M1, M2, M3 in order.

When scope changes, renumber once, after the scope has settled.

## Folder and file names

- **No version, milestone or status words.** `prototype`, `v5`, `new`, `old` and `final` all stop being true. Git keeps the history.
- **No bare IDs in a name.** A reader takes `story_m5.py` for the fifth milestone when M-5 is the ID of a demo story.
- **Group by what one task needs.** If files are grouped by phase, with specifications in one folder and code in another, one workspace of the app spreads over six folders and every session must collect it. Group by workspace, so one folder holds the whole context of a task.
- **Use full words.** `executive` reads better than `exec`.

## Renaming everywhere

When a name or number stops being true, rename it in every file. Never add a note that explains the exception, because each note is one more thing every session must read. Renaming across many files is safe only with checks: scripts that fail on a broken link or a requirement that cites an ID that does not exist ([chapter 11](11-checks.md)).

A further check: show a fresh session only the folder tree and ask what each folder holds. Every wrong guess is a name to fix.

## Names that belong to people

Some names carry identity, and only you can choose them. A name says who a project belongs to and for whom. The agent proposes names that are short, guessable and free of overlap, and you decide whether a name says the right thing about who made the work.

## Exercise

Show your agent only the folder tree of one of your repositories, with no file contents. Ask it what each folder holds. Count the wrong guesses, and rename until it guesses them all.
