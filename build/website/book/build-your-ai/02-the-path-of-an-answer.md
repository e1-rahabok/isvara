# The path of an answer

![Five stages in a fixed order: case, reading plan, exact tools, model, check. Code runs four of them.](images/02-path-of-an-answer.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Case**: question to facts
- **Reading plan**: which files
- **Exact tools**: numbers by code
- **Model**: reads and writes
- **Check**: answer vs files

Arrows (from, to, label):
- Case --> Reading plan
- Reading plan --> Exact tools
- Exact tools --> Model
- Model --> Check

Notes on the diagram:
- Code runs the blue stages. The model reads and writes.

Arrows: `-->` solid, `..>` dashed.

</details>

You write the facts. The code decides the order. The model reads and writes.

- Case: the agent turns the question into facts.
- Reading plan: the agent picks the files to read, following your links.
- Exact tools: code computes every number and looks up every unit.
- Model: it reads the chosen files and writes the answer.
- Check: code compares the answer with your files.

Every question takes the same path.
