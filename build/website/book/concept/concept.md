# The whole concept

At the heart is The Book. It's a 4-part book, supported by spreadsheets and diagrams. The knowledge in the book is implemented as a VCF Operations management pack, giving the metrics and properties needed by the UI and AI. A neuro-symbolic expert system codifies the knowledge. A demo application showcases how the knowledge and AI work together to improve performance management and capacity management. 
A website is created to show and explain the above.
A workshop is created to deliver the above. It teaches the SP5 Framework, the IT business strategy supported by five components: Policy, Pillars, Process, People, Platform. 

![The six parts and what flows between them: the Book to isvara.io and Agent E2; Agent E2 to isvara.io, PCM and the adapter; the adapter to PCM; the Book, isvara.io and PCM to the workshop, which comes last](../images/parts.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = By people, for people; blue = For AI to read; purple = For people, built with AI; white = No AI.

Boxes, nested as drawn:
- **The Book** (By people, for people): Private Cloud Management, 5th edition Executive Summary and 4 parts, with spreadsheets, slides, diagrams.
- **The Site** (For people, built with AI): isvara.io Public website for learning: the Book to read and download, tools, practice and Ask.
- **The AI Brain** (For AI to read): Agent E2 Holds the knowledge, for AI to read. Answers questions; defines every KPI, threshold and metric name.
- **The Data** (No AI): VCF vCommunity Adapter Management pack for VCF Operations. Calculates the Agent E2 KPIs; adds features. No AI.
- **The Demo** (For people, built with AI): Private Cloud Manager (PCM) Web app for operations teams. Shows the KPIs; Agent E2 explains them. A demo in release 1.0.
- **The Workshop** (By people, for people): Operationalize Your World A 1-day workshop for VMware IT practitioners, on the SP5 Framework.

Arrows (from, to, label):
- The Book --> The Site: the Book to read and download
- The Book --> The AI Brain: extracted; kept in agreement
- The AI Brain --> The Site: Book text; Ask Agent E2
- The AI Brain --> The Data: KPI definitions, names
- The AI Brain --> The Demo: explains the KPIs
- The Data --> The Demo: KPIs, read from VCF Operations
- The Book --> The Workshop: teaches the Book
- The Demo --> The Workshop: uses the Demo
- The Site --> The Workshop: uses the Site

Arrows: `-->` solid, `..>` dashed.

</details>

The drawing shows six parts: the Book and the workshop, which people write and teach, and four that are built as software. The Private Cloud Workspace, the fifth part of this page, holds the plan of all of them and is not in the drawing. Each of the five parts below is described in sentences: what it does, what it sends to the other parts and what it reads from them.

### Agent E2

Agent E2 answers questions about operating a VMware private cloud, the way an expert would. It holds the definition of every metrics: its name, its definition, its limits and its relationship to other metrics.

It sends answers and explanations to PCM and to isvara.io. It sends the measure definitions as a file, which a check compares with the adapter. It sends the knowledge behind isvara.io's pages to isvara.io as an export.

It reads its knowledge base, which comes from The Book. For the wording of an answer it reads a cloud language model through the Vercel AI Gateway.

### The VCF vCommunity Adapter

The adapter runs inside VCF Operations. It works out the measures that Agent E2 defines, such as the contention of a cluster, for the objects that VCF Operations already shows.

It sends the values to VCF Operations, under the key prefix `vCommunity|`.

It reads vCenter and VCF Operations for the raw numbers. It never calls Agent E2. A check compares its measures with Agent E2's definitions on every change, so the two stay equal.

### Private Cloud Manager (PCM)

PCM is a web app for operations roles, from the CIO to the platform engineer. It shows the measures and lets Agent E2 explain them. In release 1.0 it is a demo.

It sends questions, and the facts on the screen, to Agent E2.

It reads synthetic data of a made-up global bank called Acme Corp for the demo's roles. For one role, the platform engineer on the lab, it reads live values from VCF Operations.

It is complimented by a second demo, which customizes VMware vCenter UI.

### isvara.io

isvara.io is the public site for learning: the Book to read and download, tools, practice and Ask.

It sends the visitor's questions to Agent E2.

It reads the Book's text, converted from the Word files, and Agent E2's export of the knowledge.

### The Private Cloud Workspace

The repository  holds the specification of the whole product, the roadmap, and the checks that compare the parts where they meet.

It sends nothing at run time. A check fails a change that breaks the agreement between two parts.

It reads the specification and the code of Agent E2, the adapter, PCM and isvara.io, to compare each with what the specification says.

### The Workshop
The workshop, named Operationalize Your World, explains the whole concept above in a small focused group among VMware practitioners. It is a 1-day session with ample time of group sharing and discussion. It uses the Book, the site and the demo.

## The places the parts run

![The system in release 1.0: PCM, Agent E2, VCF Operations with the VCF vCommunity Adapter in the lab; isvara.io, its planned Agent E2 and the model gateway on the Internet; the agreements between them](../images/system.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: grey = PCM; blue = Agent E2; green = VCF vCommunity Adapter; purple = isvara.io; orange = Model.

Boxes, nested as drawn:
- **PCM** (PCM): Web app for operations roles; synthetic Acme Corp data or live data; the lab VM
- **Agent E2 for PCM** (Agent E2): Knowledge service over HTTP; owns all domain knowledge; same lab VM, port 8090
- **isvara.io** (isvara.io): Public learning site; on Vercel; no live system
- **Agent E2 for isvara.io** (Agent E2): Where it runs: measured and chosen with the public demo
- **VCF Operations**: the lab's VCF Operations
  - **VCF vCommunity Adapter** (VCF vCommunity Adapter): Computes the KPIs inside VCF Operations, under vCommunity|
- **Vercel AI Gateway** (Model): Cloud model for release 1.0

Arrows (from, to, label):
- PCM --> Agent E2 for PCM: Agent E2 API
- PCM --> VCF Operations: KPI metric keys, via the Suite API
- Agent E2 for PCM ..> VCF vCommunity Adapter: KPI definitions
- Agent E2 for PCM --> Vercel AI Gateway: model gateway
- Agent E2 for PCM ..> isvara.io: knowledge export
- isvara.io ..> Agent E2 for isvara.io: Agent E2 API
- Agent E2 for isvara.io ..> Vercel AI Gateway: model gateway

Notes on the diagram:
- Dashed: planned, or files with no call at run time

Arrows: `-->` solid, `..>` dashed.

</details>

- PCM and its Agent E2 run on one Linux VM in the lab.
- The VCF vCommunity Adapter runs inside the lab's VCF Operations.
- isvara.io runs on Vercel, on the Internet, with no live private cloud behind it.
- The lab's Agent E2 never serves isvara.io. Two of the links are files and make no call at run time: the measure definitions and the export.

## Further reading

- The tutorial on how the product is built: `/how-its-built`.
- The manual for each part.
- The PCM demo, which opens at its own address.
