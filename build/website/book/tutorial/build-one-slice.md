# Build one slice

![You choose one narrow case. The architect writes the hand-off. The implementer builds on a branch. When the specification is silent, the implementer asks the architect and does not guess.](../images/tutorial-build-one-slice-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; grey = Everything else.

Boxes, nested as drawn:
- **You choose** (You): one narrow case
- **Architect** (AI agent): writes the hand-off
- **Implementer** (AI agent): builds on a branch
- **One slice** (Everything else): every part, one case

Arrows (from, to, label):
- You choose --> Architect
- Architect --> Implementer
- Implementer --> One slice
- Implementer ..> Architect

Notes on the diagram:
- asks when the specification is silent

Arrows: `-->` solid, `..>` dashed.

</details>

A slice is one narrow case that runs through every part, from the first input to the screen. Build it before anything else. If two parts do not fit together, you find out while there is little to change.

## The steps

1. **You: choose the case.** Take a small one from the specification that touches every part, and include what you are least sure about.
2. **With AI: write the hand-off.** The architect names the requirements to build, their tests, and what waits for a later slice.
3. **You: start the implementer.** Open a new session and paste the hand-off. Some tools let the architect do this. It works on a branch, a copy of the files, so the version in use stays untouched.
4. **With AI: stop at a gap.** When the specification does not say what to do, the implementer asks the architect, and the architect asks you if needed.

> **Lines for the hand-off:** You are the implementer. Build the requirements of this hand-off and nothing else. When the specification is silent or wrong, stop and tell the architect. Do not change the specification.

## The example

![Memory goes through the script, the file and the web page in the first slice. Processor and disk space wait for later slices.](../images/tutorial-build-one-slice-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = AI agent; grey = Everything else.

Boxes, nested as drawn:
- **AI builds** (AI agent): the reading
- **AI builds** (AI agent): one column
- **AI builds** (AI agent): the display
- **Later** (Everything else)
- **Later** (Everything else)
- **Later** (Everything else)
- **Later** (Everything else)
- **Later** (Everything else)
- **Later** (Everything else)

Arrows (from, to, label):
- AI builds --> AI builds
- AI builds --> AI builds

Notes on the diagram:
- The file
- The web page
- Memory
- first slice
- Processor
- Disk space

Arrows: `-->` solid, `..>` dashed.

</details>

The first slice shows only memory. Suppose the web page cannot read the file. You learn it with one column built, before any work on the other two.

## Tips

- It is tempting to finish the script first, because it is easy. Then you learn last whether the web page can use it.
- Give each slice a new implementer. A long chat still holds ideas that you have since dropped.

## Your result

One narrow case that works in every part. It is on a branch, and nobody uses it yet.

## Read more

- [Slices and sessions](slices-and-sessions.md): the order of work, the roadmap, branches and merges.
