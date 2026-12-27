# Test before the merge

![The checks run by themselves. A tester who did not build it runs every test. A failure goes back to the implementer. When all tests pass, the build is merged. Then you read the proof and try one case.](../images/tutorial-test-before-the-merge-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; grey = Everything else.

Boxes, nested as drawn:
- **Implementer** (AI agent): builds or repairs
- **Checks** (Everything else): scripts, on every change
- **Tester** (AI agent): runs each test, shows proof
- **Merged** (Everything else): the version people use
- **You try it** (You): read the proof, try one case

Arrows (from, to, label):
- Implementer --> Checks
- Checks --> Tester
- Tester --> Merged
- Merged --> You try it
- Tester ..> Implementer

Notes on the diagram:
- a failure goes back

Arrows: `-->` solid, `..>` dashed.

</details>

To merge means that the branch becomes the version people use. Before that, somebody has to try to break it. The session that built it is a poor choice, because it tests what it thought of while building.

## The steps

1. **With AI: run the checks.** A check is a script that the agent writes. A service such as GitHub runs it on every change. It stops the change when a test fails or two parts disagree.
2. **With AI: test in a new session.** The architect's second hand-off starts the tester. It runs each test itself, adds cases of its own, and shows what it saw.
3. **With AI: send failures back.** The implementer repairs, and the tester tests again. The tester changes nothing.
4. **With AI: merge.** The implementer does it, once the checks and the tester have passed the build.
5. **You: try the result.** Read the tester's proof, open the result, and try one case of your own. A fault goes to the next step, [Correct and repeat](correct-and-repeat.md).

> **Lines for the hand-off:** You are the tester. You did not build this. Test every requirement below, and try values that no test names. For each one show what you ran, what you expected and what you saw. Change no file.

## The example

![The implementer tried 8,192 MB, saw 8 GB and said done. The tester tried 512 MB and saw 0 GB: failed. The implementer repaired the rounding. The tester tried 512 MB again and saw 0.5 GB: passed.](../images/tutorial-test-before-the-merge-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = AI agent.

Boxes, nested as drawn:
- **Implementer** (AI agent): 8,192 MB shows 8 GB. "Done."
- **Tester** (AI agent): 512 MB shows 0 GB. "Failed."
- **Implementer** (AI agent): repairs the rounding "Done."
- **Tester** (AI agent): 512 MB shows 0.5 GB. "Passed."

Arrows (from, to, label):
- Implementer --> Tester
- Tester --> Implementer
- Implementer --> Tester

Arrows: `-->` solid, `..>` dashed.

</details>

The implementer's test was right, and it was the easy case. A small machine showed the fault.

## Tips

- Break something on purpose, and see if the check stops it. Until then you do not know that it works.
- When you read "all tests pass", ask for the output.

## Your result

A version that people can use, with the proof of each test beside it.

## Read more

- [Checks](checks.md): scripts that guard the places where parts meet.
- [Trust in AI-written content](trust-in-ai-written-content.md): the same care for text that AI writes.
