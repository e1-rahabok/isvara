# Your first knowledge base

![Six steps of a first knowledge base: ten questions, one source note, digest, lint, ask, fix at the source](images/11-first-base.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Ten questions**
- **One source note**
- **Knowledge files**
- **Lint**
- **Ask the ten**
- **Fix at the source**

Arrows (from, to, label):
- Ten questions --> One source note
- One source note --> Knowledge files
- Knowledge files --> Lint
- Lint --> Ask the ten
- Ask the ten --> Fix at the source
- Fix at the source ..> One source note

Notes on the diagram:
- Repeat until the ten answers hold

Arrows: `-->` solid, `..>` dashed.

</details>

A knowledge base is the full set of your knowledge files. How much of your field must it hold before the agent is useful? Less than you think. Once your agent code runs, take one slice, such as brakes, and give it one afternoon:

1. List the ten questions about brakes that people ask you most.
2. Write one source note that answers them.
3. Turn the note into knowledge files.
4. Run lint and the retrieval check, and fix what they find.
5. Read the files yourself. Correct a wrong fact in the note first, then in the file.
6. Ask your agent the ten questions.
7. Find the cause of each wrong answer, and fix it.

Repeat steps 4 to 7 until all ten answers are right.

Say the agent gets six right the first time. Is that a failure? No. You now have four exact things to fix, and you know what they are because you wrote the questions first. If you had written down everything about cars before asking anything, you'd have hundreds of files and no idea which ones are wrong.

When all ten answers are right, take the next slice.
