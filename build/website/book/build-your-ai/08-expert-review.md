# Your review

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

Review each knowledge file the way the model reads it. Compare it with your review copy.

Give each file a status: draft or reviewed. Its review notes list only what is still open.

A wrong answer has one of three causes: a missing fact, a file that search missed, or a model error. Find which one, and fix it at the source.
