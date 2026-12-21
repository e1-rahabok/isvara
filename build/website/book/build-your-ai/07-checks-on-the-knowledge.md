# Checks on the knowledge

![Three checks in order: lint on every merge, retrieval check without a model, benchmark of the whole system](images/07-checks.svg)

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

Run three checks in a fixed order.

- Lint runs on every merge. It rejects files that break the writing rules.
- The retrieval check asks whether search finds the right files. It needs no model.
- The benchmark asks whether the whole system answers correctly.

Run the free checks first. Use the benchmark to prove a release.
