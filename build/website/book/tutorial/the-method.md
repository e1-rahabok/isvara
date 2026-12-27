# The method

## The six steps

The method has two parts. In the first two steps you set up the agent and say what you need. The other four steps repeat for every piece of work: change the specification, build, test and merge, correct. The specification is a set of files that say what to build and why.

Each step has a lead: you, the agent, or both together.

| Step | Question it answers | Led by | Chapters |
|---|---|---|---|
| [Set up the agent](set-up-the-agent.md) | What must every session know? | You | [Working with the agent](working-with-the-agent.md), [Names and vocabulary](names-and-vocabulary.md) |
| [Say what you need](say-what-you-need.md) | What must it achieve, for whom, within which limits? | You; the agent asks | [The map](map.md), [Goals and scope](goals-and-scope.md), [The interview](the-interview.md), [Constraints, assumptions, risks and dependencies](constraints-assumptions-risks-dependencies.md) |
| [Write the specification](write-the-specification.md) | What must each part do, how, and how is it proven? | The agent, corrected by you | [Requirements and acceptance criteria](requirements-and-acceptance.md), [Design](design.md), [Seams and owners](seams-and-owners.md), [Test plan and traceability](test-plan-and-traceability.md) |
| [Build one slice](build-one-slice.md) | In what order is it built? | The agent, within your priorities | [Slices and sessions](slices-and-sessions.md) |
| [Test before the merge](test-before-the-merge.md) | Does it do what the specification says, and do the parts still agree? | The agent, in a separate session | [Checks](checks.md), [Trust in AI-written content](trust-in-ai-written-content.md) |
| [Correct and repeat](correct-and-repeat.md) | Which file should have prevented this? | You report; the agent corrects | [Signs of failure](signs-of-failure.md), [From three roles to many agents](from-three-roles-to-many-agents.md), [Making it public](making-it-public.md) |

Each piece of work feeds back into the first steps. A correction or a new answer goes into the map, the brief or a requirement before the next piece starts.

## Input and decisions

You are the domain expert and the user. You give what only you know: the goals, the scope, the users and what they expect, the domain knowledge, the constraints and the reason behind each.

The agent works as the architect. It decides how the product meets the goals, writes each decision where it takes effect, and shows its reasons. You read them to check the domain and to learn.

The agent then takes two more roles, in this order:

1. **Implementer.** It builds the code and documents from the specification, and only from it.
2. **QA (quality assurance).** A separate session tests the build against the specification and sends a verdict, with proof for each test, before the build merges.

A correction follows the same order. A fact you correct goes into the specification first, and the files change from there ([Working with the agent](working-with-the-agent.md)).

## Home of each statement

![Where each kind of statement goes](../images/tutorial-routing.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **An outcome** (You): the product must bring about
- **A limit from outside** (You): budget, platform, policy, law
- **A behaviour** (You): a user can see and check
- **How the parts do it** (AI agent): and why this way, against the other options
- **How it is proven** (You): levels, data, where it runs
- **Brief** (Written files): Goals and scope, principles, constraints, assumptions, risks, dependencies
- **Requirements** (Written files): Why, source, given, when, then, tests
- **Design** (Written files): Structure, contracts, choices and reasons
- **Test plan** (Written files): Levels, environments, data, traceability

Arrows (from, to, label):
- An outcome --> Brief
- A limit from outside --> Brief
- A behaviour --> Requirements
- How the parts do it --> Design
- How it is proven --> Test plan

Arrows: `-->` solid, `..>` dashed.

</details>

- An outcome or a line of scope goes into the brief ([Goals and scope](goals-and-scope.md)).
- A limit the design must accept goes into the constraints, with its reason ([Constraints, assumptions, risks and dependencies](constraints-assumptions-risks-dependencies.md)).
- A behaviour goes into a requirement, with its reason beside it ([Requirements and acceptance criteria](requirements-and-acceptance.md)).
- A choice of how goes into the design, with the options it rejected ([Design](design.md)).
- A way of proving it goes into the test plan ([Test plan and traceability](test-plan-and-traceability.md)).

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
