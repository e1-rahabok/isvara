# Capacity planner

Address: `/tools/capacity-planner`. This file holds the words of the capacity planner, on a desktop. Change the text under a heading. Keep each heading, and keep any word in braces, such as {limit}: the site fills it in. The names Gold, Silver and Bronze, and the names of the three models, come from the calculator and are not here. The words of the buttons and links that every tool shares are in common.md.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Capacity Planner

## browser-description
<!-- Shown: the short description that search results show under the title -->
Size Gold, Silver and Bronze VM classes on an ESXi host and read planned consumption under three models.

## page-title
<!-- Shown: the big title at the top of the page, on one line -->
How many VMs can fit on a host?

## map-label
<!-- Shown: the name of the row of six boxes for a screen reader; no heading is drawn -->
Follow the six steps

## step-number
<!-- Shown: the small number above the name of each step; {n} is the number of the step -->
Step {n}

## step-1-name
<!-- Shown: the name of step 1, in its box of the map and as the title of the step -->
Class of Service

## step-2-name
<!-- Shown: the name of step 2, in its box of the map and as the title of the step -->
ESXi host total physical capacity

## map-name-2
<!-- Shown: the name of step 2 in its box of the map -->
ESXi Total Capacity

## map-name-3
<!-- Shown: the name of step 3 in its box of the map -->
ESXi Usable Capacity

## step-3-name
<!-- Shown: the name of step 3, in its box of the map and as the title of the step -->
ESXi host usable capacity

## step-4-name
<!-- Shown: the name of step 4, in its box of the map and as the title of the step -->
Consumption modelling

## step-5-name
<!-- Shown: the name of step 5, in its box of the map and as the title of the step -->
Summary

## step-6-name
<!-- Shown: the name of step 6, in its box of the map and as the title of the step -->
Cluster

## map-2
<!-- Shown: the number in the box of step 2; {cores} and {memory} are numbers -->
{cores} cores · {memory} GB

## map-3
<!-- Shown: the number in the box of step 3; {threads} and {memory} are numbers -->
{threads} threads · {memory} GB

## map-4
<!-- Shown: the number in the box of step 4; {total} is the number of VMs planned -->
{total} VMs planned

## map-5
<!-- Shown: the number in the box of step 5; {n} is the number of VMs that fit -->
{n} VMs fit

## map-5-none
<!-- Shown: the same, when the inputs give no valid constraint -->
no answer yet

## map-6-none
<!-- Shown: the number in the box of step 6 when no host is left to run VMs -->
no host runs VMs

## map-6
<!-- Shown: the number in the box of step 6; {n} is the number of VMs the cluster holds -->
{n} VMs in the cluster

## step-1-lead
<!-- Shown: the sentence under the title of step 1 -->
A class of service sets the VM and its host together. A Silver VM runs on a host that overcommits at the Silver ratio.

## card-vm
<!-- Shown: the label of the left half of each class card of step 1 -->
VM

## card-host
<!-- Shown: the label of the right half of each class card of step 1 -->
ESXi host

## vm-size
<!-- Shown: the size of the VM in a class card of step 1; {vcpu} is a number -->
{vcpu} vCPU

## vm-reserved
<!-- Shown: the line under the VM of a class card; {share} is a percentage -->
{share} reserved

## host-cpu-oc
<!-- Shown: the line under the host of a class card; {ratio} is the CPU overcommit, such as 2 -->
CPU {ratio}:1

## host-mem-oc
<!-- Shown: the second line under the host of a class card; {ratio} is the memory overcommit -->
Memory {ratio}:1

## ram-per-vcpu
<!-- Shown: the field under the class table of step 1 -->
GB RAM per vCPU

## row-vcpu
<!-- Shown: the name of the first row of the class table -->
vCPU per VM

## cell-vcpu
<!-- Shown: the accessible name of each number field of that row, for a screen reader; {class} is Gold, Silver or Bronze -->
{class} vCPU per VM

## row-cpu-oc
<!-- Shown: the name of the second row of the class table -->
CPU overcommit

## row-cpu-oc-hint
<!-- Shown: the small text under that name -->
vCPU per thread

## cell-cpu-oc
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} CPU overcommit

## row-mem-oc
<!-- Shown: the name of the third row of the class table -->
Memory overcommit

## row-mem-oc-hint
<!-- Shown: the small text under that name -->
vs DRAM

## cell-mem-oc
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} memory overcommit

## more-settings
<!-- Shown: the line that opens the rows of reservation and expected peak, under the class table -->
Reservation and expected peak

## row-cpu-res
<!-- Shown: the name of the first row inside that fold -->
CPU reserved

## row-cpu-res-hint
<!-- Shown: the small text under that name -->
share of the VM

## cell-cpu-res
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} CPU reservation

## row-mem-res
<!-- Shown: the name of the second row inside that fold -->
Memory reserved

