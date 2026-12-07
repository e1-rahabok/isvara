# Structure of the Book

How the Book on isvara.io is organised, for the author's review before any page is made. The Book is the author's Word book, made for the screen: its own text, in its own order ([Q-WS-142](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#q-ws-142-the-book-from-the-word-book)), with the technical notes the author keeps for it. It has two parts: the SP5 framework, read one way, and the technical part, entered from three starts that branch into each other ([the author, 2026-11-29](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#the-books-structure-three-starts-and-the-sp5-framework)). The pages and the reading screens are in [visitor-experience.md](../design/visitor-experience.md); the requirements are R-CONTENT-002 to R-CONTENT-018 and R-CONTENT-025 in [content.md](content.md).

## Books and files behind this structure

- **The books:** the five Word files the author gave on 2026-11-29. Executive Summary was last saved on 2026-07-21, Part 1 Concepts on 2026-11-26, Part 2 Consumption on 2026-11-12, Part 3 Counters on 2026-11-23 and Part 4 Miscellaneous on 2026-10-27.
- **The technical notes:** the ten notes and the spreadsheet of agent-e2's [human-knowledge/notes](https://github.com/e1-rahabok/agent-e2/tree/main/human-knowledge/notes) folder, which the author named on 2026-11-30 ([round 6](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/author-input/interview-round-6.md#the-updated-books-and-the-folder-of-notes)). Each one and its place: section Technical notes below.
- **Left out:** Part 4, Super Metrics and Automation, 2 whole chapters. The downloaded Word book keeps them.
- **The site's own text:** the Markdown in [`build/website/book/books`](../build/website/book/books) was converted from older files of Parts 1 to 4. The structure before 2026-11-30 was mapped from it, and named chapters these books no longer have, such as Terminology in Part 4.
- **The numbers:** a chapter is numbered by its place in its Part and a section by its chapter, as the Word books number them (the author, 2026-12-04, "Performance is Part 1 Chapter 2, not 1.9"). The outline of every Part and the differences from the site's numbers today are in [book-numbering.md](book-numbering.md) (R-CONTENT-028).
- **Where the Book is built:** on the parallel site alone. The live isvara.io keeps the edition it shows until the switch-over (the author, 2026-11-30). The five Word files are converted in this repository, and the new edition's Word, PDF and archive files replace the old at their names in the one store, with its figures beside the old under `next/` (R-DEPLOY-005 in [deployment.md](deployment.md)).

## Steps of review

1. The author reviews this structure: the two parts, the map of every section, the place of each technical note, the gaps and the CPU course below. Nothing is generated before that review.
2. The CPU course is generated first, on the parallel site, and the others follow; the author reads them all once, side by side, when the parallel site is up (R-CONTENT-018).
3. Each other course follows the same two steps: its outline here, then its pages.

## Two parts

- **The SP5 framework:** strategy, the SLA, the framework's pillars, people and process, and value. It is read one way, in the order below. It is the frame the technical part works inside, and the technical pages link back to it where they rely on it, for example a performance page to the SLA section.
- **The technical part:** what happens to an object's CPU, memory, storage and network, and how each is operated. It is a grid of three paths, entered from any of them.
- **Read first and the tools:** two chapters every technical route relies on, and the chapters on VCF Operations' own tools, each read in its order beside the grid.
- **Technical notes:** each note goes deeper on one section of the Book. A note is linked from that section, sits at the same points of the grid, and is read in the courses that use the section.

## The SP5 framework, in order

1. Executive Summary: Introduction; What does “good” look like?; Service Level Agreements; Operations Management; Next Steps.
2. Part 1, Your Private Cloud: Overview; Purpose-Driven Architecture; Service Level Agreement; SP5 Framework; SP5 Framework: Pillars; SP5 Framework: People; SP5 Framework: Process. Its last section, Performance | Capacity, sits on the grid.
3. Part 1, Value Management: Cost versus Price; Cost | Capacity; Cost; Price; Private Cloud | Public Cloud.
4. Part 2, Proactive Operations: System Engagement; Live Screen; Daily Health Check; Business Applications; Alert, with the technical note on the alert close cycle. Alert's sections on one technology, CPU Alerts to Network Alerts, also sit on the grid.
5. Part 2, Role-based Contents: IT Leadership Team; Level 1 Team; Storage Team; Network Team; Migration Team.
6. Part 4, SDDC vs IaaS: SDDC vs HDDC (Disaster Recovery; Compute, Storage and Network Function; People & Process).
7. Part 4, Epilogue: Rise of The Private Cloud Architect; History of The Books.

- Health, Observability and the basic terms, which the older files held in a Terminology chapter, are now sections of Part 1: SP5 Framework (Basic Terminology, Health) and Purpose-Driven Architecture (Observability).

## Read first, and the tools

- **Read first, before any route of the grid:** Part 3, The World of Metrics (Metrics Nuances, Metric Mastery, Modeling); Part 4, SDDC vs IaaS: VM, it is not what you think!
- **The tools, in order:** Part 2, The Art of Dashboard; Part 2, Reports; Part 2, Logs Analysis; Part 3, Provider Objects, esxtop: Overview. Their sections on one resource, such as esxtop: CPU, also sit on the grid.

## The grid

Three paths, each a start:

| Path | Topics |
|---|---|
| Object | Guest OS · VM · ESXi · cluster · datastore |
| Technology | CPU · memory · storage · network |
| Operations | performance · capacity · availability · configuration |

- A start branches to the other two paths, and each of those to the last: VM, then CPU, then performance; or performance, then VM, then CPU. Six routes lead to the same pages.
- Each level holds the Book's own sections and the technical notes placed with them. One topic alone: how it works, or how it is run. Two topics: an object's counters, or one operation on one object or resource. Three topics: one operation on one resource of one object.
- The products fold into the objects: Windows and Linux are the Guest OS, vSphere is the VM, ESXi and cluster, vSAN is the datastore, NSX is the network. Security and value have no point on the grid: the Book treats them for the whole cloud, in the framework.
- A point the Book does not cover is not shown. The lists below hold every point the Book covers. Claude mapped them from the headings and the opening words of each section; the text may cover more points than its headings name, and the review checks that.
- The Book's chapters follow the grid. In Part 3, CPU, Memory, Storage and Network are the technologies, each with its Architecture, then its VM and ESXi counters; Consumer Objects is the Guest OS and the VM; Provider Objects is the ESXi host and the cluster; MS Windows is the Guest OS. Parts 1 and 2 have one chapter per operation.

### One topic

- **Guest OS:** Part 3, MS Windows: Introduction.
- **VM:** Part 4, SDDC vs IaaS: VM, it is not what you think!; Part 3, The World of Metrics, Metrics Nuances: Virtualization Impact.
- **ESXi:** no section of its own. The topic opens its two-topic points.
- **Cluster:** Part 3, Provider Objects, Overview: vSphere Cluster, Imbalance, Inter-Host Imbalance.
- **Datastore:** Part 3, Storage, Architecture: Datastore Layer.
- **CPU:** Part 3, CPU: Architecture. Technical note: vSphere NUMA Architecture and Sizing Guide.
- **Memory:** Part 3, Memory: Architecture. Technical note: Hypervisor Memory Management & SLAT Mechanics.
- **Storage:** Part 3, Storage: Architecture.
- **Network:** Part 3, Network: Architecture (Unique Characteristics, Network Observability).
- **Performance:** Part 1, Your Private Cloud: Performance | Capacity; Part 1, Performance Management: A Day in the Life of a Cloud Admin, The 3 Realms, Key Performance Indicator, Baseline Profiling; Part 2, Performance: Overall Design. From the framework: Part 1, SP5 Framework: Pillars, Performance.
- **Capacity:** Part 1, Your Private Cloud: Performance | Capacity; Part 1, Capacity Management: Overview, Capacity Model, Migration; Part 2, Capacity: Overall Design. From the framework: Part 1, SP5 Framework: Pillars, Capacity. Technical note: VCF Operations 9.1.1 Capacity Engine Technical Manual. Download: the Capacity Planning Stage spreadsheet.
- **Availability:** Part 2, Availability; Part 3, Provider Objects, Other Metrics: Availability. From the framework: Part 1, SP5 Framework: Pillars, Availability.
- **Configuration:** Part 1, Configuration Management: Approach, Review List; Part 2, Configuration: Overall Design, Consumer Dashboards; Part 2, Inventory: Overall Design.

### Two topics

- **Guest OS · CPU:** Part 3, MS Windows, CPU: Thread State, Run Queue, Context Switch, DPC Time, Runaway Process, Usage | Utilization | Time; Part 3, CPU, Architecture: Guest OS vs VM.
- **Guest OS · memory:** Part 3, MS Windows, Memory: In Use to Needed Memory; Part 3, Memory, Architecture: Guest OS vs VM.
- **Guest OS · storage:** Part 3, MS Windows, Storage: Disk Queue. Technical notes: Windows Storage I/O Subsystem Architecture; Linux Storage I/O Subsystem Architecture.
- **Guest OS · performance:** Part 3, Consumer Objects, Performance: Guest OS & VM, Approach (Guest OS Performance (%)); Part 2, Performance: Guest OS Performance Profiling.
- **Guest OS · capacity:** Part 3, Consumer Objects, Capacity: Guest OS and VM, Guest OS Sizing; Part 1, Capacity Management, Rightsizing: VM Footprint | Guest OS Sizing, Oversized Guest OS.
- **Guest OS · configuration:** Part 1, Configuration Management, Review List: Consumer Objects, Guest OS.
- **VM · CPU:** Part 3, CPU, VM: Contention Metrics, Wait Metrics, Consumption Metrics, Quiz!; Part 3, CPU, Architecture: State of a VM vCPU.
- **VM · memory:** Part 3, Memory, VM: Overview, “Contention” Metrics, Consumption Metrics, Quiz! Technical note: VMware ESXi Memory Architecture — Ballooning and Limits.
- **VM · storage:** Part 3, Storage, Architecture: VM Layer; Part 3, Storage, VM: Overview, Performance Metrics, Capacity Metrics.
- **VM · network:** Part 3, Network, VM: Overview, Contention Metrics, Consumption Metrics.
- **VM · performance:** Part 3, Consumer Objects, Performance: Guest OS & VM (Approach, vMotion, Latency Sensitivity); Part 2, Performance: VM Performance, Heavy Hitters VM; Part 1, Performance Management: Noisy Neighbor.
- **VM · capacity:** Part 3, Consumer Objects, Capacity: Guest OS and VM (Benefits, VM Footprint); Part 2, Capacity: VM Capacity, Reclamation, Rightsizing; Part 1, Capacity Management: Reclamation, Rightsizing.
- **VM · availability:** Part 2, Availability: VM Availability.
- **VM · configuration:** Part 2, Inventory: VM Inventory; Part 1, Configuration Management, Review List: Consumer Objects, VM; Part 2, Configuration: Consumer Dashboards.
- **ESXi · CPU:** Part 3, CPU, ESXi: Consumption Metrics, Wait Metric, Contention Metrics; Part 3, CPU, Architecture: ESXi ≠ VM + Kernel; Part 3, Provider Objects, esxtop: CPU.
- **ESXi · memory:** Part 3, Memory, ESXi: Overview, “Contention” Metrics, Consumption Metrics; Part 3, Provider Objects, esxtop: Memory. Technical note: ESXi 9.1 Memory State & Reclamation.
- **ESXi · storage:** Part 3, Storage, Architecture: ESXi Layer; Part 3, Storage, ESXi: Disk or Device, Storage Adapter & Path; Part 3, Provider Objects, esxtop: Storage. Technical note: VMware ESXi Storage Subsystem Architecture.
- **ESXi · network:** Part 3, Network, ESXi: Contention Metrics, Consumption Metrics; Part 3, Provider Objects, esxtop: Network.
- **ESXi · performance:** Part 2, Performance, Compute Performance: ESXi Analysis.
- **ESXi · capacity:** Part 3, Provider Objects, Capacity: Hypervisor; Part 2, Capacity, Compute Capacity: ESXi Analysis.
- **ESXi · availability:** Part 3, Provider Objects, Other Metrics, Availability: ESXi Operational Availability (%).
- **ESXi · configuration:** Part 2, Configuration: ESXi Configuration; Part 2, Inventory: vSphere Inventory; Part 1, Configuration Management, Review List: Compute, ESXi.
- **Cluster · performance:** Part 3, Provider Objects, Performance: Contention vs Consumption, Cluster Performance (%), Service Level Metrics; Part 3, Provider Objects, Other Metrics: Cluster Consumption (%), Cluster Risk (%); Part 2, Performance: IaaS Performance Profiling, Compute Performance.
- **Cluster · capacity:** Part 3, Provider Objects, Capacity: Key Metrics, Implementation, Cluster Capacity; Part 2, Capacity: Compute Capacity; Part 1, Capacity Management: Capacity Model. Technical note: VCF Operations 9.1.1 Capacity Engine Technical Manual.
- **Cluster · availability:** Part 2, Availability: vSphere Availability; Part 3, Provider Objects, Other Metrics, Availability: Cluster Operational Availability (%).
- **Cluster · configuration:** Part 2, Configuration: Cluster Configuration; Part 1, Configuration Management, Review List: Resource Management; Compute, Cluster.
- **Datastore · storage:** Part 3, Storage, Architecture: Datastore Layer; Part 3, Storage, ESXi: Datastore.
- **Datastore · performance:** Part 2, Performance: Storage Performance, vSAN Performance.
- **Datastore · capacity:** Part 2, Capacity: Datastore Capacity, vSAN Capacity.
- **Datastore · configuration:** Part 2, Configuration: Storage Configuration; Part 1, Configuration Management, Review List: Storage.
- **CPU · performance:** Part 1, Performance Management, Noisy Neighbor: CPU; Part 2, Proactive Operations, Alert: CPU Alerts.
- **Memory · performance:** Part 1, Performance Management, Noisy Neighbor: Memory; Part 2, Proactive Operations, Alert: Memory Alerts.
- **Storage · performance:** Part 1, Performance Management, Noisy Neighbor: Disk; Part 2, Proactive Operations, Alert: Storage Alerts.
- **Network · performance:** Part 2, Performance: Network Performance; Part 1, Performance Management, Noisy Neighbor: Network; Part 2, Proactive Operations, Alert: Network Alerts.
- **Network · configuration:** Part 2, Configuration: Network Configuration; Part 1, Configuration Management, Review List: Network.

### Three topics

- **Guest OS · CPU · capacity:** Part 3, Consumer Objects, Capacity, Guest OS Sizing: CPU Sizing. Technical note: VM CPU Sizing Best Practices.
- **Guest OS · memory · capacity:** Part 3, Consumer Objects, Capacity, Guest OS Sizing: Memory Sizing.
- **VM · CPU · capacity:** Part 3, Consumer Objects, Capacity, VM Footprint: CPU Sizing. Technical notes: VM CPU Sizing Best Practices; vSphere NUMA Architecture and Sizing Guide.
- **VM · memory · capacity:** Part 3, Consumer Objects, Capacity, VM Footprint: Memory Sizing.
- **VM · CPU · performance:** Part 3, Consumer Objects, Performance, Latency Sensitivity: CPU Impact.
- **VM · memory · performance:** Part 3, Consumer Objects, Performance, Latency Sensitivity: Memory Impact.
- **Cluster · CPU · capacity:** Part 3, Provider Objects, Capacity: CPU.
- **Cluster · memory · capacity:** Part 3, Provider Objects, Capacity: Memory.
- **Cluster · storage · capacity:** Part 3, Provider Objects, Capacity: Storage.
- **Cluster · memory · performance:** Part 3, Provider Objects, Performance, Contention vs Consumption: Example for Memory.

- The three-topic points are few. Most of the Book speaks to two topics at once, and a section on one VM's CPU contention serves every operation that reads it. A route's third level shows the two-topic sections that hold the point when the Book has no section of its own for it.

## Technical notes

The notes of agent-e2's [human-knowledge/notes](https://github.com/e1-rahabok/agent-e2/tree/main/human-knowledge/notes) folder that join the Book. The author named the folder and left the choice of files to Claude ("as you deem necessary", 2026-11-30). All ten notes join: each goes deeper than one section of the Book, or covers a point the Book leaves open. A note is shown as written, with its diagrams and formulas drawn, at its own address (R-CONTENT-025).

- **vSphere NUMA Architecture and Sizing Guide**
  - Deepens: Part 3, CPU, Architecture, CPU vs vCPU: NUMA, which is two paragraphs in the Book.
  - Grid: CPU; VM · CPU · capacity. Course: CPU, lessons 1 and 4.
- **VM CPU Sizing Best Practices**
  - Deepens: Part 3, Consumer Objects, Capacity, Guest OS Sizing: CPU Sizing; Part 1, Capacity Management: Rightsizing.
  - Grid: Guest OS · CPU · capacity; VM · CPU · capacity. Course: CPU, lesson 4.
- **Hypervisor Memory Management & SLAT Mechanics**
  - Deepens: Part 3, Memory, Architecture: The 4 Layers; Part 3, Memory, VM, Consumption Metrics: Consumed.
  - Grid: memory. Course: memory, lesson 1.
- **VMware ESXi Memory Architecture — Ballooning and Limits**
  - Deepens: Part 3, Memory, VM, “Contention” Metrics: Balloon, Limit.
  - Grid: VM · memory. Course: memory, lesson 2.
- **ESXi 9.1 Memory State & Reclamation**
  - Deepens: Part 3, Memory, ESXi: “Contention” Metrics.
  - Grid: ESXi · memory. Course: memory, lesson 2.
- **VMware ESXi Storage Subsystem Architecture**
  - Deepens: Part 3, Storage, Architecture: ESXi Layer; Part 3, Storage, ESXi: Disk or Device; Part 3, Provider Objects, esxtop: Storage.
  - Grid: ESXi · storage. Course: storage, lessons 1 and 2.
- **Windows Storage I/O Subsystem Architecture**
  - Deepens: Part 3, MS Windows, Storage: Disk Queue.
  - Grid: Guest OS · storage. Course: storage, lessons 1 and 2.
- **Linux Storage I/O Subsystem Architecture**
  - Deepens: no section. The Book has no chapter on Linux yet, and this note is its only text on Linux.
  - Grid: Guest OS · storage. Course: storage, lessons 1 and 2.
- **VCF Operations 9.1.1 Capacity Engine Technical Manual**
  - Deepens: Part 3, Provider Objects, Capacity, Key Metrics: Projected Metrics; Part 1, Capacity Management: Capacity Model.
  - Grid: capacity; cluster · capacity.
- **Alert Close Cycle Design: Architectural Best Practices**
  - Deepens: Part 2, Proactive Operations, Alert: Alerts Planning.
  - Read with the framework, at Proactive Operations.
- **Capacity Planning Stage (spreadsheet)**
  - A download, linked from Part 1, Capacity Management, Overview, Stages: The Planning Stage, and from Capacity Model, 4 Dimensions of Capacity: Planning Phase. A spreadsheet is not a page.
- **Not a note:** the folder's README describes agent-e2's sources folder, and is not shown.
- **The three notes on the disk queue** follow one request from the application to the disk, on Windows, on Linux and on ESXi. They are also the text behind the first infographic, the I/O path (R-CONTENT-014).
- **Not checked yet:** whether each number in a note equals the Book's and Agent E2's. A spot check found no difference. The weekly refresh lists every difference for the author (R-CONTENT-004).

## Gaps

What the books and the notes do not cover. Each stays shown as a gap, with "Know this area? Write to us"; no text is written by AI to fill it (CONSTRAINT-11 in the workspace's [brief](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/brief.md)).

- **Linux as a Guest OS:** Part 3's contents mark it a future chapter. Only the note on the Linux disk queue covers it; Linux CPU and memory have no text.
- **vSAN and NSX counters:** Part 3 has none, and the Book asks for collaborators on them. vSAN has dashboards in Part 2 and one section of esxtop.
- **Troubleshooting:** no walk-through from a symptom to its cause for any resource. The Book gives the method only: Part 1, SP5 Framework, Basic Terminology: Monitor | Troubleshoot; Part 3, The World of Metrics, Collection Interval: Performance Troubleshooting; Part 3, Provider Objects, Cluster Performance (%): Troubleshooting. Agent E2's knowledge holds walk-throughs, written for a model, and is not a source of the Book.
- **Network capacity:** no section. Part 2 says the nature of the network makes its capacity model largely a non-issue.
- **Network and datastore availability:** no section.
- **Check yourself:** the Book has a quiz for CPU and for memory, and none for storage and network.
- **Chapters the author removed from the books:** Availability Management, Compliance Management and Kubernetes, among others listed in Part 1's front pages. Compliance and security appear only in the framework's pillars and in the configuration review list.
- **Headings with no text yet:** Part 3, Storage, Storage Layers: IP Storage Observability; Part 3, Provider Objects, Capacity, Memory: Memory Tiering; Part 2, Configuration: Resource Management, marked draft by the author. Two sections are short: Part 3, Provider Objects, Capacity: Storage, and Implementation.

## The Book in its own order

The contents as the Word book holds them today. A chapter is one page of the site, with its sections on it. A chapter too long for one page is cut at its sections, as the site does today: Part 1's Your Private Cloud becomes one page per section.

- **Executive Summary:** Introduction; What does “good” look like?; Service Level Agreements; Operations Management; Next Steps.
- **Part 1 Concepts:** the front pages (Foreword; The Big Picture; What this book is; How To Use This Book; Table of Contents; Assumptions; Removed Chapters); Your Private Cloud; Performance Management; Capacity Management; Configuration Management; Value Management.
- **Part 2 Consumption:** Proactive Operations; The Art of Dashboard; Inventory; Performance; Capacity; Configuration; Availability; Role-based Contents; Logs Analysis; Reports.
- **Part 3 Counters:** The World of Metrics; CPU; Memory; Storage; Network; Consumer Objects; Provider Objects; MS Windows.
- **Part 4 Miscellaneous:** SDDC vs IaaS; Epilogue.
- **Technical notes:** on CPU, the NUMA guide and VM CPU sizing; on memory, hypervisor memory management, ballooning and limits, and memory state and reclamation; on storage, the three notes on the disk queue; on capacity, the capacity engine; on alerts, the alert close cycle.

- This edition renamed or moved chapters that have a page on isvara.io today: Cost & Price Management is now Value Management; Part 3's chapters after Network are now Consumer Objects, Provider Objects and MS Windows; Terminology is gone from Part 4. Each old address leads to the new place (R-CONTENT-015).

## Text the site shows as written

The Book's text is shown unchanged (R-CONTENT-003). These lines speak of the Word file or are the author's notes to himself, and only the author can change them, in the Word book.

- **Part 1, front pages, Part 4:** names Terminology as chapter 4, which Part 4 no longer has, and Super Metrics and Automation, which the site leaves out.
- **Part 1, front pages, How To Use This Book:** explains the navigation pane of Microsoft Word.
- **Part 2, opening table:** the row Performance reads "Dashboards for inventory management".
- **Part 4, opening table:** lists Super Metrics and Automation. The site shows the two rows without a link.
- **Part 1, Configuration Management, Review List, Resource Management:** a note that starts "[e1: the above image contains a mistake".
- **Part 2, Configuration, Resource Management:** holds only "[e1: this section is draft]".
- **Part 3, opening table:** Linux, "[future chapter]".
- **Part 2, Proactive Operations, Business Applications: The Crown Jewel:** a figure and no text.

## Shape of a course

A course is one route of the grid walked in a teaching order: one topic, then each point it branches to. It reuses the Book's own pages and sections, and the technical notes, in a new order; the text is the author's, unchanged.

- **Lessons, in this order:** how it works, how it is measured, how its performance is managed, how its capacity is managed, when it goes wrong, then check yourself. The four lenses of the [knowledge model](https://github.com/e1-rahabok/private-cloud-workspace/blob/main/spec/design/knowledge-model.md) give the order of the first five lessons, with the lens of management taken as performance and capacity; the last lesson, check yourself, closes the course.
- **Each lesson shows:** what the reader will be able to do after it; what to read first; the Book's sections it opens, in order; the technical notes that go deeper; and "Next lesson".
- **New text:** only the lesson titles and the line "what you will be able to do", drafted by Claude and shown once the author has accepted them (CONSTRAINT-11). Everything else is the Book and its notes.
- **A gap:** a lesson the Book does not cover says so, with "Know this area? Write to us".
- **One page, several courses:** a section of the Book can sit in more than one course; it has one address, and each course links to it.

## Course: CPU

The World of Metrics (Metrics Nuances, Metric Mastery, Modeling) is common to every technology and belongs to no course: it is read first, once, from `/learn` (the author, 2026-12-07).

Mapped from the Book's headings and the opening words of each section. Claude has not yet checked each section's full text against its lesson; the review does that.

1. **How CPU works in a virtual world**
   - You will be able to: tell the Guest OS's CPU from the VM's and from the ESXi host's, and name the states a vCPU can be in.
   - The Book: Part 3, CPU, Architecture: Guest OS vs VM; ESXi ≠ VM + Kernel; CPU vs vCPU; vCPU 0; State of a VM vCPU; 2 Metrics Not 1; Frequency | Efficiency | Efficacy.
   - Technical note: vSphere NUMA Architecture and Sizing Guide.
2. **How CPU is measured, at each layer**
   - You will be able to: read the contention, wait and consumption counters of a VM and a host, and explain why a weekly chart hides a spike.
   - The Book, VM: Part 3, CPU, VM: Contention Metrics, Wait Metrics, Consumption Metrics.
   - The Book, ESXi: Part 3, CPU, ESXi: Consumption Metrics, Wait Metric, Contention Metrics.
   - The Book, Guest OS: Part 3, MS Windows, CPU: Thread State, Run Queue, Context Switch, DPC Time, Runaway Process, Usage | Utilization | Time.
   - The Book, the command line: Part 3, Provider Objects, esxtop: CPU.
3. **How CPU performance is managed**
   - You will be able to: set a CPU contention promise per class of service, and score a VM and a cluster against it.
   - Read first: Part 1, Your Private Cloud: Service Level Agreement.
   - The Book: Part 1, Your Private Cloud, Performance | Capacity: Contention vs Consumption; Part 1, Performance Management, Noisy Neighbor: CPU; Part 3, Consumer Objects, Performance: Guest OS & VM; Part 3, Provider Objects, Performance: Contention vs Consumption, Cluster Performance (%), Service Level Metrics; Part 2, Performance: VM Performance, Compute Performance; Part 2, Proactive Operations, Alert: CPU Alerts.
4. **How CPU capacity is managed**
   - You will be able to: rightsize a VM and size a cluster's CPU.
   - The Book: Part 1, Capacity Management: Rightsizing; Migration, Infrastructure Sizing; Part 3, Consumer Objects, Capacity: Guest OS Sizing, CPU Sizing; VM Footprint, CPU Sizing; Part 3, Provider Objects, Capacity: CPU; Part 2, Capacity: Rightsizing.
   - Technical notes: VM CPU Sizing Best Practices; vSphere NUMA Architecture and Sizing Guide.
5. **When CPU goes wrong**
   - You will be able to: follow a slow VM's CPU problem from the Guest OS down to the host and the cluster.
   - The Book: Part 3, The World of Metrics, Collection Interval: Performance Troubleshooting; Part 3, Provider Objects, Performance, Cluster Performance (%): Troubleshooting; Part 3, Provider Objects, Overview: Imbalance, Inter-Host Imbalance; Part 3, MS Windows, CPU: Runaway Process.
   - **Gap:** the Book has no CPU troubleshooting walk-through from symptom to cause.
6. **Check yourself**
   - The Book's own quizzes: Part 3, CPU, VM: Quiz!; Part 3, CPU, ESXi, Consumption Metrics: Quiz: 50% or 75% or 100%?
   - Then a practice round on CPU (R-PRACTICE-001).

## Courses to follow

Memory, Storage and Network from the Technology start; then the courses from the Object start (Guest OS, VM, ESXi, cluster, datastore) and from the Operations start (performance, capacity, availability, configuration). Each is outlined here for review before its pages. The SP5 framework is not a course: it is read in its order.

What each technology's course can draw on, by lesson:

| Lesson | Memory | Storage | Network |
|---|---|---|---|
| How it works | Book, and one note | Book, and three notes | Book |
| How it is measured | Book, and two notes | Book, and three notes | Book |
| How performance is managed | Book | Book | Book |
| How capacity is managed | Book; Memory Tiering empty | Book; the cluster's section is short | Gap |
| When it goes wrong | Gap | Gap | Gap |
| Check yourself | Book's quiz | Practice round only | Practice round only |

## Courses of the Object and Operations starts

The author's order of 2026-12-01: every course is built. Each course below is composed from the grid's points above, named here by the point's name; the sections of a point are the ones its list gives, and the course map holds them. Claude composed the lessons from the headings; the final batch review checks them (R-CONTENT-018).

Shape of an Object course (Guest OS, VM, ESXi, cluster, datastore), lessons in this order; a lesson whose points the grid does not hold is left out or shows a gap:
1. **How it works:** the object's one-topic entry.
2. **How it is measured:** the object's points with CPU, memory, storage and network.
3. **How its performance is managed:** the object's performance points, then its three-topic performance points.
4. **How its capacity is managed:** the object's capacity points, then its three-topic capacity points.
5. **How it is kept available, and how it is configured:** the object's availability and configuration points.
6. **When it goes wrong:** a gap, with the method sections of the Gaps list, Troubleshooting.
7. **Check yourself:** the Book's quizzes of its points; a practice round (R-PRACTICE-001).

- **Guest OS:** 1 Guest OS; 2 Guest OS · CPU, memory, storage; 3 Guest OS · performance; 4 Guest OS · capacity, Guest OS · CPU · capacity, Guest OS · memory · capacity; 5 Guest OS · configuration; Linux is a gap.
- **VM:** 1 VM; 2 VM · CPU, memory, storage, network; 3 VM · performance, VM · CPU · performance, VM · memory · performance; 4 VM · capacity, VM · CPU · capacity, VM · memory · capacity; 5 VM · availability, VM · configuration.
- **ESXi:** 1 has no section of its own: it opens with Part 3, CPU, Architecture: ESXi ≠ VM + Kernel and Part 3, Storage, Architecture: ESXi Layer; 2 ESXi · CPU, memory, storage, network; 3 ESXi · performance; 4 ESXi · capacity; 5 ESXi · availability, ESXi · configuration.
- **Cluster:** 1 Cluster; 2 Cluster · performance (the contention and consumption counters, Cluster Performance (%), Cluster Consumption (%), Cluster Risk (%)); 3 the sections of Cluster · performance that are Part 2, Performance: IaaS Performance Profiling, Compute Performance, and Cluster · memory · performance; 4 Cluster · capacity, Cluster · CPU · capacity, Cluster · memory · capacity, Cluster · storage · capacity; 5 Cluster · availability, Cluster · configuration.
- **Datastore:** 1 Datastore; 2 Datastore · storage; 3 Datastore · performance; 4 Datastore · capacity; 5 Datastore · configuration; availability is a gap.

Shape of an Operations course (performance, capacity, availability, configuration), lessons in this order:
1. **What it is:** the operation's one-topic entry, with the framework pillar it names.
2. **One object at a time:** the operation's points with Guest OS, VM, ESXi, cluster and datastore, in that order.
3. **One resource at a time:** the operation's points with CPU, memory, storage and network, then its three-topic points.
4. **When it goes wrong:** a gap, with the method sections of the Gaps list, Troubleshooting.
5. **Check yourself:** a practice round (R-PRACTICE-001).

- **Performance:** 1 Performance; 2 Guest OS, VM, ESXi, cluster, datastore · performance; 3 CPU, memory, storage, network · performance, VM · CPU · performance, VM · memory · performance, Cluster · memory · performance.
- **Capacity:** 1 Capacity, with the technical note on the Capacity Engine and the Capacity Planning Stage spreadsheet; 2 Guest OS, VM, ESXi, cluster, datastore · capacity; 3 the three-topic capacity points: Guest OS, VM and cluster with CPU, memory, storage; network capacity is a gap.
- **Availability:** 1 Availability; 2 VM, ESXi, cluster · availability; network and datastore availability are a gap; no lesson 3.
- **Configuration:** 1 Configuration; 2 Guest OS, VM, ESXi, cluster, datastore · configuration; 3 Network · configuration.

