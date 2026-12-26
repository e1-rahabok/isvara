# A form that AI can digest

![Your claims, wrong beliefs and checks become small files. Each file has one topic, each line has one fact, and links join the files that belong together.](images/07-form.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Engine**: its own file
- **Fuel use of a car**: one topic, one fact on each line, one word for each idea
- **Your lists**: claims, wrong beliefs and checks
- **Tyres**: its own file

Arrows (from, to, label):
- Your lists --> Fuel use of a car
- Fuel use of a car --> Engine
- Fuel use of a car --> Tyres

Notes on the diagram:
- links

Arrows: `-->` solid, `..>` dashed.

</details>

AI can read a messy document. So does the form matter?

It does, because of how AI gets your text. For each question it usually receives a few passages that seem to match, and it answers from those. The rest of your document isn't in front of it. "As I said above, this makes it worse" is clear in an article, and it means nothing when that line arrives alone.

## The steps

1. Give each topic one file, in plain text. Your topic from page 1 is one file, and each neighbour on your map gets its own when you have enough to say.
2. Use the words that people ask with, from pages 1 and 2, in the title and in one line called "also called". Everywhere else, use one word for each idea.
3. Write one fact on each line, with its reason. When a line is wrong, you can correct it and leave the rest alone.
4. Name the thing in every line. Replace "it" and "this" with the name.
5. Give each fact one home. When another file needs the fact, name the home file there and don't copy the fact.
6. Keep one order in every file: what it is, how it works, the wrong beliefs, the checks, the sources, the status.

AI can write the first draft from your lists. Page 8 is about checking that draft.

> **A prompt for the first version:** Here are my claims, my wrong beliefs and my checks on [your topic]. Write one text file from them. Start with a title and a line "Also called". Then give what it is, how it works, the wrong beliefs, the checks with their results, and the status "draft". Write one fact on each line, with its reason, and end the line with what the fact rests on. Name the thing in every line. When a fact belongs to another topic, name that file. Keep every condition, such as "only" and "usually". Add nothing that is not in my lists.

## The example

This is the draft that the mechanic got back, without checks 3 to 5:

> **Fuel use of a car**
>
> - Also called: petrol consumption, how far a tank goes.
> - Fuel use is the number of litres that a car burns over 100 kilometres. (car maker's manual)
> - Short trips raise fuel use, because a cold engine burns more fuel. The warm-up of an engine is in the file Engine. (case, 2024)
> - Soft tyres raise fuel use, because soft tyres are harder to roll. The right pressure is in the file Tyres. (measurement, 2021)
> - Wrong belief: "The dashboard shows my exact fuel use." The car calculates that number, so it is an estimate. Measure fuel use at the pump. (measurement, 2021)
> - Wrong belief: "A new air filter saves fuel." A new air filter saved fuel in old cars. A modern engine adjusts the fuel to the air. Look at the trips, the tyres and the brakes. (engine manuals)
> - Danger: if a wheel smells of burning or the car pulls to one side, stop driving and go to check 3. (judgment)
> - Check 1: measure fuel use at the pump. If fuel use has not gone up, stop. If fuel use has gone up, go to check 2. (judgment)
> - Check 2: ask the owner if the trips got shorter or the weather got colder. If so, tell the owner the cause. If not, go to check 3. (case, 2024)
> - Status: draft.

One condition from page 4 is lost in this draft. Can you find it? The answer is on page 8.

## A lesson from Agent E2

Agent E2 holds more than 300 files, and [each fact has one home](https://github.com/e1-rahabok/agent-e2/blob/main/KNOWLEDGE-ENGINEERING.md#2-where-the-knowledge-lives). A copy goes out of date without anyone noticing. This is [what one file looks like](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/vsphere/technology/cpu/metrics/virtual-motherboard/ready.md).

## Tips

- Read one line aloud to a person who hasn't seen the rest. If they ask what you are talking about, name the thing.
- Keep the reasons. A list of bare facts loses the part that only you could write.

## Your result

You have a draft of one file, or a few, that a person and AI can both read.
