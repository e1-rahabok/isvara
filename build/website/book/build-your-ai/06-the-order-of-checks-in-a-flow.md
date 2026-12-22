# The order of checks in a flow

![A flow has three parts in order: problem, cause and closing. A step can open the flow of one technology.](images/06-flow-order.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Problem**: one metric a step, read in parallel
- **Cause**: alerts first, then settings and events
- **Closing**: the same for every object
- **Flow of one technology**: a step can open it

Arrows (from, to, label):
- Problem --> Cause
- Cause --> Closing
- Problem ..> Flow of one technology
- Cause ..> Flow of one technology

Arrows: `-->` solid, `..>` dashed.

</details>

A flow is the order of checks for one object, such as a virtual machine. It has three parts.

- Problem: read the metrics first. Use one step for each metric. Read them in parallel.
- Cause: find what explains the numbers. Start with the alerts. Then check settings, then events and logs of known impact.
- Closing: the same for every object. Search catch-all events and logs, then known bugs.

A step can open another flow. A virtual machine flow has a step called storage slow. It opens the flow for storage.

An event never starts a flow. A metric puts a number on the problem.
