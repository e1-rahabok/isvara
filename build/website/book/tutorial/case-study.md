# Case study log

This chapter is history. It records what happened in the first eight days of one real project that adopted the method, mistakes included. No step of the method needs it. Read it after the six steps for the evidence behind the rules, or skip to [Your first project](your-first-project.md).

Each entry ends with the chapter that teaches the lesson.

## The project

Four connected repositories make one product. A knowledge service answers like a VMware performance and capacity expert. A management pack computes performance and capacity scores inside VMware's monitoring product. A web app for operations teams shows those scores. A public learning site teaches the subject. All four had been built with AI over several months, through thousands of small conversations. A fifth repository, for building a test lab, was added along the way. The work of the first release is split into milestones numbered in the order of work.

## Day one: the map and the first checks

- **The survey.** The agent read the four repositories. Two were already well specified. The gaps were between them: a nearly empty parent repository, no list of interfaces, decisions kept in three places, and rules that contradicted each other.
- **Four wrong statements.** The agent's first account got four things wrong. It saw a conflict between a cloud model and a "local model" goal that did not exist. It called the management pack a separate product. It said the web app would switch from demo data to live data when it keeps both. It assumed a benchmark contest the owner did not care about. Each error pointed at a document that was missing or out of date ([The map](map.md)).
- **The first checks.** The agent wrote two checks and broke something on purpose to prove each could fail. The first, comparing performance definitions across two repositories, found 11 metrics named differently on its first run ([Checks](checks.md)).

## Day two: the interview

- **The agent skipped its own advice.** It proposed starting the first build. The author asked three questions: is the interview done, are the requirements testable, are the stop conditions in place? The answers were no, no and partly. Six questions in chat had been called an interview ([The interview](the-interview.md), [Signs of failure](signs-of-failure.md)).
- **A proper interview.** Four agents surveyed the four repositories in parallel. About 80 findings became 61 questions, each with a recommendation and an empty answer line. The author answered nearly all of them in one evening, mostly with "Agree".
- **Conventions missed.** The existing repositories made every file reference a link and drew every diagram as an SVG with its text underneath. The agent read them and still wrote plain paths and text drawings. A script now enforces both ([Working with the agent](working-with-the-agent.md)).

## Day three: the specification, and how to think

- **The specification.** The survey agents drafted 105 requirements with 176 scenarios, each citing its source. Writing them raised 66 new, more precise questions ([Requirements and acceptance criteria](requirements-and-acceptance.md)).
- **A self-inflicted loss.** A script rewrote six uncommitted files before saving what it had collected, and the save failed. Git could not restore files that were never committed. Commit drafts early.
- **A suggestion taken as an order.** The author shared a table of reasons why people visit the site. Within the hour the agent had recorded it as a decision, rebuilt the plan and merged it. The author answered that the agent was behaving like a doer and was needed as a thinker. When the agent did think about it, it found real weaknesses, and the author's better idea produced most of the final design ([Working with the agent](working-with-the-agent.md)).
- **A question it should have answered itself.** The agent asked where four topics belong among learning paths. The answer is basic knowledge in the field ([The interview](the-interview.md)).
- **Jargon costs a round trip.** A question mentioned "birds-of-a-feather sessions". The author did not know the term. The agent then read the reply as a request and wrote two features from it.
- **Security on request only.** The agent proposed that readers send questions. The author asked the abuse cases it had skipped. The agent had added security choices one feature at a time, so nothing looked at the whole. It then reviewed the whole design against public lists ([Design](design.md)).
- **The trust question.** A talk about AI-written public content became the chapter [Trust in AI-written content](trust-in-ai-written-content.md).

## Day four: names, and the plan against intent

- **Names first.** "Stage 1" and "release 1.0" meant the same scope. Milestones were numbered in the order they were added, so the roadmap read M2, M8, M9, M10, M3. Decision IDs used a bare letter. All were renamed, one change touching 208 references in 26 files ([Names and vocabulary](names-and-vocabulary.md)).
- **The plan had grown.** The author described the release as a site rebuild, a live demo, and nearly no change to two other parts. The roadmap held 43 requirements for those two parts ([Working with the agent](working-with-the-agent.md)).
- **Purpose questions shrink a plan.** "What is the grader for? The quiz is multiple choice." The grader scored free-text answers that the quiz never uses. With its purpose stated it shrank from 40 questions to 15.
- **A number taken from a test.** The agent said the caller polls every 2 seconds, and the number came from a test. The author's knowledge of the user said 10 seconds is fine. Where the requirements are silent, the person's knowledge of the user sets the number ([Requirements and acceptance criteria](requirements-and-acceptance.md)).
- **The copy that drifted.** A new plan listed topics that differed from the knowledge service's list. The agent proposed changing the service. The service was the master, and the plan was the copy that had drifted ([Seams and owners](seams-and-owners.md)).
- **A question with no context.** The agent asked about "`what-to-set` files". The author could not tell what that meant ([The interview](the-interview.md)).
- **Seven changes in a few hours.** Each became its own pull request, and two conflicted on the roadmap. Building each on top of the one before ended the conflicts ([Slices and sessions](slices-and-sessions.md)).
- **Review asked for too early.** The agent asked for the review of the second milestone while the first was unfinished ([Slices and sessions](slices-and-sessions.md)).
- **The lesson log.** The agent reported that nothing was outstanding. The author asked whether this log had been updated. It had not. Updating it is now a rule for the end of every session ([Slices and sessions](slices-and-sessions.md)).

## Day five: the milestones rebuilt

