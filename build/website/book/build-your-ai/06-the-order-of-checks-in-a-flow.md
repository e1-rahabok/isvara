# The order of checks in a flow

![A flow has three parts in order: problem, cause and closing. A step can open the flow of one part.](images/06-flow-order.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Problem**: one measurement a step, read in parallel
- **Cause**: warnings first, then settings and changes
- **Closing**: the same for every kind of thing
- **Flow of one part**: a step can open it

Arrows (from, to, label):
- Problem --> Cause
- Cause --> Closing
- Problem ..> Flow of one part
- Cause ..> Flow of one part

Arrows: `-->` solid, `..>` dashed.

</details>

A flow is the order of checks for one thing, such as a slow car. It has three parts.

- Problem: read the measurements first. Use one step for each measurement. Read them in parallel.
- Cause: find what explains the numbers. Start with the warnings. Then check settings, then changes and logs of known effect.
- Closing: the same for every kind of thing. Search all other changes and logs, then known faults.

A step can open the flow of one part. The slow car flow has a step called engine. It opens the engine flow.

A change never starts a flow. A measurement puts a number on the problem.
