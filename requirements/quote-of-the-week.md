# Quote of the week: 20-week schedule

The author's 20 quotes for the home page, one for each week after release. Each quote is one of the author's own sentences, copied word for word from the updated Word books, and chosen by Claude. No quote is written by an AI. The rule that changes the quote is R-SITE-013 in [site.md](site.md). The page of detail is R-SITE-012 in the same file.

## Choice of the quotes

- **Source:** only the updated Word books of 2026-11-29: Executive Summary, Part 1, Part 2, Part 3 and Part 4 without its two left-out chapters, Super Metrics and Automation ([book-structure.md](book-structure.md), section Books and files behind this structure). The agent-e2 technical notes were not used: they are technical detail for administrators, and the books held enough sentences for a CIO.
- **First, the author's SP5 corrections** ([design-directions.md](../design/design-directions.md), section The SP5 corrections, from the author). Eight of the eleven have a sentence in the books and take weeks 1 to 8. Their order follows the author's list, the SLA first.
- **Then twelve more sentences** from the books, ordered from the CIO's subjects (the service, the SLA, the leading indicator) to the operator's (utilization, memory, sizing) and the architect's (the VM, the journey).
- **Each quote** is one to three consecutive sentences with a clear meaning alone. The text, including the book's own spelling and grammar, is unchanged. The check `npm run check:quotes` reads each quote from the Book's Markdown (T-SITE-013b).
- **The wrong line** (the field is called Strike) under a quote is Claude's wording of the belief it corrects. A page of detail shows it first, struck through, then the label "Wrong", then the quote (R-SITE-012; the author's ruling of 2026-12-04). The home page shows it first in red with no line through it, then the label "Wrong", then the quote (R-SITE-012; the author's ruling of 2026-12-05). A method has no wrong line. The quote's text is the author's; the wrong line is not, and the page says so.
- **The search text** is a short run of words from the quote. In the Word book, press Ctrl+F and type it to find the sentence.
- **The quiz topic** is a `Topic file:` line and a `Topic:` line, for the quiz of the week (R-PRACTICE-008). The file is the Agent E2 knowledge file that holds the quote's idea; the topic is the first three segments of its path when they are a topic of the pool (R-PRACTICE-002), else `any`. A week with `any` draws its five questions from the whole pool. Only week 16 has a topic of the pool (see Topic of each week); the other weeks are `any`, because their files are in the SP5 framework or the architecture files, which the pool does not draw a topic from.
- **The linked pages** name sections of the Book. The build turns each into a link and fails when a section does not exist (R-CONTENT-024 in [content.md](content.md)).

## Schedule

Week 1 is the first Monday after release. The weekly change happens each Monday at 00:00 Singapore time (R-SITE-013). The week number below is the plan's own; the page address is `/week/<year>-w<week>` with the ISO calendar week.

| Week | Subject | Book part | Search text |
|---|---|---|---|
| 1 | SLA on each paying VM | Part 1 | measured on each paying VM |
| 2 | Alert as the tip of the iceberg | Part 1 | tip of the iceberg |
| 3 | What proactive means | Part 1 | The moment you react, you’re reactive |
| 4 | One dashboard cannot fit all | Part 2 | Each operation is like a fingerprint |
| 5 | Triple See method | Part 3 | 3 types of metrics you need to see |
| 6 | Utilization is not managed | Part 1 | Utilization is not something you manage |
| 7 | Automate last | Part 1 | Do not automate what you cannot operate |
| 8 | The real architect | Part 1 | That’s your real architect |
| 9 | Cloud is how, not where | Executive Summary | Cloud computing is not about where |
| 10 | Complaint-based operations | Executive Summary | complaint-based operations |
| 11 | SLA marks an enterprise cloud | Part 1 | non-enterprise grade Cloud |
| 12 | SLA and class of service | Part 1 | operations-centric, not automation-centric |
| 13 | SLA as a lagging indicator | Executive Summary | The SLA is a lagging indicator |
| 14 | Nines in an SLA | Part 1 | 1 in 20 failure rates |
| 15 | High utilization, no problem | Part 1 | so long as there is no queue or contention |
| 16 | Memory pressure hidden by utilization | Part 2 | If you look at only utilization, you’d think you are safe |
| 17 | Bigger VM, not faster | Part 1 | do not translate into faster performance |
| 18 | Low utilization is waste | Part 2 | marked as gray, not green |
| 19 | VM is not a physical server | Part 4 | VM is not just a physical server virtualized |
| 20 | Culture slows virtualization | Part 4 | look at your organization's structure and culture |

## Topic of each week

The topic of a week follows from a file path, never from a reading of the quote. Each week has a `Topic file:` line, the Agent E2 knowledge file that holds the quote's idea, and a `Topic:` line derived from it.

- **Which file:** the file whose `source.path` names the quote's Book section. Where no file's `source.path` names the section, the file that states the quote's idea, and the line says "by idea". Weeks 4, 9, 13, 16, 18, 19 and 20 are by idea.
- **Which topic:** the first three segments of the file's path (`vsphere/technology/cpu`, `vsphere/technology/memory`, `vsphere/tools/esxtop`) when they are one of the topics the quiz draws from; any other path gives `any`. A path under `sp5-framework/` or `vsphere/architecture/` gives `any`.
- **Today:** week 16 is `vsphere/technology/memory` (balloon, compressed and swapped memory, in `vsphere/technology/memory/concepts/ballooning`, and the same idea in `swap-and-compression` beside it). The other 19 weeks are `any`. No week has CPU or esxtop, so the quiz of those topics comes only through `any` weeks.

## Week by week

Each week has the quote, its source, a search text, the Book paragraphs and figure its page of detail shows, and its linked Book pages.

### Week 1: SLA on each paying VM

- **Quote:** “Correct means the SLA is measured on each paying VM, and not at the infrastructure level.”
- **Source:** Part 1, Your Private Cloud, Overview, Complaint-based Operations, The Litmus Test.
- **Search text:** measured on each paying VM
- **Topic file:** sp5-framework/concepts/iaas-business (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “Our SLA is cluster availability 99.95%.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Overview, Complaint-based Operations, The Litmus Test; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Overview (The Litmus Test); Part 1: Service Level Agreement; Part 1, Performance Management: Key Performance Indicator; Executive Summary: What does “good” look like?.

### Week 2: Alert as the tip of the iceberg

- **Quote:** “The main limitation of alert is bottom-up. It can’t show the complete picture. Alert is the tip of the iceberg.”
- **Source:** Part 1, Your Private Cloud, SP5 Framework: Process, Proactive Operations, Day-to-day Operations.
- **Search text:** tip of the iceberg
- **Topic file:** sp5-framework/concepts/proactive-operations (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “No alert fired, so all is well.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, SP5 Framework: Process, Proactive Operations, Day-to-day Operations; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 2: Proactive Operations (Live Screen, Daily Health Check, Alert); technical note: alert close cycle.

### Week 3: What proactive means

- **Quote:** “Proactive means you’re acting before something happened which forces you to react. The moment you react, you’re reactive. Just because the business is not impacted does not make it proactive.”
- **Source:** Part 1, Your Private Cloud, Purpose-Driven Architecture, Observability, Symptom | Alert | Insight.
- **Search text:** The moment you react, you’re reactive
- **Topic file:** sp5-framework/outputs/alerts-and-insights (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** none (a method, no strike; the mistake it answers: “Monitoring means alerts.”)
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Purpose-Driven Architecture, Observability, Symptom | Alert | Insight; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Purpose-Driven Architecture (Observability); Part 1: SP5 Framework: Process (Proactive Operations); Part 2: Proactive Operations.

### Week 4: One dashboard cannot fit all

- **Quote:** “Each operation is like a fingerprint. While there are commonalities, each customer runs their operations a little differently. Hence it’s not possible to design one dashboard that meet every customer’s operational needs.”
- **Source:** Part 2, The Art of Dashboard, Implementation.
- **Search text:** Each operation is like a fingerprint
- **Topic file:** sp5-framework/outputs/dashboard-design (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “One dashboard for the whole team.”
- **Book paragraphs:** the paragraphs around the quote in Part 2, The Art of Dashboard, Implementation; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 2: The Art of Dashboard; Part 2: Role-based Contents.

### Week 5: Triple See method

- **Quote:** “There are 3 types of metrics you need to see and verify as 1 integrated set, before you make your final conclusion.”
- **Source:** Part 3, The World of Metrics, Metric Mastery, Triple See Method.
- **Search text:** 3 types of metrics you need to see
- **Topic file:** sp5-framework/observability/triple-see-method (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** none (a method, no strike; the mistake it answers: “Start with utilization.”)
- **Book paragraphs:** the paragraphs around the quote in Part 3, The World of Metrics, Metric Mastery, Triple See Method; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 3: The World of Metrics (Metric Mastery); Part 1: Performance | Capacity.

### Week 6: Utilization is not managed

- **Quote:** “Utilization is not something you manage. It is just an input to what you actually care, which is capacity and performance.”
- **Source:** Part 1, Your Private Cloud, Performance | Capacity, Utilization vs Demand.
- **Search text:** Utilization is not something you manage
- **Topic file:** sp5-framework/concepts/performance-vs-capacity (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “Keep utilization at 80%.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Performance | Capacity, Utilization vs Demand; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Performance | Capacity; Part 1, Capacity Management: Capacity Model; Part 3: The World of Metrics.

### Week 7: Automate last

- **Quote:** “Do not automate what you cannot operate. You’re speeding up the problem if your operations is not well governed.”
- **Source:** Part 1, Your Private Cloud, Purpose-Driven Architecture, Automate | Operate.
- **Search text:** Do not automate what you cannot operate
- **Topic file:** sp5-framework/concepts/purpose-driven-architecture (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “Automate first, then operate.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Purpose-Driven Architecture, Automate | Operate; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Purpose-Driven Architecture (Automate | Operate); Part 1: SP5 Framework: Process.

### Week 8: The real architect

- **Quote:** “The owner of the hands on the keyboard figuring out the root cause when there is a massive problem that no one knows why. That’s your real architect. The team who drew the architecture diagrams are not.”
- **Source:** Part 1, Your Private Cloud, Purpose-Driven Architecture, Begin with The End in Mind, VCDX | VCMX.
- **Search text:** That’s your real architect
- **Topic file:** sp5-framework/concepts/purpose-driven-architecture (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “The architect is the team that drew the diagrams.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Purpose-Driven Architecture, Begin with The End in Mind, VCDX | VCMX; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Purpose-Driven Architecture; Part 4, Epilogue: Rise of The Private Cloud Architect.

### Week 9: Cloud is how, not where

- **Quote:** “Cloud computing is not about where you do computing, it’s about how you do computing.”
- **Source:** Executive Summary, Introduction.
- **Search text:** Cloud computing is not about where
- **Topic file:** sp5-framework/concepts/overview (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “A private cloud is virtualisation on our own hardware.”
- **Book paragraphs:** the paragraphs around the quote in Executive Summary, Introduction; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Executive Summary: Introduction; Part 1: Overview.

### Week 10: Complaint-based operations

- **Quote:** “If there are no complaints, there are no problems. We call this “complaint-based operations”.”
- **Source:** Executive Summary, Introduction, Do you need this whitepaper?.
- **Search text:** complaint-based operations
- **Topic file:** sp5-framework/concepts/iaas-business (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** none (no strike; the quote states the mistake, and the detail gives the correction)
- **Book paragraphs:** the paragraphs around the quote in Executive Summary, Introduction, Do you need this whitepaper?; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Overview (Complaint-based Operations, The Litmus Test); Executive Summary: What does “good” look like?.

### Week 11: SLA marks an enterprise cloud

- **Quote:** “The difference between an enterprise grade Cloud and non-enterprise grade Cloud is the SLA.”
- **Source:** Part 1, Your Private Cloud, Service Level Agreement.
- **Search text:** non-enterprise grade Cloud
- **Topic file:** sp5-framework/concepts/sla-metrics (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** none (a method, no strike)
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Service Level Agreement; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Service Level Agreement; Executive Summary: Service Level Agreements.

### Week 12: SLA and class of service

- **Quote:** “The primary components of Private Cloud are SLAs and Class of Service, hence it’s operations-centric, not automation-centric.”
- **Source:** Part 1, Your Private Cloud, Overview, Complaint-based Operations, Common Mistakes.
- **Search text:** operations-centric, not automation-centric
- **Topic file:** sp5-framework/concepts/iaas-business (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “A private cloud is a self-service portal.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Overview, Complaint-based Operations, Common Mistakes; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Overview (Common Mistakes); Part 1: Service Level Agreement (Class of Service).

### Week 13: SLA as a lagging indicator

- **Quote:** “The SLA is a lagging indicator of service quality because it’s a counter of the average over the last month.”
- **Source:** Executive Summary, Service Level Agreements, Anatomy of an SLA, SLA Leading Indicators.
- **Search text:** The SLA is a lagging indicator
- **Topic file:** sp5-framework/concepts/sla-metrics (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “We will see the SLA miss at month end, and then act.”
- **Book paragraphs:** the paragraphs around the quote in Executive Summary, Service Level Agreements, Anatomy of an SLA, SLA Leading Indicators; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Executive Summary: Service Level Agreements; Part 1: Service Level Agreement.

### Week 14: Nines in an SLA

- **Quote:** “SLA is expressed in “nines”, such as 99.93 or 3 nines. It is never expressed in lower number such as 95% as that translates into 1 in 20 failure rates.”
- **Source:** Part 1, Your Private Cloud, Service Level Agreement, Class of Service, Price/Performance.
- **Search text:** 1 in 20 failure rates
- **Topic file:** sp5-framework/concepts/class-of-service (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “A 95% SLA is a high bar.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Service Level Agreement, Class of Service, Price/Performance; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Service Level Agreement; Part 1, Performance Management: Key Performance Indicator.

### Week 15: High utilization, no problem

- **Quote:** “High utilization does not compromise performance, so long as there is no queue or contention.”
- **Source:** Part 1, Your Private Cloud, Performance | Capacity, Contention vs Consumption.
- **Search text:** so long as there is no queue or contention
- **Topic file:** sp5-framework/concepts/performance-vs-capacity (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “High utilization means a performance problem.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Your Private Cloud, Performance | Capacity, Contention vs Consumption; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1: Performance | Capacity; Part 3: The World of Metrics; Part 3, CPU: Architecture.

### Week 16: Memory pressure hidden by utilization

- **Quote:** “Balloon, Compressed, Swapped. Notice they can exist even though utilization is not even 90%, indicating there was high pressure in the past. If you look at only utilization, you’d think you are safe!”
- **Source:** Part 2, Performance, Compute Performance, Per-Cluster Analysis, Memory Metrics.
- **Search text:** If you look at only utilization, you’d think you are safe
- **Topic file:** vsphere/technology/memory/concepts/ballooning (by idea: no file names the section in its source.path)
- **Topic:** vsphere/technology/memory
- **Strike:** “Memory is below 90%, so it is safe.”
- **Book paragraphs:** the paragraphs around the quote in Part 2, Performance, Compute Performance, Per-Cluster Analysis, Memory Metrics; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 2: Performance (Compute Performance); Part 3, Memory: Architecture; technical note: Hypervisor Memory Management.

### Week 17: Bigger VM, not faster

- **Quote:** “More CPU, memory and disk do not translate into faster performance. In fact, it carries additional overhead.”
- **Source:** Part 1, Capacity Management, Rightsizing, Oversized Guest OS, Cost of Oversized.
- **Search text:** do not translate into faster performance
- **Topic file:** sp5-framework/capacity/rightsizing (its source.path names the quote's Book section)
- **Topic:** any
- **Strike:** “A bigger VM is a safer VM.”
- **Book paragraphs:** the paragraphs around the quote in Part 1, Capacity Management, Rightsizing, Oversized Guest OS, Cost of Oversized; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 1, Capacity Management: Rightsizing; Part 3, CPU: Architecture; technical note: VM CPU Sizing Best Practices.

### Week 18: Low utilization is waste

- **Quote:** “The color indicates usage. Low utilization is marked as gray, not green, as it represents waste.”
- **Source:** Part 2, Capacity, Compute Capacity, Overall Analysis.
- **Search text:** marked as gray, not green
- **Topic file:** sp5-framework/outputs/dashboard-colour (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “Low utilization is healthy, so show it green.”
- **Book paragraphs:** the paragraphs around the quote in Part 2, Capacity, Compute Capacity, Overall Analysis; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 2: Capacity; Part 1: Capacity Management.

### Week 19: VM is not a physical server

- **Quote:** “VM is not just a physical server virtualized.”
- **Source:** Part 4, SDDC vs IaaS, VM, it is not what you think!, Virtual Machine vs Physical Machine.
- **Search text:** VM is not just a physical server virtualized
- **Topic file:** vsphere/architecture/vm-vs-guest-os (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “A VM is a physical server in software.”
- **Book paragraphs:** the paragraphs around the quote in Part 4, SDDC vs IaaS, VM, it is not what you think!, Virtual Machine vs Physical Machine; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 4: SDDC vs IaaS (VM, it is not what you think!); Part 3, The World of Metrics: Metrics Nuances.

### Week 20: Culture slows virtualization

- **Quote:** “In fact, if your virtualization journey is not fast enough, look at your organization's structure and culture.”
- **Source:** Part 4, SDDC vs IaaS, VM, it is not what you think!, Journey into the Virtual World.
- **Search text:** look at your organization's structure and culture
- **Topic file:** sp5-framework/concepts/why-a-new-framework (by idea: no file names the section in its source.path)
- **Topic:** any
- **Strike:** “Our virtualization is slow because of technology.”
- **Book paragraphs:** the paragraphs around the quote in Part 4, SDDC vs IaaS, VM, it is not what you think!, Journey into the Virtual World; the range is set when the updated books are converted (M4).
- **Figure:** a figure of the Book in that section, its id set at M4; the infographic is pending, the author's own.
- **Linked Book pages:** Part 4: SDDC vs IaaS (VM, it is not what you think!); Part 4: Epilogue; Part 1: SP5 Framework: People.

## Adding a quote

This file is the one place that holds the quotes. Nothing scans the books for new sentences: a quote exists only when it has an entry here.

1. Find the sentence in the Word book. Copy it word for word, with the book's own spelling and grammar.
2. Add a `### Week N: <subject>` entry in the same shape as the others, with the fields Quote, Source, Search text, Topic file, Topic, Strike, Book paragraphs, Figure and Linked Book pages. Topic file is the knowledge file; Topic follows from it (see Topic of each week). Book paragraphs and Figure only point to the author's text and figures in the Book; no display text is written by Claude (CONSTRAINT-11). The search text is a short run of words from the quote, for Ctrl+F in Word.
3. Add the week's row to the schedule table.
4. Run `npm run check:quotes`. It fails when a quote is not found exactly once in the books, when the search text is not part of the quote, when a field is missing (a week with no Topic line included), when a Topic file is missing or its Topic does not follow from its path, or when the weeks are out of order.
5. A new quote that belongs earlier in the order takes its place, and every later week moves down by one. The last week then moves to the spare quotes.

The check reads `build/website/book/books`, which holds the updated books of 2026-11-29 since the conversion of M4 step 1 (isvara#82). On 2026-12-01 all 20 quotes are found once there. The check is not yet among the checks GitHub runs on every change; it joins them in M6, with the page of detail for each week (T-SITE-013b).

## Spare quotes

Quotes that are not scheduled. A pending quote has no sentence in the books yet. The check does not read this section.

- **Pending: Is it up? Is it fast? Is it safe?** One of the author's SP5 corrections. The knowledge file [health-risk-efficiency](https://github.com/e1-rahabok/agent-e2/blob/main/ai-knowledge/sp5-framework/concepts/health-risk-efficiency.md) holds the idea. The books define health in Part 1, SP5 Framework, Basic Terminology. It needs a sentence in the book.
- **Pending: You walk from where you stand.** One of the author's SP5 corrections. No knowledge file and no book sentence yet.
- **Pending: Performance and Capacity, the Yin and Yang.** One of the author's SP5 corrections. Weeks 6 and 15 cover the idea in the book's words (Part 1, Performance | Capacity). It needs its own sentence.
- “You do not sell hardware nor software; you charge your customers per VM.” Part 4, Epilogue, Rise of The Private Cloud Architect. Search text: you charge your customers per VM
- “We have drawn two vendors for each layer to show the message that hardware does not define the architecture.” Part 4, SDDC vs IaaS, SDDC vs HDDC. Search text: hardware does not define the architecture

A pending item moves into the schedule only after the author has written its sentence in a book and the steps above are done. Claude does not write the sentence.

## Result of the search

- 20 of 20 weeks have a quote.
- Every quote was found in the books exactly as written above, once in its book. Claude checked each one by search, not by reading the whole books.
- Three SP5 corrections have no sentence yet: they are pending spare quotes.
- Not done: reading the whole books for better sentences. The 20 here came from a search of key sentences, so the author may swap any of them for a better one in the author's own review.
