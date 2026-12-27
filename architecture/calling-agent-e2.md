# Calling Agent E2

How isvara.io calls [Agent E2](https://github.com/e1-rahabok/agent-e2), and what it reads from Agent E2's export. isvara.io takes Agent E2 as it is, through its service and its export, and names it. The service's contract is the workspace's [agent-e2-api.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/requirements/agent-e2-api.md); this note does not restate it. The table of the questions Agent E2 answers is its [scope file](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/catalog/scope.yaml). Agent E2's own design is in its [ARCHITECTURE.md](https://github.com/e1-rahabok/agent-e2/blob/main/ARCHITECTURE.md).

## Two ways in

- The service: the Ask screen and the MCP tool `ask_isvara` send a question to Agent E2 as a job and read the job until it ends.
- The export: the notes of the Book, the glossary, the misreadings, the metric names and every number come from Agent E2's export, taken at a pinned commit.

No model on isvara.io writes the answer itself, and isvara.io holds no knowledge of its own. The guard makes one small model call, before Agent E2.

## The Ask screen

- The guard stands before Agent E2: the pre-scan, the fence around the visitor's turn and one small model call. The MCP tool passes the same guard.
- The question goes as an asynchronous job, with the role of a reader, the earlier turns of the topic and no facts. It asks for the flow executor (`"flow_executor": true`), so Agent E2 goes through a troubleshooting flow one phase at a time. The MCP tool does not ask for it.
- The screen reads the job every 10 seconds and shows the stage in words. While a flow runs, it names the phase: `Checking "Cause", part 2 of 3`. When the job stops changing for 60 seconds, the screen says that Agent E2 is not responding and offers to try again.
- The answer lists its sources as knowledge file ids. Each opens at `/knowledge/<id>`, with a note that the file is written for an AI model, and at the section of the Book, when the course map names one for it.
- The code is in [`build/website/site-logic/answering/`](../build/website/site-logic/answering). The secret goes only into the call to Agent E2.
- Planned: the Ask screen reads the scope file to know which questions Agent E2 answers. isvara's requirement for it is written with the Ask requirements ([ask.md](../requirements/ask.md)).

## The export

- Agent E2's export carries the Markdown of the author's Word books, the technical notes, the catalog, the glossary, the user-terms rows and the questions. [`build/website/scripts/take-export.mjs`](../build/website/scripts/take-export.mjs) takes it into this repository and writes [`build/website/book/export-pin.json`](../build/website/book/export-pin.json): the agent-e2 commit and the fingerprint of each file. The build never reaches agent-e2.
- Search, the glossary, the misreadings, the metric names and every number come from the export at the pinned commit, never from a copy kept here.
- The site reads that fixed copy for the Book, the glossary, search and every number, and never calls Agent E2 live for them. A change in Agent E2 reaches isvara.io only through a merged pull request. A pull request is a reviewed change to the site's files.
- A technical note is a page of the Book. The export brings the note unchanged at the pinned commit, and isvara.io edits no note.
- Agent E2's copy of a note is for an expert's review. isvara.io's page of the same note is for learning: it adds the frame of the Book, the links to the sections it deepens and the page's actions, and changes none of its words.
- A new edition reaches the site in one pull request: take the export at a new commit, and the pin moves with it.
