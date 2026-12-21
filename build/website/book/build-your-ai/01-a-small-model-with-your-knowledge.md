# A small model with your knowledge

![Your knowledge, agent code and a small open model together produce an answer with a file for each claim](images/01-small-model.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

**+.**

Boxes, nested as drawn:
- **Your knowledge**: files a model reads
- **Agent code**: decides the order
- **Small open model**: reads and writes
- **Answer**: a file for each claim

Arrows (from, to, label):
- Small open model --> Answer

Notes on the diagram:
- The model is called. It does not drive.

Arrows: `-->` solid, `..>` dashed.

</details>

On one narrow subject, a small model can match a frontier model. Here small means 27 to 32 billion parameters.

The model needs your knowledge in a form it can read. It also needs code that decides the order of work.

A frontier model may have learned wrong rules of thumb from forums and blogs. Your files hold the right rule. The small model reads that rule and applies it.

The result table on the Build Your AI page shows the margin.
