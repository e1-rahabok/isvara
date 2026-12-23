# Your choice of model

![Three layers: knowledge and agent code stay, the open model can be swapped for a better one](images/10-model.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Knowledge**: stays
- **Agent code**: stays
- **Open-weight model**: not fine-tuned, swap for a better one

Notes on the diagram:
- Same files, same code, a different model

Arrows: `-->` solid, `..>` dashed.

</details>

Should you train a model on your knowledge? It sounds like the obvious next step, and it has a name: fine-tuning. For this job, don't do it.

Fine-tuning hides your facts in the model's weights, which are billions of numbers that nobody can read. Say the maker of an engine changes the oil interval from 15,000 km to 20,000 km. In a file, you find the line and change it. In the weights, you can't even find the old figure.

So pick a standard open model of 27 to 32 billion parameters, one that you can download, and use it as it is. Keep the facts in your files, where you can review them.

There is a second benefit when a better open model comes out. Your knowledge and your agent code stay the same. You swap the model, run the benchmark again and compare the two scores.

Where should the model run? On your own hardware, or on a service that you rent. Your files work with both, so decide by cost and by who is allowed to see your data.
