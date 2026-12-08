# Capacity planner

Address: `/tools/capacity-planner`. This file holds the words of the capacity planner, on a desktop. Change the text under a heading. Keep each heading, and keep any word in braces, such as {limit}: the site fills it in. The names Gold, Silver and Bronze, and the names of the six models, come from the calculator and are not here. The words of the buttons and links that every tool shares are in common.md.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Capacity Planner

## browser-description
<!-- Shown: the short description that search results show under the title -->
Size Gold, Silver and Bronze VM classes on an ESXi host and read planned consumption under three models.

## page-name
<!-- Shown: the name of the tool at the top left, after its number, in the line above the title -->
Capacity Planner

## page-title
<!-- Shown: the big title at the top of the page -->
How many VMs fit on a host?

## page-intro
<!-- Shown: the sentence under the title -->
Five steps: describe the host, size one VM for each class, set your mix, read the six limits, and see how many VMs fit. Aim for 90 to 110% on the limit that binds.

## fits-kicker
<!-- Shown: the small heading at the top of the result card -->
Fits on this host

## word-on-target
<!-- Shown: the word after the percentage at the top right of the result card, when the binding model is between 90 and 110% -->
on target

## word-headroom
<!-- Shown: the same word, when the binding model is under 90% -->
headroom

## word-over
<!-- Shown: the same word, when the binding model is over 110% -->
over capacity

## word-none
<!-- Shown: the same word, when the inputs give no valid constraint -->
no valid constraint

## vms-exact
<!-- Shown: the small text after the big number of VMs in the result card; {exact} is the unrounded number -->
VMs ({exact} exact)

## fits-before
<!-- Shown: the sentence under the big number, before the name of the binding model -->
of this mix fit before

## fits-after
<!-- Shown: the end of that sentence, after the name of the binding model; {total} is the number of VMs planned -->
, the binding model, reaches 100%. You planned {total}.

## fits-none
<!-- Shown: the sentence under the big number when the inputs give no valid constraint -->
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

## usable-cpu
<!-- Shown: the first figure under the bar of the host -->
Usable CPU

## max-reservation
<!-- Shown: the second figure under the bar of the host -->
Max reservation

## usable-memory
<!-- Shown: the third figure under the bar of the host, and a row of the panel ESXi host capacity -->
Usable memory

## unit-threads
<!-- Shown: the unit of a number of threads, in the figures and in the host panel -->
threads

## unit-ghz
<!-- Shown: the unit of a speed, in the figures and in the panels -->
GHz

## unit-gb
<!-- Shown: the unit of a size of memory, in the figures and in the panels -->
GB

## unit-cores
<!-- Shown: the unit after the number of CPU cores -->
cores

## unit-hosts
<!-- Shown: the unit after the number of hosts -->
hosts

## unit-vcpu
<!-- Shown: the unit of a number of vCPUs, in the class table -->
vCPU

## unit-vms
<!-- Shown: the unit after a number of VMs in the three tiles -->
VMs

## host-title
<!-- Shown: the title of the first panel -->
ESXi host capacity

## host-note
<!-- Shown: the small note at the right of that title -->
the provider

## host-intro
<!-- Shown: the sentence at the top of the first panel -->
The physical host. Usable capacity removes hypervisor overhead once; reservation is capped at base clock. Memory counts DRAM only, with no memory tiering.

## cpu-cores
<!-- Shown: the first field of the first panel -->
CPU cores

## cpu-speed
<!-- Shown: the second field of the first panel -->
CPU speed

## physical-memory
<!-- Shown: the third field of the first panel -->
Physical memory

## hyp-cpu
<!-- Shown: the fourth field of the first panel -->
Hypervisor CPU overhead

## hyp-cpu-hint
<!-- Shown: the small text under the fourth field -->
ESXi + vSAN + NSX

## sys-res
<!-- Shown: the fifth field of the first panel -->
System CPU reservation

## hyp-mem
<!-- Shown: the sixth field of the first panel -->
Hypervisor memory overhead

## hosts-in-cluster
<!-- Shown: the seventh field of the first panel -->
Hosts in the cluster

## hosts-ha
<!-- Shown: the eighth field of the first panel -->
Hosts kept for HA

## usable-kicker
<!-- Shown: the small heading above the four result rows of the first panel -->
Usable after overhead