- **The count.** A script counted which milestone each requirement belonged to. 26 of the 32 live-demo requirements belonged to none, and two belonged to two ([Checks](checks.md)).
- **One milestone for the lab.** Tests that needed the lab sat in three milestones, and the laptop that reaches the lab is not offered to cloud sessions. They moved into one late milestone ([Slices and sessions](slices-and-sessions.md)).
- **A request half answered.** The author asked for a before-and-after document of the site, to review before anything was built. A plan existed and the request was treated as answered.
- **Two claims checked late.** The first draft said two things came from the catalog. Neither was in it. Reading the catalog first would have caught both.
- **A commit with a failing check.** A loop ran every check, printed the results and then committed, and one style failure went in. A script that exits with a failure now runs before every commit ([Checks](checks.md)).
- **Cold reads.** The author delegated the review of the first milestone on one condition: a fresh agent's cold read finds no contradiction. Three cold reads and two checks of the fixes ran in turn, and the findings fell from 23 to about a dozen to six ([Working with the agent](working-with-the-agent.md)).
- **Three helpers, one branch each.** Two writers in one clone collide, so each helper took one repository while the lead worked in the parent ([Slices and sessions](slices-and-sessions.md)).
- **Contract changes in three steps.** A check moved from matching rows by name to matching by key, across four repositories, in the three steps in the chapter [Seams and owners](seams-and-owners.md).
- **Checks that caught their author.** A new name check failed on its own first file name.

## Day six: the method corrected

- **The correction.** The author looked at the workspace's folders and wrote that the work was still not spec-driven. The agent had recorded every answer as a numbered decision, taken the words as the authority and gone straight to execution. The 46 entries of the decision log mixed scope, requirements, constraints, design choices and rules. The log was retired, and each statement moved to its own home ([The method](the-method.md)).
- **Questions that asked for the wrong thing.** Many questions had asked the author to choose between designs. The author's most useful answers had given a requirement and its reason ([The interview](the-interview.md)).
- **A correction handled as a prompt.** The author pointed to a sentence saying the books were published on a file share. The agent fixed that sentence. The author found a second and wrote (SDD stands for spec-driven development): "You again jump into iterative prompting mode. Stay in SDD mode." The cause was a gap in the specification. The fix added the dependency and a requirement, then searched for the fact, and found three statements the keyword search had missed ([Working with the agent](working-with-the-agent.md)).
- **A key the code had right.** A question asked about a metric key. The exported key list had no matching name, and the first reading was that the code was wrong. The author knew the key from the field, and the code was right ([The interview](the-interview.md)).
- **The documents read against the specification.** A fresh reviewer read every README.md file and project rules file against the specification and found seven statements that disagreed with it ([Working with the agent](working-with-the-agent.md)).
- **A test that failed unseen.** A page test failed on the main branch. Three repositories ran their own tests only in sessions, and nobody saw it. Each repository then gained a workflow that runs its tests on every pull request ([Test plan and traceability](test-plan-and-traceability.md)).
- **Two folders that read as one.** A fresh session shown only the folder tree expected the checks folder to hold every check. The contract checks moved to a folder of their own ([Checks](checks.md)).
- **Branches ahead of main.** Asked to cut the branches to review, the agent listed three for deletion. Each was ahead of main. A cleanup workflow now deletes only branches that are not ahead ([Slices and sessions](slices-and-sessions.md)).
- **Replies the author could not read.** A reply offered to fix "LPG-20" in continuous integration (CI), the checks that run on every pull request. The author asked whether the architect was asking and what the architect needed ([Working with the agent](working-with-the-agent.md)).
- **A page the author could not review.** The review page listed requirements as one short line with an ID and a test count. The author could not review it. It was rebuilt in the author's words and checked for IDs ([Requirements and acceptance criteria](requirements-and-acceptance.md)).
- **Asked to merge.** The agent put a card in front of the author asking whether to merge a pull request whose checks had passed. The author answered that the architect should not ask ([Signs of failure](signs-of-failure.md)).
- **A test bill nobody watched.** The model key stood at US$374 of US$400. Three full benchmark rounds in one week had spent most of it, on questions that had not changed. The first fix tied the next round to milestones. The author answered: "There was no need in the first place" ([Working with the agent](working-with-the-agent.md), section Need before cost).
- **Approved, then marked done.** The project chat called a milestone "approved" after the work was done. The word read as a request for permission that was never asked. Each kind of consent now has its own word ([Working with the agent](working-with-the-agent.md)).
- **An ordinary look.** The site rebuild kept the old look because the owner had said it would not change. The specification named no audience for the look. The owner later found it ordinary and named a visitor it must impress ([Design](design.md)).
- **Sketches that showed nowhere.** The agent checked its sketches in an HTML page, where a browser forgives broken markup. GitHub shows an SVG as an image, which must be well-formed. Three sketches repeated an attribute. A check now reads every drawing the strict way ([Signs of failure](signs-of-failure.md)).

## Day seven: the roadmap that lagged the work

- **The question.** The author asked: "Did you forget to update the roadmap? If yes, what else do you forget to update in terms of the spec?"
- **What the audit found.** A new milestone had opened on the author's word while the one before waited for review. The roadmap image, its description and the review page all showed the new one as not started, while nine merged pull requests said otherwise.
- **Why.** The method knew one open milestone, the first that is not done. "Update the roadmap after each merge" was a rule with no trigger, because each step ran in its own thread.
- **The fix.** A fourth state, in review. A roadmap line before a build starts. A line in each pull request that names it. A daily check that lists a merged pull request on no line ([Slices and sessions](slices-and-sessions.md)).
- **Not found by the checks.** Every check passed on the stale roadmap, because each read the same single-open-milestone rule. Their agreement proved only that they agreed.

## Day eight: the tutorial audited

- **The question.** The author asked: "Have you been updating the Tutorial? Is it completely done? Does it enable VMware admin to master SDD?"
- **What the audit found.** The copy on the parallel site was pinned to an older commit. Three chapters still counted the sessions as a pair after the method moved to three roles. The rules template lacked seven sections of the live rules file. Newer rules were not taught. The first-project plan had no quality assurance (QA) step.
- **The fix.** Three checks and a plan. One check requires the template's headings to equal the rules file's. One requires that no chapter counts the sessions as a pair. One requires the site's pin to name the newest tutorial commit. The plan is a first project that runs the loop once with QA ([Your first project](your-first-project.md)).

## Day nine: the tutorial rewritten

