# Spec-driven development with an AI agent

If you're not familiar with SDD, read this https://github.com/github/spec-kit/blob/main/README.md#spec-driven-development. This tutorial shows how to build and maintain a system of several connected applications when an AI coding agent writes most of the code. It is based on a real project: four GitHub repositories that together make one product, built by one person working with Claude over several months. Every file the tutorial mentions is in this repository, so you can read the real thing alongside the explanation.

## Readers

- VMware administrators and architects who use an AI agent for small tasks, such as a PowerCLI script, and want it to carry larger work. No programming background is assumed.
- Other domain experts who own the requirements but are not full-time developers.
- Teachers and presenters. The [teaching guide](teaching-guide.md) has a plan for a workshop or a series of video calls.

The examples come from a VMware project. If you know VMware, the table below links each step to work you already do. If you don't, skip the table; the method does not depend on it.

## The method in VMware terms

| In spec-driven development | What a VMware administrator already does |
|---|---|
| The map | The current-state section of a design document |
| Goals and scope | Business requirements, scope, and what is out of scope |
| The interview | A design workshop: the customer gives requirements and confirms assumptions |
| Constraints, assumptions, risks, dependencies | The same four sections of a conceptual design |
| Requirements with acceptance criteria | Requirements the customer signs off, each with how it is accepted |
| Design choices | Design decisions, each with its justification and impact |
| Quality attributes | Design qualities: availability, manageability, performance, recoverability, security |
| Seams and owners | Interfaces between teams: who owns DNS, storage, the vCenter |
| Test plan and traceability | The test plan signed off before handover, mapped to the requirements |
| Checks | A compliance check against a host profile, run on a schedule |
| Known gaps | Accepted exceptions in a compliance report, each with an owner |
| Slices | A pilot cluster before the full rollout |
| The agent's working rules | Runbooks and procedures for a new team member |
| Stop conditions | Change rules: stop and escalate when the plan does not cover it |
| The case log | Post-incident reviews, written so the next team learns |

The roles match too. The customer brings the requirements, the constraints and the knowledge of the business; the architect writes the design and justifies each decision. In this method the person is the customer and the domain expert, and the agent is the architect.

The difference is upkeep. A design document is written once and goes stale. Here the agent reads the files at the start of every session, and scripts check them on every change, so they stay true.

## Two ways to work with an AI agent

### Iterative prompting

This is how most people start, and how this project was built for its first few months. You describe what you want in a chat. The agent does it. You look at the result and ask for the next change. Each conversation is short and covers one task. What the system is, and why it is the way it is, lives in your head and in the code. At the start of each conversation the agent works it out again by reading the code.

### Spec-driven development

Here you write down what the system is and what it must do before you ask the agent to build it, and you keep those notes as files in the repository. In this project the files are:

- a brief: the goals, the scope and the principles, and the constraints, assumptions, risks and dependencies;
- requirements written so that each one can be tested, each with its reason, its acceptance criteria and its test scenarios;
- a design: the parts, the interfaces between them, which part owns each shared fact, and each design choice with its reasons and the options it rejected;
- a test plan, with a chain of IDs from each goal to the test that proves it;
- the questions still open, each asking the person for input.

The person supplies the input: goals, scope, users, domain knowledge, constraints and reasons. The agent decides the rest, writes each decision where it takes effect, and shows its reasoning. It reads these files at the start of every session and builds against them. Scripts check automatically that the parts still agree with each other. When the agent meets something the files do not cover, it asks for the input it lacks, and the answer goes into the files.

### Comparison

| | Iterative prompting | Spec-driven development |
|---|---|---|
| Getting started | Immediate | Days of writing, and of answering the agent's questions |
| Each change | Small and fast | Slower; the spec may need updating first |
| Where knowledge about the system lives | In your head, and scattered across old chats | In files that every session reads |
| A gap in your instructions | The agent fills it with a plausible guess, usually without saying so | The agent turns it into a question for you |
| Interfaces between parts | Checked only if someone remembers to | Checked by scripts on every change |
| Knowing that work is finished | The agent says it is | Its test scenarios pass |
| Changing direction | Easy: ask for something else | The spec changes first, which costs time but leaves a record |
| Typical failure | Drift: copies of the same fact diverge, and old features break quietly | Specs go stale or grow too detailed, and you spend time answering questions |
| Suits | Prototypes, one-off scripts, small self-contained work, exploring an idea | Several connected parts, a system that must last, work spread over many sessions or many people |

### Choosing between them