## out-threads
<!-- Shown: the first result row of the first panel -->
Threads (HT)

## out-usable-cpu
<!-- Shown: the second result row of the first panel -->
Usable CPU (utilisation)

## out-max-res
<!-- Shown: the third result row of the first panel -->
Max CPU reservation

## sizing-title
<!-- Shown: the title of the second panel -->
VM sizing

## sizing-note
<!-- Shown: the small note at the right of that title -->
the consumer

## sizing-intro
<!-- Shown: the sentence at the top of the second panel -->
One representative VM per class, the planning size. Size, reservation and expected peak are set per class.

## ram-per-vcpu
<!-- Shown: the field of the second panel -->
GB RAM per vCPU

## one-vm-kicker
<!-- Shown: the small heading above the three rows of the second panel -->
One VM per class

## vm-label
<!-- Shown: the name of each row under that heading; {class} is Gold, Silver or Bronze -->
{class} VM

## vm-size
<!-- Shown: the size at the right of each of those rows; {vcpu} and {memory} are numbers -->
{vcpu} vCPU · {memory} GB

## classes-title
<!-- Shown: the title of the third panel, the table of the classes -->
Classes of service

## classes-note
<!-- Shown: the small note at the right of that title -->
Gold · Silver · Bronze

## classes-intro
<!-- Shown: the sentence at the top of the third panel -->
The defaults are the planning numbers for each class. CPU and memory each have their own overcommit; Bronze is the densest. Set how many of each class run on this host.

## row-count
<!-- Shown: the name of the first row of the class table -->
Number of VMs

## row-count-hint
<!-- Shown: the small text under the name of the first row of the class table -->
the mix

## cell-count
<!-- Shown: the accessible name of each number field of the first row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} VMs

## row-cpu-oc
<!-- Shown: the name of the second row of the class table -->
CPU overcommit

## row-cpu-oc-hint
<!-- Shown: the small text under the name of the second row of the class table -->
vCPU : thread

## cell-cpu-oc
<!-- Shown: the accessible name of each number field of the second row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} CPU overcommit

## row-mem-oc
<!-- Shown: the name of the third row of the class table -->
Memory overcommit

## row-mem-oc-hint
<!-- Shown: the small text under the name of the third row of the class table -->
vs DRAM

## cell-mem-oc
<!-- Shown: the accessible name of each number field of the third row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} memory overcommit

## row-vcpu
<!-- Shown: the name of the fourth row of the class table -->
vCPU per VM

## row-vcpu-hint
<!-- Shown: the small text under the name of the fourth row of the class table -->
planning size

## cell-vcpu
<!-- Shown: the accessible name of each number field of the fourth row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} vCPU per VM

## row-cpu-res
<!-- Shown: the name of the fifth row of the class table -->
CPU reserved

## row-cpu-res-hint
<!-- Shown: the small text under the name of the fifth row of the class table -->
share of the VM

## cell-cpu-res
<!-- Shown: the accessible name of each number field of the fifth row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} CPU reservation

## row-mem-res
<!-- Shown: the name of the sixth row of the class table -->
Memory reserved

## row-mem-res-hint
<!-- Shown: the small text under the name of the sixth row of the class table -->
share of the VM

## cell-mem-res
<!-- Shown: the accessible name of each number field of the sixth row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} memory reservation

## row-cpu-peak
<!-- Shown: the name of the seventh row of the class table -->
CPU busy together

## row-cpu-peak-hint
<!-- Shown: the small text under the name of the seventh row of the class table -->
expected peak

## cell-cpu-peak
<!-- Shown: the accessible name of each number field of the seventh row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} CPU peak

## row-mem-peak
<!-- Shown: the name of the eighth row of the class table -->
Memory in use together

## row-mem-peak-hint
<!-- Shown: the small text under the name of the eighth row of the class table -->
expected peak

## cell-mem-peak
<!-- Shown: the accessible name of each number field of the eighth row of the class table, for a screen reader; not seen on the page; {class} is Gold, Silver or Bronze -->
{class} memory peak

## row-alloc
<!-- Shown: the name of the ninth row of the class table -->
Allocation capacity

## row-alloc-hint
<!-- Shown: the small text under the name of the ninth row -->
vCPU · GB

## row-res
<!-- Shown: the name of the tenth row of the class table -->
Reserved per VM

