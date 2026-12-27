# Write the specification

![AI writes the requirements, the design and the test plan from the brief. You read the reasons, strike and correct, and AI changes the text until you agree. The result is the specification.](../images/tutorial-write-the-specification-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **The brief** (Written files): goals, limits, answers
- **AI writes** (AI agent): requirements, design, test plan
- **You read** (You): strike out and correct
- **The specification** (Written files): a reason and a test for each requirement

Arrows (from, to, label):
- The brief --> AI writes
- AI writes --> You read
- You read --> The specification
- You read ..> AI writes

Notes on the diagram:
- until you agree

Arrows: `-->` solid, `..>` dashed.

</details>

The specification says what each part must do and how you will know that it does. Write it for the next piece of work only, such as the first version of the page. A mistake that you find now is one sentence to change.

## The steps

1. **With AI: write the requirements.** Each one names one behaviour, the reason for it, and a test ([template](templates/REQUIREMENTS.md)).
2. **With AI: write the design.** The agent decides how to build it. It writes down which options it rejected, and why ([template](templates/DESIGN.md)).
3. **With AI: give each shared fact one owner.** Where two parts meet, one part sets the format and the other follows it.
4. **With AI: write the test plan.** Each requirement gets a test with real numbers, and one with bad input ([template](templates/TEST-PLAN.md)).
5. **You: read each reason.** Ask who would miss this requirement. If nobody would, strike it out.

> **A prompt for step 1:** Write the requirements from the brief. For each one give the reason, the answer of mine that it comes from, and a test with real numbers. Mark every requirement that I never asked for.

## The example

![One requirement with a note beside each line: the behaviour, the reason, your answer that it comes from, a test with real numbers, and a test with bad input.](../images/tutorial-write-the-specification-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Written files.

Boxes, nested as drawn:
- **Requirement 1** (Written files): Memory is shown in GB, rounded to one decimal. Why: a number in MB is easily read as GB, and is then 1,024 times too large. Source: your goal in the brief. Test: given a virtual machine with 8,192 MB, when the script runs, then the file says 8. Test: given a virtual machine whose memory is missing, when the script runs, then the file says unknown.

Notes on the diagram:
- one behaviour
- the reason, which you can judge
- nobody invented it
- real numbers
- bad input

Arrows: `-->` solid, `..>` dashed.

</details>

You need no programming to judge this page. Is the reason true, and is the number right?

## Tips

- If you cannot think of a test, you have a wish. Ask what you would see when it comes true.
- Ask what happens when the file is empty or late. The agent rarely thinks of it.
- For a small script, one page with a few requirements is enough.

## Your result

A specification in which every requirement has a reason, a source and a test.

## Read more

- [Requirements and acceptance criteria](requirements-and-acceptance.md): the form of a requirement, with a full example.
- [Design](design.md): how the agent writes a choice and its reasons.
- [Seams and owners](seams-and-owners.md): the places where two parts meet.
- [Test plan and traceability](test-plan-and-traceability.md): the kinds of test, and the path from a goal to its test.
