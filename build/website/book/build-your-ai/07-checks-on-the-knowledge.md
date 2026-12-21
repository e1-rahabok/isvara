# Checks on the knowledge

![Three checks in order: lint on every merge, retrieval check without a model, benchmark of the whole system](images/07-checks.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

**Retrieval check.** right files found?

Boxes, nested as drawn:

Notes on the diagram:
- whole system
- every merge
- no model needed
- answers correctly?
- Free checks first. The benchmark proves a release.

Arrows: `-->` solid, `..>` dashed.

</details>

Three checks run in a fixed order.

- Lint runs on every merge. It rejects files that break the writing rules.
- The retrieval check asks whether search finds the right files. It needs no model.
- The benchmark asks whether the whole system answers correctly.

The free checks come first. The benchmark proves a release.
