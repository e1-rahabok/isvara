# Constraints, assumptions, risks and dependencies

## Four kinds of condition

Requirements say what the product must do. Four other kinds of statement describe the conditions the work happens under. They are easy to confuse, and each needs different handling.

![Sorting a statement about the work](../images/tutorial-conditions.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = Written files.

Boxes, nested as drawn:
- **Set from outside the design?**: A limit the design must accept
- **Believed but unchecked?**: Someone assumes it is true
- **Uncertain and harmful?**: An event that could hit a goal
- **Needed from someone else?**: Something to wait for
- **Constraint** (Written files): Design around it; write its reason
- **Assumption** (Written files): Check it, and limit the damage if false
- **Risk** (Written files): A response and an owner
- **Dependency** (Written files): A date or a trigger, and work meanwhile

Arrows (from, to, label):
- Set from outside the design? --> Constraint: if so
- Set from outside the design? --> Believed but unchecked?: if not
- Believed but unchecked? --> Assumption: if so
- Believed but unchecked? --> Uncertain and harmful?: if not
- Uncertain and harmful? --> Risk: if so
- Uncertain and harmful? --> Needed from someone else?: if not
- Needed from someone else? --> Dependency: if so

Arrows: `-->` solid, `..>` dashed.

</details>

| Kind | Meaning | Handling |
|---|---|---|
| Constraint | A limit set from outside the design | Design around it |
| Assumption | Believed true but not yet verified | Verify it; limit the damage if false |
| Risk | An uncertain event that would hurt a goal | A response and an owner |
| Dependency | Something the work needs from outside | A date or a trigger |

Write all four in the brief, each with an ID made of its kind and a number, so a requirement or a design choice can cite the one it rests on.

## Constraints

A constraint comes from the platform, the budget, the law, the environment or your own policy. It needs its reason. A constraint without one is either obeyed blindly or quietly worked around.

Examples for the inventory export:

- **The lab is reachable only from your laptop.** Cloud sessions cannot reach it, so every test that needs the lab goes into one late milestone.
- **The vCenter account is read-only.** The export never writes. Write the reason beside it: it is a shared lab. A session that knows the reason can judge an edge case, such as a read that also writes a log entry.
- **No new software licence may be bought.** Finance approved no budget for the quarter. Every design choice that needs a paid tool is measured against this limit, and the reason tells the agent that a free tool of the same quality is welcome.

## Assumptions

An assumption that turns out false costs the most when it is found late. Write each with:

- the statement;
- why it is believed, and on whose evidence;
- what breaks if it is false;
- how and when it will be checked;
- its status: unconfirmed, confirmed or false.

Handle it by writing it down, planning when it is checked, and designing so that a false answer changes one layer. If the API's support for a metric is unverified, build against a fake with the same contract the real API will fill.

Assumptions hide in several places:

- **In the code.** The sample file holds a year of data and the lab holds a few days. Nothing says so, and the charts rely on it.
- **Inside a requirement.** "Verify on the lab that the read-only account can read the inventory." Mark it so the lab session tests it.
- **About users.** "A 10-second wait is acceptable." Your field experience is the evidence; write your words as the status.
- **About size.** "The inventory never holds more than 5,000 VMs." Unconfirmed, with the measurement named.

## Risks

Write a risk as a cause, an event and an effect, with how likely it is and how much it would hurt. Give each a response, an owner, and a trigger or a review date. The four responses are to avoid it, reduce it, transfer it to someone better placed, or accept it knowingly.

A shorter form works: each risk names its effect, what reduces it and who acts. For the export:

- **The dashboard shows a wrong figure that looks right.** Reduced by a check on the column list and a worked example every build must reproduce. The agent acts.
- **The export script is lost with one laptop.** Reduced by keeping it in a repository with a copy elsewhere. You act, because only you decide where it lives.

The agent keeps the list open and reviews it at the start of each milestone. You add what the field has taught.

## Dependencies

A dependency is anything the work needs that someone else delivers. Writing it down shows who to wait for and what to do meanwhile.

- **Services:** the vCenter, the hosting, the checks, the vendor's documentation. Name who provides each and which milestone needs it.
- **Other repositories:** the owner of a contract changes first and its consumers follow, so pull requests merge in order of ownership ([Slices and sessions](slices-and-sessions.md)).
- **People:** your answers, your review of each milestone, a lab session. If an answer will come later, leave the question open with a trigger: ask again when the milestone that needs it starts.
- **Vendor releases:** a new vSphere release can change what the API returns, so it is a dependency with work attached.
- **Files a person keeps.** A threshold sheet whose master is on someone's computer. The project holds a copy, and the copy ages. Compare it with the owner's file before planning from it, and write down which file it was drawn from.

## Division of work

- You give most constraints and their reasons, confirm assumptions from field experience, and own the risks only you can act on.
- The agent finds the unstated assumptions in the code, writes every entry with its fields, adds the risks its design creates, and reviews the list at each milestone.
- Both agree on the response to each risk that touches a goal.

## Exercise

List three statements about your project. Sort each into constraint, assumption, risk or dependency. For the assumption, write how and when it will be checked.
