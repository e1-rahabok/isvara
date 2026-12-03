# 16. Case study log

What happened while this workspace was set up, in order, mistakes included. It covers seven days from 2026-11-24 to 2026-12-01.

## The system

Four repositories make one product:

- **Agent E2**, a knowledge service that answers like a VMware performance and capacity expert. It has no user interface.
- **VCF vCommunity Adapter**, a management pack that computes performance and capacity scores inside VMware's monitoring product.
- **PCM**, a web app for operations teams that shows those scores and asks Agent E2 to explain them.
- **isvara.io**, a public learning site that will also use Agent E2.

All four were built with AI over several months, through thousands of small conversations. A fifth repository, for building a test lab automatically, was added along the way.

The work of release 1.0 is split into milestones, numbered in the order of work. The log below names them by number:

- M1: the specification of release 1.0.
- M2: the checks of the contracts between the parts, and the clean-up of the repositories.
- M3: Agent E2 serves PCM and isvara.io.
- M4: isvara.io for reading the Book.
- M5: isvara.io's Ask screen and its messages.
- M8: the live demo of PCM, with every test that needs the lab.

PCM has one workspace for each operations role. L2 is the performance and capacity workspace.

## Day one: the map and the first checks

**The question.** The author asked whether a long chain of dependent tasks was a reasonable thing to give an AI, given that the goals felt too abstract to work as instructions. The answer was yes, provided each goal is turned into something checkable and the points where the repositories meet are checked by scripts.

**The survey.** The agent read the four repositories. Two were already well specified; one had over a hundred numbered decisions. The gaps were between the repositories: an almost empty parent repository, no list of interfaces, decisions kept in three different places, and rules that contradicted each other.

**Corrections.** The agent's first account got four things wrong:

| The agent said | What was true | Why it was wrong |
|---|---|---|
| The knowledge service's cloud model conflicts with its "local model" goal | The cloud model is for the demo; the local model comes later | The parent repository did not say so |
| The management pack is a separate product | It is part of PCM | One repository's decisions said so; the parent's documents did not |
| PCM will switch from demo data to live data | It keeps both | It had never been written down |
| Publishing exam questions would spoil a benchmark contest | The author did not care about contests | The agent assumed a goal the author did not have |

Each correction went into the decisions and the map.

**Decisions and checks.** The author answered six questions in a few words each. The agent wrote two checks and broke something on purpose to prove each could fail. The first, comparing performance definitions across two repositories, found a real gap on its first run: 11 metrics named differently in each place.

## Day two: the interview

**The agent skipped its own advice.** With the files merged, the agent proposed starting the first build. The author stopped it with three questions: is the interview done? Are the requirements written so they can be tested? Are the stop conditions in place? The honest answers were no, no, and partly. Six questions in chat had been called an interview, and the milestones were bullet points. The agent had slipped back into building first and asking afterwards.

**The interview, done properly.** Four agents surveyed the four repositories in parallel for conflicts, undecided items, unstated assumptions and missing requirements, each finding linked to the lines that showed it. About 80 findings became 61 questions, each with a recommendation and an empty answer line for the author to fill in on GitHub.

**Conventions missed.** The author's own repositories already made every file reference a clickable link and drew every diagram as an SVG with its text underneath. The agent had read them and still wrote plain paths and text drawings. Both conventions now have a script that enforces them.

**The answers.** The author answered nearly all 61 questions in one evening, mostly with "Agree", and corrected several assumptions: the live demo is a separate demo of a single role; the management pack may change anything; the public site is rebuilt from scratch.

## Day three: the specification, and how to think

**The specification.** The four survey agents, which still held their context, drafted the requirements for their own repository in parallel: 105 requirements with 176 test scenarios, each citing the answer it came from. A script confirms every requirement has a source and a test. Writing them raised 66 new questions, smaller and more precise, which became the second round.

**A self-inflicted loss.** While gathering those questions from six new files, a script of the agent's rewrote the files before saving what it had collected, and the save failed. The files had not been committed yet, so git could not restore them. The agent rebuilt the questions from what it had read earlier. Commit drafts early.

**A suggestion taken as an order.** The author shared a table of reasons why people visit the public site. The agent recorded it as a decision, rebuilt the site plan around it, added six features and merged it within the hour. The author's reply: you are behaving like a doer; I need a thinker; that was a suggestion. When the agent then thought it through, it found real weaknesses in the table and said so. The author answered with a better idea, three learning paths that overlap, and the design came out of that exchange.

**A question it should have answered itself.** Asked where four topics belong among the learning paths, the agent put the question back to the author, although the answers are basic knowledge in the field. The author pointed this out. Questions are for judgement; the rest the agent decides and states.

**Round three.** The last questions only the author could answer went out in the open-questions file. Two answers taught the agent something about asking:

- One question asked whether the run queue in the guest operating system is counted per vCPU or for the whole guest. The author was unsure. The agent's own knowledge base already held the answer. It should have looked there first.
- Another offered "birds-of-a-feather sessions" at events. The author replied: "not sure what you mean here. We have VMUG event." The jargon cost a round trip. Worse, the agent then read "We have VMUG event" as a request, and wrote two features from it: event boards for the quiz and a request for a session at an event. In round six the author asked what the "VMUG talk" was, and then said "Drop VMUG event". An answer that explains a word is not a request for a feature; the agent should have asked what an event needs before writing one.

**A feature without its abuse case.** The agent proposed that readers send questions. The author asked the questions the agent had skipped: who stops one visitor from asking on one laptop and posting a spam answer from another, who blocks an explicit image, and who is liable. The answer became the design: a screen before anything is stored, the author's review, and publication only as Agent E2's reviewed answer, so readers never answer readers. A public feature is specified with its abuse case, or it is not finished.

**Addresses in public repositories.** The system design listed the lab's addresses and its VM's host name, and the lab tools carried them in code; the adapter's contributing rules forbade it for code only, and nothing checked. The author asked why they were in GitHub at all. The design choice on credentials had covered passwords and missed identifiers. The fix was a rule (documents name a system by its role; tools read addresses from one private file), a check on every pull request, and an example network for every written example, so the check can tell an example from a leak.

**Security on request only.** The author then asked why the agent had waited to be told: security is the architect's work. The security choices had each come from a feature that raised a threat, so nothing looked at the whole. A review against four public lists found what the features had not raised: a critical advisory in the live site's web framework, no dependency updates in four repositories, a workflow with no limit on its rights, unpinned tools in CI, and an admin key carried in the page address. The fix was a map from each list's items to the design, reread at every milestone review, and checks for secrets, workflow rights and dependency advisories on every pull request.

A third answer was "will supply later. remind me." Those questions stayed open with a trigger: the agent asks again when the milestone that needs them starts.

**The trust question.** Discussing AI-written public content, the author noted that keeping an expert site credible is not a new problem. The discussion that followed became [chapter 15](15-trust-in-ai-written-content.md): separate a wrong source from a wrong rewrite, spend scarce review time on disagreements and on the most-read pages, and build a community that can review.

## Day four: names, and the plan against intent

**Names first.** Early that morning, over several short sessions, the author asked for names that explain themselves ([chapter 14](14-names-and-vocabulary.md)):

- "Stage 1" and "release 1.0" meant the same scope. The plan now says release 1.0 for the goal and milestones for its steps.
- Milestones had been numbered in the order they were added, so the roadmap read M2, M8, M9, M10, M3. They were renumbered in the order of work, across 16 files.
- Decision IDs W-001 to W-029 became WD-, for "workspace decision": 208 references in 26 files.
- A new decision made names guessable everywhere, and folders in the web app's repository will be grouped by workspace instead of by phase, so one folder holds the context of one task.

