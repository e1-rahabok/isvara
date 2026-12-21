# Expert review

![Review loop: a knowledge file is read as the model sees it, reviewed, and a wrong answer is traced back to the source](images/08-review.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Knowledge file**: status draft
- **Expert review**: read as the model sees it
- **Reviewed**: status reviewed

Arrows (from, to, label):
- Knowledge file --> Expert review
- Expert review --> Reviewed
- Reviewed ..> Knowledge file

Notes on the diagram:
- A wrong answer is traced to a missing fact, a retrieval miss or a model error.

Arrows: `-->` solid, `..>` dashed.

</details>

The expert reviews each file in the form the model reads it. No second copy is written for people.

A file has a status: draft or reviewed. Review notes list only what is still to check.

A wrong answer has one of three causes: a missing fact, a retrieval miss or a model error. Fix the cause at the source.
