# Failover capacity

- Address: `/tools/failover-capacity`
- For: Practitioner

## Purpose

Shows whether a cluster can lose one or more hosts at peak.

## Sections, in order

1. A note that it is no official Broadcom or VMware assessment.
2. Verdict for N+1 to N+4 (protected or not) and the share of memory used on the survivors.
3. Inputs: hosts, cores, clock, memory, peak CPU and memory, host failures to tolerate.
4. Bars for CPU and memory today and after the failure, with the HA reserve hatched.
5. A sentence that explains the verdict.

## Actions of the visitor

- Change inputs and read the new verdict.
- Copy or print.

## Source of the content

Agent E2's failover files; each reading cites the Book.

The words: still in the code of the page. They move to `build/website/wording/tool-failover-capacity.md` in their own pull request (R-WORDING-006).

## More detail

- [Tool requirements](../tools.md)
