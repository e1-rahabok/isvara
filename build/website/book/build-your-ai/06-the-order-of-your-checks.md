# The order of your checks

![The mechanic's checks in order: measure the fuel use, ask about the trips and the season, look at the tyres and brakes, then read the engine's fault codes. Each check can end the search.](images/06-order-of-checks.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **1  Measure**: how much more fuel?
- **2  Ask**: shorter trips? colder weather?
- **3  Look**: soft tyre? a brake that drags?
- **4  Read**: engine fault codes
- **The search ends at the first check that explains the problem**

Arrows (from, to, label):
- 1  Measure --> 2  Ask
- 2  Ask --> 3  Look
- 3  Look --> 4  Read
- 1  Measure ..> The search ends at the first check that explains the problem
- 2  Ask ..> The search ends at the first check that explains the problem
- 3  Look ..> The search ends at the first check that explains the problem
- 4  Read ..> The search ends at the first check that explains the problem

Arrows: `-->` solid, `..>` dashed.

</details>

Somebody brings you a problem. What do you check first, and why that?

"The last thing that changed" is a popular answer. It may be right, but you don't know yet how big the problem is, or if there is one. You probably work in a better order without noticing it. A less experienced person can follow your order once you write it down.

## The steps

1. Take one question about a problem in your topic. Write your checks as a numbered list, in the order you really do them. Add the instructions that you kept from page 4.
2. Move the measurement to the top. How big is the problem, since when, and compared with what? There is one exception: when somebody can get hurt, make it safe before you measure.
3. After each check, write every result it can give, and what to do for each. The reader must never have to guess.
4. Give the reason for the order. A check comes early because it's cheap, because it's often the cause, or because it's dangerous to miss.
5. Write what to do when every check comes back clean. The cause can be something that you didn't think of.
6. Give the list to a less experienced person and watch. Don't help. Write down every question they ask, because each one is a line that's missing. When the problem is rare, replay an old case with them.

## The example

The question is "Why does my car use more fuel than before?"

Before the checks: if a wheel smells of burning or the car pulls to one side, stop driving and go to 3.

1. Measure. Fill the tank, note the distance you drive, and fill it again. The second fill is what the car burned. Compare the litres for each 100 kilometres with last year. The receipts give the litres, and the service book gives the distances. If it hasn't gone up, stop. If it has, go to 2.
2. Ask about the trips and the season. If the trips got shorter or the weather got cold, you have a likely cause. Tell the owner, and measure again when the trips or the weather change back. In every other case, go to 3.
3. Look at the tyres and the brakes. Fill a soft tyre. Repair the brake of a wheel that is much hotter than the others after a drive. Then measure again. If the use is still high, go to 4.
4. Read the fault codes of the engine. If there is one, follow the maker's instructions for it, and measure again. If there is none, go to 5.
5. Write down what you ruled out, and pass the car to a specialist.

The first two checks need no tools, so they come first.

## A lesson from Agent E2

The troubleshooting lists in Agent E2 [measure the problem before they look for its cause](https://github.com/e1-rahabok/agent-e2/blob/main/project/knowledge-rules/flow-standard.md). They read a recent change after the measurements, as one possible cause among others.

## Tips

- Write what you really do. Where it differs from the manual, say why.
- When one check needs ten checks of its own, give it its own list.

## Your result

You have a list of checks that a less experienced person has tried. The lines they needed are now in it.
