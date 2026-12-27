# Correct and repeat

![A circle: you say what is wrong, the architect corrects the specification, AI adds a check, and the build is repaired and tested. Then you take the next slice.](../images/tutorial-correct-and-repeat-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **You say** (You): what you saw and expected
- **The specification** (Written files): is corrected first
- **AI adds** (AI agent): a check that would have caught it
- **AI repairs** (AI agent): the tester tests it

Arrows (from, to, label):
- You say --> The specification
- The specification --> AI adds
- AI adds --> AI repairs
- AI repairs ..> You say

Notes on the diagram:
- the next correction, or the next slice

Arrows: `-->` solid, `..>` dashed.

</details>

People will use the result, and you will see something wrong. If you correct it in a chat, the next session does not know. So correct the file that should have prevented it, and let the agent rebuild from there.

## The steps

1. **You: say what is wrong.** Tell the architect what you saw, what you expected, and why it matters. Leave the repair to the agent.
2. **With AI: correct the specification first.** The architect finds the file that was wrong or silent, and changes it.
3. **With AI: add a check.** Ask which script would have caught this, and have it written.
4. **With AI: repair and test.** A new implementer builds from the corrected file, and a tester tests it.
5. **You: take the next slice.** When the specification covers it, [build it](build-one-slice.md). When it does not, [specify it](write-the-specification.md) first.

> **A prompt for step 1:** This is wrong: (what you saw). I expected: (what you wanted). It matters because: (who is hurt, and how). Which file should have prevented it? Correct that file first. Then add a check that would have failed, and write the hand-off for the repair.

## The example

![You notice that the page shows old numbers and nobody can tell. The specification gains a line: the page shows when the file was written, and warns after one day. The check feeds the page a file two days old. The page now warns.](../images/tutorial-correct-and-repeat-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files; grey = Everything else.

Boxes, nested as drawn:
- **You say** (You): The page shows old numbers, and nobody can tell.
- **The specification** (Written files): The page shows when the file was written, and warns after one day.
- **The check** (AI agent): gives the page a file that is two days old
- **The page** (Everything else): now shows a warning

Arrows (from, to, label):
- You say --> The specification
- The specification --> The check
- The check --> The page

Arrows: `-->` solid, `..>` dashed.

</details>

The script had stopped during the night. The web page was built as written, and the specification never said what to do with an old file.

## Tips

- Watch for the signs that the method slips: "done" with no proof, the same question asked twice, or code that changed before the specification.
- When you make the same correction a second time, no file holds it yet.

## Your result

A specification that covers one more case, and a check that guards it.

## Read more

- [Signs of failure](signs-of-failure.md): what a slip looks like, and the question that brings the method back.
- [From three roles to many agents](from-three-roles-to-many-agents.md): when to add an agent, and which one.
- [Making it public](making-it-public.md): what to look at before strangers read your files.
