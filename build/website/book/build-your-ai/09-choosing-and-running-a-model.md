# Your choice of model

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

Pick a standard open-weight model of 27 to 32 billion parameters. Use it as it is, without fine-tuning.

Keep the facts in your files, where you can review them. A fine-tuned model hides them in its weights.

Your knowledge and your agent code are what last. When a better open model appears, swap it in and run the benchmark again.

Your files work with any host. Run the model on your own hardware or through a service.
