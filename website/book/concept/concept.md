# The whole concept

What Private Cloud Manager is, in plain words: five parts that are built as one design, beside the Book and the workshop that people write, so that people who run a VMware private cloud can learn it, measure it and ask about it from one body of knowledge. This page is the overview that isvara.io shows at `/concept`. It names no code and needs no programming knowledge.

## The idea

- The knowledge of how to run a VMware private cloud lives in one place, Agent E2, and every other part reads it.
- A person learns it on isvara.io, sees it applied to a private cloud in Private Cloud Manager (PCM), and gets the same numbers from the VCF vCommunity Adapter inside VCF Operations.
- The Private Cloud Workspace holds the plan and the checks that keep the parts in agreement.

## The parts and how they fit

![The six parts and what flows between them: the Book to the workshop, isvara.io and Agent E2; the workshop to isvara.io; Agent E2 to isvara.io, PCM and the adapter; the adapter to PCM](../images/parts.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: green = By people, for people; blue = For AI to read; purple = For people, built with AI; white = No AI.

Boxes, nested as drawn:
- n1 **The Book** (By people, for people): Private Cloud Management, 5th edition Executive Summary and 4 parts, with spreadsheets, slides, diagrams.
- n2 **The Workshop** (By people, for people): Operationalize Your World A 1-day workshop for VMware IT practitioners, on the SP5 Framework.
- n3 **The Site** (For people, built with AI): isvara.io Public website for learning: articles, tools, practice, Ask. Articles written by AI from Agent E2. The Book to download.
- n4 **The AI Brain** (For AI to read): Agent E2 Holds the knowledge, for AI to read. Answers questions; defines every KPI, threshold and metric name.
- n5 **The Data** (No AI): VCF vCommunity Adapter Management pack for VCF Operations. Calculates the Agent E2 KPIs; adds features. No AI.
- n6 **The Demo** (For people, built with AI): Private Cloud Manager (PCM) Web app for operations teams. Shows the KPIs; Agent E2 explains them. A demo in release 1.0.

Arrows (from, to, label):
- n1 The Book --> n3 The Site: the Book to download
- n1 The Book --> n2 The Workshop: SP5
- n2 The Workshop --> n3 The Site: stands behind
- n1 The Book --> n4 The AI Brain: extracted; kept in agreement
- n4 The AI Brain --> n3 The Site: articles; Ask Agent E2
- n4 The AI Brain --> n5 The Data: KPI definitions, names
- n4 The AI Brain --> n6 The Demo: explains the KPIs
- n5 The Data --> n6 The Demo: KPIs, read from VCF Operations

Arrows: `-->` solid, `..>` dashed.

</details>

The drawing shows six parts: the Book and the workshop, which people write and teach, and four that are built as software. The Private Cloud Workspace, the fifth part of this page, holds the plan of all of them and is not in the drawing. Each of the five parts below says what it does, what it sends to another part, and what it reads from one.

### Agent E2

- Does: answers questions about operating a VMware private cloud, like an expert would, and holds the definition of every measure: its name, its parts, its limits and its bands.
- Sends: answers and explanations to PCM and to isvara.io; the measure definitions, as a file that the adapter's check compares; the articles' knowledge to isvara.io as an export.
- Reads: the knowledge base, which comes from the Book, and a cloud language model through the Vercel AI Gateway, for the wording of an answer.

### The VCF vCommunity Adapter

- Does: runs inside VCF Operations and works out the measures that Agent E2 defines, such as the contention of a cluster, for the objects VCF Operations already shows.
- Sends: the values to VCF Operations, under the key prefix `vCommunity|`.
- Reads: vCenter and VCF Operations for the raw numbers. It does not call Agent E2: its measures are kept equal to Agent E2's definitions by a check that compares the two on every change.

### Private Cloud Manager (PCM)

- Does: a web app for operations roles, from the CIO to the platform engineer, that shows the measures and lets Agent E2 explain them. In release 1.0 it is a demo.
- Sends: questions and the facts on the screen to Agent E2.
- Reads: synthetic data of a bank called ACME for the demo's roles, and live values from VCF Operations for one role, the platform engineer on the lab.

### isvara.io

- Does: the public site for learning: the Book to read and download, tools, practice and Ask.
- Sends: the visitor's questions to Agent E2.
- Reads: the Book's text, converted from the Word files, and Agent E2's export of the knowledge.

### The Private Cloud Workspace

- Does: holds the specification of the whole product, the roadmap, and the checks that compare the parts where they meet.
- Sends: nothing at run time; a check fails a change that breaks agreement between two parts.
- Reads: each repository, to compare it with what the specification says.

## The places the parts run

![The system in release 1.0: PCM, Agent E2, VCF Operations with the VCF vCommunity Adapter in the lab; isvara.io, its planned Agent E2 and the model gateway on the Internet; the contracts C1 to C5 between them](../images/system.svg)

<details>
<summary>Text of the diagram, for readers that cannot see it</summary>

Colour key: grey = PCM; blue = Agent E2; green = VCF vCommunity Adapter; purple = isvara.io; orange = Model.

Boxes, nested as drawn:
- n1 **PCM** (PCM): Web app for operations roles; synthetic ACME or live data; the lab VM
- n2 **Agent E2 for PCM** (Agent E2): Knowledge service over HTTP; owns all domain knowledge; same lab VM, port 8090
- n3 **isvara.io** (isvara.io): Public learning site; on Vercel; no live system
- n4 **Agent E2 for isvara.io** (Agent E2): Where it runs: measured and chosen in M3.5 (Q-WS-4)
- n5 **VCF Operations**: the lab's VCF Operations
  - n6 **VCF vCommunity Adapter** (VCF vCommunity Adapter): Computes the KPIs inside VCF Operations, under vCommunity|
- n7 **Vercel AI Gateway** (Model): Cloud model for release 1.0

Arrows (from, to, label):
- n1 PCM --> n2 Agent E2 for PCM: C3
- n1 PCM --> n5 VCF Operations: C2 Suite API, scenario 7
- n2 Agent E2 for PCM ..> n6 VCF vCommunity Adapter: C1 KPI definitions
- n2 Agent E2 for PCM --> n7 Vercel AI Gateway: C5
- n2 Agent E2 for PCM ..> n3 isvara.io: C4 export
- n3 isvara.io ..> n4 Agent E2 for isvara.io: C3
- n4 Agent E2 for isvara.io ..> n7 Vercel AI Gateway: C5

Notes on the diagram:
- Dashed: planned, or files with no call at run time

Arrows: `-->` solid, `..>` dashed.

</details>

- PCM and its Agent E2 run on one Linux VM in the lab.
- The VCF vCommunity Adapter runs inside the lab's VCF Operations.
- isvara.io runs on Vercel, on the Internet, with no live private cloud behind it.
- The lab's Agent E2 never serves isvara.io. Two of the links are files, not calls: the measure definitions and the export.

## Further reading

- The tutorial on how the product is built: `/how-its-built`.
- The manual for each part.
- The PCM demo, which opens at its own address.
