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

Before you trust your agent, run three checks, cheapest first.

- Lint, on every change: it rejects files that break your writing rules.
- Retrieval check: does search find the right files? It needs no model.
- Benchmark: does the whole agent answer your test questions correctly?

Run lint and the retrieval check all the time, as they cost nothing. Run the benchmark before you release a new version.
