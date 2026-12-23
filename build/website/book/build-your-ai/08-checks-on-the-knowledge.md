# Three checks on your knowledge

![Three checks in order: lint on every merge, retrieval check without a model, benchmark of the whole system](images/08-checks.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Lint**: every merge
- **Retrieval check**: right files found? no model needed
- **Benchmark**: whole system answers correctly?

Arrows (from, to, label):
- Lint --> Retrieval check
- Retrieval check --> Benchmark

Notes on the diagram:
- Run the free checks first. Run the benchmark before a release.

Arrows: `-->` solid, `..>` dashed.

</details>

How do you know that your agent is right? You could ask it a few questions and like the answers. That proves little, because you tend to ask what you expect it to know.

Write a set of test questions first, and note which files answer each one. Then run three checks, the cheapest first:

1. Lint: a script reads your files and rejects the ones that break your writing rules, for example a number without a unit.
2. Retrieval check: for each test question, does search find the files that hold the answer? No model runs.
3. Benchmark: does the whole agent answer your test questions correctly?

The benchmark tests everything, so why run the other two? Because a wrong answer in the benchmark doesn't tell you what went wrong. Say the agent gives the wrong tyre pressure. If the retrieval check shows that search never found the tyre file, you know what to fix. You can test the fix without paying for another model run.

Lint and the retrieval check cost nothing, so run them on every change. Run the benchmark before you release a new version.
