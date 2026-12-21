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
- Your code calls the model and decides the order.

Arrows: `-->` solid, `..>` dashed.

</details>

You know things that no model learned from the web. That is your edge.

A frontier model learned from forums and blogs, wrong rules of thumb included. You know which rules are wrong in your field.

Write your knowledge in a form a model can read. Add code that decides the order of work.

Then a small open model can answer like a frontier model on your subject. Small means 27 to 32 billion parameters.

The agent carries your name and your judgment. People ask it, and it answers from your files.
