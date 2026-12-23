# The path of an answer

![Five stages in a fixed order: case, reading plan, exact tools, model, check. Code runs four of them.](images/02-path-of-an-answer.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Case**: question to facts
- **Reading plan**: which files
- **Exact tools**: numbers by code
- **Model**: reads and writes
- **Check**: compares answer with your files

Arrows (from, to, label):
- Case --> Reading plan
- Reading plan --> Exact tools
- Exact tools --> Model
- Model --> Check

Notes on the diagram:
- Code runs the blue stages. The model reads and writes.

Arrows: `-->` solid, `..>` dashed.

</details>

Who decides what the model reads before it answers? Most people assume that the model does. In your agent, your code decides, and that keeps each answer tied to your knowledge.

Follow one question through the five stages. A customer writes: "My car used 7 litres for 100 km last year, and now it uses 9. Why?"

1. Case: code picks out the facts that it can check. Fuel use was 7 and is now 9.
2. Reading plan: code picks the files to read. It starts with the file on fuel use. In that file you named a related one, on tyre pressure, so it picks that too.
3. Exact tools: code does the arithmetic and looks up the unit of every number. Fuel use went up by 29%. A model can get a sum like that wrong, so you never leave it to the model.
4. Model: the model reads the chosen files and writes the answer.
5. Check: code compares the answer with your files before the customer sees it. A number that is not in the question, in your files or from stage 3 gets caught here.

Count the stages. The model works in one of them, and your code runs the other four.
