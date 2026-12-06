# Ask

- Address: `/ask`
- For: Reader with a live problem

## Purpose

Answers a question about running a private cloud from Agent E2's knowledge files, with the files it used.

## Sections, in order

1. Title "What are you trying to fix?" and one line saying Agent E2 answers here.
2. Four sample questions.
3. The conversation: the visitor's question, the stage Agent E2 is at with a running timer, the answer, and its sources.
4. A question box with Attach and Ask, and New chat.

## Actions of the visitor

- Type a question and send it.
- Pick a sample question: its answer shows at once, with sources.
- Attach up to 5 screenshots and 3 CSV files, after ticking that IP addresses and host names are removed.
- Open a source: it opens the Book section that explains the point, or the knowledge file where the Book has none.
- Rate an answer with thumbs up or down; answer Agent E2's clarifying question in the thread.
- Start a new chat.

## Source of the content

Agent E2 answers through isvara.io's guard. Nothing is kept from an attachment after the answer. A question about installing or buying (Day 0 or Day 1) gets a short reply and a link to Broadcom's documentation.

The words: still in the code of the page. They move to `build/website/wording/ask.md` in their own pull request (R-WORDING-006).

## Notes

When Ask is closed or the visitor's limit is reached, the page says so and when it reopens. The old design, the whole Book in the model's context, is retired.

## More detail

- [Ask requirements](../ask.md)
- [Wireframe of Ask](../../design/visitor-experience.md)