The author's reason fits on one line: "The best documentation is No Documentation."


**The plan had grown.** The session opened with the author's own summary of release 1.0: rebuild isvara.io, add the live demo to PCM, and leave Agent E2 and the management pack nearly untouched. The agent compared it with the roadmap. The files said otherwise: 19 requirements for Agent E2 and 24 for the management pack, in three milestones that the live demo and the site depended on. Each requirement had a source. Together they made a release larger than the author meant, and nobody had noticed. The author then went through the plan item by item.

**Purpose questions shrink a plan.** "What is the grader for? The quiz is multiple choice." The grader scored Agent E2's free-text answers, which the quiz never uses. Once its purpose was stated, the author kept it at 15 questions instead of 40 and moved the rest to the plan after 1.0. The same kind of question cut the management pack's data states to one correctness fix, and moved a lab build, value management and three new kinds of knowledge to after 1.0. Each deferral became a decision with a line under "After release 1.0", so nothing was lost.

**A number taken from a test.** Explaining the progress display, the agent said the caller checks every 2 seconds. The author asked whether that was too often: a VMware administrator knows this is no general chat and does not mind 10 seconds. The 2 seconds came from a test scenario. No requirement set the interval at all, and that gap was the real finding. The person's knowledge of the user set the number.

**The copy that drifted.** The new site plan listed the IT management topics as availability, performance, capacity, configuration and security. Agent E2's tag listed availability, performance, security, capacity and value. The agent proposed a new "configuration" tag in Agent E2 to match the plan. The author's answer: Agent E2 is correct; it is what the framework documents. The newer design document had drifted from the master. The agent should have read the framework before proposing to change it.

**Names carry identity.** In an earlier round the author had let the agent decide the management pack's new name and key prefix, and the agent chose "PCM". The author reversed it: the pack is a vCommunity project of vExperts and VMUG members, and its name shows a grassroots effort. In the same exchange the agent suggested renaming the book to match the software. The author explained the difference. The book, Private Cloud Management, is the discipline. Private Cloud Manager and isvara.io are two applications built on it, for the same audience and different uses.

**A question with no context.** The agent asked: "Should isvara.io treat `what-to-set` files as configuration, with no Agent E2 change?" The author could not tell what it meant. It named a file type the author had never needed to know, gave no link, and had already been settled by the decision on the topics. [Chapter 5](05-the-interview.md)'s rule was in the files. The agent broke it while summarising many items at once.

**Many decisions in one conversation.** The session changed the plan seven times in a few hours. Each change became its own pull request, and several touched the same lines of the roadmap, so two of them conflicted. The agent built the later ones on top of the earlier ones. Merging the last pull request merged the whole stack.

**"Part of", and a Level 100 question.** Another session audited the management pack and reported six names for it, adding that the repository name "suggests it is part of PCM, which it is not". The agent relayed that sentence to the author as a contradiction and asked: "is the adapter part of PCM?" The workspace already answered it. Three files recorded the author's earlier answer, and the contract file described the mechanism: the adapter computes the KPIs inside VCF Operations, and PCM reads them through the Suite API. The author's reply: technically, PCM never connects to the adapter; functionally, PCM's live scenario has no data without it. "Part of" had two meanings, and the agent used the word without saying which. The author asked what else the agent might not know. The relation is now written by mechanism in [SYSTEM.md](../spec/design/system.md), and the working rules say: search the files before asking, verify an audit's claim before relaying it, and describe a relation by mechanism.

**The workspace in the wrong territory.** Asked to review the second milestone, the author pointed out two problems. The first was the review itself: its requirements were spread over four files, and reviewing meant reading each one and its numbers. The second was worse. A requirement said the scoring rules were "defined once, in the catalog, with worked examples". The catalog is a list of data rows: one row per metric with five limits. The scoring model is explained in Agent E2's knowledge and implemented in the management pack's code, and nothing reads the other at run time. An earlier session had turned the author's answer "all their logic should come from Agent E2" into a storage mechanism, without reading the code. Two more requirements restated a capacity formula that Agent E2 already held. The fix was a rule about territory: the workspace specifies only where repositories meet, Agent E2 holds the domain knowledge, and each repository specifies its own implementation. A generated review page now lists each milestone's requirements on one page, one line each.

**Asking for the review too early.** With the review page built, the agent asked the author to review the second milestone. The author asked why it had jumped to the second while the first was unfinished. The review of the second was the last item of the first, and four items above it were still open: requirements to update, isvara.io's requirements to write, the files to check against the new territory rule, and the milestones to renumber. Any of them could still change the second milestone. The agent had read the line it wanted and skipped the checklist around it.

**The lesson log.** At the end the agent reported that nothing was outstanding. The author asked whether this tutorial had been updated with the session's lessons, "or you forget about it, again?" It had not. Updating this log is now a rule for the end of every session in the agent's working rules ([CLAUDE.md](../CLAUDE.md)).

**The cold-read audit, answered.** A fresh session read the five repositories the way a newcomer would and listed the names it could not guess. The author's answers sorted its findings. Two were already settled: an earlier decision had settled the management pack's name, and agent-e2's benchmark questions keep a file name and a separate ID on purpose, which agent-e2's documentation says. Others became changes across all five repositories: question IDs that name their repository (Q-WS-, Q-E2-), releases defined only in the workspace, milestones renumbered in the order of work, no hand-written counts, and every child README linking the workspace. The audit also misread one name: `story_m5` holds PCM's demo story M-5, which the audit took for the fifth milestone.

## Day five: the milestones rebuilt

**The request.** The author asked for a fresh look at the five repositories and logical milestones, with the numbers of that day: "M0, M1, M2 today overlap. M5 and M6 seems to be just 1 milestone." and "A project first milestone is called Milestone 1." The agent surveyed every repository, then asked three questions before the author left for several hours: may it review M1 itself and mark it done, which goal comes first, and what to do with tests that need the lab. The author delegated the review of M1 only, put isvara.io before the live demo, and accepted lab tests reported as not run.

**What the count showed.** A script counted which milestone each requirement belonged to. 26 of the 32 live demo requirements belonged to none, and two Agent E2 requirements belonged to two. The roadmap also ran two milestones in parallel while the gate allowed one open milestone. Each problem had been invisible because each file read well alone. Both counts became checks.

**One milestone for the lab.** Tests that need the lab sat in three milestones. The laptop that reaches the lab is not offered to cloud sessions, so each of those milestones would have stayed open until a lab session. They moved, unchanged, into new requirements of the live demo's milestone, and the review tool now fails when a lab test sits elsewhere.

**Requirements where their code lives.** The workspace had kept requirements on each repository's own code, against its own earlier decision. They moved to each repository, and the workspace's tools now read all five. The private isvara repository cannot be read by the workspace's CI, so its pages are reported as not run there and checked by the local run.

**A request half answered.** In round 1 the author asked for a document of isvara.io's before and after, to review before anything was built. A plan of the new site existed, and the request had been treated as answered. The before-and-after document was written in this session, and the first isvara.io milestone now waits for the author's review of it.

**Two claims checked late.** The first draft of that document said the health check's four counters would be scored against catalog rows, and that the super metric builder's keys came from the catalog. Neither was in the catalog. A read of the catalog before publishing caught both.