- **The question.** The author read the tutorial on the parallel site and wrote that it lacked pictures, repeated its list of steps on the contents page, held material that was no tutorial, and still read as generated text.
- **What the review found.** Chapters held project history, one project's numbers and stories stood in for examples, and most chapters had no drawing. The contents page listed the chapters that the sidebar already listed.
- **The fix.** One invented example for every chapter, 16 new drawings, a contents page that shows the method as one picture, and a check on the new text: history outside this chapter, sentence length and filler phrases ([Your first project](your-first-project.md)).
- **QA found what the checks could not.** The first QA read of the rewrite found 15 defects that no script could see: project stories in different words, a role mix-up between two chapters, a rules template that was the project's own file, and slogans. A check catches a pattern; a reader catches a habit.
- **Caught late by the site.** The site's own tagline check flagged one box of the method drawing after the text was merged. The text of a drawing is text, and every text check applies to it.

## Day ten: the headings in five Word files

- **The question.** The author said the Book keeps changing and that a small file of only its headings would save every session time, and asked what the agent should do to know about it.
- **What the agent did first.** It found no such file, took the author's words as a description of a generated JSON file, and specified one. Three rounds of review fixed the details of a design that the author's own files already answered.
- **What the author showed.** A screenshot: five small Word files in a folder of the media store. The agent fetched them, read their heading styles and found that the numbers matched the new outline.
- **The fix.** The five files became the authority, the generated file was dropped, and a rule in two project files tells every session to read them first.
- **Lesson.** Look for the thing the author describes before specifying one, and open the real files before writing their format into a requirement.

## Day eleven: the pages with no spec

- **The question.** The author found that isvara had one short spec for each page, and asked why they came after the build, given the rule of specification first.
- **What the record shows.** The rule said "change the specification first" and the requirements did. But a requirement states a rule for a feature, and a wireframe drew ten of about forty pages. The list of pages had a check, and the check proved only that the list matched the files on disk. No rule named the page as the unit of a spec, so a page could be built, tested and merged with its sections and actions written nowhere. The first page specs came on 2026-12-04, after the author asked whether one existed for each page.
- **The fix.** One line in the requirements method names the page spec, and isvara's site-map check fails when a page on disk has no spec file with the four headings and its address.
- **Lesson.** A rule that says "specification first" needs a named unit of specification and a check that finds a thing built without one.

## Day twelve: the documents of isvara move

- **The question.** The author asked for isvara's folders to follow the order of the work: requirements, architecture, design, build, QA. The first of three pull requests moves the documents.
- **What the record shows.** 369 links in four repositories named the moved files. A first pass with one search and replace also rewrote the author's quoted words, a frozen test fixture and the tutorial copy that isvara pins by hash.
- **The fix.** A script resolved each Markdown link against the old tree, mapped it through the list of moves and wrote it relative to the new place, and a second script did the same for GitHub addresses. Each run was compared with the broken links on `main`, and the files the script must leave alone were listed first: the author's quotes, fixtures and pinned copies.
- **Lesson.** A move of files needs a link check that compares the broken links before and after, and a list of the texts that a rewrite must not touch.

## Day thirteen: words the reports used

- **The question.** The author asked that the tutorial teach the software practice an agent's reports name, because an administrator is no application developer.
- **What the record shows.** Reports used journeys, Lighthouse, continuous integration, scanners and previews, and the tutorial explained none of them. Even "branch" and "pull request" had no explanation.
- **The fix.** Each term went into the chapter that holds its topic, with one analogy from infrastructure work, and a check fails when a term goes missing.
- **Lesson.** Read the reports as a reader who does not know the field, and list each word that no chapter explains.

## Day fourteen: fewer rounds with QA

- **The question.** The author asked what else could speed delivery while the quality stays, and named changes already in mind. The builder lists every place a change touches. Rulings on the same page go into one pull request. Pull requests on the home page run one after another.
- **What the record shows.** QA sent the first draft of the rules back with six fixes. Its description said no rule was removed, yet lines of the replies file and the project chat file had been dropped to fit the word budget. It also let QA merge and re-run only the failed rows, which contradicted the rule that QA runs every scenario and the implementer merges. A second round found two more dropped lines.
- **The fix.** The builder runs the local checks before the first push and lists a self-check in the pull request. Rulings on one page go in one pull request, and pull requests on the same files merge in turn. The dropped lines came back, and the word budget was met by shortening the opening line of each method file.
- **Lesson.** A speed rule that weakens a gate is a defect, and a word budget is met by tightening wording, never by dropping a rule. Compare each changed line with `main` before asking for QA.

## Day fifteen: rulings that share one page

- **The question.** The author looked at the Home page and ruled in seven messages. Two application cards on their own row, and the quote and the quiz on another. The Tools row above the Book. The Book on a row of its own. A Tools heading with 2.5 cards. The Download card removed. The label Downloads, after the author answered "yes". A line between the footer links.
- **What the record shows.** In CI, the roadmap-line check failed on both pull requests: the start of the line was 17 characters and 25 were needed. QA's second report found three faults. The last row had unequal heights, 126 against 202 pixels. The old label "Download" was left in drawings and design text. The gaps between rows differed, and no requirement stated them. Pull request 192 removed the box "Since your last visit" while this one was open. QA passed the third round, and both pull requests merged.
- **Lesson.** Search every repository for each old label before the first push, and write the gaps between rows into the requirement.

## Day sixteen: the tutorial follows the method

