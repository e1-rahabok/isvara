# Capacity planner

- Address: `/tools/capacity-planner`
- For: Practitioner

## Purpose

Shows how many VMs of a class mix fit on a host, under the allocation, reservation and utilisation models.

## Sections, in order

1. Inputs on the left: host cores, speed, memory, overhead, hosts in the cluster, hosts kept for HA, then the Gold, Silver and Bronze VM classes.
2. Result on the right: percent of the binding model, VMs that fit, usage per class, usable CPU and memory.
3. Where each number comes from, as links to the Book.

## Actions of the visitor

- Change any input; the result follows. Values are kept in the address.
- Copy the link, copy or print the result.

## Source of the content

Ratios, buffers and limits from Agent E2's capacity rows; formulas follow its capacity files.

## More detail

- [Tool requirements](../requirements/tools.md)