**A commit with a failing check.** The agent ran every check in a loop that printed the results and then committed, and one style failure went into a commit. A script that exits with a failure now runs before every commit, and the commit only follows a pass.

**Five cold reads before M1's review.** The author delegated M1's review on one condition: a fresh agent's cold read finds no contradiction. Three cold reads and two checks of the fixes ran in turn. The findings fell from 23 to about a dozen, then to six, then to one stale word. Each round of fixes brought contradictions of its own: a rule added to one repository's project file contradicted the shared stop rule, and two status lines credited a source with a number it did not give. The check after each round caught them.

**An answer quoted where the rule lives.** The author's answer on lab tests sat in the session's record, and the files only paraphrased it. A later session reading the shared stop rule would have stopped at the first change to the adapter's code. The decision now quotes the answer, and the project file cites the decision.

## Day five, continued: M2 in parallel

**An empty milestone.** M2 opened with no work items, and the gate reported "no open item; ask the author to approve", which would have sent a session to ask for the review of work not yet done. The first pull request of each milestone now writes its items.

**Three helpers, one branch each.** Every repository has one session branch, so two writers in one clone collide. The clean-up of PCM, of agent-e2 and of the adapter's names went to three helper agents, one repository each, while the lead worked in the workspace. A helper opened its pull request and the lead merged it after running the checks again.

