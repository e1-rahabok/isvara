# A small model with your knowledge

![Your knowledge, agent code and a small open model together produce an answer with a file for each claim](images/01-small-model.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

**+.**

Boxes, nested as drawn:
- **Your knowledge**: files a model reads
- **Agent code**: decides the order
- **Small open model**: reads and writes
- **Answer**: names a file for each claim

Arrows (from, to, label):
- Small open model --> Answer

Notes on the diagram:
- Your code calls the model and decides the order.

Arrows: `-->` solid, `..>` dashed.

</details>

Ask one of the biggest AI models a hard question about your own field. How long before it says something that you know is wrong?

Say you repair cars. The model learned from forums and blogs, and many of them say to warm up the engine for ten minutes. You know that a modern engine doesn't need it. The model has no way to tell that you are right and the forum is wrong.

You may think that a bigger model solves this. It doesn't, because the bigger model read the same forums. What it lacks is your judgment: which rules are wrong, what to check first and which number is too high.

So write your judgment down in files that a model can read. Then add agent code, a program that decides which files the model reads and in what order. With both in place, a small open model can answer as well as the biggest ones on your subject. Open means that anyone can download it. Small means 27 to 32 billion parameters, the numbers that a model learns.

Your files, the code and the model together are your agent. It carries your name. People ask it a question, and it answers from your files.
