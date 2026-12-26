# A form that AI can digest

![AI writes a draft from your three lists: the claims, the wrong beliefs and the checks. You review it on page 8. The result is one file for one topic, with one fact on each line and links to its neighbours.](images/07-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI; green = What you write down.

Boxes, nested as drawn:
- **Your three lists** (What you write down): claims, wrong beliefs and checks
- **AI writes a draft** (AI): and adds nothing of its own
- **You review it** (You): on page 8
- **One file for one topic** (What you write down): one fact on each line, and links to its neighbours

Arrows (from, to, label):
- Your three lists --> AI writes a draft
- AI writes a draft --> You review it
- You review it --> One file for one topic

Arrows: `-->` solid, `..>` dashed.

</details>

AI can read a messy document. So does the form matter?

It does, because AI usually receives only a few passages of your text for each question. "As I said above, this makes it worse" is clear in an article. It means nothing when that line arrives alone.

## The steps

1. **You: give each topic one file.** Save it as plain text. A neighbour on your map gets its own file when you have enough to say.
2. **You: choose the words.** Put the words that people ask with in the title and in a line "also called". Everywhere else, use one word for each idea.
3. **With AI: write the first draft.** Use the prompt below. It asks for one fact on each line, with its reason.
4. **You: name the thing in every line.** Replace "it" and "this" with the name.
5. **You: give each fact one home.** When another file needs the fact, name the home file there and don't copy the fact.

> **A prompt for step 3:** Here are my claims, my wrong beliefs and my checks on [your topic]. Write one text file from them. Start with a title and a line "Also called". Then give what it is, how it works, the wrong beliefs, the checks with their results, and the status "draft". Write one fact on each line, with its reason, and end the line with what the fact rests on. Name the thing in every line. When a fact belongs to another topic, name that file. Keep every condition, such as "only" and "usually". Add nothing that is not in my lists.

## The example

This is a part of the draft that the mechanic got back:

![The draft of the file Fuel use of a car, with a note beside each line. Also called: petrol consumption, how far a tank goes. Fuel use is the number of litres that a car burns over 100 kilometres. Short trips raise fuel use, because a cold engine burns more fuel. Soft tyres raise fuel use, because soft tyres are harder to roll. Then a wrong belief with its answer, a check with every result, and the status: draft.](images/07-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: orange = AI.

Boxes, nested as drawn:
- **Fuel use of a car** (AI): Also called: petrol consumption, how far a tank goes. Fuel use is the number of litres that a car burns over 100 kilometres. (car maker's manual) Short trips raise fuel use, because a cold engine burns more fuel. The warm-up of an engine is in the file Engine. (case, 2024) Soft tyres raise fuel use, because soft tyres are harder to roll. The right pressure is in the file Tyres. (measurement, 2021) Wrong belief: "A new air filter saves fuel." A new air filter saved fuel in old cars. A modern engine adjusts the fuel to the air. Look at the trips, the tyres and the brakes. (engine manuals) Check 1: measure fuel use at the pump. If fuel use has not gone up, stop. If fuel use has gone up, go to check 2. (judgment) Status: draft.

Notes on the diagram:
- the words that people ask with
- what the fact rests on
- a fact, its reason, and the file where the rest stands
- soft tyres are named twice, and "it" is nowhere
- a wrong belief, with its answer
- a check, with every result
- nobody has reviewed it yet

Arrows: `-->` solid, `..>` dashed.

</details>

One condition from page 4 is lost in this draft. Can you find it? The answer is on page 8.

## A lesson from Agent E2

Agent E2 holds more than 300 files, and [each fact has one home](https://github.com/e1-rahabok/agent-e2/blob/main/KNOWLEDGE-ENGINEERING.md#2-where-the-knowledge-lives). A copy goes out of date without anyone noticing. This is [what one file looks like](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/vsphere/technology/cpu/metrics/virtual-motherboard/ready.md).

## Tips

- Read one line aloud to a person who hasn't seen the rest. If they ask what you are talking about, name the thing.
- Keep the reasons. Without them, the file loses the part that only you could write.

## Your result

Your lists now stand in one file, or a few, that a person and AI can both read. Page 8 turns the draft into your file.
