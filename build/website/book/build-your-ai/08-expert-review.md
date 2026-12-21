# Expert review

![Review loop: a knowledge file is read as the model sees it, reviewed, and a wrong answer is traced back to the source](images/08-review.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

**Expert.**

Boxes, nested as drawn:

Notes on the diagram:
- status reviewed
- read as the
- status draft
- model sees it
- A wrong answer is traced to a missing fact, a retrieval miss or a model error.

Arrows: `-->` solid, `..>` dashed.

</details>

The expert reviews each file in the form the model reads it. No second copy is written for people.

A file has a status: draft or reviewed. Review notes list only what is still to check.

A wrong answer has one of three causes: a missing fact, a retrieval miss or a model error. Fix the cause at the source.