## row-res-hint
<!-- Shown: the small text under the name of the tenth row -->
GHz · GB

## row-util
<!-- Shown: the name of the eleventh row of the class table -->
Expected use per VM

## row-util-hint
<!-- Shown: the small text under the name of the eleventh row -->
vCPU · GB

## stat-vms
<!-- Shown: the first tile under the class table -->
VMs in this mix

## stat-vms-sub
<!-- Shown: the small text under the number of the first tile; {vcpu} and {vram} are numbers -->
{vcpu} vCPU · {vram} GB vRAM

## stat-fits
<!-- Shown: the second tile under the class table -->
Fits before 100%

## stat-fits-sub
<!-- Shown: the small text under the number of the second tile; {exact} is the unrounded number -->
this mix scaled to full capacity ({exact} exact), rounded down

## stat-binding
<!-- Shown: the third tile under the class table -->
Binding constraint

## stat-binding-sub
<!-- Shown: the small text under the number of the third tile; {limit} is the name of the binding model -->
{limit} is the limit

## stat-binding-none
<!-- Shown: the same small text when the inputs give no valid constraint -->
inputs give no valid constraint

## cons-title
<!-- Shown: the title of the panel at the right of the class table -->
Planned consumption

## cons-note
<!-- Shown: the small note at the right of that title -->
aim for 90 to 110%

## model-alloc-desc
<!-- Shown: the sentence under the name of the allocation model -->
Configured size divided by each class’s overcommit, against usable threads and memory.

## model-res-desc
<!-- Shown: the sentence under the name of the reservation model -->
What each class reserves, against the max CPU reservation and usable memory.

## model-util-desc
<!-- Shown: the sentence under the name of the utilisation model -->
Expected use of the configured size, plus hypervisor overhead, against usable capacity.

## cons-cpu
<!-- Shown: the name of the first bar of each model -->
CPU

## cons-memory
<!-- Shown: the name of the second bar of each model -->
Memory

## binding-badge
<!-- Shown: the badge at the right of the name of the binding model; {where} is CPU or memory -->
binding · {where}

## where-cpu
<!-- Shown: the word in that badge when the CPU is the limit -->
CPU

## where-memory
<!-- Shown: the word in that badge when the memory is the limit -->
memory

## verdict-title
<!-- Shown: the bold line of the verdict box; {limit} is the name of the binding model, {percent} its figure and {word} the word of the result card -->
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

## cons-footnote
<!-- Shown: the small sentence under the verdict box -->
You run out of capacity when any number reaches 100%. Green is 90 to 110%; amber is headroom; red is over capacity.

## action-ask
<!-- Shown: the first button under that sentence; an arrow follows -->
Ask about this plan

## action-print
<!-- Shown: the third button under that sentence -->
Print report

## report-title
<!-- Shown: the title of the printed report -->
Capacity plan

## report-subtitle
<!-- Shown: the line under the title of the printed report; {cores} and {memory} are numbers -->
{cores} cores, {memory} GB

## oneclass-title
<!-- Shown: the title of the panel under the class table -->
If the host ran one class

## oneclass-note
<!-- Shown: the small note at the right of that title -->
how many fit, rounded down

## oneclass-intro
<!-- Shown: the sentence at the top of that panel -->
The host is full at the lowest of six numbers. Each class has its own six: the allocation, reservation and utilisation models, each for CPU and memory.

## oneclass-label
<!-- Shown: the name of each row of that panel; {class} is Gold, Silver or Bronze -->
{class} VMs

## guide-title
<!-- Shown: the title of the panel "In the guide" -->
In the guide

## guide-note
<!-- Shown: the small note at the right of that title -->
the book on capacity

## guide-text
<!-- Shown: the paragraph of that panel -->
The book’s mixed-workload example puts utilisation, reservation, allocation and contention together across three classes of service, with a consistent 2x gap between Gold, Silver and Bronze. This planner follows the same model.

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

## sources-title
<!-- Shown: the title of the panel "Sources of the numbers" -->
Sources of the numbers

## sources-note
<!-- Shown: the small note at the right of that title -->
capacity catalog

## sources-text
<!-- Shown: the paragraph of that panel; {commit} is the short name of the catalog version -->
Every overcommit, reservation, expected peak, VM size and overhead is a row of the capacity catalog (export at commit {commit}). Change any input to model your estate; Reset returns to the catalog numbers.

