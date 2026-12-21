# Expert review

![Review loop: a knowledge file is read as the model sees it, reviewed, and you trace a wrong answer back to the source](images/08-review.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Knowledge file**: status draft
- **Your review**: read as the model sees it
- **Reviewed**: status reviewed

Arrows (from, to, label):
- Knowledge file --> Your review
- Your review --> Reviewed
- Reviewed ..> Knowledge file

Notes on the diagram:
- Trace a wrong answer to a missing fact, a retrieval miss or a model error.

Arrows: `-->` solid, `..>` dashed.

</details>

Review each file in the form the model reads. You write no second copy for people.

Give each file a status: draft or reviewed. Review notes list only what is still to check.

A wrong answer has one of three causes: a missing fact, a retrieval miss or a model error. Fix the cause at the source.
