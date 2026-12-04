# 2. The method

## Two parts

The method has two parts. First you write the specification: a set of files that say what to build and why. Then you repeat a loop for every piece of work: change the specification, hand the build over, test the build, merge it.

The first seven steps below write the specification, and you keep its files true afterwards. The last two run for every piece of work. Each step has a lead: the person who knows the domain and the users, the agent, or both together.

| Step | Question it answers | Led by | Chapter |
|---|---|---|---|
| 1. Map | What exists today? | The agent, corrected by you | [3](03-map.md) |
| 2. Goals and scope | What must the product achieve, and what is out? | You | [4](04-goals-and-scope.md) |
| 3. Interview | What does the agent still need to know? | The agent asks; you answer | [5](05-the-interview.md) |
| 4. Conditions | What limits the work, and what could go wrong? | Both | [6](06-constraints-assumptions-risks-dependencies.md) |
| 5. Requirements | What must each part do, and how is it accepted? | Both | [7](07-requirements-and-acceptance.md) |
| 6. Design | How do the parts meet the requirements, and why this way? | The agent | [8](08-design.md), [9](09-seams-and-owners.md) |
| 7. Test plan | How is each requirement proven, and where? | Both | [10](10-test-plan-and-traceability.md) |
| 8. Checks | Do the parts and the documents still agree? | The agent | [11](11-checks.md) |
| 9. Slices and sessions | In what order is it built, and how does a session run? | The agent, within your priorities | [12](12-slices-and-sessions.md), [13](13-working-with-the-agent.md) |

Each piece of work feeds back into the first steps. A correction or a new answer goes into the map, the brief or a requirement before the next piece starts.

## Input and decisions

You are the domain expert and the user. You give what only you know: the goals, the scope, the users and what they expect, the domain knowledge, the constraints and the reason behind each.

The agent works as the architect. It decides how the product meets the goals, writes each decision where it takes effect, and shows its reasons. You read them to check the domain and to learn.

The agent then takes two more roles, in this order:

1. **Implementer.** It builds the code and documents from the specification, and only from it.
2. **QA (quality assurance).** A separate session tests the build against the specification and sends a verdict, with proof for each test, before the build merges.

A correction follows the same order. A fact you correct goes into the specification first, and the files change from there ([chapter 13](13-working-with-the-agent.md)).

## Home of each statement

![Where each kind of statement goes](../images/tutorial-routing.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Given by the person; blue = Decided by the architect; purple = Person and architect together; white = The file it goes in.

Boxes, nested as drawn:
- **An outcome** (Given by the person): the product must bring about
- **A limit from outside** (Given by the person): budget, platform, policy, law
- **A behaviour** (Person and architect together): a user can see and check
- **How the parts do it** (Decided by the architect): and why this way, against the other options
- **How it is proven** (Person and architect together): levels, data, where it runs
- **Brief** (The file it goes in): Goals and scope, principles, constraints, assumptions, risks, dependencies
- **Requirements** (The file it goes in): Why, source, given, when, then, tests
- **Design** (The file it goes in): Structure, contracts, choices and reasons
- **Test plan** (The file it goes in): Levels, environments, data, traceability

Arrows (from, to, label):
- An outcome --> Brief
- A limit from outside --> Brief
- A behaviour --> Requirements
- How the parts do it --> Design
- How it is proven --> Test plan

Arrows: `-->` solid, `..>` dashed.

</details>

- An outcome or a line of scope goes into the brief ([chapter 4](04-goals-and-scope.md)).
- A limit the design must accept goes into the constraints, with its reason ([chapter 6](06-constraints-assumptions-risks-dependencies.md)).
- A behaviour goes into a requirement, with its reason beside it ([chapter 7](07-requirements-and-acceptance.md)).
- A choice of how goes into the design, with the options it rejected ([chapter 8](08-design.md)).
- A way of proving it goes into the test plan ([chapter 10](10-test-plan-and-traceability.md)).

## One home for each reason

Do not keep a separate log of decisions beside these files. It causes three problems:

- **Answers become orders.** If each answer you give is recorded as a numbered decision, the agent carries it out as an order, when it was knowledge to design with.
- **It holds a second copy.** An entry restates what a requirement already says, so every change has two places to land.
- **It only grows.** An entry overtaken by a later one stays, with a pointer, and a reader follows a chain to find what holds now.

Put each reason beside what it shaped. When one reason serves many requirements, give it a home of its own, a principle or a constraint with a name, and let each requirement cite it. The reason is written once.

## The loop back

Building a piece of work always teaches something: an assumption that was wrong, a meeting point nobody listed, a question only you can answer. Write it into the files before the next piece starts. The files then keep pace with the code.

## Ideas behind the steps

- People maintain the specification. The code is generated from it and can be generated again.
- Anything that has to outlast a conversation goes into a file in the repository. The next session cannot see a conversation.
- When a fact appears in more than one place, one copy is the master. The others are generated from it or checked against it.
- Every place where two parts depend on each other gets a script that fails when they stop agreeing.
- You give input. The agent decides and writes each decision with its reason where it takes effect.
- Work is built in thin slices, each going through every part it touches, starting with the slice that has the most unknowns.
