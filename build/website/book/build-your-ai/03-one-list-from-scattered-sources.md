# One list from scattered sources

![Blog posts, videos and talks, documents and emails go to AI, which lists their claims with source and date. You keep, correct or drop each claim. The result is one list, where each claim says what it rests on.](images/03-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI; green = What you write down; blue = Other people and things.

Boxes, nested as drawn:
- **Blog posts** (Other people and things)
- **AI lists the claims** (AI): one statement each, with its source and date
- **You decide** (You): keep, correct or drop each claim
- **Your list of claims** (What you write down): each with what it rests on
- **Videos and talks** (Other people and things)
- **Documents** (Other people and things)
- **Emails** (Other people and things)

Arrows (from, to, label):
- AI lists the claims --> You decide
- You decide --> Your list of claims
- Blog posts --> AI lists the claims
- Videos and talks --> AI lists the claims
- Documents --> AI lists the claims
- Emails --> AI lists the claims

Arrows: `-->` solid, `..>` dashed.

</details>

Why not give all your posts, videos, slides and emails to AI, and ask for a summary?

You wrote those things over many years, and some of them now disagree. AI picks one or blends them, and the summary doesn't tell you that it did.

## The steps

1. **You: gather what you have on your first topic.** For a video or a talk, use the transcript. Take out names and private details.
2. **With AI: pull out the claims.** A claim is one statement that can be true or false. Use the prompt below.
3. **You: put all claims in one table.** Give each one its subject, source and date. Add your lines from page 1. Sort by subject to see which claims disagree.
4. **You: keep, correct or drop each claim.** When two disagree, ask what changed between the two dates. Both may have been right in their time.
5. **You: write what each kept claim rests on.** A manual, a measurement, a real case or your own judgment. All four are fine, as long as the reader can see which.

> **A prompt for step 2:** Here is one of my texts. List every claim it makes about [your topic], one per line. Copy the exact sentence, and add the name and the date of the text. Do not merge, correct or add anything.

## The example

![Three claims. A blog post of 2009 says a new air filter saves fuel. The mechanic corrects it: true only in old cars, by the engine manuals. An email of 2012 says to fill the tyre to the number on its side. The mechanic drops it: that number is the maximum, says the tyre maker. A video of 2021 says to use the pressure on the label in the door frame. The mechanic keeps it, from the car maker.](images/03-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; green = What you write down; blue = Other people and things.

Boxes, nested as drawn:
- **Blog post, 2009** (Other people and things): A new air filter saves fuel.
- **Correct** (You): true only in old cars
- **A new air filter saves fuel in old cars only. (engine manuals)** (What you write down)
- **Email, 2012** (Other people and things): Fill the tyre to the number on its side.
- **Drop** (You): that number is the maximum
- **At the end of the list, with the reason. (tyre maker)** (What you write down)
- **Video, 2021** (Other people and things): Use the pressure on the label in the door frame.
- **Keep** (You): still true
- **Use the pressure on the label in the door frame. (car maker)** (What you write down)

Arrows (from, to, label):
- Blog post, 2009 --> Correct
- Correct --> A new air filter saves fuel in old cars only. (engine manuals)
- Email, 2012 --> Drop
- Drop --> At the end of the list, with the reason. (tyre maker)
- Video, 2021 --> Keep
- Keep --> Use the pressure on the label in the door frame. (car maker)

Arrows: `-->` solid, `..>` dashed.

</details>

The air filter claim was good advice once. Old engines mixed air and fuel in a carburettor. Modern engines measure the air and adjust the fuel.

## A lesson from Agent E2

Agent E2 began with a well-structured book. Even so, a later review found [27 contradictions](https://github.com/e1-rahabok/agent-e2/blob/main/KNOWLEDGE-ENGINEERING.md#6-workflow-from-source-to-reviewed-file) in its files. Most came from a correction made in one file and missed in the next.

## Tips

- Keep dropped claims at the end of the list, with the reason, for page 5.
- Mark a claim "open" when you can't decide. Page 4 helps you settle it.
- If you have written little, start with your lines from page 1.

## Your result

One list of claims. For each one you can see if you stand behind it, and what it rests on.
