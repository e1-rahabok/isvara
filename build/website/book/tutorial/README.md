# Spec-driven development with an AI agent

This tutorial shows how to build and maintain a system of several connected parts when an AI coding agent writes most of the code. You write down what the system is and must do, in files. The agent reads them at the start of every session and builds from them. Scripts check that the parts still agree.

If the term is new, the [spec-kit overview](https://github.com/github/spec-kit/blob/main/README.md#spec-driven-development) is a short introduction.

## Readers

- Infrastructure engineers, such as VMware administrators and architects, who use an AI agent for small tasks, such as a PowerCLI script, and want it to carry larger work. No programming background is assumed.
- Other domain experts who own the requirements but are not full-time developers.
- Teachers and presenters. The [teaching guide](teaching-guide.md) has a plan for a workshop or a series of calls.

The examples use VMware work. The method does not depend on it, so skip the VMware table if you work in another field.

## The six steps

![Set up the agent, say what you need, write the specification, build one slice, test before the merge, correct and repeat. The last four repeat for each new case.](../images/tutorial-six-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent.

Boxes, nested as drawn:
- **Set up the agent** (You): your rules in a file, three sessions
- **Say what you need** (You): goals, limits, and what is out
- **Write the specification** (AI agent): by AI, corrected by you
- **Build one slice** (AI agent): one narrow case, through every part
- **Test before the merge** (AI agent): by a session that did not build it
- **Correct and repeat** (You): the file first, then the build

Arrows (from, to, label):
- Set up the agent --> Say what you need
- Write the specification --> Build one slice
- Build one slice --> Test before the merge
- Test before the merge --> Correct and repeat
- Say what you need --> Write the specification
- Correct and repeat ..> Write the specification

Notes on the diagram:
- again for each new case

Arrows: `-->` solid, `..>` dashed.

</details>

Each step has one short page with two pictures and an example. The chapters under a step hold the detail. Read them when you need them.

1. [Set up the agent](set-up-the-agent.md): your rules in a file, and three sessions that read it.
2. [Say what you need](say-what-you-need.md): the goals, the limits, and what is out.
3. [Write the specification](write-the-specification.md): the agent writes what to build and how it is tested, and you correct it.
4. [Build one slice](build-one-slice.md): one narrow case that runs through every part.
5. [Test before the merge](test-before-the-merge.md): a session that did not build it tries to make it fail.
6. [Correct and repeat](correct-and-repeat.md): correct the file first, then the build.

Two chapters come before the steps, if you want the reasons first: [The limits of small chats](why-small-chats-fail.md) and [The method](the-method.md). To try the steps on your own work, follow [Your first project](your-first-project.md). The [templates](templates) folder has an empty version of each file. The [Case study log](case-study.md) tells how the method was learned, day by day.

## Prompting and specifying

Prompting is how most people start. You describe a change in a chat, the agent makes it, and you ask for the next one. What the system is lives in your head and in the code, and each new chat starts by reading the code again. That is a good way to find out what you want. It stops working when the prototype becomes the product and the parts multiply ([The limits of small chats](why-small-chats-fail.md)).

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

Specifying has costs: it takes your time, a wrong spec is built faithfully, specs need upkeep, and the agent slips back to building first. [The limits of small chats](why-small-chats-fail.md) lists them, and [Signs of failure](signs-of-failure.md) shows how to catch the slip.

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
| Branch | A clone changed before the real VM | [Slices and sessions](slices-and-sessions.md) |
| Pull request | A change request with the evidence attached | [Slices and sessions](slices-and-sessions.md) |
| Merge | Approval and change window in one step | [Slices and sessions](slices-and-sessions.md) |
| Continuous integration (CI) | A pre-change health check on every change | [Checks](checks.md) |
| Linter, type check | A compliance scan; a wizard that rejects a bad field | [Checks](checks.md) |
| Build gate | A change that cannot proceed while the pre-check is red | [Checks](checks.md) |
| CodeQL, Dependabot, dependency audit | Hardening review, patch notice, advisory comparison | [Checks](checks.md) |
| Journey test | A post-change smoke test | [Test plan and traceability](test-plan-and-traceability.md) |
| Lighthouse | A threshold alert on a page's speed | [Test plan and traceability](test-plan-and-traceability.md) |
| Preview deployment, root directory | A test cluster for one change; the folder the host builds | [Making it public](making-it-public.md) |
