# Spec-driven Development: contents page

Address: `/how-its-built`. Change the text under each heading. Keep each heading. The section "How Isvara works" states what the site is today: say nothing that does not run, and use no word such as planned, soon, later or will.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Spec-driven Development: a tutorial

## browser-description
<!-- Shown: the short description that search results show under the title -->
A tutorial on spec-driven development with an AI agent, in six steps, with pictures, an example, prompts to copy and templates.

## page-title
<!-- Shown: the heading at the top of the page -->
Spec-driven Development

## page-lead
<!-- Shown: the first, larger paragraph under the heading -->
Write down what you need, and let an AI agent build from those files.

## page-intro
<!-- Shown: the second paragraph under the heading -->
In a chat, an AI agent guesses what you did not say, and forgets what you did. These steps put your knowledge into files that the agent reads before it builds, and that you can correct. The example comes from infrastructure work, and the steps also fit projects of other fields.

## start-button
<!-- Shown: the button under the introduction, which opens the first step -->
Start with step 1

## steps-heading
<!-- Shown: the heading above the step cards -->
From what you need to a version people use

## start-label
<!-- Shown: the small label above the cards of steps 1 and 2 -->
Once, at the start

## loop-label
<!-- Shown: the small label above the cards of steps 3 to 6 -->
Again for each piece of work

## step-1
<!-- Shown: the sentence on the card Set up the agent -->
Write a rules file, and start the session that you talk to, the architect.

## step-2
<!-- Shown: the sentence on the card Say what you need -->
Write the goals, the limits and what is out. The agent asks for what is missing.

## step-3
<!-- Shown: the sentence on the card Write the specification -->
The agent writes what the next piece of work must do and how to test it. You correct it.

## step-4
<!-- Shown: the sentence on the card Build one slice -->
The agent takes one narrow case through every part, before anything else.

## step-5
<!-- Shown: the sentence on the card Test before the merge -->
A tester in a new session, quality assurance (QA), tries to make the build fail.

## step-6
<!-- Shown: the sentence on the card Correct and repeat -->
Something is wrong? Correct the file first, then let the agent rebuild.

## also-label
<!-- Shown: the small label above the links to the chapters that belong to no step -->
More to read

## templates-link
<!-- Shown: the last link of the line after More to read -->
Templates

## architecture-title
<!-- Shown: the heading of the section that replaces Powered by -->
How Isvara works

## architecture-intro
<!-- Shown: the sentence under that heading -->
Isvara is a Next.js site that shows the author's Book from files, takes its knowledge from Agent E2 and runs on Vercel. Two pictures show it: how the files become a running site, and what runs when a visitor arrives. Open a box to see what the part does, what it takes in and what it hands on.

## figure-build-title
<!-- Shown: the heading of the first picture -->
From files to a running site

## figure-build-intro
<!-- Shown: the sentence under the heading of the first picture -->
People write the files. The site is built from them, checked on every change and hosted.

## figure-serve-title
<!-- Shown: the heading of the second picture -->
What runs when a visitor arrives

## figure-serve-intro
<!-- Shown: the sentence under the heading of the second picture -->
The host serves four parts. A question goes through the guard to Agent E2, which reads its knowledge and writes the answer.

## band-written
<!-- Shown: the name of the first column of boxes of the first picture -->
Written

## band-built
<!-- Shown: the name of the second column of boxes of the first picture -->
Built and checked

## band-entry
<!-- Shown: the name of the first column of the second picture, which holds the host -->
Where it runs

## band-served
<!-- Shown: the name of the second column of boxes of the second picture -->
Served and used

## band-behind
<!-- Shown: the name of the third column of the second picture -->
Kept and answered

## anchor-note
<!-- Shown: the small line inside a box that is drawn again from the first picture, on a screen wide enough for the lines -->
Also in the first picture

## legend-title
<!-- Shown: the heading of the key under each picture -->
Colour shows which system a part belongs to

## legend-written
<!-- Shown: the key entry for the parts that people write -->
Written by people

## legend-agent-e2
<!-- Shown: the key entry for the parts that belong to Agent E2 -->
Agent E2

## legend-isvara
<!-- Shown: the key entry for the parts that belong to isvara.io -->
isvara.io

## legend-service
<!-- Shown: the key entry for the parts that an outside company runs -->
Outside service

## legend-line
<!-- Shown: the key entry for a line with an arrowhead -->
A line shows what one part hands on to the next.

## box-open-hint
<!-- Shown: the small line under the heading, before any box is open -->
Select a box to read more. Select it again to close it.

## box-runs-on
<!-- Shown: the label before the products a box runs on, inside an open box -->
Runs on

## box-read-more
<!-- Shown: the label before the links of an open box -->
Read more

## box-book-title
<!-- Shown: the title of the box The Book -->
The Book

