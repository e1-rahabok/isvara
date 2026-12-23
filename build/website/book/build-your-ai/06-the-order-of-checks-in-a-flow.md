# The order of checks in a flow

![The slow car flow in three parts, in order: problem, cause and closing. The step called Engine opens the engine flow.](images/06-flow-order.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Problem**: measure how slow the car is
- **Cause**: warning lights, settings, recent repairs
- **Closing**: all other repairs, then known faults
- **Engine flow**: opened by the step called Engine

Arrows (from, to, label):
- Problem --> Cause
- Cause --> Closing
- Problem ..> Engine flow
- Cause ..> Engine flow

Arrows: `-->` solid, `..>` dashed.

</details>

Your car is slow. What do you check first?

Most people start with a suspect: "I changed the tyres last week, so it must be the tyres." That's a guess, because you haven't measured how slow the car is. A flow stops the guessing. It lists your checks in a fixed order, in three parts:

1. Problem: measure it. Test the top speed, and read the fuel use and the engine temperature. The order doesn't matter, because none depends on another. Say the car used to reach 160 km/h and now gets no faster than 120. That's how big the problem is.
2. Cause: explain the measurements. Read the warning lights first, because the car may have found the fault for you. Next, the settings, such as the driving mode. Then look at the recent repairs and fault codes that you know can slow a car. Last week's tyres belong here.
3. Closing: search wider when you still have no cause. Go through the rest of this car's repair history and stored fault codes, then the maker's list of known faults. End every flow this way, for a slow car or a noisy one, because the cause can be something you didn't think of.

Some checks need a flow of their own. If the engine runs too hot, you have a lot more to check. So the slow car flow has a step called Engine, which opens the engine flow.
