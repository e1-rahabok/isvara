# 8. Design

## Purpose

Requirements say what the product must do. The design says how the parts do it within the constraints, and why this way. It is the architect's document, so the agent writes it. You read it for two reasons: to catch a mistake about the domain that the agent cannot see, and to learn how the system works so that your later answers and reviews are better informed.

## Contents

- **Context:** the goals, constraints and requirements the design answers.
- **Structure:** the parts, where each runs, and what data flows between them ([chapter 3](03-map.md)).
- **Contracts:** where the parts meet and who owns each shape ([chapter 9](09-seams-and-owners.md)).
- **Quality attributes:** security, scalability, performance, reliability, maintainability, testability and cost, each with a target and the mechanisms that meet it.
- **Visitor experience:** for a product with pages, the site map, the menus, a rough mock of each page and the journeys through them.
- **Choices:** each significant choice, with the options it rejected and the reasons.
- **Risks and deferrals:** what the design depends on that is not yet known, and which choices wait for it.

## A design choice, written out

A choice is worth writing down when a reasonable person could have chosen otherwise. Give each one the same fields and an ID, so a test or a requirement can cite it:

- **Context:** the problem, and the constraints that bear on it.
- **Options:** the realistic ones, including the one a newcomer would try first.
- **Choice:** the option taken.
- **Reasons:** why it wins, and why each other option loses.
- **Consequences:** what the choice costs and what it rules out.
- **Serves:** the goals, requirements and constraints it answers.

For the inventory export, the choice of file format reads like this:

- **Context:** the dashboard is a static page with no server, and a person must be able to open the file in a spreadsheet.
- **Options:** CSV; JSON; a small database file; a direct call from the dashboard to vCenter.
- **Choice:** CSV.
- **Reasons:** a spreadsheet opens it with no tool. JSON needs a converter for the on-call team. A database file needs software to read. A direct call needs credentials inside the page.
- **Consequences:** every column is text until read, so the column list and the units become a contract with a check ([chapter 9](09-seams-and-owners.md)).
- **Serves:** the goal of figures under a day old, and the constraint of a read-only account.

The same problem can have opposite right answers under different constraints. Put a whole reference book into every request to a large model, or retrieve the few relevant pages for a small one: each design is right for its model, its budget and its cache. Written reasons let you revisit the choice the day a constraint moves. A choice without reasons gets defended or copied.

## Quality attributes

A quality attribute starts as a quality requirement with a target ([chapter 7](07-requirements-and-acceptance.md)). The design adds the mechanisms that meet it.

| Attribute | Question for the design | Example mechanism |
|---|---|---|
| Security | What is worth protecting, from whom? | Read-only account; no secret in a file |
| Scalability | How big can it grow? | Size with numbers first, then pick |
| Performance | What is the target? | The caller polls a job and the page counts time up |
| Reliability | What happens when a part fails? | A figure carries its age; no value from a partial read |
| Maintainability | Where does a change start? | One definition for each limit, in one place |
| Testability | Can the expected figure be known in advance? | Sample data with known answers |
| Cost | Where does the money go? | A model only where judgement is needed |

Details for the attributes that surprise people:

- **Security starts with a threat model:** what is worth protecting, who might attack it, where they could get in. Each mechanism names the threat it blocks. Check the whole design against a published baseline as well, such as OWASP for the application and for model features, and read the dependency list: most of a web page's code is its dependencies.
- **Size before you choose.** A fleet of 100,000 VMs with 20 metrics each, sampled every 5 minutes, makes about 576 million points a day. That number decides what to store and what to fetch on demand. Do the arithmetic before you pick a database.
- **Reliability means every number carries its age.** A figure that is stale shows grey. A circuit breaker stops calling a source that keeps failing, so one slow source does not slow every screen. The most dangerous screen is a green one that is blind.
- **Cost means spending a model call only where judgement is needed.** Code does the scoring and the counting, and the model explains.

## The visitor's view

Requirements written feature by feature can each be right while nobody can say what the product will be. For a product with pages, add a design document of its own. It holds who visits and why, a site map, the header and menu, a rough mock of each page and a few journeys. A journey runs from the page where a visitor arrives to the page where they get what they came for. The mocks are text and rough on purpose: boxes and the order of their contents, with no colours. Each journey then becomes a requirement with a test that walks it ([chapter 10](10-test-plan-and-traceability.md)).

The look is design like any other part. It needs an audience and a reason, written in the brief, or nobody can tell whether it works.

## Choices made late on purpose

Some choices are better made once the facts exist. Defer the database until a check on the real system shows the data volumes. Record what the choice waits for and the rule it will follow, such as "boring, proven, easy to generate and to run". Written this way the deferral is itself a decision: it names the fact it waits for.

## The home of a design choice

Write a choice in the design, beside the part it shapes, and nowhere else. Git records when each choice changed and why.

## Your part

The architect cannot design without the expert. You know that a few seconds of spike vanish in a 5-minute average, so the storage design must keep the peak. The agent could not have chosen that alone. Reading the design is how you catch the place where the agent misread the domain.

## Exercise

Take one requirement of your own. Write two realistic designs for it, choose one, and fill in the six fields. Name the constraint that decided it, and what would have to change for the other design to win.
