# Choosing and running a model

![Three layers: knowledge and agent code stay, the open model can be swapped for a better one](images/09-model.svg)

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

Use a standard open-weight model of 27 to 32 billion parameters. Do not fine-tune it.

Your knowledge and the agent code stay. When a better open model appears, swap it in and run the benchmark again.

Your files work with any host. Run the model on your own hardware or through a service.
