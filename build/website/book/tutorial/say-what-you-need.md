# Say what you need

![AI lists what exists today. You write the goals and what is out. AI asks what is missing. You answer, and name the limits and the risks. The answers go into the brief.](../images/tutorial-say-what-you-need-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **AI lists** (AI agent): what exists today
- **You write** (You): the goals, and what is out
- **AI asks** (AI agent): what is missing
- **You answer** (You): and name limits and risks
- **The brief** (Written files): your answers in a file

Arrows (from, to, label):
- AI lists --> You write
- You write --> AI asks
- AI asks --> You answer
- You answer --> The brief

Arrows: `-->` solid, `..>` dashed.

</details>

The agent knows how to write software. It does not know your users, your company's rules, or why you want this at all. Only you can tell it, and what you leave out it will guess.

## The steps

1. **With AI: list what exists today.** The agent names each part you have, and what one part hands to the next. You correct the list. A new project skips this.
2. **You: write the goals.** Put them in a short file, [the brief](templates/BRIEF.md). Say who will use the result and what gets better for them. Give each goal a number that you can check later.
3. **You: write what you will not build.** Add the reason. Otherwise the agent may build it because it seems useful.
4. **With AI: let it interview you.** It asks only what it cannot find in the files, and says what it will assume until you answer.
5. **You: name the limits and the risks.** A budget, a company rule, or something you believe but have not checked.

> **A prompt for step 4:** Read the brief and the files. List what is missing, unclear or in conflict. Look up what you can, and decide the design yourself. Ask me only for facts and wishes that stand in no file. With each question, say what you will assume until I answer.

## The example

![AI has three questions. Which format should the file have? The agent decides. What are the columns called? The agent looks it up. Does a template count as a virtual machine? Only you know: no, leave templates out. Your answer goes into the brief.](../images/tutorial-say-what-you-need-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **Which format should the file have?** (AI agent)
- **The agent decides** (AI agent): and writes down why
- **What are the columns called?** (AI agent)
- **The agent looks it up** (AI agent): in your files
- **Does a template count as a virtual machine?** (AI agent)
- **Only you know** (You): "No, leave templates out."
- **The brief** (Written files): Templates are left out.

Arrows (from, to, label):
- Which format should the file have? --> The agent decides
- What are the columns called? --> The agent looks it up
- Does a template count as a virtual machine? --> Only you know
- Only you know --> The brief

Arrows: `-->` solid, `..>` dashed.

</details>

A template is a master copy from which new virtual machines are made. Only one of the three questions needs you.

## Tips

- When you describe a solution, stop and write what you need it for.
- Say "I do not know" when you do not. The agent then writes down an assumption, and you can check it later.

## Your result

A brief with the goals, what is out, the limits, the risks and your answers.

## Read more

- [The map](map.md): what exists today, kept apart from what is planned.
- [Goals and scope](goals-and-scope.md): goals with a number, and what is out.
- [The interview](the-interview.md): which questions should reach you.
- [Constraints, assumptions, risks and dependencies](constraints-assumptions-risks-dependencies.md): how to tell the four apart.