## box-book-line
<!-- Shown: the line under the title of the box The Book -->
The author's five Word books, kept as text files.

## box-book-detail
<!-- Shown: the text of the box The Book when it is open -->
The author writes the Book in Word. Every Monday Agent E2's repository checks the five Word books and converts any that changed to text. It keeps the text with the author's technical notes. The site shows that text as it is. No page of the Book is written by a model.

## box-knowledge-title
<!-- Shown: the title of the box Agent E2's knowledge -->
Agent E2's knowledge

## box-knowledge-line
<!-- Shown: the line under the title of the box Agent E2's knowledge -->
What Agent E2 reads, and what the site takes from it.

## box-knowledge-detail
<!-- Shown: the text of the box Agent E2's knowledge when it is open -->
Agent E2 keeps its knowledge as Markdown files and as tables of exact values, such as metric thresholds. The site takes from it the glossary, the misreadings, the metric names, the search terms, the numbers its tools use and the questions of its quizzes. The site keeps no second copy that it edits.

## box-specification-title
<!-- Shown: the title of the box The specification -->
The specification

## box-specification-line
<!-- Shown: the line under the title of the box The specification -->
Written first, for every part.

## box-specification-detail
<!-- Shown: the text of the box The specification when it is open -->
Each repository holds its requirements, and isvara holds one short spec for every page. A separate workspace repository holds the plan, the shared design and the tutorial on this page. The agent builds from these files, and a separate QA session tests each change before it merges.

## box-pins-title
<!-- Shown: the title of the box The pinned copies -->
The pinned copies

## box-pins-line
<!-- Shown: the line under the title of the box The pinned copies -->
The site builds from fixed versions of what it takes in.

## box-pins-detail
<!-- Shown: the text of the box The pinned copies when it is open -->
The site records the exact version of Agent E2's export, of the tutorial and of the concept page that it was built from. It reads that fixed copy for the Book, the glossary, search and every number, and never calls Agent E2 live for them. A change in Agent E2 reaches the site only through a merged pull request. A pull request is a reviewed change to the site's files. A check fails when a copy differs from the version recorded.

## box-code-title
<!-- Shown: the title of the box The site's code -->
The site's code

## box-code-line
<!-- Shown: the line under the title of the box The site's code -->
A Next.js application written in TypeScript.

## box-code-detail
<!-- Shown: the text of the box The site's code when it is open -->
The pages are a Next.js application written in TypeScript, a typed form of JavaScript, with React to draw the pages. The code is in the build/website folder of the isvara repository. The words of the pages that have moved sit in plain text files in the wording folder, one for each page, so the author edits them on GitHub without touching code.

## box-checks-title
<!-- Shown: the title of the box Checks on every change -->
Checks on every change

## box-checks-line
<!-- Shown: the line under the title of the box Checks on every change -->
Automated tests run before a change merges.

## box-checks-detail
<!-- Shown: the text of the box Checks on every change when it is open -->
Every pull request, a proposed change, runs GitHub Actions: automatic code-style and type checks, tests of the tools, checks that each link, quote, number and page text matches its source, a production build, journey tests that walk the built site at 1,000 and 375 pixels wide, a Lighthouse speed and quality test on three pages, and a security scan of the code by CodeQL.

## box-hosting-title
<!-- Shown: the title of the box Hosting -->
Hosting

## box-hosting-line
<!-- Shown: the line under the title of the box Hosting -->
Vercel builds the site and serves it.

## box-hosting-detail
<!-- Shown: the text of the box Hosting when it is open -->
Vercel builds the site from the build/website folder and serves it. Every pull request gets a preview. The parallel site isvara-next builds from the main branch. Search engines index isvara.io only.

## box-reading-title
<!-- Shown: the title of the box Reading and search -->
Reading and search

## box-reading-line
<!-- Shown: the line under the title of the box Reading and search -->
The Book as pages, with one search box.

## box-reading-detail
<!-- Shown: the text of the box Reading and search when it is open -->
Each page of the Book is built from its text file at the pinned version, and its numbering follows the Word book. Search scans the Book's text and Agent E2's terms for keywords. A regular-expression mode stops after a time limit. Search calls no model and no separate search service.

## box-tools-title
<!-- Shown: the title of the box Tools in your browser -->
Tools in your browser

## box-tools-line
<!-- Shown: the line under the title of the box Tools in your browser -->
Your files stay on your computer.

## box-tools-detail
<!-- Shown: the text of the box Tools in your browser when it is open -->
The health check reads an RVTools export in your browser and sends nothing to a server. The open-source library SheetJS opens the workbook.

## box-stores-title
<!-- Shown: the title of the box Stores -->
Stores

## box-stores-line
<!-- Shown: the line under the title of the box Stores, where no store is connected -->
Figures and downloads.

