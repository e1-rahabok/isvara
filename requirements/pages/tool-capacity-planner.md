# Capacity planner

- Address: `/tools/capacity-planner`
- For: Practitioner

## Purpose

Shows how many VMs of a class mix fit on a host, under the allocation, reservation and utilisation models.

## Sections, in order

Under the title (one line, no trail above it, no sentence under it) a map of six boxes, each with a picture, then six steps (R-TOOL-015):

1. Class of Service: a card for each of Gold, Silver and Bronze drawing the VM and the ESXi host it implies, then the VM size, the CPU and memory overcommit, and, in a fold, the reservation and expected peak.
2. ESXi host total physical capacity: CPU cores, CPU threads per core, CPU speed with its clock note, and memory of one host. No drawing. Two columns: CPU and memory.
3. ESXi host usable capacity: what is set aside for the hypervisor and for the buffer, with bars of three regions, then the allocation, reservation and utilisation models side by side.
4. Consumption modelling: the three example mixes as buttons, the count of each class in narrow cards, a bar titled Total number of VMs, and the planned consumption of each model.
5. Summary: how many VMs fit on one host, the host bar by class, and the verdict.
6. Cluster: hosts in the cluster and hosts kept for HA, drawn as capacity plus availability in two colours, with the VMs the cluster holds.

Last, one card named Reference: the sources of the numbers and the Book chapters.

## Actions of the visitor

- Change any input; the result follows.
- Start from an example mix and edit it.

## On a phone

The page shows an invitation to the desktop instead, with Copy link and Share.

## Source of the content

Ratios, buffers and limits from Agent E2's capacity rows; formulas follow its capacity files.

The words: [`build/website/wording/tool-capacity-planner.md`](../../build/website/wording/tool-capacity-planner.md). The buttons and links that every tool shares are in [`common.md`](../../build/website/wording/common.md). Gold, Silver, Bronze and the names of the three models come from the calculator's maths; they stay there.

## More detail

- [Tool requirements](../tools.md)
