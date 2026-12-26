# Page specifications

One short file for each page of isvara.io: what the page is for, what the visitor sees and can do, and where its content comes from. It states the functionality only. Look, spacing and wording are set elsewhere: [design-directions.md](../../design/design-directions.md) for the look, and the [requirements](..) for the rules. The list of addresses is [site-map.md](../site-map.md).

A rebuild of the site starts from these files. A page that differs from its file in sections, order or actions is a defect, or its file changes first. `npm run check:site-map` fails when a page on disk has no row below, when a row's file is missing or lacks one of the four headings, or when the file's address differs from its row (R-SITE-023).

## Coverage

Before this folder, a page had a wireframe in [visitor-experience.md](../../design/visitor-experience.md), or its rules sat in a requirements file, or both. None gave the functionality of one page on one page.

| Page | Address | Spec | Covered before |
|---|---|---|---|
| Home | `/` | [home.md](home.md) | Wireframe, site rules |
| Ask | `/ask` | [ask.md](ask.md) | Wireframe, Ask rules |
| The Book: start page | `/learn` | [learn.md](learn.md) | Wireframe, content rules |
| The SP5 framework, in order | `/learn/sp5-framework` | [learn-sp5-framework.md](learn-sp5-framework.md) | Rules only, no page spec |
| A course on one topic | `/learn/<topic>` | [learn-topic.md](learn-topic.md) | Wireframe, content rules |
| A lesson of a course | `/learn/<topic>/lessons/<n>` | [learn-lesson.md](learn-lesson.md) | Wireframe, content rules |
| A point of the grid | `/learn/<topic>/<point>` | [learn-point.md](learn-point.md) | Rules only, no page spec |
| A page of the Book | `/read/<book>/<page>` | [read-page.md](read-page.md) | Wireframe, content rules |
| A technical note | `/read/notes/<note>` | [read-notes.md](read-notes.md) | Rules only, no page spec |
| A knowledge file | `/knowledge/<id>` | [knowledge-file.md](knowledge-file.md) | Rules only, no page spec |
| CIO brief | `/leaders` | [leaders.md](leaders.md) | Wireframe, site rules |
| Quote of the week | `/week/<week>` | [week.md](week.md) | Rules only, no page spec |
| Page of weekly changes | `/whats-new` | [weekly-changes.md](weekly-changes.md) | Text, site rules |
| One week of What's New | `/whats-new/<week>` | [weekly-changes-entry.md](weekly-changes-entry.md) | Rules only, no page spec |
| The whole concept | `/concept` | [concept.md](concept.md) | Rules only, no page spec |
| Infographic: the I/O path | `/infographics/io-path` | [infographic-io-path.md](infographic-io-path.md) | Rules only, no page spec |
| Infographics: five more drawings | `/infographics/<id>` | [infographic-other.md](infographic-other.md) | Rules only, no page spec |
| Infographic: performance Level 1 | `/infographics/performance-level-1` | [infographic-performance-level-1.md](infographic-performance-level-1.md) | Rules only, no page spec |
| Infographic: a flow | `/infographics/flows/<file name of the flow>` | [infographic-flow.md](infographic-flow.md) | Rules only, no page spec |
| Practice | `/practice` | [practice.md](practice.md) | Wireframe, practice rules |
| Quiz | `/practice/quiz` | [practice-quiz.md](practice-quiz.md) | Rules only, no page spec |
| Mastery map | `/practice/mastery` | [practice-mastery.md](practice-mastery.md) | Rules only, no page spec |
| Quiz of the week | `/practice/week` | [practice-week.md](practice-week.md) | Rules only, no page spec |
| The 2am game | `/2am` | [2am.md](2am.md) | Rules only, no page spec |
| Tools | `/tools` | [tools.md](tools.md) | Text, tool rules |
| Capacity planner | `/tools/capacity-planner` | [tool-capacity-planner.md](tool-capacity-planner.md) | Tool rules, wireframe of a tool |
| TCO calculator | `/tools/tco-calculator` | [tool-tco-calculator.md](tool-tco-calculator.md) | Tool rules, wireframe of a tool |
| Failover capacity | `/tools/failover-capacity` | [tool-failover-capacity.md](tool-failover-capacity.md) | Rules only, no page spec |
| Super metric builder | `/tools/super-metric` | [tool-super-metric.md](tool-super-metric.md) | Rules only, no page spec |
| Dashboard blueprint | `/tools/dashboard-blueprint` | [tool-dashboard-blueprint.md](tool-dashboard-blueprint.md) | Rules only, no page spec |
| Advanced troubleshooting | `/tools/advanced-troubleshooting` | [tool-advanced-troubleshooting.md](tool-advanced-troubleshooting.md) | Rules only, no page spec |
| Health check | `/health-check` | [health-check.md](health-check.md) | Rules only, no page spec |
| Fleet Console | `/fleet` | [fleet.md](fleet.md) | Rules only, no page spec |
| Applications | `/applications` | [applications.md](applications.md) | Rules only, no page spec |
| Manual | `/manual` | [manual.md](manual.md) | Text, site rules |
| Downloads | `/download` | [download.md](download.md) | Text, site rules |
| MCP | `/mcp` | [mcp.md](mcp.md) | Rules only, no page spec |
| About us | `/team` | [team.md](team.md) | Text, write-to-us rules |
| Tutorial contents | `/how-its-built` | [how-its-built.md](how-its-built.md) | Rules only, no page spec |
| A tutorial chapter | `/how-its-built/<chapter>` | [how-its-built-chapter.md](how-its-built-chapter.md) | Rules only, no page spec |
| Build Your AI | `/build-your-ai` | [build-your-ai.md](build-your-ai.md) | Rules only, no page spec |
| A Build Your AI chapter | `/build-your-ai/<chapter>` | [build-your-ai-chapter.md](build-your-ai-chapter.md) | Rules only, no page spec |
| The Build Your AI guide | `/build-your-ai/guide` | [build-your-ai-guide.md](build-your-ai-guide.md) | Rules only, no page spec |
| A page of the Build Your AI guide | `/build-your-ai/guide/<page>` | [build-your-ai-guide-page.md](build-your-ai-guide-page.md) | Rules only, no page spec |
| Templates | `/how-its-built/templates` | [how-its-built-templates.md](how-its-built-templates.md) | Rules only, no page spec |
| A template | `/how-its-built/templates/<name>` | [how-its-built-template.md](how-its-built-template.md) | Rules only, no page spec |
| Usage digest | `/admin/questions` | [admin-questions.md](admin-questions.md) | Rules only, no page spec |

## Not covered

- Each address named here, in backticks, needs no spec: the check reads this list. Only a redirect or a file that is not a page belongs here.
- Addresses that redirect: `/guide`, `/guide/<book>` and `/read/<book>` go to the pages that replace them.
- Not pages: the files under `/api`, `/health`, `/llms.txt` and `/.well-known/security.txt`.
- Planned, with no page yet: `/safety` and `/applications/your-own-vcenter`. Each gets a file when its page is built.
