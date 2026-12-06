# Health check

- Address: `/health-check`
- For: Practitioner

## Purpose

Reads an RVTools export in the browser and grades every cluster against the Book.

## Sections, in order

1. A drop zone for an RVTools file (.xlsx, .xls or .csv per tab), with the four contention counters as an option.
2. A way to connect live counters through MCP.
3. A sample estate to load, and a template for the counters.
4. After a file: each cluster with its checks by band, ranked worst first.

## Actions of the visitor

- Drop a file or load the sample.
- Download the report as a workbook, CSV or PDF, or an anonymised export.
- Ask about a result.

## Source of the content

Each check rests on a catalog row or a section of the Book and is linked. Nothing is uploaded.

The words: still in the code of the page. They move to `build/website/wording/health-check.md` in their own pull request (R-WORDING-006).

## Notes

It stays as it is in release 1.0.

## More detail

- [Tool requirements](../tools.md)