The two are not exclusive. Prototyping by prompting is a good way to find out what you want. The trouble starts when the prototype becomes the product and the number of parts grows, because every conversation then has to rediscover what the others decided. In this project that point came when four repositories began to depend on each other: a threshold changed in one place and kept its old value in another, and a test passed while the feature it tested was broken in the next repository.

Spec-driven development has real costs, and the tutorial does not hide them:

- **It costs the person time.** In this project the first round of questions had 61 items and the second 66. Most could be answered with "Agree", but someone has to read them.
- **A wrong spec is built faithfully.** The agent will implement a mistaken requirement as carefully as a correct one. The spec needs the same scrutiny as code.
- **Specs need upkeep.** A spec that no longer matches the system is worse than none, so the checks and the habit of writing corrections back matter as much as the first draft.
- **The agent slips back.** Even after writing the method down, the agent in this project twice went back to building first and asking afterwards, and for weeks it treated the person's answers as decisions to execute. [Chapter 16](16-case-study.md) shows each time. The person has to hold the line.

## Steps in order

Read the chapters in this order the first time. Each step is the practice for any project; this project and isvara.io appear only as examples.

![The nine steps in order: what a specification is, set up the agent, input and decisions, write the specification, approve then review, one milestone at a time, need before cost, scripts hold the rules, signs of failure](../images/tutorial-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Led by the person; orange = Person and architect together; blue = Led by the architect; white = Background.

Boxes, nested as drawn:
- n1 **1 What a specification is** (Background): The files that say what to build and why
- n2 **2 Set up the agent** (Led by the person): Rules file, instructions, memory, three sessions
- n3 **3 Input and decisions** (Person and architect together): The person gives input; the architect decides
- n4 **4 Write the specification** (Person and architect together): Map, goals, requirements, design, test plan
- n5 **5 Approve, then review** (Led by the person): Approval before a step; the architect reviews it
- n6 **6 One milestone at a time** (Led by the architect): The earliest open one, in small slices
- n7 **7 Need before cost** (Person and architect together): What a step serves first, then what it costs
- n8 **8 Scripts hold the rules** (Led by the architect): A check fails when a rule is broken
- n9 **9 Signs of failure** (Led by the person): Ask the question that brings the method back

Arrows (from, to, label):
- n1 1 What a specification is --> n2 2 Set up the agent
- n2 2 Set up the agent --> n3 3 Input and decisions
- n3 3 Input and decisions --> n4 4 Write the specification
- n4 4 Write the specification --> n5 5 Approve, then review
- n6 6 One milestone at a time --> n7 7 Need before cost
- n7 7 Need before cost --> n8 8 Scripts hold the rules
- n8 8 Scripts hold the rules --> n9 9 Signs of failure
- n5 5 Approve, then review --> n6 6 One milestone at a time

Arrows: `-->` solid, `..>` dashed.

</details>

1. **Know what a specification is and why it comes first.** The specification is the set of files that say what to build and why: the brief, the requirements, the design and the test plan. People maintain it, and the code is built from it ([chapters 1](01-why-small-chats-fail.md) and [2](02-the-method.md)).
2. **Set up the agent before the first prompt.** The working rules file, the project instructions, memory, and three sessions: an architect you talk to, an implementer that builds, and QA that tests ([chapter 13](13-working-with-the-agent.md), section Setting up the agent).
3. **Give input; let the architect decide.** You give goals, scope, requirements, constraints, assumptions and reasons. The architect decides the design and shows its reasons ([chapter 13](13-working-with-the-agent.md), sections Division of work and The agent as co-architect; [chapter 5](05-the-interview.md)).
4. **Write the specification in order.** The map, the goals and scope, the conditions, the requirements, the design, the seams and the test plan ([chapters 3 to 10](03-map.md)).
5. **Approve before work starts; review when it is finished.** Approval is permission to start a step. QA tests each build against the requirements and the test plan, the implementer merges it after QA's pass, and the architect marks it done and reports; your own review of a step is optional, and of a milestone required. You talk only to the architect ([chapter 13](13-working-with-the-agent.md), section Approval and review).
6. **Work in order, one milestone at a time.** Only the earliest open milestone is worked on, in slices, each session starting from the files. The roadmap has four states and names each merged pull request, and the architect reviews best practice at each milestone's start ([chapter 12](12-slices-and-sessions.md)).
7. **Name the need before the cost.** Nothing is planned, built or run without the goal or requirement it serves; then its cost decides how it is done, inside the budget the person sets ([chapter 13](13-working-with-the-agent.md), sections Need before cost and Spending).
8. **Let scripts hold the rules.** A rule only the agent remembers slips; a check that fails does not, also across repositories ([chapter 11](11-checks.md)).
9. **Watch for the signs that the method is failing,** and ask the question that brings it back ([chapter 18](18-signs-of-failure.md)).

Then try it on your own work ([chapter 17](17-your-first-project.md)). The case log ([chapter 16](16-case-study.md)) shows each step in one real project. Once the steps hold, add agents one role at a time ([chapter 19](19-from-two-agents-to-many.md)). Before a repository or a site goes public, read [chapter 20](20-making-it-public.md).

## Chapters

| Chapter | What it covers | Time |
|---|---|---|
| [1. The limits of small chats](01-why-small-chats-fail.md) | What goes wrong when a growing system is built one prompt at a time | 10 min |
| [2. The method](02-the-method.md) | The nine steps, who leads each, and one home for each reason | 15 min |
| [3. The map](03-map.md) | Describing what exists today | 15 min |
| [4. Goals and scope](04-goals-and-scope.md) | What the product must achieve, for whom, and what is out | 15 min |
| [5. The interview](05-the-interview.md) | Asking the person for input before building | 15 min |
| [6. Constraints, assumptions, risks and dependencies](06-constraints-assumptions-risks-dependencies.md) | The conditions the work happens under, each handled its own way | 20 min |
| [7. Requirements and acceptance criteria](07-requirements-and-acceptance.md) | Writing what "done" means, with its reason, so it can be checked | 20 min |
| [8. Design](08-design.md) | How the parts meet the requirements, and what a visitor sees | 30 min |
| [9. Seams and owners](09-seams-and-owners.md) | Where the parts meet, and which copy of a shared fact is the real one | 20 min |
| [10. Test plan and traceability](10-test-plan-and-traceability.md) | Levels, environments, journeys, lab run order, oracle, traceability | 20 min |
| [11. Checks](11-checks.md) | Scripts that prove the parts still agree | 20 min |
| [12. Slices and sessions](12-slices-and-sessions.md) | The order of work, and how each working session runs | 15 min |
| [13. Working with the agent](13-working-with-the-agent.md) | Input and decisions; the agent as architect, then implementer; models and effort | 20 min |
| [14. Names and vocabulary](14-names-and-vocabulary.md) | Names, IDs and folders the agent can guess | 15 min |
| [15. Trust in AI-written content](15-trust-in-ai-written-content.md) | Keeping published material credible when an AI writes it | 15 min |
| [16. Case study log](16-case-study.md) | What actually happened in this project, mistakes included | 30 min |
| [17. Your first project](17-your-first-project.md) | A week-long plan that runs the whole loop once, with QA, review and common mistakes | 20 min |
| [18. Signs of failure](18-signs-of-failure.md) | How to tell the method is slipping, and what to do | 10 min |
| [19. From three roles to many agents](19-from-two-agents-to-many.md) | Growing to many agents, each in one role | 15 min |
| [20. Making it public](20-making-it-public.md) | The audit, the hygiene, the parity list, fork and deploy, alerts and spend | 15 min |

The [templates](templates) folder has empty versions of each file, to start your own project.

## The files in this repository

Each is a working example of what the method produces:

| File | What it is | Chapter |
|---|---|---|
| [spec/README.md](../spec/README.md) | The specification's own map: its files, IDs and who writes what | 2 |
| [spec/design/system.md](../spec/design/system.md) | The system's parts, contracts, quality attributes and design choices | 3, 8, 9 |
| [spec/brief.md](../spec/brief.md) | Goals, scope, principles, constraints, assumptions, risks, dependencies | 4, 6 |
| [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md) and [spec/author-input](../spec/author-input/interview-round-1.md) | The input still needed, and the interview rounds with the author's answers | 5 |
| [spec/requirements](../spec/requirements) | Requirements with acceptance criteria and test scenarios | 7 |
| [spec/test-plan.md](../spec/test-plan.md) | The test plan and the traceability chain | 10 |
| [contract-checks](../contract-checks) and [tools](../tools) | The scripts that check contracts, requirements and documents | 11 |
| [ROADMAP.md](../ROADMAP.md) | The milestones and their order | 12 |
| [CLAUDE.md](../CLAUDE.md) and [CLAUDE-PROJECT.md](../CLAUDE-PROJECT.md) | How the agent is told to work, and this project's own rules | 13 |
| [spec/design/public-readiness.md](../spec/design/public-readiness.md), [capability-parity.md](../spec/design/capability-parity.md) and [best-practice-review.md](../spec/design/best-practice-review.md) | The audit, the parity list and the best-practice list | 12, 20 |
| [spec/glossary.md](../spec/glossary.md) | Every ID and term, with its meaning | 14 |
| [DECISIONS.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/8677e71/DECISIONS.md), as it was | The decision log the specification replaced | 2 |
