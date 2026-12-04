# Numbering of the Book

The number of each chapter and section of the Book, taken from the author's Word books, and where the site's numbers differ today. Requirement: R-CONTENT-028 in [content.md](requirements/content.md). The author's words: [round 8](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-8.md#the-chapters-of-the-book).

## The headings file

The outline of the Book, and its numbers, are in one small file, `website/public/book-headings.json`, served at `/book-headings.json` (R-CONTENT-029). It is the authority for heading hierarchy and numbering after the Word books. A thread that touches a heading of the Book reads it before any Word file or PDF. The check of R-CONTENT-028 compares the site with it. Until the build writes it, the outline below is the reference.

## Numbering in the Word book

- Each Word book has the heading styles of Word. In a Part, Heading 1 is the Part, Heading 2 a chapter and Heading 3 a section. The Executive Summary has no Part heading: Heading 1 is a chapter and Heading 2 a section.
- A chapter is numbered by its place among the chapters of its Part, from 1 (the Part's own text says: "the chapter numbers within each part restart at 1"). A section is numbered by its chapter and its place in it, as 1.1, 1.2.
- The author gave the first rule on 2026-12-04: "Performance is Part 1 Chapter 2, not 1.9."
- The Word files were not readable in the cloud session. The outline below is read from the author's five PDF files of the download page, which the author made from the Word files and whose bookmarks are the Word heading styles. The Markdown in `website/book/books/` holds the same headings at the same depths for the four Parts, so the site's text is right and its numbers are wrong. The Executive Summary's one difference is in the list below.
- Part 4 in Word has four chapters: Super Metrics (1), Automation (2), SDDC vs IaaS (3) and Epilogue (4). The site leaves out the first two (R-CONTENT-002) and keeps the numbers of the other two, so a chapter has the same number in the Word book and on the site. The Part's introduction page says what it leaves out.

## The numbers today

The site numbers each page it cuts, by counting pages, so a section that gets a page of its own counts as a chapter. The cause is the page counter in `website/scripts/gen-chapter-index.mjs`: every page after the Part's heading adds 1 to the same counter, whatever its heading level. The panel "The Book, in its own order" lists the pages in one flat list.

Pages of the sidebar today:

**Executive Summary**

- 1 Introduction
- 2 What does “good” look like?
- 3 Service Level Agreements
- 4 Operations Management
- 5 Next Steps

**Part 1, Concepts**

- 1 PART 1
- 1.1 Your Private Cloud
- 1.2 Purpose-Driven Architecture
- 1.3 Service Level Agreement
- 1.4 SP5 Framework
- 1.5 SP5 Framework: Pillars
- 1.6 SP5 Framework: People
- 1.7 SP5 Framework: Process
- 1.8 Performance | Capacity
- 1.9 Performance Management
- 1.10 Capacity Management
- 1.11 Configuration Management
- 1.12 Value Management

**Part 2, Consumption**

- 2 PART 2
- 2.1 Proactive Operations
- 2.2 The Art of Dashboard
- 2.3 Inventory
- 2.4 Performance
- 2.5 Capacity
- 2.6 Configuration
- 2.7 Availability
- 2.8 Role-based Contents
- 2.9 Logs Analysis
- 2.10 Reports

**Part 3, Counters**

- 3 PART 3
- 3.1 The World of Metrics
- 3.2 CPU
- 3.3 Memory
- 3.4 Storage
- 3.5 Network
- 3.6 Consumer Objects
- 3.7 Provider Objects
- 3.8 Performance
- 3.9 Capacity
- 3.10 Other Metrics
- 3.11 esxtop
- 3.12 MS Windows

**Part 4, Miscellaneous**

- 4 PART 4
- 4.1 SDDC vs IaaS
- 4.2 Epilogue


## The numbers to show

One line for each chapter, with its sections.

**Executive Summary**

- **1 Introduction**: 1.1 Do you need this whitepaper?
- **2 What does “good” look like?**
- **3 Service Level Agreements**: 3.1 Anatomy of an SLA; 3.2 Availability SLA; 3.3 Performance SLA
- **4 Operations Management**: 4.1 Performance Management; 4.2 Capacity Management; 4.3 Cost & Price Management
- **5 Next Steps**

**Part 1, Concepts**

- **1 Your Private Cloud**: 1.1 Overview; 1.2 Purpose-Driven Architecture; 1.3 Service Level Agreement; 1.4 SP5 Framework; 1.5 SP5 Framework: Pillars; 1.6 SP5 Framework: People; 1.7 SP5 Framework: Process; 1.8 Performance | Capacity
- **2 Performance Management**: 2.1 A Day in the Life of a Cloud Admin; 2.2 The 3 Realms; 2.3 Key Performance Indicator; 2.4 Baseline Profiling; 2.5 Noisy Neighbor
- **3 Capacity Management**: 3.1 Overview; 3.2 Capacity Model; 3.3 Reclamation; 3.4 Rightsizing; 3.5 Migration
- **4 Configuration Management**: 4.1 Approach; 4.2 Review List
- **5 Value Management**: 5.1 Cost versus Price; 5.2 Cost | Capacity; 5.3 Cost; 5.4 Price; 5.5 Private Cloud | Public Cloud

**Part 2, Consumption**

- **1 Proactive Operations**: 1.1 System Engagement; 1.2 Live Screen; 1.3 Daily Health Check; 1.4 Business Applications; 1.5 Alert
- **2 The Art of Dashboard**: 2.1 Design Consideration; 2.2 Widgets; 2.3 Implementation
- **3 Inventory**: 3.1 Overall Design; 3.2 VM Inventory; 3.3 vSphere Inventory
- **4 Performance**: 4.1 Overall Design; 4.2 IaaS Performance Profiling; 4.3 Guest OS Performance Profiling; 4.4 VM Performance; 4.5 Heavy Hitters VM; 4.6 Compute Performance; 4.7 Storage Performance; 4.8 vSAN Performance; 4.9 Network Performance
- **5 Capacity**: 5.1 Overall Design; 5.2 Compute Capacity; 5.3 Datastore Capacity; 5.4 ­vSAN Capacity; 5.5 VM Capacity; 5.6 Reclamation; 5.7 Rightsizing
- **6 Configuration**: 6.1 Overall Design; 6.2 Resource Management; 6.3 Consumer Dashboards; 6.4 ESXi Configuration; 6.5 Cluster Configuration; 6.6 Network Configuration; 6.7 Storage Configuration
- **7 Availability**: 7.1 VM Availability; 7.2 vSphere Availability
- **8 Role-based Contents**: 8.1 IT Leadership Team; 8.2 Level 1 Team; 8.3 Storage Team; 8.4 Network Team; 8.5 Migration Team
- **9 Logs Analysis**: 9.1 vSphere; 9.2 Aria Operations
- **10 Reports**: 10.1 Report | Dashboard; 10.2 Target Audience; 10.3 Technical Considerations; 10.4 Functional Considerations

**Part 3, Counters**

- **1 The World of Metrics**: 1.1 Metrics Nuances; 1.2 Metric Mastery; 1.3 Modeling
- **2 CPU**: 2.1 Architecture; 2.2 VM; 2.3 ESXi
- **3 Memory**: 3.1 Architecture; 3.2 VM; 3.3 ESXi
- **4 Storage**: 4.1 Architecture; 4.2 VM; 4.3 ESXi
- **5 Network**: 5.1 Architecture; 5.2 VM; 5.3 ESXi
- **6 Consumer Objects**: 6.1 Performance: Guest OS & VM; 6.2 Capacity: Guest OS and VM
- **7 Provider Objects**: 7.1 Overview; 7.2 Performance; 7.3 Capacity; 7.4 Other Metrics; 7.5 esxtop
- **8 MS Windows**: 8.1 Introduction; 8.2 CPU; 8.3 Memory; 8.4 Storage

**Part 4, Miscellaneous**

- **3 SDDC vs IaaS**: 3.1 VM, it is not what you think!; 3.2 SDDC vs HDDC
- **4 Epilogue**: 4.1 Rise of The Private Cloud Architect; 4.2 History of The Books

## Differences per Part

A difference is one row of the sidebar with a wrong number, one entry of the panel at the wrong level, or one heading the converter puts at the wrong depth.

Each line gives the sidebar rows with a wrong number, the panel entries at the wrong level, the headings at the wrong depth, and the total.

- Executive Summary: 0, 0, 1; total 1.
- Part 1, Concepts: 5, 7, 0; total 12.
- Part 2, Consumption: 10, 0, 0; total 10.
- Part 3, Counters: 12, 4, 0; total 16.
- Part 4, Miscellaneous: 2, 0, 0; total 2.
- All Parts: 29, 11, 1; total 41.

- Executive Summary: the heading "Do you need this whitepaper?" is a section of Introduction in the Word book (Heading 2) and sits two levels below it in the Markdown, so counting by `#` marks would make it a subsection of a section that does not exist. A heading more than one level below its parent counts as one level below it.
- Part 1: Your Private Cloud shows 1.1 and is chapter 1; Performance Management 1.9 is chapter 2; Capacity Management 1.10 is chapter 3; Configuration Management 1.11 is chapter 4; Value Management 1.12 is chapter 5. The panel lists Purpose-Driven Architecture, Service Level Agreement, SP5 Framework, SP5 Framework: Pillars, SP5 Framework: People, SP5 Framework: Process and Performance | Capacity beside the chapters. They are sections 1.2 to 1.8 of chapter 1.
- Part 2: every chapter shows 2.k and is chapter k, from Proactive Operations (1) to Reports (10).
- Part 3: The World of Metrics to Provider Objects show 3.1 to 3.7 and are chapters 1 to 7; MS Windows shows 3.12 and is chapter 8. Performance (3.8), Capacity (3.9), Other Metrics (3.10) and esxtop (3.11) are sections 7.2 to 7.5 of Provider Objects, and the panel lists them beside the chapters.
- Part 4: SDDC vs IaaS shows 4.1 and is chapter 3; Epilogue shows 4.2 and is chapter 4.

## Parts 1 and 3, before and after

Part 1, sidebar today: 1 Part 1 introduction; 1.1 Your Private Cloud; 1.2 Purpose-Driven Architecture; 1.3 Service Level Agreement; 1.4 SP5 Framework; 1.5 SP5 Framework: Pillars; 1.6 SP5 Framework: People; 1.7 SP5 Framework: Process; 1.8 Performance | Capacity; 1.9 Performance Management; 1.10 Capacity Management; 1.11 Configuration Management; 1.12 Value Management.

Part 1, after: Part 1 introduction; 1 Your Private Cloud (1.1 Overview, 1.2 Purpose-Driven Architecture, 1.3 Service Level Agreement, 1.4 SP5 Framework, 1.5 SP5 Framework: Pillars, 1.6 SP5 Framework: People, 1.7 SP5 Framework: Process, 1.8 Performance | Capacity); 2 Performance Management (2.1 A Day in the Life of a Cloud Admin, 2.2 The 3 Realms, 2.3 Key Performance Indicator, 2.4 Baseline Profiling, 2.5 Noisy Neighbor); 3 Capacity Management (3.1 Overview, 3.2 Capacity Model, 3.3 Reclamation, 3.4 Rightsizing, 3.5 Migration); 4 Configuration Management (4.1 Approach, 4.2 Review List); 5 Value Management (5.1 Cost versus Price, 5.2 Cost | Capacity, 5.3 Cost, 5.4 Price, 5.5 Private Cloud | Public Cloud).

Part 3, sidebar today: 3 Part 3 introduction; 3.1 The World of Metrics; 3.2 CPU; 3.3 Memory; 3.4 Storage; 3.5 Network; 3.6 Consumer Objects; 3.7 Provider Objects; 3.8 Performance; 3.9 Capacity; 3.10 Other Metrics; 3.11 esxtop; 3.12 MS Windows.

Part 3, after: Part 3 introduction; 1 The World of Metrics (1.1 Metrics Nuances, 1.2 Metric Mastery, 1.3 Modeling); 2 CPU (2.1 Architecture, 2.2 VM, 2.3 ESXi); 3 Memory (3.1 Architecture, 3.2 VM, 3.3 ESXi); 4 Storage (4.1 Architecture, 4.2 VM, 4.3 ESXi); 5 Network (5.1 Architecture, 5.2 VM, 5.3 ESXi); 6 Consumer Objects (6.1 Performance: Guest OS & VM, 6.2 Capacity: Guest OS and VM); 7 Provider Objects (7.1 Overview, 7.2 Performance, 7.3 Capacity, 7.4 Other Metrics, 7.5 esxtop); 8 MS Windows (8.1 Introduction, 8.2 CPU, 8.3 Memory, 8.4 Storage).

## The sidebar and the panel

- The sidebar lists the chapters of the open Part with their numbers. The open chapter lists its sections under it, each with its number, whether the section has a page of its own or sits on the chapter's page. A section that sits on the chapter's page links to its anchor. Page cuts for length (the page splitter's 22,000-word limit) stay, and a page never changes a number.
- The panel "The Book, in its own order" lists each Part's chapters with their numbers and, under each chapter, its sections one level in. It no longer lists a section beside a chapter.
- A page's title line, its trail, the previous and next links and the search results use the same numbers.
- The numbers come from the heading depth in the Markdown, never from a count of pages.