## row-mem-res-hint
<!-- Shown: the small text under that name -->
share of the VM

## cell-mem-res
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} memory reservation

## row-cpu-peak
<!-- Shown: the name of the third row inside that fold -->
CPU busy together

## row-cpu-peak-hint
<!-- Shown: the small text under that name -->
expected peak

## cell-cpu-peak
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} CPU peak

## row-mem-peak
<!-- Shown: the name of the fourth row inside that fold -->
Memory in use together

## row-mem-peak-hint
<!-- Shown: the small text under that name -->
expected peak

## cell-mem-peak
<!-- Shown: the accessible name of each number field of that row; {class} is Gold, Silver or Bronze -->
{class} memory peak

## cpu-threads
<!-- Shown: the second field of step 2, under the CPU cores -->
CPU threads per core

## unit-per-core
<!-- Shown: the unit after the number of threads of a core -->
per core

## cpu-speed-hint
<!-- Shown: the small text under the CPU speed -->
This is the base nominal clock speed. Turbo Boost and Hyper-Threading can impact the actual available CPU cycles

## cpu-cores
<!-- Shown: the first field of step 2 -->
CPU cores

## cpu-speed
<!-- Shown: the third field of step 2 -->
CPU speed

## physical-memory
<!-- Shown: the fourth field of step 2 -->
Memory

## step-3-lead
<!-- Shown: the sentence under the title of step 3 -->
Specify the numbers you want to set aside for hypervisors (ESXi, vSAN, NSX, NSX EDP, vSphere Replication).

## hyp-cpu
<!-- Shown: the first field of step 3 -->
Hypervisor CPU

## sys-res
<!-- Shown: the second field of step 3 -->
Hypervisor CPU

## hyp-mem
<!-- Shown: the third field of step 3 -->
Hypervisor Memory

## bar-cpu
<!-- Shown: the name of the first bar under the fields of step 3 -->
CPU threads

## bar-cpu-ghz
<!-- Shown: the name of the second bar under the fields of step 3 -->
CPU Compute Cycles

## bar-memory
<!-- Shown: the name of the third bar under the fields of step 3 -->
Memory

## bar-hypervisor
<!-- Shown: the legend of the hatched part of those bars -->
Hypervisor

## buffer-cpu
<!-- Shown: the fourth field of step 3 -->
Buffer CPU

## buffer-hint
<!-- Shown: the small text under that field -->
A cushion set aside in capacity planning, in percent of the total. It lowers the usable capacity.

## buffer-mem
<!-- Shown: the fifth field of step 3 -->
Buffer Memory

## bar-buffer
<!-- Shown: the legend of the buffer part of the bars of step 3 -->
Buffer

## bar-usable
<!-- Shown: the legend of the filled part of those bars -->
Usable

## model-alloc-desc
<!-- Shown: the sentence under the name of the allocation model, in steps 3 and 4 -->
Configured VM size. The overcommit of each class stretches the host.

## model-res-desc
<!-- Shown: the sentence under the name of the reservation model -->
What VMs reserve, against the host with no overcommit.

## model-util-desc
<!-- Shown: the sentence under the name of the utilisation model -->
What VMs use at their peak, against the host with no overcommit.

## cons-cpu
<!-- Shown: the name of the CPU line of each model -->
CPU

## cons-memory
<!-- Shown: the name of the memory line of each model -->
Memory

## unit-vcpu
<!-- Shown: the unit after a number of vCPUs -->
vCPU

## unit-threads
<!-- Shown: the unit after a number of threads -->
threads

## unit-ghz
<!-- Shown: the unit of a speed -->
GHz

## unit-gb
<!-- Shown: the unit of a size of memory -->
GB

## unit-cores
<!-- Shown: the unit after the number of CPU cores -->
cores

## unit-hosts
<!-- Shown: the unit after the number of hosts -->
hosts

## step-4-lead
<!-- Shown: the sentence under the title of step 4 -->
Pick an example mix, then change any number. The three examples are starting points.

## presets-label
<!-- Shown: the label before the three buttons -->
Example mixes

## preset-gold
<!-- Shown: the first of those buttons -->
Mostly Gold

## preset-silver
<!-- Shown: the second of those buttons -->
Mostly Silver

## preset-bronze
<!-- Shown: the third of those buttons -->
Mostly Bronze

## cell-count
<!-- Shown: the accessible name of the number field of each class; {class} is Gold, Silver or Bronze -->
{class} VMs

## mix-bar-title
<!-- Shown: the title of the long bar of step 4, which counts the VMs of the mix -->
Total number of VMs

## mix-share
<!-- Shown: the small text under the number field of each class; {share} is a percentage of the VMs planned -->
{share} of the mix

## binding-badge
<!-- Shown: the badge at the right of the name of the binding model; {where} is CPU or memory -->
binding · {where}