- **The question.** The author asked whether the tutorial is updated each time the method improves, and whether it covers the rules of CLAUDE.md.
- **What the record shows.** Before [the map change](https://github.com/e1-rahabok/private-cloud-workspace/pull/385), the only check on the rules template compared section headings, in [`tools/tutorial_check.py`](../tools/tutorial_check.py). The template kept 22 numbered rules while CLAUDE.md held 12. Rules merged since the last full pass of the tutorial were taught in no chapter; the requirements file for this work lists them. QA sent that change back once: [its report](https://github.com/e1-rahabok/private-cloud-workspace/pull/385#issuecomment-7459141178) found the chapter Working with the agent still saying 22 rules and three rule clauses taught nowhere. The site's check of short lines then failed on the heading "Day fifteen: one page, seven rulings" in the CI log of [the site's tutorial copy](https://github.com/e1-rahabok/isvara/pull/194), because the workspace did not read tutorial text by that rule. CI on [the short-line check](https://github.com/e1-rahabok/private-cloud-workspace/pull/388) failed once because a milestone review page was out of date.
- **The fix.** [The map change](https://github.com/e1-rahabok/private-cloud-workspace/pull/385) adds a hash and the teaching phrases of each CLAUDE.md rule and each method file to a map. The check fails when a rule changes, a file is new, or a phrase leaves its chapter. [A one-line change](https://github.com/e1-rahabok/private-cloud-workspace/pull/387) rewords the heading. [The short-line check](https://github.com/e1-rahabok/private-cloud-workspace/pull/388) reads the site's rule on every tutorial file, and its tests plant the word limit and a long arrow chain.
- **Lesson.** A promise to keep one file in step with another has no trigger, so write it as a check that fails when either changes. Run the rules of the site that shows a text on that text in its own repository.

## Day seventeen: a page for each section

- **The question.** The author found two faults. A page of the Book could not be shared at the level of a section. Three columns squeezed the text.
- **What the record shows.** The work went in the order the method sets. The specification and the wireframe came first. Then came one pull request for the addresses, and one for the layout. The first pull request failed in CI three times, each time on something the local run had not covered. The roadmap line in the description did not match the line of the roadmap. A list of technical notes still named two old page addresses. A test comment held an old address that the link check read as a link. Then a test of the search box failed twice. A section is a short page. The browser's load event came before the page could take a key press, so the test pressed too early. The first failure was called a flake; the second showed it was not.
- **The fix.** The notes list names the new pages. The comment no longer holds an address. The test waits until the page is interactive before it measures. Its limit and number of tries did not change.
- **Lesson.** Run every check that CI runs before the first push, including those that seem unrelated to the change. A change that makes pages shorter can break a test that relied on a slow page. A failure that comes back is not a flake: find its cause.

## Day eighteen: the new site takes the domain

- **The question.** The author asked for the new site to be released as isvara.io, with the old site kept at a second address.
- **What happened.** The connector moved the domain alias in minutes, and the new site answered on isvara.io. Search engines still saw "do not index". The site decides that at build time. It reads the project that owns the domain, and the old project still owned it. The connector has no tool to remove a domain from a project. The command-line tool asks a yes or no question that an agent cannot answer. The author removed the domain in the dashboard. Then the domain was added to the new project and the production build was run again. The new project had no Redis store, so the visitor count would have started from zero. The author ruled that it must continue, and the old store was connected to the new project. The admin key is kept as a hidden value, so nobody can copy it. A new one was made and saved encrypted on the author's laptop. The first pull request for the record failed twice in CI. The roadmap line needs a milestone and a reason. A ticked line needs a mark from QA.
- **The fix.** Each check was met as written. The line in the roadmap stays unticked until QA marks it.
- **Lesson.** Before a domain move, list what the old project holds that the new one lacks: stores, keys and the rule that decides indexing. A hidden value cannot be copied, so plan a new one. Ask the author for the one click an agent cannot make, and say exactly where.

## Day nineteen: one workbook

- **The question.** The author found that the total cost of ownership (TCO) calculator mixed two Excel workbooks and said to use only the attached one. The message was cut off in the middle of a sentence. The coordinator wrote its reading of the missing part beside the ruling, marked as a reading.
- **What happened.** The builder rebuilt the page as a flow of six steps. The drawings compute their figures. The prices come from the three providers' price lists and refresh on the first of each month. QA failed the first build on six rows. Three were real mistakes. A source line had no ID. An old sentence on another page still named the removed file upload. A drawing hid a negative balance. One test accepted two answers, so it could not fail. The roadmap check could not pass until the roadmap line was on the workspace's main branch. The author also edited a note in one repository only. The note must equal its master in another repository, so main went red until the same edit reached the master.
- **The fix.** The line went to main first. The test now checks one exact figure, and QA proved it by breaking the formula. The page says why the first view may not balance. The choices where the page departs from the workbook went into the requirement.
- **Lesson.** Read the one source the author names, and reproduce its figures with its own inputs before changing any default. A test that accepts two answers proves nothing. Search every page for a feature you remove. When a file has a master elsewhere, edit the master.
- **The follow-up.** The author asked for six boxes of one size, a corrected price sentence and no "Takes from" or "Gives" lines. The sentence named 1 TB of disk and a flat 15% for services. The workbook holds 500 GB and 15%, 5% and 5%. The builder left the maths alone and asked. The author kept the workbook, and the sentence now says so.
- **Lesson of the follow-up.** Ask before the author's wording changes a number. The site's page checks read the tutorial text, and the workspace does not run them. Write out each abbreviation at its first use. Keep each sentence short. Read the bill before moving a job. The monthly price refresh took one minute, and the cost sat in the checks run on every push. A check allowance belongs to one route. An instruction to lower it names the route that holds the sentence. A test of equal boxes also measures where the text starts inside each box. QA found a gap of 7 pixels that the box-height test had passed.

## Day twenty: the CPU flows by layer

- **The question.** The author reviewed the VM CPU flow of Agent E2. The author asked for the same layering as for memory. Each of the Guest OS, the VM, the resource pool, the ESXi host and the cluster gets one flow file. A lower layer causes the upper one, so a flow hands off only downward.
- **What happened.** The builder rewrote the VM flow and wrote four new ones. Every check names a catalog row. The metric files of the VCF vCommunity Adapter hold the same numbers as the catalog, so no number is typed in a flow. The last step is the same everywhere: events, logs, then Broadcom KB articles. The first push failed CI twice. The workspace branch had to contain the head of main. The roadmap line had to be on main before the check on the other repository could pass. Then QA found that the merge of main had kept an old copy of a review page, which undid another thread's wording.
- **The retrieval check.** The reading budget is fixed. The new flows are relevant, so they take space from the files at the end of the list. Complete questions fell from 252 to 251 of 291. The main file was never missing. Trimming the flows changed nothing, so QA accepted the loss.
- **Lesson.** When two repositories use one branch name, merge main into both before the first push, and take pages you did not change from main again. After a rewrite, measure retrieval before and after, and name the cause of each lost file. Put the author's review rules in the file that owns them, so the next flow follows them.

## Day twenty-one: second review of the VM CPU flow

- **The question.** The author reviewed the VM CPU flow again. The size check and the NUMA check are two causes, so they become two steps. A VM can be large and still sit within one NUMA node, and then it can still see Ready and Co-stop. Most vMotions are fast. A vMotion is a finding only when it ends with a long downtime or a long stun time after the memory precopy. The author also asked for the VM settings that change performance.
- **What happened.** The builder split the step, reworded the events step, and read the vSphere 9.1 documentation and Performance Best Practices 9.1 for VM settings. Three settings became steps: Latency Sensitivity, CPU affinity, and VMware Tools with the virtual devices. Two knowledge files were new, because the knowledge base held nothing on CPU affinity or on what Tools adds for CPU. Two catalog rows hold the vMotion levels.
- **What rests on one source.** The link from a missing Tools to a higher Overlap is a reading of two documents. Two Broadcom pages on Windows drivers did not load. Each of these is listed in the review notes of the file, so the author can check them.
- **The retrieval check.** The flow grew from about 1,700 to about 2,800 tokens, and a longer file ranks lower. With the answer options, complete questions went from 251 to 252 of 291. With the question stem only, they went from 194 to 193: one question lost the flow file. Trimming the flow by a tenth did not bring it back.
- **Lesson.** Split a step when it names two causes, and keep each new setting to one step with its source. Count the tokens a longer flow adds, and look at the single question that loses a file. Mark each fact that rests only on a search summary, with no page read.

## Day twenty-two: arrows that mean a result

- **The question.** The author saw that an arrow in a flow reads as "it causes", while many arrows only gave an order. The author chose dotted numbers with no limit on their length, and asked for a method that is foolproof.
- **What happened.** Steps that do not depend on each other now share one box. An arrow carries the result that leads somewhere. The 24 flows changed in four batches, and a separate QA thread compared each line of a batch with the old text.
- **What QA found.** Each batch came back at least once. "Go to the next step" had become "is not the cause", which claims more than the reading shows. GitHub drew the boxes in another order than the local drawing did. 30 references in Private Cloud Manager named a flow or a step that no longer exists. Of these, 14 named flows that were gone before this work. The other 16 cited steps of VM slow by their old numbers.
- **The test of the model.** Agent E2 now writes its work on each step before the answer, and code removes it. On 240 made-up flows the right answers rose from 133 to 239. On Agent E2's answer set the mean rose too, but only three of its 14 questions read a flow, and these three did not gain. So no gain is claimed there.
- **A fault in the count.** The ten answers to a question included the three from the first run, and the first report added those three again.
- **A fault in Agent E2.** The code that removed the work also cut a good answer to a user whose own log held the same tag.
- **Lesson.** Before you credit a change with a better score, count the questions that the change can reach. Test the removal of a text with a user who writes that same text.

## Day twenty-three: a problem or its prevention

- **The question.** The author saw that one flow mixed two jobs. Troubleshooting looks for the cause of a problem that exists. A health check looks for what can become a problem. The author asked for two flows for every object.
- **What changed in the design.** The author's words had the health check start with the whole troubleshooting flow. The agent proposed to run only the checks that show a problem, because a healthy VM has no cause to find. The author agreed. The VM is built first, and the author reads it before the other nine objects follow.
- **What QA found.** The words of a question choose the flow, and the first version read too few of them. "Users report the VM is lagging. Is the VM healthy?" got the health check. The fix then read too much: complaint words in the facts of long questions changed the flow of eleven benchmark questions. A comparison of every benchmark question before and after showed it.
- **A check that passed for the wrong reason.** A table is measured at a named commit. A full copy of the repository can read that commit, so the check passed there. GitHub's copy holds only the newest commit, so the check measured the present files and failed.
- **Lesson from the first object.** After a change to how words are read, compare the choice for every known question, old against new. Run a check in the same kind of copy that GitHub uses.
- **What the author saw on reading it.** The health check looked for changes, and it had no step for failed tasks or for logs. The author asked for vCenter tasks, vCenter events and logs on every object, and will add the specific ones later. An automatic check now asks for these steps in every performance health check.
- **What the split showed in the other nine.** Some steps of the slow flows explained no slowness, such as unused port groups. They moved to the health check. QA found three more of them after the builder had looked.
- **Lesson from the other nine.** Let the author read one finished example before the rest are built. The missing steps were then added once, to the rule, and nine flows got them. For each step of a troubleshooting flow, ask which slowness it explains.

## Day twenty-four: a guide for a person

- **The question.** The author was not satisfied with the section of isvara.io on building your own AI. Its goal is to help an expert in any field write down what they know. AI and other people can then use it.
- **How the agent went off track.** The first plans added an intranet, a specification for a coding assistant and other people's AI assistants. The author had mentioned the intranet once, in passing. The author stopped it, because the guide is about a person's knowledge and experience, and connecting systems has no place in it.
- **Replies the agent missed.** The author had answered inside the plan document. The agent looked for answers in the chat only, and asked again.
- **What put it right.** The agent wrote the goal in one paragraph, and the author added two points to it. Each page was then held against that paragraph before any page was written. Nine pages replaced eleven, on the live site and with no redirect, as the author ruled.
- **What two fresh readers found.** Both readers were AI. The first, playing an expert outside information technology, lost the thread between pages and could not carry out the last one. After a rewrite, a second reader, playing an infrastructure engineer, found slow spots only. No check of the wording had shown either problem.
- **What QA found.** The example about cars mixed up the fuel a car burns in total and the fuel for each 100 kilometres. The number of questions the author had answered was wrong, because the agent had counted two files and linked one.
- **A check that stopped early.** The check of page wording read only the first 400 pages. Two pages fewer let it reach a page it had never read, and there it found an old fault. It now reads every page.
- **Lesson.** Write the goal in one paragraph and let the author correct it before you plan the pages. Read the document you sent as well as the chat. A check with a limit must fail when it reaches the limit.
- **What the author saw on the live pages.** Two sentences told the visitor who wrote the guide and for how many years. The author asked for them to go, because visitors care about what's in it for them. A heading counted the pages, a picture repeated the cards under it, and the home page still showed the old three steps.
- **What the lessons lost with the name.** Without the name, a fresh reader could not say what four of the lessons were for. The name had hidden that they told a history. Each one now ends with something the reader can use.
- **Lesson from the review.** Read each sentence as the visitor and ask what they get from it. When a page changes, look for every other page that shows a summary of it.
- **What the author saw next.** The pages were mostly text, and the colours of the boxes meant nothing. The drawing script let every box choose a colour, so two unrelated boxes could share one.
- **What changed.** A box in the script now takes a role: you, AI, or what you write down. The colour and the key come from the role, and a check fails on any other colour. The example moved from text into a second picture on each page.
- **What the third fresh reader found.** The reader, an AI in the part of a baker, asked what grey meant, because the key left it out. The first question of the interview came after the case it was about. Both are corrected.
- **Lesson from the colours.** Give a colour its meaning before the first drawing, and let the script choose the colour from the meaning.

## Day twenty-five: twenty chapters under six steps

- **The question.** The author opened this tutorial on the live site and counted twenty steps. People prefer fewer than seven.
- **What the agent found.** The page of contents numbered its cards 1 to 7 twice, the introduction had nine steps, and a chapter had nine others. None of these numbers matched the numbers of the chapters. Each list had been right when it was written, and nobody had read them side by side.
- **What changed.** Six steps now lead through the tutorial. Each has one short page with two pictures, and the chapters stand under the steps as the detail. The chapters lost their numbers, because a number tells the reader to read them all in order.
- **The colours again.** The lesson of the day before had been applied to one guide only. The pictures of this tutorial still changed the meaning of a colour from one to the next. Both guides now draw from the same four meanings.
- **Lesson.** Count the entries that a new reader sees before you add one. When a lesson comes from one guide, look at the others the same day.

## Day twenty-six: a build that was set aside

- **The question.** The author asked why the agent reads a troubleshooting flow whole. Why not go through its steps in code? Then the author said to build the step-by-step runner.
- **What the agent did first.** It specified the runner. The author set the time limit. Five minutes for a right answer is better than one minute for a wrong one. QA found gaps in that text, four of them about time and progress. The median is not a total. The number of phases is unknown while the first one runs. The example was not a real flow. One caller gives up after 280 seconds. Each was fixed before the build.
- **What the build showed.** The steps came out right, 208 of 208 against 206 of 208 without the runner. The final answer lost detail: 0.86 to 0.89 with it, 0.93 without. Three wordings of the answer step did not close the gap.
- **The author's call.** Park it, and keep it as an outstanding item. The reading interval the author chose for the day it returns is written with it.
- **What the parking cost.** Fifteen files in three repositories still said the runner was coming. Eleven were in the agent repository, two in the website repository and two in the manager repository. QA found them in three rounds. A search of every repository for the words that name the runner, run before the first push, would have found them in one.
- **Two checks that named a renamed flow.** The website repository's check had been red on its main branch since the flow was folded into another. It was fixed in the check itself, which now reads the commit its data was taken from. The manager repository's check named the old flow in four demo links, and its main never had a red run. The fix there was the new name, in a pull request of its own.
- **Lesson.** When you set a build aside, search every repository for the words that said it was coming before you open the pull request. Write the finding, the idea left untested and the condition for reviewing it in the place the author reads open items.

## Day twenty-seven: the flows say what to do

- **The question.** The author wanted each troubleshooting flow short: the steps, and no theory between them. The agent changed them in batches, one pull request each.
- **How each batch was measured.** The agent wrote questions about the lines it was going to remove. A real model answered them before and after the change. A search check counted whether the files each question needs were still found.
- **What the measuring found.** Some answers got worse when a reason was removed. The model had used the reason to decide. The repair was to write the reason as an action. One step now says what to do when paging was found: "Solve the memory first."
- **What the agent got wrong.** A new rule was merged while one batch was in work. The agent opened its pull request without reading the main branch again, and [QA sent it back](https://github.com/e1-rahabok/agent-e2/pull/767#issuecomment-8123207840).
- **A check that failed only on GitHub.** The last batch added a file. A check compares a table of counts with the files, and [it failed on GitHub](https://github.com/e1-rahabok/agent-e2/actions/runs/52131106115/job/161197942945) after it had passed on the agent's machine. The full copy there still held the older commit that the table named. [The fix](https://github.com/e1-rahabok/agent-e2/commit/94f07ae) measured the table again.
- **Lesson.** Before you open a pull request, read the rules that were merged since you started. Run each check in the kind of copy that GitHub uses.

## Day twenty-nine: a phase for the sibling check

- **The question.** The check whether sibling objects have the same problem sat inside the first phase, and a flow reached it only from one step. The author wanted it after the problem is confirmed, as a phase of its own.
- **What the measuring found.** The new step added about a thousand characters to each CPU flow. The reading budget has no slack, so a check of the files each question needs lost files. The first build gave 252 of 291 questions and 997 of 1,044 files, under the floor of 255 and 1,001.
- **The repair.** The group test and the six readings were written once in a shared file. Each flow keeps a short step and links it. The reading plan gives that file once, after the first flow step that names it. One question still needed 425 tokens more, so the author set the budget to 33,000 tokens. The result is 255 of 291 and 1,002 of 1,044.
- **What QA found.** Four stale step numbers in plan text, and a list line at the wrong indent that made the bullets after it nest under it. A test now checks the indent.
- **Lesson.** When a rule adds text to many flows, write the text once and link it. Measure the budget first, and say how many tokens a rule costs before you build it.

## Day thirty: the last thirteen flows

- The same move was made in three batches of the flows that remained: storage and network, memory, and the last six. Each batch had its own pull request.
- The step "Am I alone?" got shorter in every flow, because the shared file holds the reading. A shorter step is not free. A shorter step in a Linux flow made that flow rank first for one question, ahead of the flow that the question needed. Two lines of the old wording restored the order.
- A larger reading window did not help that question. Find the cause before you raise a limit: print the reading order for the failing question with and without the change.
- Old step numbers hide in catalog rows, knowledge files, plans, tests and other repositories. Search every repository for the name of each moved flow next to the word "step", and read each hit.
- Merge in the order of the dependencies. The flow change goes first. Then the pull request that follows its step numbers in the other repository. Then the stacked batch.

## Day thirty-one: NUMA in one place

- **The question.** The author moved the NUMA check from the VM CPU flow to the VM flow, because NUMA covers the CPU and the memory. A new source note came with it.
- **What the review found.** The move left parts behind. The CPU flow still named the removed step, and seven links broke. One of the three commits held no change. A check now fails when a technology flow gets a NUMA step or loses its pointer to the VM flow.
- **What QA found.** The builder cited a Broadcom page for the meaning of some counters. The page names the command and explains another fault. The builder had read only the summary of a search engine, which mixes several pages. The same page held a cause that the flow lacked: memory that is placed on another node when the VM starts.

## Day thirty-two: instructions that the model can carry out

- **The question.** The author read "Find why" in a troubleshooting flow and asked who finds out, where, and what comes out of it. The model reads text and writes text. It opens no system and changes nothing.
- **What was wrong.** Many lines said "read" or "compare" and stopped. Others gave the model an order that only a person can carry out.
- **The repair.** Each line now collects a value, reads it, chooses the next step, advises a named person, or sets a limit on the advice. A check fails on a vague verb and on an order to change something. The author reviewed the first flow before the other nine followed.
- **What QA found.** One step called a setting "not the cause" when it was equal on every host. The corrected text was right, and 9 of 11 answers of the real model still drew the wrong conclusion. The exception stood in the last line of the step. It was moved next to the line it limits, and 8 of 8 answers were right.
- **The last sixteen flows.** Each reading got a line that says when its cause is ruled out. QA found eight such lines that were wrong: another line or file still held the cause open. One said that a host takes no memory when its swap rates are 0, and the balloon was still taking it. The builder then asked the same question of every other line of this kind and found fifteen more.
- **The health checks and decision trees.** The same form went to the last 21 files. The model called a resource pool healthy when nobody had given it a reading. A general line, that a missing value is no finding, did not stop it. A line at the result did: healthy only when every value of the first phase is given and nothing was found. QA also found advice that can cut a network, and the same advice stood in two flows that had passed before.
- **Lesson.** Correct text is half of the work. Ask the real model the question that the step answers, with one value missing.

## Day thirty-three: research from another model

- **The question.** The author brought a research report on virtual NUMA that another AI model had written, to correct the knowledge files.
- **What the builder did.** The report served as a list of places to look. Each claim was read again in the vendor's own documents, and only those pages are cited. The documents contradict themselves on one default value, so the files now state no default and tell the reader what to measure.
- **What QA found.** Two other files still gave the old, incomplete advice, and the model read one of them. The builder had searched for the name of the option and had not read each hit against the new fact.
- **What QA corrected in its own work.** Its test questions carried the page facts of another VM. Some wrong answers came from those facts and not from the files.

## Day thirty-four: a grader that contradicted itself

- **The fault.** An automatic grader failed a right answer, and its own reason said that the answer was right. It wrote the score first and the reason after. The same answer got the wrong mark in about half of its gradings.
- **The correction.** The grader now compares the answer with the key first and writes the score last. It grades three times, and the middle score counts.
- **What three gradings did not settle.** On one question the key did not say where a wrong answer begins, so the gradings split evenly. One line in the key settled it.
- **What the author added.** The author read one marked answer and found a fault that the key did not test. The builder wrote the rule down with the word "together", and the model took it for a sum. The author then said when the two values are added and when not.

## Lessons by chapter

| Chapter | Lesson |
|---|---|
| Map | The agent's first survey is useful because it is wrong in places |
| Interview | Search your own files before asking; state the assumption in each question |
| Requirements | Where the requirements are silent, your knowledge of the user sets the number |
| Seams and owners | When two documents disagree, find the master first |
| Checks | A check written in an afternoon can find a real gap on its first run |
| Slices and sessions | The first pull request of a milestone writes its lines; the roadmap needs a trigger |
| Working with the agent | A convention the agent has read is not one it follows; a script makes it hold |
| Working with the agent | The strongest model at high effort made every mistake in this log |
| Names | A name that needs explaining costs every session |
| Signs of failure | A short question from you brings the agent back to the method |
| Method | A picture of the method on the contents page replaces a second list of chapters |
| First project | A separate reader finds habits a script cannot, such as project stories told in different words |
| Requirements | Open the author's real files before writing their format into a requirement |
| Requirements | Name the unit of specification, and fail the build when a built thing has none |
| Seams and owners | Compare broken links with `main` before and after a move of files |
| Checks | A word the agent's reports use and no chapter explains is a gap in the tutorial |
| Requirements | Check a new requirement ID against `main`: two threads took one number |
| Slices and sessions | When a builder merges the same page first, drop your duplicate lines |
| Slices and sessions | Meet a word budget by tightening, never by dropping a rule |
| Requirements | A topic removed from one course may sit in others: search the course data |
| Slices and sessions | Search every repository for each old label before the first push |
| Requirements | Write the gaps between rows into the requirement, and measure them |
| Slices and sessions | Keep two files in step with a check that fails when either changes |
| Checks | Run the site's text rules on text in the repository that holds it |
| Checks | Run every check of CI before the first push |
| Test plan | Wait until a short page is interactive before a test presses a key |
| Requirements | Before a domain move, list what the old project holds and the new one lacks |
| Slices and sessions | A yes or no prompt stops an agent: name the exact click for the author |
| Requirements | A list rule can empty another caller's list: test every caller |
| Slices and sessions | One repository owns a requirement; others link to it |
| Requirements | A test that accepts two answers cannot fail: assert one exact figure |
| Slices and sessions | Put the roadmap line on main before the pull request that names it |
| Seams and owners | When the author edits a copy, make the same edit in the master |
| Slices and sessions | When the author's sentence disagrees with the workbook, ask before changing the maths |
| Checks | Tutorial text is checked by the site's page checks: define each abbreviation and keep sentences short |
| Slices and sessions | Read the bill before moving a job to another place |
| Slices and sessions | A check allowance belongs to one route: name the route that holds the sentence |
| Requirements | A test of equal boxes also measures where the text starts inside each box |
| Requirements | Asked for pictures over words: cut the text, then draw what is left |
| Requirements | Pairing tables by text: check the row shape before a merge |
| Slices and sessions | After a merge of main, take the pages you did not change from main again |
| Requirements | After a rewrite, measure retrieval before and after and name each lost file |
| Slices and sessions | A pages-only pull request merges after its checks, with no QA pass and no question |
| Slices and sessions | A diagram that code reads lives with the flows, written in Mermaid |
| Requirements | Review a drawing on a live page; open one pull request at the end |
| Checks | Write a ruling the author states in passing the same turn |
| Checks | A new ruling that moves an older step: record both, mark the new place pending |
| Checks | A table measured at a commit moves with the files: re-measure at each new commit |
| Checks | Before copying an older rule, look for a newer ruling on it |
| Requirements | New files crowd out old ones: measure retrieval before the hand-off |
| Trust | Mark each source as read in full or as a summary |
| Requirements | When one fault comes back many times, look for the rule that causes it |
| Requirements | When the author names a fault twice, write a check that fails it |
| Slices and sessions | Two drawings of one subject: ask before merging them |
| Slices and sessions | The author fixes the meaning of a sketch; the look is the designer's job |
| Checks | A pinned copy needs an owner who updates the pin after each change |
| Slices and sessions | A branch with no pull request goes unseen: give each branch a pull request |
| Checks | When a reason holds for all siblings, change them all at once |
| Requirements | After renumbering, check each cited step's name as well as its number |
| Requirements | Check the result in the file the request names, too |
| Requirements | An arrow means the next step: two results that are read together need no arrow |
| Map | A security setting can be a performance cause: read it on both sides, Windows and vSphere |
| Map | Know where a counter starts to measure: it cannot show a delay above that point |
| Map | Check another AI model's list claim by claim, and open every link |
| Map | The examples in a request can be incomplete: search for the missing ones |
| Map | A metric left out of a score can still belong in the flow |
| Map | A counter that only adds up needs two readings: use the difference |
| Map | A reading that shows nothing is no proof: write "no sign of" |
| Requirements | Count the questions that a change can reach before you credit it with a better score |
| Requirements | A repeated run can reuse old answers: read how many are new |
| Requirements | Look at a drawing where the reader sees it: another tool version can differ |
| Checks | When another repository names your steps, a check there finds an old name |
| Requirements | When one reading fits two causes, name the reading that separates them |
| Requirements | A short pause can be the whole complaint: compare it with the sample interval |
| Checks | Run a check in the kind of copy that GitHub uses |
| Requirements | After a routing change, compare old and new on every known question |
| Requirements | Let the author read one finished example before you build the rest |
| Goals and scope | Write the goal in one paragraph, and let the author correct it before you plan |
| Working with the agent | The author may answer inside the document you sent: read it before you ask again |
| Checks | A check with a limit must fail when it reaches the limit |
| Requirements | Let a fresh reader carry out the steps: wording checks miss gaps |
| Working with the agent | Read each sentence as the visitor, and ask what they get from it |
| Seams and owners | When a page changes, update every page that shows a summary of it |
| Seams and owners | Give a colour its meaning before the first drawing, and let the script choose it |
| Method | Count what a new reader sees first: more than six entries need groups |
| Checks | A lesson from one guide applies to the others: look at them the same day |
| Checks | After a move, rerun the retrieval check: a new file can push an old one out |
| Requirements | A figure says if it is a peak or an average, and over what time |
| Checks | Update a table and the commit it names in one change |
| Checks | A test reads a value from its file; a copy goes stale |
| Requirements | After setting a build aside, search every repository for "coming" wording |
| Checks | A renamed flow turns another repository's check red: fix the name in its own pull request |
| Requirements | Let the person state intent with a switch; a rule on the wording only guesses it |
| Requirements | When a removed reason makes an answer worse, write it back as an action |
| Checks | Write questions about the lines you will remove, and ask them before and after |
| Slices and sessions | Read the rules merged since you started before you open the pull request |
| Working with the agent | Read every file a change reaches before you recommend it |
| Working with the agent | When a rule is removed, fix its tutorial chapter and map in the same change |
| Checks | A move of text can shift a retrieval number: run the check before and after |
| Checks | Before deleting a record, list each check that reads it |
| Working with the agent | A check written for one counter: ask if it holds for every counter and object |
| Checks | Keep one list of what is allowed; with two lists, the checker flags allowed lines |
| Working with the agent | Write each handoff to its own file that a replaced chat can list |
| Checks | Write text that many flows share once, and link it |
| Checks | A shorter step can move a search ranking: check each batch |
| Checks | Before you raise a limit, find which file takes the place |
| Working with the agent | Search every repository for the name of a moved flow next to the word step |
| Requirements | When a check moves to another flow, leave a pointer and test for it |
| Trust | A search summary mixes pages: check which page holds each fact |
| Trust | Read the title and purpose of a page before you cite it |
| Checks | When a test fails, read the failing answers first: the grader can be the fault |
| Checks | Test a new rule also on a case where it must not act |
| Requirements | For each instruction, name who acts, what they read and what each result means |
| Checks | Put an exception next to the line it limits; the model passes over the last line |
| Checks | Ask the real model with one value missing, and see if it clears the cause |
| Checks | If an answer lacks a sentence, read the draft: a later step can remove it |
| Checks | Before a line rules out a cause, search for another line that still holds it open |
| Trust | Use another model's research as leads; cite only the source you opened |
| Checks | Check the test question too: facts of another case in it can cause the wrong answer |
| Checks | Put the condition for a good result next to the line that gives the result |
| Checks | When QA finds a wrong line, search all files for the same advice |
| Checks | Ask a grader for the comparison first and the score last |
| Checks | If repeated gradings split, look for the line that the key does not draw |
| Trust | When an expert's rule has two readings, ask which one before you write it |