**Contract changes in three steps, across four repositories.** The KPI definitions check moved from matching rows by name to matching them by key: first the catalog's key column, then the check, then the renamed rows and the adapter's labels together. The check of the Agent E2 API contract ([glossary](../spec/glossary.md#c3)), moved with PCM's new folders the same way: PCM kept the old path, the check moved, the old path went. A CI run that started a minute before step 2 merged failed for that reason alone; one re-run passed.

**Checks that caught their author.** The new name check failed on its own first file name, `old_names.py`. The new forbidden-names check found a stale link no review had seen. A baseline kept in the workspace would have stopped a child's fix from passing, so each repository keeps its own.

**A rule against itself.** A requirement said "the catalog holds one Risk level for every cluster". Agent E2's knowledge keeps two levels and says to keep them apart. The requirement had read more into the author's answer than it said, so the comparison waits for a question.

**A check narrower than its test.** A cold review of M2 by a fresh session found PCM's old test paths still written in two files. The forbidden-names check matched only links to PCM's old folders, while its test scenario asked for every old path. The check now also matches the paths written out, and a planted break keeps it so. The same review found ROADMAP lines and requirements that said more than the files showed, such as a ticked line whose renames still waited for the author; each was reworded or unticked.

**Eleven answers on one day.** On 2026-11-28 the author answered eleven questions across the five repositories, most with one word, two with "do not touch. I will revert." The first six were recorded in the parent first, as round 6 with three decisions, because the children's requirements cite them. One answer, on the Cluster Risk level, removed a flag from the knowledge service's API that no caller had ever sent. Another asked for the explanation behind a question to be kept for readers, so the record kept it whole. A helper agent took the two answers that changed only the product repository: one block per decision in its log, and a folder renamed for what it holds. It found two things the plan had missed: the specification check read the decision log's table, and nine links in the interview records pointed at line numbers that the new layout moved. The records' links were pinned to the commit before the move, so they still show what the author read. A last fresh review read every Markdown line added in the milestone, across about 170 files, for IDs used without their meaning. It found 4, and a gap in the glossary: three question prefixes no row explained.

## Day six: the method corrected

**The correction.** On 2026-11-28 the author looked at the workspace's folders and wrote that the work was still not spec-driven development. The agent recorded every decision in a decision log, took the author's words as the authority and went straight to execution. The author gave input and knowledge as the expert and the user, and the decisions were the agent's. The workspace had no test plan, and no design of the system as a whole. The author asked for both, for documents to write together (the test plan, acceptance criteria, risks, dependencies and the glossary), and for the agent to design security, scalability, performance and maintainability: "Show me so I can learn." The message ended: "Do not jump to make changes. We need to get this SDD properly done so we can automate."

**An answer that defended the file.** Earlier the same day, asked why DECISIONS.md was needed, a session had answered by mechanism: the specification check reads it, most requirements cite it, and one decision is the source of many requirements. The facts were right, and the answer still missed the point. It argued from what the tools needed, while the author's point was about who decides. Its count was also short: it found nine requirements resting on the decision that made Agent E2 the source of knowledge, and a count across all five repositories found twelve.

**What the log held.** Sorted by kind, the 46 entries mixed scope, requirements, constraints, design choices, and rules the agent's working files already held. One entry, on PCM's live demo, held five kinds in one paragraph ([chapter 2](02-the-method.md)). Each kind has a home in the specification, next to what it shapes.

**Questions that asked for the wrong thing.** The interview records showed the same pattern from the other side. Many questions had asked the author to choose: a stale limit of 15 minutes, one of three designs for the injection guard. The author's most useful answers were input anyway: "No need to wait 15 minutes", and "Document the answers so human readers can learn from it." The interview now asks for input and states the assumption the agent works on meanwhile ([chapter 5](05-the-interview.md)).

**Two threads at once.** One thread restructures the workspace: a brief with the goals, scope, principles, constraints, assumptions, risks and dependencies; a design with its choices and the options each rejected; a test plan; and the decision log retired in three steps, so every check keeps passing on the way. This tutorial follows it in a second thread, in its own folder. The two agreed an order before either wrote: the restructure moves its files first and fixes the tutorial's links to them, and the tutorial's rewrite is built on top, so neither rebases the other's work.

**The second pass.** The tutorial's chapters were drafted while the brief and the design were still being written, so their examples came from the files that were about to move. Once the restructure's first pull request landed, every example was checked against the new files, and six had moved. The failure statements of the old intent file had become the reasons of the goal "value without the author" and the principle "accurate before complete". The risk examples had a real register to come from, with an ID, an effect, what reduces it and who acts. A cost worry first written as a risk was an assumption in the brief, with a check planned for the milestone that builds the answering service. The requirement example gained the new order, Why before Source. The traceability example moved to the workspace's own requirement that every requirement is tested, since the child repositories' requirements had not yet moved to the new form. And a credentials file described as root's turned out to be readable by a group as well.

**The log retired.** The restructure's second pull request deleted DECISIONS.md and gave the CLAUDE.md of all five repositories a section on roles: the author gives input; Claude decides and owns the design; the two write the test plan, acceptance criteria, risks, dependencies and glossary together. A stop-and-ask question now asks for input and states Claude's working assumption, and no longer carries a recommendation. The stop rule and the major-change warning now speak of reversing "a design choice or requirement". Moving every citation off the retired IDs, across five repositories, taught five of the lessons below.

**A correction handled as a prompt.** Later the same day the author pointed to a sentence in isvara's README that said the books are published on a Box share. The agent changed the sentence. The author found a second one in the same file and asked: "I thought you've cleaned them up?" The agent searched the files for Box and changed what it found, and the author stopped it: "You again jump into "iterative prompting" mode. Stay in SDD mode. You should think WHY you missed them. Then either update the requirements, scope, design, milestone, etc. Then you work based on updated specification." The cause was in the specification. No item in it said where the books come from, and the READMEs and CLAUDE-PROJECT.md files had been written before it and never read against it.

**The fix in two roles.** As architect, the agent changed the specification first. One dependency in the [brief](../spec/brief.md) says that the master copies of the books are on the author's laptop and that the author uploads each edition to Vercel Blob, with the author's reason: the books are on the author's own laptop and nowhere on the shared drive that an earlier text named, and the author uploads each edition to Vercel. isvara's requirement on the downloads cites it. A new requirement asks for every README and CLAUDE-PROJECT.md to agree with the specification, and a work item in the second milestone has a fresh reviewer read them all against it. A script cannot do that review, because deciding what counts as a statement of fact needs judgement. Then, as implementer, the agent searched isvara's files for the fact that dependency states. It found three statements in CLAUDE-PROJECT.md that the search for Box had missed, because they never named Box: two called the Blob copy "the source of truth", and one said to download a new edition "when it is published". CLAUDE.md now names the two roles in its section Roles, in order, and asks for a report that keeps them apart: the cause, the changes to the specification, then the implementation ([chapter 13](13-working-with-the-agent.md)).

**A key the code had right.** One question asked about `net|droppedTxPct_max`, the key the VCF vCommunity Adapter reads for the row "Peak network TX dropped packets". The VM key list exported from VCF Operations 9.1.1 had no key whose name matched the metric exactly, so the agent took it for a 5-minute maximum, and the adapter's test carried it as a known gap. The author's answer: "It is 20 second peak indeed." The code stayed as it was. In the test, the known gap became a list of 20-second peak keys whose names lack `20_sec_peak`, and the test fails when a listed key is read by no 20-second row (an assumption in the brief records it).

**Two gaps the author named.** With the two roles in CLAUDE.md, the author asked for a wider review: "Now read the rest of the files in the repository. Find incorrect, outdated, incomplete, or totally missing information." Two examples came with it. For isvara.io: "I don't see any overall UI design at all. What is experience for visitor? ... If it's not documented, how will you test?" For PCM: "Where is the test plan? How do you know it's correct? It's a live validation, so I expect end to end test." As architect, the agent looked first for why the specification had missed both. isvara.io's requirements had been written feature by feature, so no document drew the site map, the menus or the flows, and no test walked a visitor from one page to the next. PCM's 20 lab scenarios were spread over 35 requirements, with no run order, no account of where each expected value comes from, and no walk through the demo. The fixes are a drawing of the visitor experience with seven journeys, each with a journey test ([chapter 8](08-design.md)), and a test plan for PCM with a run order of ten steps, an oracle that shares no code with PCM, and a test of the whole live demo ([chapter 10](10-test-plan-and-traceability.md)). The workspace's test plan now asks the same of every product.

**The documents read against the specification.** The same round read the READMEs and CLAUDE-PROJECT.md files of the five repositories against the specification and found seven statements that disagreed with it. The READMEs of PCM and the adapter said that PCM reads VCF Operations; until M8 it shows a synthetic estate. agent-e2's README named only the local model, while release 1.0 runs on a cloud model. As implementer, the agent fixed all seven, and it left the review's line in the second milestone open: the requirement asks for a fresh reviewer, and a session that has just read and edited the files is not one.

**Data out of reach.** The journeys rest on where visitors land. isvara.io records that in Vercel Web Analytics, and the agent tried to read it before asking. Its Vercel connector reached another account, so it asked the author in two questions, said where in Vercel the answer is, and wrote the journeys on a working assumption: most first visits land on an article from a search engine ([chapter 5](05-the-interview.md)).
**The review by a fresh reader.** The work item of that requirement went to a session that had written none of the files. It read the brief, the system design and the test plan, then the README.md and CLAUDE-PROJECT.md of all five repositories, and listed 17 statements that disagreed with them. Most were left over from before the specification. Five files still sent readers to "the decisions" in the workspace, a log retired that morning. Agent E2's README promised the capacity planning consultation in release 1.0, which the brief places after it, and four more files of agent-e2 said the same: a search for the fact, in any wording, found them. One disagreement sat inside the specification itself: the brief says PCM runs as a Linux container with VKS integration, while the system design runs it as a service on the lab VM. Which one release 1.0 ships is the author's input, so it became a question with the working assumption written beside it, and the review stayed open until it was answered. The answer came within the hour: "PCM is already running in a VM in the lab." The brief now says so, and the container moved to the list after release 1.0.

**Effort.** The author asked for a high reasoning effort for this work. The project's main chat runs at a fixed low effort, so the deep work went to the threads, where the effort can be raised.

## Day six, continued: M2 finished

**A test that failed unseen.** One of PCM's L2 page tests, called the page test of the opening, failed on main. A hand edit had changed the Agent E2 panel to show its opening as Markdown, and neither the page's specification nor its test changed with it, although PCM's code is generated from its specification and never edited by hand. Only sessions ran the page tests, so every check in CI stayed green. As architect, the agent changed the specification first: the L2 page now says that the opening is Markdown, one paragraph for one KPI and one bullet per KPI for several, and the two page tests of the opening say what they look for. The test followed, and all 29 of L2's page tests pass. The [brief](../spec/brief.md) names the risk, and the [test plan](../spec/test-plan.md) lists the workflow in which each repository now runs its own tests ([chapter 10](10-test-plan-and-traceability.md)).

**A slow run and a shared port.** A run of L2's page tests had been reported at over ten minutes. Measured in a quiet session, it took about four. The measurement found something else: L2's stub of Agent E2 and the capacity page's server both listened on port 8769, so two page tests run side by side broke each other. PCM's design note now gives each page test its own ports. The ten-minute run itself was not reproduced; parallel runs on a loaded machine are the agent's belief and no finding.

**Two folders that read as one.** A fresh session was given only the workspace's folder tree and wrote what it expected in each folder. It expected `checks/` to hold every check, and [`tools/`](../tools) also held checks that CI runs. The contracts' checks moved to [`contract-checks/`](../contract-checks), and the checks of names, lab addresses, secrets and workflows moved to [`tools/`](../tools) (the design choice that every contract is checked by code). The same reader found two of isvara.io's design files and the requirements of a repository that has no code yet in the workspace; The design choice on what the workspace holds now says when each moves. In PCM it took [`pcm/definitions`](https://github.com/e1-rahabok/private-cloud-manager/tree/main/pcm/definitions) for the KPI definitions, while the folder holds the Docs workspace. That name came from the author's answer to an earlier question, so a rename would reverse a requirement: it became a new question, with the assumed new name beside it ([chapter 11](11-checks.md)).

**IDs without their meaning.** A fresh reviewer read every pull request of M2 from an early one on and found 12 IDs written without their meaning. Each one now carries it, or a link to the glossary.

**Two threads, one folder.** A second thread was adding two security checks to `checks/` while this one renamed it. They agreed an order: the security thread merged first and said so, and this thread moved its checks with the rest.

**A name that was already taken.** The author answered that new question: the people who use `/docs` call it Docs. As architect, the agent first asked why `definitions` had been chosen at all. The workspace's [glossary](../spec/glossary.md) already gave the word to the KPI definitions contract, and the rule that a new name overlaps no existing one had not been checked against it. A requirement in PCM's [clean-up.md](https://github.com/e1-rahabok/private-cloud-manager/blob/main/spec/requirements/clean-up.md) now says that no folder is named with a glossary or contract term for something it does not hold, with a test that searches the glossary for each folder name. The assumed name, `pcm/docs-workspace`, met a limit of the code: the folder is a Python package, and Python cannot import a name with a hyphen. The folder became [`pcm/docs_workspace`](https://github.com/e1-rahabok/private-cloud-manager/tree/main/pcm/docs_workspace), the author's meaning with a spelling the code accepts, and the reply said so. The forbidden names check now fails on the two old names ([chapter 11](11-checks.md)).

**Branches ahead of main.** Asked to cut the number of branches to review, the agent listed three branches for deletion because their pull requests were closed and main had the same outcome by other commits. The author stopped it: each branch was ahead of main, so its commits were on no other branch. The workspace's [CLAUDE-PROJECT.md](../CLAUDE-PROJECT.md) now says to delete only branches that are not ahead of main, and to give the author a link and the number of commits ahead for each branch a cloud session cannot delete.

**A rule only the person could follow.** That rule still left a list for the author after every session, because a cloud session gets HTTP 403 when it deletes a branch. The author answered: "This is a common problem. Find a solution as we're in SDD mode." As architect, the agent recorded the limit as a constraint in the [brief](../spec/brief.md), chose to delete those branches inside GitHub with each repository's own token (recorded in the [system design](../spec/design/system.md)), and wrote the requirement that no branch whose commits main holds stays on GitHub, with three tests. As implementer, it built [tools/branch_cleanup.py](../tools/branch_cleanup.py), tested against a fake GitHub, and one shared workflow that every repository calls. On a pull request the workflow only lists what it would delete. Its first runs deleted the four branches the author had been asked about, named each with its last commit, and kept every branch ahead of main. The workflows check now fails a repository that does not call it ([chapter 11](11-checks.md)).

**Replies the author could not read.** A reply offered to fix a page test by its ID, LPG-20, and to run the tests in CI. The author asked: "Is this The Architect asking me? The Implementer does not talk to me. If this is The Architect, what do you need from me as I have no idea what you're talking about. You ask me requirements, scope, etc. Jargons like LPG and CI are aliens to me as I'm not a software developer. I'm just a vibe coder." (LPG is the prefix of the IDs of PCM's page tests; CI is the automatic check of each pull request.) As architect, the agent found the gap: the [brief](../spec/brief.md) said who the customers are and nothing about the author, so no rule said how to write for the author. The brief's section on users now says that the author is the expert in private cloud operations and is no software developer. The [CLAUDE.md](../CLAUDE.md) of all five repositories now says that only the architect speaks to the author, to ask for input or to report a result, and that a reply names each thing by what it does, with no IDs, abbreviations, tool names or file paths unless the author must open the file ([chapter 13](13-working-with-the-agent.md)).

**A page the author could not review.** The author was asked to review M2 from its review page. That page listed each requirement as one short line with its ID and a count of its tests, grouped by requirement file. The author answered that it was impossible to review: each line was a short sentence with too little context, and the page was written for the implementer alone. The page had been built to be generated and never to be read: every fact on it was true, and none of it said what the milestone was for. As architect, the agent found the cause in the specification: the requirement for the page said what it lists and never who reads it, so a generator that met the requirement could still fail the person. The requirement now says the page serves the person who approves it. It has eight sections: purpose and reason, changes for users and for the author, the input needed, the facts the author confirms with their own words, the work Claude owns, what was left out, the risks, and one line on testing. The generator writes nothing of its own: each fact comes from the roadmap, a requirement's reason and source, or the brief. A check fails on an ID, a file name or a test count, and a milestone that has not opened says so instead of claiming tests. The author also said that testing is the agent's work: "You should test properly as you deem appropriate." The page now says only that the agent tested and all tests pass.

**Asked to merge.** A pull request was ready, its checks had passed, and the session's permission mode blocked the merge. The agent put a card in front of the author asking whether to merge it. The author answered: "As The Architect, you should not ask me for merging, as I don't know the branch details. You should auto merge. With me, focus on requirements, scope, goals." The project's rules already said to merge once checks pass, with an approval dated 2026-11-25 for the early project; the agent had read a blocked call as a reason to ask, when the person had already answered. The brief's Users section now says Claude never asks the author to merge, to look at a branch or to delete one, and the workspace's project rules say a blocked merge goes to the coordinator and never to the author.
**A test bill nobody watched.** The author showed the Vercel key for automated tests at US$374 of US$400 and asked whether Agent E2's grader would cost money too. The agent read the gateway's usage by day and by model. Three full benchmark rounds in one week of November had spent about US$350, half of it on the frontier reference, whose questions had mostly not changed. The grader itself costs about US$2 a run. As architect, the agent found the cause in the specification: the US$100 limit was checked only against a projection before a round started, nothing limited how often a round ran, and the runner's own limit was US$150. The author agreed to two changes: reuse answers and grades whose inputs have not changed, and run the full round only before a milestone is closed. The brief, a new design choice and three requirements came first; then the runner learned to copy unchanged answers, to stop at US$100 counted on the money actually spent, and to refuse a round that names no milestone.

**A test planned for every milestone.** The author had agreed to a one-line proposal: run the full round "only at milestones". It gave no price and no time. The agent wrote it as a rule that the round runs before every milestone that changes Agent E2 is closed, and counted the harness as part of Agent E2. M3 builds a service around the harness, so the plan now held a round before M3 closed. The author learnt its price, US$71 and about 3.5 hours, from the report after the plan was merged, and asked: "Why do you need to do the full run? That took 3 hours last time. What is the objective? Agent E2 knowledge barely changed". The agent answered that M3 "rebuilds how Agent E2 answers", a reason no rule of the specification gave, and the author ruled: "NEVER RUN THE FULL RUN AT ALL". In the same hour the milestone's page asked the author only for the gateway key, a run of the answer set started as soon as the key was in place, and the author stopped it. Another session then told the author that M3 was planned and had no build yet, while its code was already on main. As architect, the agent found three gaps in the method. The method said never to ask the author to approve a design choice, and the agent had filed the author's money under design, so a budget of US$100 read as approval for any run below it. Nothing said which test each kind of change needs, so each answer to the author was a new judgement, and the plan changed three times in 15 minutes. Nothing said to read main before reporting another session's work. The [CLAUDE.md](../CLAUDE.md) of all five repositories now treats the author's money as input: a step that spends it is first shown with its cost, its time and what it proves, it starts only on the author's go, and a budget caps a run without approving it. The [test plan](../spec/test-plan.md) has a table of the test each kind of change needs, and no test runs because a milestone closes ([chapter 10](10-test-plan-and-traceability.md)). A question in [OPEN-QUESTIONS.md](../OPEN-QUESTIONS.md) asks the author what may be spent without asking.

**Need before cost.** The author read that fix and answered: "Money and time are just secondary. The primary is the need. There was no need in the first place." The fix had treated the mistake as one of spending, so it made the author the gate: a cheap run with no purpose would still start, as long as the author said go. The full round had failed an earlier test: it served no requirement, and it verified no change, since M3 changed nothing the model reads. The brief now holds the principle "need first", and the [CLAUDE.md](../CLAUDE.md) of all five repositories opens with a section Need: every step names the goal, the requirement or the change it serves before it enters a plan, and a step with no need is dropped. The same rule caught the agent's own report: it had offered the author a run of the answer set for the score band, a run the roadmap had already placed in M8, where one run covers every earlier change.

**Approved, then marked done.** The project chat thanked the author and called M3 "approved" and "being marked done". The author objected to both. The thanks broke the author's account rule, "Do not speak like human. Bullet points. Short sentence." And the verb was wrong: the author explained that approval is a request for permission to do something, and that marking something as done is another act. Finished work is reviewed; then the agent marks it done. The roadmap, the review pages and their generator had said "approval" for finished milestones since M1, so every session repeated it. The brief, section Users, now holds both rules, the glossary defines Approval and Review, the [CLAUDE.md](../CLAUDE.md) of all five repositories asks for an approval only before a step starts, and the generator fails a review page that asks for an approval. The flagged phrases now catch the old wording in every repository.

**A limit on asking.** A question had waited since the morning: what may be spent without asking. The author answered it with a go for one check: "Go ahead on the score band check. Anything under $10 no need my approval". The agent had just parked that check in M8 under the need rule, because one run there covers every earlier change. That reason did not hold: a run at the end cannot tell which change moved a result, so each change to what the model reads is a need of its own. The brief now lets a step under US$10 start once its need is named, a step of US$10 or more still waits for the author's go, the [test plan](../spec/test-plan.md) runs the answer set with each such change, off and on when a setting switches it, and the runner stops at US$9 unless given another limit. The first live run of the answer set then stopped on its second grade, after 4 cents: the grader's cap of 800 tokens counted its reasoning, and one reply in two ended before its JSON. The scripted tests had never seen a real reply. Three calls found the cause.

**An ordinary look.** The rebuild of isvara.io had kept the site's design because the author had said early on that the look and feel would not change. The specification named no audience for the look and no reason to keep it. Weeks later the author found the design "good, but it is not unique", and named the visitor it must impress: a CIO. The agent read the knowledge files before drawing anything, and counted what only they hold: 1,178 corrections of common misreadings, layers, field evidence. Four directions came from those forms of the content, and one was chosen, with what would make it fail. The brief now names the audience of the first visit and gives the site a look of its own.

**Sketches that showed nowhere.** The agent checked its sketches by drawing them inside an HTML page, where a browser forgives broken XML. GitHub shows an SVG as an image, which must be well-formed XML. Three sketches repeated an attribute, and the author saw "Invalid image source" in place of each. A check now reads every drawing as strict XML in CI, and it failed on the three before the fix.

**Done in one place, still unstarted in another.** The author opened the roadmap and saw M3 done, then looked at the roadmap image and saw M3 not started and M2 in progress. M3 was marked done after the author's review, and its seven work lines were still unticked. The image, its description and the work lines were each written by hand at other times, and no check compared them. As architect, the agent wrote one rule: the milestone headings of the roadmap are the only record of status. The image and its description are now drawn from them, and a check fails when they differ or when a done milestone has an unticked line. The check failed on its first run, on the M3 lines and on the image.

## Day seven: the roadmap that lagged the work

**The question.** On 2026-12-01 the author asked: "Did you forget to update the roadmap? If yes, what else do you forget to update in terms of the spec? We are still doing SDD, right?" The previous day M4 had opened on the author's word while the milestone that put the tutorial online waited for the author's review, and nine pull requests had merged for both and the specification.

**What the audit found.** The roadmap image and its description showed the tutorial milestone in progress and the next milestone not started, and the next milestone's review page said it had not opened. That milestone had two work lines when its first build began, so none of the nine pull requests had a line to tick. Two test scenarios whose tests had merged still read "to write". A rule on what to do with the files of the new edition (keep them out of the live site's store) had been replaced by the one-store plan and was still in the roadmap. The case study had not been written for the day.

**Why.** The method knew one open milestone, the first that is not done, so the author's go to start M4 had no state in the headings, and the tools contradicted the author. "Update the roadmap after each merge" was a rule with no trigger: each step ran in its own thread, and no thread owned the roadmap after a merge. The same failure had been named on day six, for the status of M3, and fixed for status only.

**The fix.** A fourth state, in review, that does not hold up the next milestone; a line of the roadmap before a build starts; a line in each pull request's description that names it; and a daily check that lists any merged pull request on no line. The check's own test replays the merged pull requests of the day of the audit against the roadmap of that morning, and must fail.

**Not found by the checks.** Every check passed on the stale roadmap: each tool read the same single-open-milestone rule, so their agreement proved only that they agreed.

## Day eight: the tutorial audited

**The question.** On 2026-12-01 the author asked: "Have you been updating the Tutorial? Is it completely done? Does it enable VMware admin to master SDD?"

**What the audit found.**
- The copy on the parallel site was pinned to an older commit of the workspace, and differed in five chapters, the README, the rules template and the four drawings.
- Three chapters still counted the sessions as a pair after the method moved to three roles.
- The rules template held none of seven sections that this project's CLAUDE.md has: Need, Order of work, QA, Where rules live, Best-practice review, Replies to the author and Spending.
- Rules added since 2026-11-30 were not taught: the four roadmap states and the ledger, the capability-parity list, the same-branch check, the best-practice review, the audit and hygiene of a public repository, and fork-and-deploy.
- The answer to the third question was "partly": the first-project plan had no QA step, no hand-off, no worked pair of requirement and test, and no way to read an agent's pull request.

**Why.** The tutorial's requirement named the three roles, but no check compared the tutorial with the rules in force. Each new rule was written into CLAUDE.md and the specification, and nothing asked what the tutorial taught. The copy on the site had a pin and a check that the copy matched the pin, and none that the pin followed main.

**The fix.** A check that the template's headings equal CLAUDE.md's, a check that no chapter counts the sessions as a pair, a check that the site's pin names the newest commit that changed the tutorial, and a first-project plan that runs the loop once with QA.

## Lessons

- The agent's first survey was useful precisely because it was wrong in places. Each error pointed to a missing document.
- The author's time went into answers and decisions instead of explaining the system again.
- A check written in an afternoon found a real gap on its first run.
- An agent drifts back to building first even after writing down the method. A short question from the person, such as "is the interview done?", brings it back.
- A convention the agent has read about is not a convention it follows. Only a script makes it hold.
- Most answers can be one word when each question states what the agent will assume without one.
- A specification raises its own questions. Expect a second round.
- The agent is most useful when it argues. The best design idea in this log came from the author, in reply to the agent's critique of the author's first idea.
- Look in your own knowledge base before asking the person. Use their words in a question, without jargon.
- A question that can wait gets a trigger: the milestone or event when it is asked again.
- A name that needs explaining costs every session. Rename it everywhere, and let the checks catch what the renaming broke.
- Compare the plan with the person's intent at the start of each release. Requirements with good sources can still add up to a release nobody asked for.
- Ask what each planned item is for. An item whose purpose takes more than a sentence to explain is a candidate for later.
- A deferral is a decision, with its own line in the plan after the release.
- Name the need of each step before its cost. A rule on cost alone lets a cheap, useless step through and hands the person the gate.
- Test each change when it is made. A test parked until one final run cannot tell which change moved the result.
- Ask the person for a limit below which the agent spends without asking. A question for every small run costs more of their attention than the run costs money.
- Run a new paid tool once on one question before the set. Scripted tests never see a real reply, and a cap can cut it.
- Give each kind of consent its own word, and put the word in the glossary and in the generator. A word a tool prints is the word every session repeats.
- When the person defers a piece of scope, write it into the brief's list of what comes later, in their words, with the work it carries. A deferral kept only in chat is proposed again by the next session.
- A writing rule that only a reader can check is not followed. Pages the author reads held generated wording and internal IDs although the rule existed, because no check ran on those pages. Give each kind of page a check that fails the build, and a QA row that reads the page as its reader.
- When two documents disagree, find the master before proposing a change. The newer document is often the copy that drifted.
- A number in a test scenario is no design decision. Where the requirements are silent, the person's knowledge of the user sets the number.
- A name says who a project belongs to. Even when the person delegates naming, the agent should check the choice with them.
- A rule the agent wrote still slips under load. One question without a link or context cost a full round trip.
- Search the map, the brief, the requirements, the design and the glossary before asking the person anything. A question the files already answer costs the person's trust as well as their time.
- Verify a claim from an audit or another session against the files before passing it on.
- Describe how two parts relate by mechanism: code, network, data, dependency or contract. A word with several meanings, such as "part of", hides which one is meant.
- Give the workspace a territory. It specifies the contracts between repositories and the checks that compare both sides. Domain knowledge and each repository's implementation belong elsewhere.
- Read the code and the knowledge file before writing a requirement about them. "Comes from" can mean "is stored in" or "is equal to"; say which.
- Check every round of fixes with a fresh agent. A fix often credits a source with more than it says.
- Quote the person's answer in the decision it settles. A project file that paraphrases it cannot outweigh a shared rule.
- Give a new milestone its work items in its first pull request, or the gate has nothing to show.
- One writer per branch. Helpers each take one repository; the lead merges after checking.
- Keep a check's baseline in the repository whose problems it lists, so a fix and its lower count travel in one pull request.
- Run a new check on the check itself first.
- Make the review easy. One page per milestone, written for the person who reviews: why, what changes for them, the facts they confirm in their own words, what was left out and the risks. Generate it from the files so it never goes stale, and fail the check on an ID, a file name or a test count. A page that is true but written for the agent still fails the person.
- Finish a milestone's checklist in order. The person's review comes last, because the open items before it can still change what is reviewed.
- Updating the lesson log is part of finishing a session. Without a written rule, the agent forgot it.
- The strongest model available, at high effort, made every mistake in this log. The files, the checks and the person's questions are what stopped them repeating.
- Hard-wrapped Markdown read as one run-on sentence on GitHub. The agent wrapped lines by habit; a rule in CLAUDE.md and a one-time reflow of 46 files fixed it.
- Check an audit's findings against the specification and the owning repository's documents before acting on them. Two of the ten were settled designs read wrongly.
- Two ID series that differ only by a hyphen read as one. Put the owner in the ID: the workspace's question 120 and the knowledge service's question 120 read differently.
- A child repository's plan drifts into a release of its own. The workspace sets releases for all repositories, and each child plan names the workspace milestone it serves.
- Work under review lives on a branch until it merges. A request to review it links the file on the branch and the pull request; the author looked on `main` and found nothing.
- Read the old documents against the new specification as soon as it exists. Documents written before it keep stating the facts it replaced, and nothing else flags them.
- A repository setting that blocks the agreed way of working is a blocker to report, with the change it needs and why. The agent called PCM-Adapter's review rule the author's choice; under spec-driven work with self-merge it was a change the work needed.
- A milestone list can read well file by file and still leave requirements in no milestone. Count membership with a script.
- Gather work that needs a place only the person can reach into one milestone, so the others can finish without them.
- A request answered in part reads as done. Check each request of the person against what was delivered, word for word.
- Read the data a design document relies on before writing a claim about it.
- A loop that prints check results does not stop a commit. Make the commit depend on the checks' exit code.
- Restore a planted break from a copy. A version-control command that restores a file also discards the edits not yet committed.
- The expert gives input and the agent decides. An answer goes into the goal, scope, constraint, assumption or requirement it changes, with the expert's words as its reason.
- A separate log of the expert's answers turns them into rulings, and an agent executes rulings. Keep each reason with what it shaped.
- A reason shared by many items gets one home of its own, a principle or a constraint, and the items cite it.
- A design choice is the architect's. Ask the expert for what the choice depends on, then decide, and write the options and reasons so the expert can check them and learn.
- A question that offers options asks for a decision. Ask for the knowledge behind it, and state the assumption the work uses until the answer comes.
- A check that needs a file is no reason to keep the file. Change the check with the method, in the same three steps as a contract.
- Count again before quoting another session's number. Its count may have left out a repository.
- Writing about files that are still being written works when the order is agreed, and when each example is checked against the files once they land.
- A cited ID that changes across several repositories moves like a contract: accept the new IDs beside the old, move each citation, then refuse the old.
- A check covers only what it reads. After a bulk rewrite of paths, search every clone for the old path.
- One old ID can become two new ones. A move from one to many needs a look at each citing file.
- A reason written long after the answer is easy to invent. Cite the input it rests on, or say it is the agent's reading.
- When a check runs in one repository only, change the repositories it reads first and the one it runs in last.
- A wrong fact in a file usually means the specification lacks the right one. Find why it was missed, change the specification, then change the files from it.
- Search for the fact, in any wording. A search for the person's words found the sentences about Box and missed three that gave the same wrong fact in different words.
- Documents written before the specification hold facts it never decided. Read each one against the specification, and add a missing fact to the specification before fixing the document.
- Report the architect's work and the implementer's work apart, so the person can see that the specification changed first.
- Requirements written feature by feature can each pass while nobody can say what the product will be. Draw the whole: the site map, the menus, a rough mock of each page, and the journeys between them.
- A page test proves one page. A journey test proves that the pages lead to each other.
- Lab scenarios spread over many requirements still need a plan: a run order, a stop rule, an oracle and a pass rule.
- An oracle that shares code with the product passes the product's bugs. Give it its own reads, and test the oracle on data with known answers.
- A session that has edited a document is no fresh reviewer of it. Fix what it finds, and leave the review open for a reader who has not seen the files.
- Before asking for data, try to read it. When it is out of reach, ask with the place to look and the assumption the work uses meanwhile.
- An answer that closes a known gap in a test belongs in the test as a fact. A list of exceptions that fails when an entry goes unused shows a stale entry at once.
- A threat model built one feature at a time misses what no feature raised. Check the whole design against a published baseline, and reread it at each milestone.
- A test that only sessions run is a test nobody runs. Every repository runs its own tests in its CI.
- A hand edit to generated code passes until the next test run. Change the specification, then the test, and let the code follow.
- Give each test its own ports. Two tests that share one break each other only when they run together, which hides the cause.
- Measure a slow run before explaining it. The measurement may find a different problem.
- Name a folder for what only it holds. `checks/` and [`tools/`](../tools) both held checks, and a fresh reader could not tell them apart.
- A rename that reverses the person's answer is a question for the person, with the assumed new name beside it.
- Search the glossary before choosing a name. A word the project already uses for something else sends a fresh reader to the wrong folder.
- When an agreed name meets a limit of the code, keep the person's meaning, change only the spelling, and say why.
- Compare a branch with main before deleting it. A branch ahead of main holds commits found nowhere else, even when its pull request is closed.
- A rule that a session cannot follow turns into work for the person. Move the work to where the rights are, and test it there.
- Name a file in a reply only when the person must open it, and link it then. A path without a link leaves the person searching for it.
- Write replies for the person's background. An ID or a tool name that the agent reads every day is noise to someone who is not a developer.
- A name tied to a part the roadmap removes stops being true. Name folders for the job they do, and have the check refuse the removed name.
- A page removed with nothing to cover it answers "not found". A redirect to an unrelated page keeps the old address alive for no reader.
- State which repository and which hosting project serve the live site before writing "merge" or "deploy". A fork's merge changes nothing live, and saying otherwise alarms the person who owns the site.
- When the person owns a live site, give the rebuild its own address, hidden from search engines and with its own data, and switch over only after the person's side-by-side review.
- Number a new constraint or design choice after fetching main. Another session took the same numbers in the same hour, and the clash showed only when the branches met.
- Merge the repository that holds the rules before the one that cites them. A cross-repository check run before that merge fails, and passes when run again.
- Ask the person only about what they decide. A merge, a branch or a deletion is the agent's work, and a person who does not see branches cannot answer a question about them. Record the standing approval where the next session reads it, and do not ask again.
- Opening a milestone is part of closing the one before it. Give the next milestone its plain-words fields and its work items in the same pull request, and make the review page say "not planned yet" for a milestone with no work listed, never "ready".
- Two pull requests that regenerate the same generated file merge without a conflict and can leave its sections twice. Merge the base into the branch, regenerate and recheck just before the merge, and look at the checks on main after it.
- Put a budget on what is spent, counted while the run goes, beside the projection checked before it. A projection only says whether a run should start.
- Ask what an expensive test measures that the last run did not. A run whose inputs have not changed repeats a sample and pays for it again.
- Treat the person's money as their input, as scope is. A budget caps a run, and each run still needs the person's go, with its price stated first.
- Write the trigger of a test as a change. A limit on how often a test may run, written as a rule, turns into a schedule.
- Write down which test each kind of change needs before the first argument about it. Without the table, every correction produces a new judgement.
- A request for a key is a request for what the key pays for. Name the run and its price in the same message.
- Read main before saying what another session has built. A session's memory of another thread's plan is out of date as soon as that thread merges.
- Name who a look must impress before keeping it. A design carried forward with no audience cannot be judged until someone finds it ordinary.
- Draw design directions from the content's own forms, counted, before any page layout. Directions drawn from page templates repeat the patterns of those templates.
- Check a drawing the way its reader opens it. A render that forgives more than the reader's viewer passes files the reader cannot see.
- A milestone added between two takes a half number. The agent first renumbered every later milestone, more than 400 references in five repositories; the author asked why not a number between the two, such as 3.5. Numbers are names that people and other sessions already use, so the agent kept them and taught the milestone check the half number.
- Read main again before answering about a milestone. The milestone this thread called the open one was already done, and another thread had merged a design for the public demo.
- Keep each fact in one place and draw every other copy from it. A copy written by hand gives the person two answers to one question.
- Keep a public copy of a private tool from the same code, with one setting that decides what loads. A mode that leaves the live parts out of the build, and does not hide them, cannot reach the lab, and a check over the built files proves it.
- A check that loads a file on its own breaks when the file gains an import from its package. Run the workspace's contract checks on the branch before the first push.
- Build the values a planted-break test needs from parts. A test that holds a fake address or secret as one literal fails the check it tests.
- Put the roles where a session cannot skip them. Two roles written into one session's rules held for a day; a session that talks to the person and has no code to change cannot build before it thinks.
- Write the setup into the tutorial before the method. A reader who copies the method without the setup prompts repeats the first days of this project.
- Write the tutorial from the best practice, step by step, and use the project as its example. A tutorial grown from one project's events tells what happened there and leaves out what a beginner must do first.
- Name the role in every drawing of who acts. A drawing that says "the agent" or "Claude" between approval and review told the person they talk to whoever builds, which the three separate roles forbid.
- Treat a report of many agents as a direction. The person asked to work like a team of a thousand agents; the tutorial gained the conditions and the order that make each added agent safe, and no number to aim at.
- Place an independent part where it can ship first. The tutorial needed nothing of the new site, yet sat in a later milestone with it; it moved to its own milestone, on the parallel site, in the current look.
- Before reusing a feature the plan hides, read the requirement that hides it. The author asked to copy the Fleet Console, which the rebuilt site keeps hidden because its checks hold numbers of their own; the new demo became a separate page that leaves those checks out, so the hiding rule stayed true.
- Size a feature to the volume the author expects. A Contribute page with a queue, a model screen, AI sorting and an admin page was specified for messages the author expected to be few; email and LinkedIn carried the same need with nothing to protect. Ask how many before designing how.
- Keep the author's picture of the product beside its pieces. The knowledge model cut the knowledge into files, and the site's design turned each file into a page; the author sees one book read many ways. A data model is not a reading experience.
- Ask where the reader's text comes from before designing its pages. The plan rewrote the knowledge base into articles because the knowledge base was the one master; the author's answer was the Word book, which already reads as one guide and needs no rewrite.
- Map the reader's starting points before drawing a tree. The first structure gave the Book three separate paths; the author starts from an object, a technology or an operation and branches to the other two, so the structure became one grid of points with routes through it. The frame the grid works inside, the SP5 framework, stays one reading in its order.
- Check that a copy is the owner's current file before planning from it. The structure of the Book was mapped from the site's converted text of the books, which came from older files; the author's five Word files had new chapters and no Terminology chapter, so the map named chapters that were gone. The plan now names the files it was drawn from and their dates ([chapter 6](06-constraints-assumptions-risks-dependencies.md)).
- When the author names a folder and leaves the choice to you, place every file and say why. The author gave a folder of notes for the Book, to include as needed; the plan lists each note, the section of the Book it deepens, and the one file left out with its reason.
- Before asking the author to hand over a new version, find what else reads it. The live site converts the books it is given every week, so the new edition asked for the parallel site would also have changed the live one, with links to renamed chapters broken. It became a question for the author with a working assumption.
- Give a "not found" a control. Five files of the live site's storage answered "not found", which a refused request also answers; a file known to be there answered from the same place, and that made the missing files a fact ([chapter 11](11-checks.md#make-sure-a-check-can-fail)).
- Record an answer where the next builder reads it, with the step it starts. The author chose that the live site keeps its books; the choice became a requirement on where the new books are stored, with a test that the live storage stays as it was.
- Put a tester between the builder and the person. With two roles the person was the first to open each build, and about 4 in 10 of the person's messages caught a defect. A third session, QA, now runs every test of a build before it merges and shows proof for each.
- Ask every result for its proof. A roadmap line was ticked on the builder's word while the builder's own pull request listed a test as not run.
- Test the goal of a design, beyond its check. A map of every folder, with a check that the map matched the disk, passed while a fresh reader still could not say where the pages' code was.
- Put a framework's project one level down. The names it fixes then stop being the first thing a reader meets, and the top level reads as a table of contents: three folders scored 5 out of 5 with a fresh reader, eleven scored 3.
- Keep rules in the repository and pointers in the tool's memory. A memory the tool fills by itself grew to 21 files, a second copy of the rules that no check read, stale in places.
- Do what a reply promises in the same session, or write it into the plan first. An offer made in the chat and written nowhere was forgotten by every later session.
- Name every session that speaks to the person, the one that relays too. A session the method did not name answered from memory and asked the person to choose.
- A state the person can create by saying go must exist in the document that holds the status. Otherwise the tools and the person disagree, and every check agrees with the tools.
- A rule that says "update X after each step" needs a trigger and an owner, and a check that lists what was missed. Without them, it fails the next day.
- Teach each rule of the rules file in a chapter. A tutorial and a rules file written by the same agent drift apart, and a check that compares their headings finds the drift on the first run.
- Keep every copy of the tutorial pinned to the newest commit that changed it. A copy that is merely equal to its own pin can be months behind.
- A learner's plan has to run the whole loop once, including the step where QA fails a build. A plan that stops at the specification teaches half of the method.
- Fix the type of a fault, beyond the strings found. The 2026-12-02 fix of generated wording on pages removed the lines the author quoted; the same fault came back on 2026-12-03 as lines that count two groups of things ("Six parts, one body of knowledge"). A rule that names only the found text catches nothing new.
- Build the check before the pages it checks. The page-writing check was specified and left to write; the pages shipped with no code reading their text, and every QA report passed on layout and links alone.
