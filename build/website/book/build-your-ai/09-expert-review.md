# Your review

![Review loop: a knowledge file is read as the model sees it, reviewed, and you trace a wrong answer back to the source](images/09-review.svg)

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

Can a script review your knowledge for you? Only in part. A script can see that a number has no unit. Only you can see that the number is wrong.

Open each knowledge file exactly as the model gets it, and compare it with your review copy. Then give the file a status: draft until you have checked it, reviewed after that. The status tells you which files you can't rely on yet. Keep review notes with the file. List only the facts that you still have to check, and delete each one when it's settled.

Your agent will still give a wrong answer now and then. Say it recommends the wrong oil for an engine. Look for the cause in this order:

- A wrong or missing fact: your files name the wrong oil, or no oil at all.
- A missed file: the right oil is in your files, but search didn't find the file.
- A model error: the model read the right file and still got it wrong.

Each cause has its own fix. Correct a wrong fact, or add a missing one, in the source note. Give a missed file better tags and links. For a model error, make the line in the file clearer. If search missed the file, writing the fact a second time won't help, because search will miss it again.