## box-stores-line-redis
<!-- Shown: the line under the title of the box Stores, where a store is connected -->
Figures, downloads and counts.

## box-stores-detail
<!-- Shown: the text of the box Stores when it is open -->
Vercel Blob holds the Book's figures and the downloads.

## box-mcp-title
<!-- Shown: the title of the box for AI assistants -->
MCP server

## box-mcp-line
<!-- Shown: the line under the title of the box for AI assistants -->
The Book and its terms, for an AI assistant.

## box-mcp-detail
<!-- Shown: the text of the box for AI assistants when it is open -->
MCP, the Model Context Protocol, lets an AI assistant call the tools of a site. An assistant connects to /api/mcp. Four of its tools search the Book, read a section, look up a term and score an estate. They call no model.

## box-mcp-ask
<!-- Shown: the last sentence of the box for AI assistants; drawn only where an answer service is connected -->
One more tool, ask_isvara, calls a model: it sends a question through the same guard to Agent E2.

## box-guard-title
<!-- Shown: the title of the box Ask: the guard -->
Ask: the guard

## box-guard-line
<!-- Shown: the line under the title of the box Ask: the guard -->
A question is checked before anything answers it.

## box-guard-detail
<!-- Shown: the text of the box Ask: the guard when it is open -->
The Ask page sends a question through four checks: a firewall limit of 60 requests a minute from one address, Vercel's BotID filter to refuse bots, a scan for hidden instructions, and one call to a small model that reads the question inside a marked block, so that its words cannot act as instructions. A question that fails a check goes no further.

## box-guard-answers
<!-- Shown: the last sentence of the box Ask: the guard; drawn only where an answer service is connected -->
A question that passes goes to Agent E2.

## box-guard-off
<!-- Shown: the last sentence of the box Ask: the guard, where no answer service is connected -->
No answer service is connected to this deployment.

## box-stores-redis
<!-- Shown: a sentence of the box Stores; drawn only where a store is connected -->
Upstash Redis holds the visit counter, the log of questions asked for 30 days, the quiz scores and the 2am score board.

## box-stores-off
<!-- Shown: a sentence of the box Stores, where no store is connected -->
No store is connected to this deployment, so counts and the question log are off.

## box-answers-title
<!-- Shown: the title of the box Agent E2 answers; drawn only where an answer service is connected -->
Agent E2 answers

## box-answers-line
<!-- Shown: the line under the title of the box Agent E2 answers -->
Agent E2 reads its knowledge and writes the answer.

## box-answers-detail
<!-- Shown: the text of the box Agent E2 answers when it is open -->
The site sends the question to Agent E2 as a job and reads the job every 10 seconds. Agent E2 reads the question into a case, picks the knowledge files to read with keyword search and search by meaning (embeddings), works out exact figures in code, and asks a model, Gemma 4 31B through Vercel's AI Gateway, to write the answer. It checks the answer and names the files it used. The site shows them as sources.

## list-boxes-title
<!-- Shown: the heading of the list of boxes inside the closed section -->
The parts

## list-title
<!-- Shown: the summary of the closed section under the drawing -->
The same, as text

## list-arrows-title
<!-- Shown: the heading of the list of arrows inside that section -->
How the parts connect

## arrow-books-knowledge
<!-- Shown: a sentence of the list of arrows -->
The Word books are converted to text and kept in Agent E2's repository.

## arrow-knowledge-pins
<!-- Shown: a sentence of the list of arrows -->
Agent E2's export, at one fixed version, is copied into the site's repository.

## arrow-specification-pins
<!-- Shown: a sentence of the list of arrows -->
The tutorial and the concept page are copied from the workspace at a fixed version.

## arrow-specification-code
<!-- Shown: a sentence of the list of arrows -->
The requirements and the page specs say what the code builds.

## arrow-pins-code
<!-- Shown: a sentence of the list of arrows -->
The code reads the pinned copies when it builds the pages.

## arrow-code-checks
<!-- Shown: a sentence of the list of arrows -->
Every change to the code runs the checks.

## arrow-checks-hosting
<!-- Shown: a sentence of the list of arrows -->
A change that passes the checks is merged, and Vercel builds and serves it.

## arrow-hosting-reading
<!-- Shown: a sentence of the list of arrows -->
Vercel serves the pages of the Book and the search.

## arrow-hosting-tools
<!-- Shown: a sentence of the list of arrows -->
Vercel serves the tools, which then run in the visitor's browser.

## arrow-hosting-mcp
<!-- Shown: a sentence of the list of arrows -->
Vercel serves the MCP server.

## arrow-hosting-guard
<!-- Shown: a sentence of the list of arrows -->
Vercel serves the Ask page and its guard.

