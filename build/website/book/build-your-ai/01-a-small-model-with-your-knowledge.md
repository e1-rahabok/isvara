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

On one narrow subject, a small model can match a frontier model. Small means 27 to 32 billion parameters.

Your knowledge makes that possible. Write it in a form the model reads. Add code that decides the order of work.

A frontier model may have learned wrong rules of thumb from forums and blogs. Your files hold the right rule. The small model applies it.

The table on the Build Your AI page shows how close it comes.
