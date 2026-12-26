# One list from scattered sources

![Posts, videos, documents and emails go into one list of claims. You then decide on each claim: keep, correct or drop.](images/03-one-list.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>


Boxes, nested as drawn:
- **Blog posts**
- **Keep**: you still stand behind it
- **Videos and talks**
- **One list of claims**: each with its source and its date
- **Correct**: true under a condition
- **Documents**
- **Drop**: with the reason
- **Emails**

Arrows (from, to, label):
- Blog posts --> One list of claims
- Videos and talks --> One list of claims
- Documents --> One list of claims
- Emails --> One list of claims
- One list of claims --> Keep
- One list of claims --> Correct
- One list of claims --> Drop

Arrows: `-->` solid, `..>` dashed.

</details>

Your knowledge probably sits in blog posts, videos, slides, reports and emails. Why not give all of it to AI and ask for a summary?

You wrote those things over many years, and some of them now disagree. AI can't tell which one you still believe. It picks one or blends them, and the summary doesn't tell you that it did. So make a list first, and decide for yourself.

## The steps

1. Gather everything you have on your first topic only. For a video or a talk, use the transcript. Take out names and private details before AI sees any of it.
2. Pull out the claims. A claim is one statement that can be true or false. AI is good at this job, and there is a prompt below.
3. Put every claim in one table, with its subject, its source and its date. Add your own lines from page 1.
4. Sort the table by subject. Claims about the same thing now stand together, and you can see where they disagree.
5. Decide on each claim: keep it, correct it or drop it. When two disagree, ask what changed between the two dates. Both may have been right in their time.
6. Write down what each kept claim rests on: a manual, a measurement, a real case or your own judgment. All four are fine, as long as the reader can see which one it is.

> **A prompt for step 2:** Here is one of my texts. List every claim it makes about [your topic], one per line. Copy the exact sentence, and add the date of the text. Do not merge, correct or add anything.

## The example

| Subject | Claim | Source | Decision, and what it rests on |
|---|---|---|---|
| Air filter | A new air filter saves fuel | Blog post, 2009 | Correct: only in old cars (engine manuals) |
| Tyres | Fill the tyre to the number on its side | Email, 2012 | Drop: that number is the maximum (tyre maker) |
| Tyres | Use the pressure on the label in the door frame | Video, 2021 | Keep (car maker) |

The air filter claim was good advice once. Old engines mixed air and fuel in a carburettor. Modern engines measure the air and adjust the fuel, so the advice went out of date.

## A lesson from Agent E2

Agent E2 began with a well-structured book of about 1,000 pages. A later review still found [27 contradictions](https://github.com/e1-rahabok/agent-e2/blob/main/KNOWLEDGE-ENGINEERING.md#6-workflow-from-source-to-reviewed-file) in its files. Most of them came from a correction made in one file and missed in the files beside it.

## Tips

- Move the dropped claims to the end of the list, each with its reason. You need them on page 5.
- Mark a claim "open" when you can't decide. Page 4 gives you a way to settle it.
- If you have written very little, start with your lines from page 1 and go to page 4.

## Your result

You have one list of claims. For each one you can see if you stand behind it, and what it rests on.
