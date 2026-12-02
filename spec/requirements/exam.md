# Requirements: the isvara.io exam

The exam for people on isvara.io, roadmap milestone M6 ([ROADMAP.md](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/ROADMAP.md)). It has ten short multiple-choice questions, taken as they are from Agent E2's Level 4 questions, that test depth of understanding. A wrong answer loses marks, and no answer scores 0. The exam is kept in isvara.io; its questions are Agent E2's own (R-EXAM-012) ([SCOPE-10](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), a decision binding several repositories).

Question IDs (Q-) point at your answers in the [interview, round 1](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-1.md). Brief items (GOAL-, SCOPE-, CONSTRAINT- and the rest) are in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md), design choices (DESIGN-) in its [system design](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/system.md). Other IDs are explained in the [glossary](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md). The rest of the site's revamp is in the workspace's [before and after](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/isvara-before-and-after.md).

Two words used below:

- **Exam data file:** the one file in the [isvara](https://github.com/e1-rahabok/isvara) repository that holds the questions, options, reasoning, marks and sources.
- **Export:** the files Agent E2 publishes for isvara.io to build pages from ([contract C4](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/glossary.md#c4)). Each knowledge file in it has a content fingerprint that changes when the file changes.

### R-EXAM-001 The exam has its own page in Practice

Why: the exam is one of the practice features (SCOPE-10), and readers find it beside the others.

Source: SCOPE-10; answer to Q-WS-56; SCOPE-9 (the exam in Practice, beside the quiz and the 2am game).

- Given the Practice page
- When a reader opens isvara.io's Practice entry
- Then it lists the exam beside the 2am game, with a link to `/exam`
- And `/exam` opens the first question with no sign-in

Test scenarios:
- T-EXAM-001a (anywhere, automated by a page test in isvara, to write): open `/practice`; find a link to `/exam` next to the link to `/2am`; follow it; question 1 of 10 is shown.

### R-EXAM-002 Ten questions, each with its options, one or more correct

Why: a fixed, dated set of 10 lets readers compare scores, and Agent E2's Level 4 questions are multiple choice with one to nine correct options out of four to eighteen.

Source: SCOPE-10; answer to Q-WS-56 ("Format is MCQ"); Q-WS-111 (one fixed set of 10, dated, so results compare); the author, 2026-12-02 (the questions are Agent E2's Level 4 questions, short ones: R-EXAM-012); Claude's call: the question keeps the form it has in Agent E2, with the reader ticking every option that applies, because a question reduced to one correct option is a new question.

- Given the exam data file
- When the site is built
- Then the build accepts it only if it holds exactly 10 questions and the date of the set
- And every question has at least 4 options, with at least one marked correct, as in Agent E2's question (the questions there have 4 to 18 options)
- And the exam page shows the date of the set, and tells the reader to tick every option that applies

Test scenarios:
- T-EXAM-002a (anywhere, automated by the exam data check in isvara, to write): a fixture with 9 questions fails the build; a fixture with a question that has no correct option fails; a fixture with a question of 3 options fails; a fixture with a question of 12 options and two correct passes; a fixture without a date fails; the real file passes.

### R-EXAM-003 A wrong answer loses marks and no answer scores 0

Why: the author wants a very hard exam where guessing does not pay (SCOPE-10).

Source: SCOPE-10; answer to Q-WS-56 ("Have a penalty for wrong answer. 0 for no answer"); Q-WS-110 (3 marks for a correct answer, 1 lost for a wrong one); Claude's call: an answer is correct only when the ticked options are exactly the correct options, because partial credit rewards ticking every option, and a question with 4 or more options and at least one correct has at least 15 possible answers, so a random answer averages below 0.

- Given the exam data file sets the mark for a correct answer to 3 and the penalty for a wrong one to 1
- When a reader finishes the exam
- Then a question whose ticked options are exactly its correct options adds the mark, a question with any other ticked options subtracts the penalty, and a question with no option ticked adds 0
- And the result shows the total, the highest possible total, and how many answers were correct, wrong and unanswered
- And the total is shown as it is, also when it is below 0

Test scenarios:
- T-EXAM-003a (anywhere, automated by a unit test of the scoring function, to write): with mark 3 and penalty 1:
  - all 10 exact scores 30;
  - all 10 with one correct option missing score −10;
  - all 10 unanswered score 0;
  - 5 exact, 2 with an extra option ticked and 3 unanswered score 13;
  - a question with all correct options ticked and one extra scores −1.
- T-EXAM-003b (anywhere, automated by a page test, to write): skip all 10 questions and finish; the result shows 0 of 30, with 0 correct, 0 wrong and 10 unanswered.

### R-EXAM-004 A reader may leave any question unanswered

Why: leaving a question blank must be the honest choice when the reader does not know (PRINCIPLE-2).

Source: answer to Q-WS-56 ("0 for no answer"); SCOPE-10.

- Given any question on screen
- When the reader chooses "Skip"
- Then that question is locked as unanswered and its reasoning is shown
- And the reader can go on to the next question

Test scenarios:
- T-EXAM-004a (anywhere, automated by a page test, to write): on question 4, choose Skip; the reasoning appears; no option can be chosen any more; Next opens question 5; the result counts question 4 as unanswered.

### R-EXAM-005 The reasoning is shown after each answer, and the answer is then locked

Why: the exam teaches as well as tests, and a locked answer keeps the score honest once the reasoning is seen.

Source: SCOPE-10; answer to Q-WS-56.

- Given a question on screen
- When the reader confirms an option
- Then the correct option is marked, with why it is correct
- And when the chosen option is wrong, why that option is wrong
- And the reader's choice can no longer be changed

Test scenarios:
- T-EXAM-005a (anywhere, automated by a page test, to write): choose a wrong option on question 2 and confirm; the correct option and both explanations appear; clicking another option changes nothing; the result counts question 2 as wrong.
- T-EXAM-005b (anywhere, automated by a page test, to write): choose the correct option on question 3 and confirm; it is marked correct with its explanation.

### R-EXAM-006 The reasoning links to the knowledge it rests on

Why: the reader must be able to check the reasoning against the knowledge it rests on.

Source: SCOPE-8 ("a cited source opens the knowledge file"); answers to Q-WS-45 and Q-WS-I5.

- Given a question's reasoning on screen
- When the reader follows a source link in it
- Then it opens as R-CONTENT-024 sets: the section of the Book that explains it, and beside it the knowledge file itself, with the note that it is written for an AI model (Q-WS-45)
- And every question lists at least one knowledge file

Test scenarios:
- T-EXAM-006a (anywhere, automated by the exam data check, to write): every knowledge file named by a question exists in the export, and every section of the Book it names exists; a fixture that names a missing file fails the build.
- T-EXAM-006b (anywhere, automated by a page test, to write): after answering question 1, follow its first source link; the section of the Book or the knowledge file it names opens.

### R-EXAM-007 The exam is kept in isvara.io and calls no service

Why: an exam that calls no service costs nothing per reader and cannot fail with the gateway (CONSTRAINT-1).

Source: answer to Q-WS-56 ("Keep the exams at isvara.io"); SCOPE-10; CONSTRAINT-1 (the US$50 a month limit on Vercel AI Gateway); SCOPE-9 (anonymous percentiles, no global board).

- Given the site is built and served
- When a reader takes and finishes the exam
- Then the questions, options, reasoning and marks come only from the exam data file
- And the page calls neither Agent E2 nor Vercel AI Gateway, nor any other service, to show or score the exam
- And on finishing, one anonymous record leaves the browser: the set's date and the total, for the percentile of R-EXAM-014; no answer, name or address goes with it

Test scenarios:
- T-EXAM-007a (anywhere, automated by a page test that records network requests, to write): take the whole exam; the only request made after the page loads is the one record on finishing, and it carries the date and the total and nothing else.
- T-EXAM-007b (anywhere, automated by the exam data check, to write): change one question's text in the data file and build; the new text appears on `/exam`.

### R-EXAM-008 Each question stays aligned with Agent E2's knowledge

Why: a question written from a file that has changed may now be wrong (DESIGN-2).

Source: DESIGN-2 ("isvara.io holds no knowledge of its own"); answers to Q-WS-18 and Q-WS-56.

- Given each question lists the knowledge files it rests on, with each file's content fingerprint from the export at the time the question was checked
- When the site is built with a newer export
- Then the build fails if a listed file has changed or no longer exists, and names the question and the file
- And it passes again only after the question has been checked against the new file and its fingerprints updated
- And the author approves only the questions that changed (Q-WS-112)

Test scenarios:
- T-EXAM-008a (anywhere, automated by the exam data check, to write): with a fixture export where one cited file's fingerprint differs, the build fails and names that question and file.
- T-EXAM-008b (anywhere, automated by the exam data check, to write): with a fixture export where a cited file is missing, the build fails.
- T-EXAM-008c (anywhere, automated by the exam data check, to write): with an export where every cited file is unchanged, the build passes.

### R-EXAM-009 Every answer and its reasoning are supported by the knowledge files

Why: a question whose key is wrong teaches the wrong answer, and the author cannot check every question (CONSTRAINT-8).

Source: SCOPE-6 (free-text answers are graded automatically by a strong model as judge); answer to Q-WS-5; DESIGN-2.

- Given a question, its options, its reasoning and the text of the knowledge files it lists
- When the judge checks it
- Then the judge confirms that the correct option is correct according to the files, and each other option is wrong according to them
- And it confirms that the reasoning makes no claim the files do not support
- And a question the judge rejects is not published

Test scenarios:
- T-EXAM-009a (anywhere, automated by the exam battery with the judge model, to write; needs the gateway key): the 10 published questions all pass.
- T-EXAM-009b (anywhere, automated by the same battery, to write): a fixture question whose marked option contradicts its file is rejected.

### R-EXAM-010 Questions test a mechanism and need no calculation

Why: the exam tests understanding of mechanisms, and arithmetic tests something else.

Source: SCOPE-10 ("test depth of understanding, not calculation").

- Given a question
- When the judge checks it
- Then answering it needs no arithmetic
- And it asks about how something works, or about a reading that misleads, as its knowledge files explain it

Test scenarios:
- T-EXAM-010a (anywhere, automated by the exam battery with the judge model, to write; needs the gateway key): each of the 10 questions is classed as answerable without calculation and as testing a mechanism or a misleading reading; a fixture question that asks for a computed value is rejected.

### R-EXAM-011 Questions and options are short

Why: short questions keep the exam about knowledge, and reading speed out of it.

Source: SCOPE-10 ("10 short, very hard multiple-choice questions"); the author ("pick Level 400 but short, as human can't read long questions"), 2026-12-02; Q-WS-117 in the [interview, round 2](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-2.md); the author, 2026-12-02 ("short ones"); Claude's call: Agent E2's Level 4 questions open with a scenario, and only 7 of its 167 fit 50 words, so the exam's limit is 70 words for the scenario and the question and 25 words for each option, counted as R-E2-036 counts, which 26 of the 167 meet; the quiz allows 100 words, which 71 meet (R-PRACTICE-009). Both counts are before the filter that a question must list a knowledge file, which all 167 do today.

- Given the exam data file
- When the site is built
- Then each question's scenario and question text together are at most 70 words and each option at most 25 words

Test scenarios:
- T-EXAM-011a (anywhere, automated by the exam data check, to write): a fixture question of 71 words fails the build; a fixture option of 26 words fails; the real file passes.

### R-EXAM-012 The exam questions are Agent E2's Level 4 questions

Why: Agent E2 already holds hundreds of reviewed Level 4 questions, and a second set written for the site costs tokens, drifts from the first and is one more thing the author reviews (the author, 2026-12-02).

Source: the author, 2026-12-02 ("pick Level 400 but short, as human can't read long questions"; "Why did you waste time and token to generate 20 questions when Agent E2 has 300?"; the exam and the quiz use the Level 4 questions, short ones); R-E2-036 in agent-e2's [knowledge-export.md](https://github.com/e1-rahabok/agent-e2/blob/main/project/requirements/knowledge-export.md); SCOPE-10; DESIGN-2. The benchmark is an AI benchmark with no prize, so nothing is kept secret and no overlap check is needed (the author, 2026-12-02: "Even if VMware Admin knows the answer, he is only cheating himself. There is no prize here.").

- Given the exam data file and the short Level 4 questions of Agent E2's export
- When the exam check runs
- Then every exam question names the identifier of one Agent E2 question, and its scenario, question, options, correct options and explanation equal that question's text word for word
- And a question written for the site, or an edited copy of one, fails the check and is named
- And an identifier that is not in the export, or whose question is longer than R-EXAM-011 allows, or whose question has an attachment, fails, because the page shows text only and a reader cannot answer a question about a chart or a table that is not on the page (the author, 2026-12-02: short questions a human can read)
- And the 10 questions are the 10 shortest, by the word count of the export, of the questions that meet R-EXAM-011, list a knowledge file and have no attachment; fewer than 10 such questions fails the build and names the count; a question may also be in the quiz

Test scenarios:
- T-EXAM-012a (anywhere, automated by the exam data check, to write): a fixture question with an identifier of the export and one changed word in an option fails and names the question; a fixture with an unknown identifier fails; a fixture with a question that has one attachment fails; a fixture question not in the export, with fresh text, fails; the real file passes.
- T-EXAM-012b (anywhere, automated by the same check, to write): a fixture export of 12 qualifying questions gives the exam exactly the 10 shortest, and a shorter fixture question that has an attachment is not among them; a fixture of 9 qualifying questions fails and names the count 9; a fixture file that holds a question that is not among the 10 shortest fails.

### R-EXAM-013 The exam keeps the site's look

Why: the exam is part of the site, and readers expect one look.

Source: SCOPE-8 ("same look and feel"); answer to Q-WS-44; PRINCIPLE-8 (the exam is built for the desktop).

- Given the dark and the light theme, and a desktop screen
- When `/exam` opens and a question is answered
- Then the page uses the site's design in both themes
- And on a screen 375 pixels wide `/exam` shows the invitation of R-SITE-008

Test scenarios:
- T-EXAM-013a (anywhere, automated by a page test with screenshots, to write): open `/exam` at desktop width in both themes and answer one question; at 375 pixels the invitation shows; the screenshots are kept for review.

### R-EXAM-014 The result shows a percentile and a share card

Why: a percentile and a share card let readers compare and spread the word, without a global board.

Source: [SCOPE-9](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md) (comparing scores as anonymous percentiles and a share card; no global board); Q-WS-115 (superseded by that plan).

- Given at least 20 finished exams of the same dated set
- When a reader finishes the exam
- Then the result says what share of visitors scored lower, for example "you scored higher than 78% of visitors"
- And with fewer than 20 it says that too few have taken this set to compare
- And a share card shows the total, the highest possible total, the set's date and the percentile, as an image a reader can post, with no name unless the reader types one

Test scenarios:
- T-EXAM-014a (anywhere, automated by a unit test of the percentile function, to write): with 100 stored totals, of which 78 are below 13, a total of 13 gives 78%; with 19 stored totals, the result says too few to compare.
- T-EXAM-014b (anywhere, automated by a page test, to write): finish the exam with a stub store; the share card's image holds the total, 30, the date and the percentile, and no name.

### R-EXAM-015 The exam says it is no certification

Why: readers must not mistake isvara.io's exam for Broadcom's or VMware's certification.

Source: Q-WS-116 ("Not a Broadcom or VMware certification").

- Given the exam page and its result
- When either is shown, and on the share card
- Then it says "Not a Broadcom or VMware certification."

Test scenarios:
- T-EXAM-015a (anywhere, automated by a page test, to write): the sentence appears on the first question, on the result and on the share card.

### R-EXAM-016 Progress stays in the reader's browser

Why: a reader who closes the tab must not lose the answers given, and nothing about the reader is stored on a server.

Source: Q-WS-118 (progress kept in the browser, no time limit; the page says that clearing the browser clears it).

- Given a reader who answered 4 questions and closed the page
- When the reader opens `/exam` again in the same browser
- Then the exam continues at question 5, with the 4 answers locked
- And there is no time limit
- And the page says that the progress lives in this browser and goes when its data is cleared

Test scenarios:
- T-EXAM-016a (anywhere, automated by a page test, to write): answer 4 questions, reload; question 5 shows and the 4 answers are locked; clear the site's storage and reload; question 1 shows.

## Questions for round two

The questions on this file, with their decisions, are in the [interview, round 2](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-2.md): Q-WS-109 to Q-WS-118. None is open.
