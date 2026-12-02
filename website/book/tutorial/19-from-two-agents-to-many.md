# 19. From three roles to many agents

People who build with AI agents describe teams of many agents: some plan, some build, some review, some test. The person behind them sets the direction and rarely touches the work. This chapter shows how to grow towards that from the three sessions of [chapter 13](13-working-with-the-agent.md), and what has to be true first. Take any report of "a thousand agents" as a direction to head in and no recipe to follow: what makes it work is the same specification, checks and limits this tutorial has built step by step.

![Many agents around one specification: the person talks only to the architect; the architect hands slices to implementers and the specification to a specification reviewer; QA and a security reviewer check each build; the release agent merges only when every check passes](../images/tutorial-agents.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect; grey = Builders; orange = Checkers.

Boxes, nested as drawn:
- n1 **Specification reviewer** (Checkers): Reads every change to the specification before a build
- n2 **The person** (The person): Goals, scope, money, facts from the field, milestone review
- n3 **Architect** (Architect): Keeps the specification, hands off slices, reviews and reports
- n4 **QA** (Checkers): Tests every build from the hand-off, never from the code
- n5 **Implementers** (Builders): One per slice or repository, each on its own branch
- n6 **Release** (Builders): Merges only when every check and review has passed
- n7 **Security reviewer** (Checkers): Secrets, rights, dependencies, what a visitor can reach

Arrows (from, to, label):
- n2 The person --> n3 Architect: input
- n3 Architect --> n1 Specification reviewer: change
- n3 Architect --> n5 Implementers: hand-off
- n5 Implementers --> n4 QA
- n5 Implementers --> n7 Security reviewer
- n4 QA --> n6 Release
- n7 Security reviewer --> n6 Release

Notes on the diagram:
- Every result reports back to the architect. Only the architect talks to the person.

Arrows: `-->` solid, `..>` dashed.

</details>

## The person's part

Stepping back does not mean leaving. However many agents run, these stay with the person:

- the goals, the scope, and the final say when scope changes;
- the input only they have: facts from the field, constraints and their reasons;
- the money: each budget, and the go for any step above the standing limit;
- the review of each milestone, from its review page.

Everything else can move to agents. The person still talks to one of them only: the architect.

## The roles

Each role is a session of its own, with its own rules file section and its own hand-off. One agent never holds two roles that check each other.

- **Architect.** Talks to the person, keeps the specification, splits the work into slices, writes each hand-off, checks each QA report against the hand-off, marks the step done, and reports.
- **Specification reviewer.** Reads every change to the specification before any build starts: a requirement that cannot be tested, two documents that disagree, a reason that is missing. It reports to the architect.
- **Implementers.** One per slice, often one per repository, each from its own hand-off. They never edit the specification and never the same file at the same time.
- **QA.** Tests every build before it merges, from the hand-off and the pull request alone, never from the implementer's report. It runs every test scenario itself, changes no file, and posts a report with a proof for each row. A test that only the builder ran proves only that the builder agrees with itself. With many implementers, QA grows to one session per build.
- **Security reviewer.** Reads each change against the project's security baseline: secrets, rights, dependencies, what a visitor can reach.
- **Release.** Merges only when every check has passed and every review has reported, in the order the project sets, and deploys only where the person has allowed it.

## Conditions before the person steps back

Each condition replaces a moment where the person used to catch a mistake. Add agents only when it holds.

1. **The specification is good enough to build from.** Every requirement has a reason, a source and a test scenario, and the specification reviewer, once there is one, finds nothing a builder would have to guess. Agents multiply whatever the specification says, including its gaps.
2. **Checks gate every merge.** A change merges because scripts passed, never because an agent said it is done ([chapter 11](11-checks.md)). Without this, more agents means more unchecked changes.
3. **QA is never the builder.** Every test runs in a fresh session that sees only the hand-off and the change.
4. **Every agent has a need and a limit.** Each run names the requirement it serves, and each paid run carries a spending limit. Many agents can spend a budget in an afternoon ([chapter 13](13-working-with-the-agent.md), section Need before cost).
5. **Everything leaves a trail.** Hand-offs, reports and reviews are written into the pull request or a file, so the person can read what happened without asking.
6. **Stop and ask still goes up.** An agent that meets a gap stops and reports to the architect; the architect asks the person for input. No agent below the architect asks the person anything.

## The order to add agents

Add one role at a time, and run a whole milestone with it before adding the next. Count the person's corrections per milestone: the next role is added only when that number falls.

1. Architect, implementer and QA, in three sessions ([chapter 13](13-working-with-the-agent.md)).
2. Several implementers in parallel, one per repository or slice, each on its own branch, each build with its own QA session.
3. A specification reviewer before each build.
4. A security reviewer on each change.
5. A release agent that merges in order once every gate has passed.

## Signs the person stepped back too early

- The person finds mistakes that QA passed: the test is not independent, or the specification is too thin to review against.
- Two agents change the same file, or undo each other: the slices overlap.
- The bill rises faster than the work: a role runs without a need or a limit.
- The person learns about a change from the live site: a release ran without the checks that should gate it.

When a sign appears, go back one step in the order above, fix the condition that failed, and run another milestone before adding agents again.

## In this project

This project runs the first step: an architect thread the author talks to, build threads started from a hand-off, and a QA thread for every build. The next roles, in order, are implementers in parallel by repository, then a specification reviewer.
