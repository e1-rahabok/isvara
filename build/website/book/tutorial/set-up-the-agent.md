# Set up the agent

![You talk to the architect. The architect writes a hand-off for the implementer and one for the tester. All three read the rules file before they start.](../images/tutorial-set-up-the-agent-steps.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **You** (You): talk to the architect
- **Architect** (AI agent): writes the specification and the hand-offs
- **Implementer** (AI agent): builds from a hand-off
- **Tester** (AI agent): tries to make the build fail
- **The rules file** (Written files): each session reads it first

Arrows (from, to, label):
- You --> Architect
- Architect --> Implementer
- Implementer --> Tester
- The rules file --> Architect
- The rules file --> Implementer
- The rules file --> Tester

Arrows: `-->` solid, `..>` dashed.

</details>

A coding agent is an AI that reads and changes the files in a folder, such as Claude Code. Each session, or chat, starts with an empty memory, so put your rules in a file that every session reads.

## The steps

1. **You: keep the project in one folder.** Put it on a service such as GitHub, which records every change and can undo it. Open the folder with the agent.
2. **With AI: write the rules file.** Give the agent the [template](templates/CLAUDE.md). It fills in your project, and you correct what is wrong.
3. **You: start the architect.** This is the session you talk to. It writes the specification, the files that say what to build, and no code.
4. **With AI: write a hand-off for each other session.** A hand-off is the first message of a new session. One starts the implementer, who builds. Another starts the tester, or QA (quality assurance).
5. **With AI: start a word list.** Give each thing one name, so that a new session does not take two names for two things.

> **A prompt for step 3:** You are the architect. Read the rules file. Change the specification and no code. Tell me in five lines what the project is, what you decide yourself, and what you must ask me.

## The example

![Without a rules file you say on Monday that the agent uses the test system only. A new session on Tuesday connects to the live system, and you say it again. With the rule in the file, every new session uses the test system.](../images/tutorial-set-up-the-agent-example.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: blue = You; orange = AI agent; green = Written files.

Boxes, nested as drawn:
- **Monday: you say** (You): "Use the test system only."
- **Tuesday: a new session** (AI agent): connects to the live system
- **You say it again** (You): and again next week
- **The rules file** (Written files): Use the test system only.
- **Tuesday: a new session** (AI agent): reads the file, uses the test system
- **Next week: a new session** (AI agent): reads the file, uses the test system

Arrows (from, to, label):
- Monday: you say --> Tuesday: a new session
- Tuesday: a new session --> You say it again
- The rules file --> Tuesday: a new session
- Tuesday: a new session --> Next week: a new session

Notes on the diagram:
- With a rules file

Arrows: `-->` solid, `..>` dashed.

</details>

The six pages share one project: a script writes a list of your virtual machines to a file, and a web page shows the file. A virtual machine is a computer that exists only as software.

## Tips

- Add a rule after something went wrong. A long file of rules for every possible case is hard to follow, for you and for the agent.
- Give the agent no password of a system that people work on.

## Your result

A folder with a rules file and a word list, and an architect who has read them.

## Read more

- [Working with the agent](working-with-the-agent.md): the three sessions, the full text of their hand-offs, and what each may do.
- [Names and vocabulary](names-and-vocabulary.md): names for files, folders and terms.