## open-knowledge
<!-- Shown: the first button of that panel -->
Open the knowledge file

## reset
<!-- Shown: the second button of that panel -->
Reset to the catalog numbers

## map-label
<!-- Shown: the label above the row of five boxes at the top, under the title -->
The five steps

## flow-how
<!-- Shown: the sentence under that label, which says the logic of the whole page -->
Three things decide how many VMs fit: what each VM is allocated, what it reserves and what it uses. Each is tested against the CPU and the memory of the host, which gives six numbers. The host is full when the first of the six reaches 100%.

## map-hint
<!-- Shown: the small line under the row of five boxes -->
Each step feeds the next. Select a box to go to its step.

## step-number
<!-- Shown: the small number above the title of each step; {n} is the number of the step -->
Step {n} of 5

## step-1-short
<!-- Shown: the name of step 1 in its box of the map -->
Host

## step-2-short
<!-- Shown: the name of step 2 in its box of the map -->
VM size

## step-3-short
<!-- Shown: the name of step 3 in its box of the map -->
Mix and rules

## step-4-short
<!-- Shown: the name of step 4 in its box of the map -->
Six limits

## step-5-short
<!-- Shown: the name of step 5 in its box of the map -->
Result

## map-1
<!-- Shown: the number in the box of step 1; {threads} and {memory} are numbers -->
{threads} threads · {memory} GB usable

## map-2
<!-- Shown: the number in the box of step 2, the size of one Silver VM; {vcpu} and {memory} are numbers -->
Silver VM {vcpu} vCPU · {memory} GB

## map-3
<!-- Shown: the number in the box of step 3; {total} is the number of VMs planned -->
{total} VMs planned

## map-4
<!-- Shown: the number in the box of step 4; {limit} is the name of the binding model and {percent} its figure -->
{limit} at {percent}

## map-4-none
<!-- Shown: the same, when the inputs give no valid constraint -->
no valid constraint

## map-5
<!-- Shown: the number in the box of step 5; {n} is the number of VMs that fit -->
{n} VMs fit

## map-5-none
<!-- Shown: the same, when the inputs give no valid constraint -->
no answer yet

## takes-from
<!-- Shown: the label of the line in each step that lists what it uses from earlier steps -->
Takes from

## gives
<!-- Shown: the label of the line in each step that lists what it hands to the next step -->
Gives

## step-1-takes
<!-- Shown: the line of step 1, which uses no earlier number -->
Nothing. This is where you start.

## step-1-gives
<!-- Shown: the line of step 1 that names what it hands on -->
The usable threads, the max CPU reservation and the usable memory of one host.

## step-2-takes
<!-- Shown: the line of step 2 -->
The CPU speed from step 1, to turn a CPU reservation into GHz.

## step-2-gives
<!-- Shown: the line of step 2 -->
The size of one VM in each class.

## step-3-takes
<!-- Shown: the line of step 3 -->
The VM sizes from step 2.

## step-3-gives
<!-- Shown: the line of step 3 -->
What one VM of each class is allocated, reserves and is expected to use, and the number of VMs in the mix.

## step-4-takes
<!-- Shown: the line of step 4 -->
The usable capacity of the host from step 1, and the numbers of step 3.

## step-4-gives
<!-- Shown: the line of step 4 -->
Six percentages: the allocation, reservation and utilisation models, each for CPU and for memory.

## step-5-takes
<!-- Shown: the line of step 5 -->
The six percentages from step 4.

## step-5-gives
<!-- Shown: the line of step 5 -->
How many VMs of this mix fit, and which limit stops you first.

## presets-label
<!-- Shown: the label before the three buttons above the class table -->
Start from an example mix

## preset-gold
<!-- Shown: the first of those buttons -->
Mostly Gold

## preset-silver
<!-- Shown: the second of those buttons -->
Mostly Silver

## preset-bronze
<!-- Shown: the third of those buttons -->
Mostly Bronze

## result-title
<!-- Shown: the title of the panel of step 5 -->
How many VMs fit

## result-note
<!-- Shown: the small note at the right of that title -->
the answer

## result-intro
<!-- Shown: the sentence at the top of the panel of step 5 -->
The host is full at the highest of the six numbers of step 4. That limit sets the answer at the top of the page.
