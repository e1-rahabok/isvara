# Spec-driven development with an AI agent

This tutorial shows how to build and maintain a system of several connected parts when an AI coding agent writes most of the code. You write down what the system is and must do, in files. The agent reads them at the start of every session and builds from them. Scripts check that the parts still agree.

If the term is new, the [spec-kit overview](https://github.com/github/spec-kit/blob/main/README.md#spec-driven-development) is a short introduction.

## Readers

- VMware administrators and architects who use an AI agent for small tasks, such as a PowerCLI script, and want it to carry larger work. No programming background is assumed.
- Other domain experts who own the requirements but are not full-time developers.
- Teachers and presenters. The [teaching guide](teaching-guide.md) has a plan for a workshop or a series of calls.

The examples use VMware work. If you know VMware, the table below links each step to work you already do. If you do not, skip the table; the method does not depend on it.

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

The roles match too. The customer brings the requirements, the constraints and the knowledge of the business. The architect writes the design and justifies each decision. In this method you are the customer and the domain expert, and the agent is the architect.

The difference is upkeep. A design document is written once and goes stale. Here the agent reads the files at the start of every session, and scripts check them on every change, so they stay true.

## Words from software teams

Agents and their reports use these words. Each row links to the chapter that explains it.

| Word | A VMware administrator knows it as | Chapter |
|---|---|---|
| Branch | A clone changed before the real VM | [12](12-slices-and-sessions.md) |
| Pull request | A change request with the evidence attached | [12](12-slices-and-sessions.md) |
| Merge | Approval and change window in one step | [12](12-slices-and-sessions.md) |
| Continuous integration (CI) | A pre-change health check on every change | [11](11-checks.md) |
| Linter, type check | A compliance scan; a wizard that rejects a bad field | [11](11-checks.md) |
| Build gate | A change that cannot proceed while the pre-check is red | [11](11-checks.md) |
| CodeQL, Dependabot, dependency audit | Hardening review, patch notice, advisory comparison | [11](11-checks.md) |
| Journey test | A post-change smoke test | [10](10-test-plan-and-traceability.md) |
| Lighthouse | A threshold alert on a page's speed | [10](10-test-plan-and-traceability.md) |
| Preview deployment, root directory | A test cluster for one change; the folder the host builds | [20](20-making-it-public.md) |

## Prompting and specifying

Prompting is how most people start. You describe a change in a chat, the agent makes it, and you ask for the next one. What the system is lives in your head and in the code, and each new chat starts by reading the code again. That is a good way to find out what you want. It stops working when the prototype becomes the product and the parts multiply ([chapter 1](01-why-small-chats-fail.md)).

Specifying means writing down what the system is and must do before you ask for the build, and keeping those notes as files. They are:

- a brief: goals, scope, principles, constraints, assumptions, risks and dependencies;
- requirements, each with its reason, acceptance criteria and test scenarios;
- a design: the parts, the interfaces between them, who owns each shared fact, and each choice with the options it rejected;
- a test plan that traces each goal to the test that proves it;
- the questions still open, each asking you for input.

You give the input: goals, scope, users, domain knowledge, constraints and reasons. The agent decides the rest and writes each decision where it takes effect. When it meets a gap, it asks you for the input it lacks, and the answer goes into the files.

| | Prompting | Spec-driven development |
|---|---|---|
| Getting started | Immediate | Days of writing and answering |
| Each change | Small and fast | Slower; the spec may change first |
| Where the system is described | In your head and old chats | In files every session reads |
| A gap in your instructions | A silent guess | A question to you |
| Interfaces between parts | Checked if someone remembers | Checked by scripts on every change |
| Knowing the work is finished | The agent says so | Its test scenarios pass |
| Suits | A script or a prototype | Several connected parts |

Specifying has costs: it takes your time, a wrong spec is built faithfully, specs need upkeep, and the agent slips back to building first. [Chapter 1](01-why-small-chats-fail.md) lists them, and [chapter 18](18-signs-of-failure.md) shows how to catch the slip.

## Reading order

The picture shows the method. The list below gives the order in which to read the chapters the first time.

![The method on one page: seven steps that write the specification, then seven steps that repeat for each piece of work, with failed tests going back to the build](../images/tutorial-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = The person; blue = Architect; grey = Implementer; orange = QA (quality assurance); purple = Person and architect together.

Boxes, nested as drawn:
- **1 Map** (Architect): What exists today; architect drafts, you correct
- **2 Goals, scope** (The person): Outcomes, users, what is out
- **3 Interview** (Person and architect together): The architect asks; you answer
- **4 Conditions** (Person and architect together): Constraints, assumptions, risks, dependencies
- **5 Requirements** (Person and architect together): What each part must do, and how it is accepted
- **6 Design** (Architect): How the parts do it, and why this way
- **7 Test plan** (Person and architect together): How each is proven, and where
- **Your input** (The person): A goal, an answer, a correction
- **Architect** (Architect): Changes the specification first
- **Hand-offs** (Architect): The implementer and QA each get a written hand-off
- **Build** (Implementer): The implementer builds on a branch
- **QA** (QA (quality assurance)): Runs every test; proof in each row
- **Merge** (Implementer): After QA passes, when checks pass
- **Report** (Architect): The architect says what QA saw

Arrows (from, to, label):
- 1 Map --> 2 Goals, scope
- 2 Goals, scope --> 3 Interview
- 3 Interview --> 4 Conditions
- 4 Conditions --> 5 Requirements
- 5 Requirements --> 6 Design
- 6 Design --> 7 Test plan
- Your input --> Architect
- Architect --> Hand-offs
- Hand-offs --> Build
- Build --> QA
- QA --> Merge
- Merge --> Report
- QA --> Build: a failed test goes back
- Report --> Your input: a correction or an answer starts the next loop

Notes on the diagram:
- Write the specification, and keep it true
- Repeat for each piece of work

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

Then try it on your own work ([chapter 17](17-your-first-project.md)). The case log ([chapter 16](16-case-study.md)) shows how the method was learned, day by day. Once the steps hold, add agents one role at a time ([chapter 19](19-from-two-agents-to-many.md)). Before a repository or a site goes public, read [chapter 20](20-making-it-public.md).

## Chapters

Each step above links to its chapters. Chapter 20 covers making a repository public, and chapter 16 is a history of how the method was learned. The [templates](templates) folder has an empty version of each file, to start your own project.