## where-cpu
<!-- Shown: the word in that badge when the CPU is the limit -->
CPU

## where-memory
<!-- Shown: the word in that badge when the memory is the limit -->
memory

## cons-footnote
<!-- Shown: the small sentence under the three models of step 4 -->
A model is full at 100%. Green is 90 to 110%, amber is headroom and red is over capacity.

## step-5-lead
<!-- Shown: the sentence under the title of step 5 -->
How many VMs of this mix fit on one host.

## step-6-lead
<!-- Shown: the sentence under the title of step 6 -->
Add availability to capacity. Hosts kept for high availability (HA) take no VMs.

## hosts-in-cluster
<!-- Shown: the first field of step 6 -->
Hosts in the cluster

## hosts-ha
<!-- Shown: the second field of step 6 -->
Hosts kept for HA

## pillar-capacity
<!-- Shown: the name of the capacity part of the sum in step 6 -->
Capacity

## pillar-capacity-sub
<!-- Shown: the line under that name -->
Hosts that run VMs

## pillar-availability
<!-- Shown: the name of the availability part of the sum in step 6 -->
Availability

## pillar-availability-sub
<!-- Shown: the line under that name -->
Hosts kept for HA

## pillar-cluster
<!-- Shown: the name of the result of the sum in step 6 -->
Cluster

## pillar-cluster-none
<!-- Shown: the sentence in the cluster card when no host is left to run VMs -->
No host is left to run VMs. Keep fewer hosts for HA.

## pillar-cluster-sub
<!-- Shown: the line under the number of VMs of the cluster -->
VMs of this mix fit in the cluster

## fits-kicker
<!-- Shown: the small heading at the top of the summary card -->
Fits on one host

## unit-vms
<!-- Shown: the word after the big number of VMs -->
VMs

## fits-line
<!-- Shown: the sentence under the big number; {limit} is the name of the binding model and {total} the number of VMs planned -->
{limit} is full first. You planned {total}.

## fits-none
<!-- Shown: the same sentence when the inputs give no valid constraint -->
The inputs give no valid constraint: check for a zero capacity or overcommit.

## by-class
<!-- Shown: the small heading above the bar of the host; {limit} is the name of the binding model -->
{limit} by class

## the-host
<!-- Shown: the same heading when the inputs give no valid constraint -->
The host

## target-band
<!-- Shown: the hover text of the shaded band of the bar of the host -->
Target: 90 to 110%

## hypervisor-overhead
<!-- Shown: the hover text of the hatched part of the bar of the host -->
Hypervisor overhead

## hypervisor
<!-- Shown: the name of the hatched part in the list under the bar of the host -->
Hypervisor

## word-on-target
<!-- Shown: the word of the result when the binding model is between 90 and 110% -->
on target

## word-headroom
<!-- Shown: the same word when the binding model is under 90% -->
headroom

## word-over
<!-- Shown: the same word when the binding model is over 110% -->
over capacity

## word-none
<!-- Shown: the same word when the inputs give no valid constraint -->
no valid constraint

## verdict-title
<!-- Shown: the bold line of the verdict box; {limit} is the name of the binding model, {percent} its figure and {word} the word of the result -->
{limit} is the limit at {percent}: {word}.

## verdict-none
<!-- Shown: the bold line of the verdict box when the inputs give no valid constraint -->
The inputs give no valid constraint.

## verdict-none-detail
<!-- Shown: the line under the bold line in that case -->
A zero capacity or overcommit leaves a model undefined. Check the host and the class inputs.

## verdict-green
<!-- Shown: the line under the bold line when the binding model is between 90 and 110% -->
The binding model sits inside 90 to 110%, the band to aim for.

## verdict-amber-before
<!-- Shown: the line under the bold line when the binding model is under 90%, before the number of VMs -->
Every model is under 90%, so this host has room: about

## verdict-amber-after
<!-- Shown: the end of that line, after the number of VMs -->
VMs of this mix fit before 100%.

## verdict-red
<!-- Shown: the line under the bold line when the binding model is over 110% -->
The binding model is past 110%, so this mix does not fit: reduce the VM count or resize the classes.

## reference-title
<!-- Shown: the title of the last card -->
Reference

## reference-text
<!-- Shown: the sentence in that card -->
Every overcommit, reservation, expected peak, VM size and overhead is a row of the capacity catalog of Agent E2.

## open-knowledge
<!-- Shown: the button of that card -->
Open the knowledge file

## cites-label
<!-- Shown: the small heading above the three chapter links -->
Open the chapter

## read-mixed
<!-- Shown: the first chapter link -->
Mixed workload: Gold, Silver, Bronze

## read-dimensions
<!-- Shown: the second chapter link -->
The 4 dimensions of capacity

## read-cloud
<!-- Shown: the third chapter link -->
Private cloud vs public cloud
