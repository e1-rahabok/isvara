# 10. Test plan and traceability

## Purpose

Each requirement has its test scenarios ([chapter 7](07-requirements-and-acceptance.md)). The test plan shows how all of them fit together: the levels of testing, where each runs, what data it uses, who or what runs it, and what must pass before a milestone counts as done. Without a plan, every scenario is written well and the whole still has gaps: a level nobody runs, data nobody owns, a lab test that waits forever.

Write the plan together. The agent drafts the levels, the environments and the tools. You add what only the field knows: realistic data, the cases that break in real estates, and what a demo audience will try first.

## Levels

![Levels of testing](../images/tutorial-levels.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Seconds, anywhere; blue = Minutes, anywhere; orange = Needs the lab or a person.

Boxes, nested as drawn:
- **Unit** (Seconds, anywhere): One function does its job; the script's tests with a fake vCenter
- **Contract** (Seconds, anywhere): Both sides of a seam agree; the column-list check
- **Specification** (Seconds, anywhere): The documents are complete and linked; every requirement has a test
- **Page** (Minutes, anywhere): What a user sees works; the dashboard in a headless browser
- **Journey** (Minutes, anywhere): A path across several pages leads where it should
- **Lab** (Needs the lab or a person): The product works on the real system; read-only validation
- **Acceptance** (Needs the lab or a person): A milestone's outcome holds, including what no script can judge

Arrows: `-->` solid, `..>` dashed.

</details>

Each level proves something the others cannot.

| Level | What it proves |
|---|---|
| Unit | One module does its job |
| Contract | Both sides of a seam agree |
| Specification | The documents are complete and linked |
| Page | What a user sees works |
| Journey | A path across several pages leads where it should |
| Lab | The product works on the real system |
| Acceptance | A milestone's outcome holds, including what no script can judge |

Choose a level by what it costs and what it catches. A unit test runs in a second and catches a broken function. A contract check runs in seconds and catches a renamed column that both sides' unit tests miss. A lab test needs a lab and a person, and catches what no fake can, such as a metric the real API does not return.

If the product uses a model, add an evaluation level: a graded set of questions with known answers, run when the model or what it reads changes.

Write down which test each kind of change needs, with its cost and who starts it. A change to the code around a model needs no test of the model. A change to what the model reads does. Test each change when it is made, because one run at the end cannot tell which change moved a result. A test that spends your money starts on your go, or under a standing limit you named.

## Two tests that drive a browser

Two terms from web teams appear in the page and journey levels.

- **A journey test** is a script that drives a real browser through a visitor's path. It opens the home page, clicks a chapter, types a search and checks what appears. It is a post-change smoke test: after a patch you power on a VM, ping it, log in and open the application, because each part can pass alone while the path fails. Write each journey from the design ([chapter 8](08-design.md)), one test for each.
- **Lighthouse** is a free tool from Google that gives a page a score. It loads a page and scores speed, accessibility, web practice and search readiness. A requirement sets limits, and the check fails when a page crosses one. Two common limits are the largest content painted within 2.5 seconds, and no more than 0.2 seconds when the page freezes and ignores clicks. It is a threshold alert on a datastore's latency, applied to a page.

Both are scripts, so they run on every change in the hosted checks ([chapter 11](11-checks.md)).

## Environments

Every scenario says where it runs: "anywhere", on any machine with fakes, or "lab", on the real system.

- **Anywhere:** a cloud session or the hosted checks. Unit, page, contract and specification tests run here.
- **With a model key:** the same, plus the key for the model service. The evaluations run here.
- **Lab:** your laptop over the VPN, only in the lab milestone. Before it, a session reports each lab test as "not run", lists it in its pull request, and goes on. A test that was not run is never reported as passed.

## Test data

Name the data each level uses, and who keeps it true.

- **Synthetic data with known answers.** A made-up company generated from a fixed specification gives expected numbers before the code runs.
- **Fakes.** A fake vCenter answers like the real one, including failures. One scenario has it return an error for the second batch of VMs, to prove the script publishes nothing built from half a read.
- **Boundaries.** A pair on each side of a limit catches an off-by-one: figures 9 and 11 minutes old around a 10-minute limit.
- **Planted breaks.** Each check has a test that breaks one side on purpose and expects the check to fail ([chapter 11](11-checks.md)).
- **Real data.** The lab supplies what no fake can. A lab test only reads, unless its milestone says otherwise and you agree. No test reads customer data.

## A plan for a part with lab tests

A part with many lab scenarios needs a plan of its own. Scenarios spread over many requirements say what to test. They leave out the order, the source of each expected value and what decides a pass. The plan holds:

- **The levels,** each with its command and where it runs.
- **A run order.** Each step has a condition. If it fails, the run stops and every later scenario is reported as not run. Check the list of metric keys before any figure, because a missing key would fail every figure after it.
- **Safety.** Every lab call only reads, with the read-only account. No credential is printed or saved in a screenshot.
- **A pass rule.** One line per scenario, `PASS`, `FAIL` or `NOT RUN`. The run fails when any scenario failed or did not run.
- **The whole journey.** Every screen can pass alone while the walk through them fails: a step that leads nowhere, or a number that changes between two steps.

## The oracle

A lab test that checks a value needs a second source for the value the product should show. That source is the oracle. A common one is a reference script that reads the vCenter with its own calls and computes each figure itself.

- **It shares no code with the product's reader.** A bug in a shared reader puts the same wrong value on both sides, and the comparison passes.
- **It is tested itself.** An oracle with a bug passes a wrong product, so run it on a fixed series with values computed by hand.

## Entry and exit

- **A pull request may merge** when every check its repository runs has reported and passed, and its text lists any lab check it could not run.
- **A milestone may start** when the one before it is reviewed and done.
- **A milestone is done** when every scenario of its requirements passes, every listed lab check has run, its review page is current, and you have reviewed it.
- **A failing test** is a bug to fix or a question for you. Never weaken, skip or delete it to get a pass.
- **Known gaps:** the plan lists what is not tested yet and when it will be. A gap that a check cannot fix at once goes into the check's baseline with an open question, and the baseline may only shrink.

## Traceability

Traceability is the chain from why to proof.

![The chain from your input to the code](../images/tutorial-chain.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Your input; purple = Written together; blue = The architect decides; white = Code.

Boxes, nested as drawn:
- **Design** (The architect decides): How, and why: choices with rejected options; contracts between parts
- **Your input** (Your input): Answers to questions, recorded as given
- **Brief** (Your input): Goals, scope, principles, constraints, assumptions, risks, dependencies
- **Requirements** (Written together): Why, source, given, when, then; test scenarios
- **Tests and code** (Code): Generated from the specification
- **Test plan** (Written together): Levels, environments, data, pass rules, traceability

Arrows (from, to, label):
- Your input --> Brief
- Brief --> Requirements
- Requirements --> Design
- Requirements --> Test plan
- Design --> Tests and code
- Test plan --> Tests and code

Arrows: `-->` solid, `..>` dashed.

</details>

Each link is an ID, so a script can follow it:

- a principle and a goal in the brief;
- a requirement whose Source line names the design choice below;
- a design choice whose Serves line names the principle, the goal and the requirement;
- the test scenario that proves it;
- the test code the scenario names;
- the result of the last run, in the pull request's checks.

With the chain in place, three questions can be answered from the files alone. Why does this code exist? Follow it up. What breaks if this goal changes? Follow it down. Is the milestone done? Count the results at the bottom.

Have scripts check what they can: a requirement with no reason, no scenario or a Source that names nothing; a scenario with no requirement; a requirement that sits in no milestone or in two. The links nearest the code are the weakest. A scenario that names a test that does not exist yet reads like coverage. At the end of a milestone, a script should confirm that each named test exists and passed.

## Division of work

- The agent drafts the levels, the environments, the tools and the traceability checks, and keeps the plan in step with the requirements.
- You add realistic data and the failure cases the field knows, and agree which scenarios stay manual.
- Both read the result at the end of each milestone.

## Exercise

Take one requirement of your own and write its chain: the goal it serves, the design choice that meets it, two scenarios at different levels, and the name of each test. Mark the links that no script checks.