## arrow-stores-reading
<!-- Shown: a sentence of the list of arrows -->
Figures and downloads come from Vercel Blob.

## arrow-guard-stores
<!-- Shown: a sentence of the list of arrows; drawn only where a store is connected -->
The guard writes each question to the Redis log.

## arrow-guard-answers
<!-- Shown: a sentence of the list of arrows; drawn only where an answer service is connected -->
A question that passes the guard goes to Agent E2.

## arrow-mcp-guard
<!-- Shown: a sentence of the list of arrows; drawn only where an answer service is connected -->
The MCP tool ask_isvara sends its question through the same guard.

## arrow-answers-knowledge
<!-- Shown: a sentence of the list of arrows; drawn only where an answer service is connected -->
Agent E2 reads its knowledge files to write the answer.

## built-with-title
<!-- Shown: the heading of the list under the drawing -->
Built with

## built-with-intro
<!-- Shown: the sentence under that heading -->
Each name links to its owner's site. The word at the end of a line is the licence the package carries, such as MIT (a licence that lets anyone use the code) or Apache-2.0, or service for a service that has none to state here.

## built-with-service
<!-- Shown: the word at the end of the line of a service, in place of a licence -->
service

## built-with-next
<!-- Shown: the line of Next.js in the list "Built with" -->
Next.js, by Vercel: the framework of the site.

## built-with-react
<!-- Shown: the line of React in the list "Built with" -->
React, by Meta: draws the pages.

## built-with-vercel
<!-- Shown: the line of Vercel in the list "Built with" -->
Vercel: hosting, Blob storage, the AI Gateway that reaches the models, the BotID bot filter and page-view counts.

## built-with-upstash
<!-- Shown: the line of Upstash Redis in the list "Built with" -->
Upstash Redis: the visit counter, the question log, quiz scores and the 2am score board, where a store is connected.

## built-with-github
<!-- Shown: the line of GitHub in the list "Built with" -->
GitHub: the code, the checks and the pull requests.

## built-with-mcp
<!-- Shown: the line of the Model Context Protocol SDK in the list "Built with" -->
Model Context Protocol SDK, by Anthropic and contributors: the software development kit (SDK) behind the MCP server.

## built-with-gemma
<!-- Shown: the line of Gemma in the list "Built with"; drawn only where an answer service is connected -->
Gemma 4 31B, by Google: the model that writes the answers, used through Vercel's AI Gateway. See the model's own terms.

## built-with-sheetjs
<!-- Shown: the line of SheetJS in the list "Built with" -->
SheetJS: opens RVTools workbooks in the browser.

## link-book-site
<!-- Shown: a link in the open box The Book -->
Read the Book on this site

## link-book-refresh
<!-- Shown: a link in the open box The Book -->
The weekly refresh of the books, on GitHub

## link-knowledge-architecture
<!-- Shown: a link in the open box Agent E2's knowledge -->
How Agent E2 is built, on GitHub

## link-knowledge-site
<!-- Shown: a link in the open box Agent E2's knowledge -->
The whole concept, on this site

## link-specification-chapter
<!-- Shown: a link in the open box The specification -->
Chapter: Requirements and how each is accepted

## link-specification-pages
<!-- Shown: a link in the open box The specification -->
The spec of every page, on GitHub

## link-pins-pin
<!-- Shown: a link in the open box The pinned copies -->
The recorded version of the export, on GitHub

## link-code-folder
<!-- Shown: a link in the open box The site's code -->
The site's code folder, on GitHub

## link-code-wording
<!-- Shown: a link in the open box The site's code -->
The wording folder, on GitHub

## link-checks-chapter
<!-- Shown: a link in the open box Checks on every change -->
Chapter: Checks

## link-checks-workflow
<!-- Shown: a link in the open box Checks on every change -->
The checks of every pull request, on GitHub

## link-hosting-deployment
<!-- Shown: a link in the open box Hosting -->
How the site is deployed, on GitHub

## link-reading-read
<!-- Shown: a link in the open box Reading and search -->
Open the Book

## link-tools-tools
<!-- Shown: a link in the open box Tools in your browser -->
Open the tools

## link-stores-deployment
<!-- Shown: a link in the open box Stores -->
What each store holds, on GitHub

## link-mcp-page
<!-- Shown: a link in the open box MCP server -->
The MCP server's page

## link-mcp-doc
<!-- Shown: a link in the open box MCP server -->
The MCP server's design, on GitHub

## link-guard-ask
<!-- Shown: a link in the open box Ask: the guard -->
Open Ask

## link-guard-requirements
<!-- Shown: a link in the open box Ask: the guard -->
The Ask requirements, on GitHub

## link-answers-architecture
<!-- Shown: a link in the open box Agent E2 answers -->
How Agent E2 answers, on GitHub
