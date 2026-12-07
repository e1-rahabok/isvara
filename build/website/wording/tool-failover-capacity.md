# Failover capacity

Address: `/tools/failover-capacity`. This file holds the words of the failover capacity calculator. Change the text under a heading. Keep each heading, and keep any word in braces, such as {hosts}: the site fills it in. The verdict words ("protected", "tight", "over capacity"), the names of the Book chapters and of the vendor pages, and the text of the copied and printed results are not here. The words of the buttons and links that every tool shares are in common.md.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Failover Capacity

## browser-description
<!-- Shown: the short description that search results show under the title -->
Can you lose a host at peak? Model vSphere HA admission control for N+1 or N+2: the reserve, the post-failure headroom, and the verdict.

## page-name
<!-- Shown: the name of the tool at the top left, after its number, in the line above the title -->
Failover Capacity

## page-title
<!-- Shown: the big title at the top of the page -->
Lose a host at peak.

## page-intro
<!-- Shown: the sentence under the title -->
Size the cluster, set the host failures it must survive, and see what is left.

## verdict-kicker
<!-- Shown: the small heading at the top of the result card; {failures} is the number of host failures -->
N+{failures} verdict

## result-line
<!-- Shown: the line under the big percentage; {resource} is CPU or Memory, {failures} the host failures and {hosts} the hosts -->
{resource} on the survivors after losing {failures} of {hosts} hosts

## resource-cpu
<!-- Shown: the name of the processor resource -->
CPU

## resource-memory
<!-- Shown: the name of the memory resource -->
Memory

## resource-memory-inline
<!-- Shown: the name of the memory resource inside the verdict sentence -->
memory

## grid-summary
<!-- Shown: under the picture of the hosts; {hosts} is the number of hosts and {failures} the host failures -->
{hosts} hosts · lose {failures}

## grid-tile
<!-- Shown: under the picture of the hosts, when a tile stands for several hosts; {hosts} is how many -->
each tile ≈ {hosts} hosts

## cluster-title
<!-- Shown: the heading of the first panel -->
The cluster

## cluster-note
<!-- Shown: the small note beside that heading -->
peak load, per cluster

## failures-label
<!-- Shown: the label above the buttons that set the host failures, and the name of that group for a screen reader -->
Host failures to tolerate

## hosts-label
<!-- Shown: the label of the number of hosts -->
Hosts in the cluster

## hosts-unit
<!-- Shown: the unit beside the number of hosts -->
hosts

## cores-label
<!-- Shown: the label of the cores of a host -->
Cores per host

## cores-unit
<!-- Shown: the unit beside the cores -->
cores

## clock-label
<!-- Shown: the label of the speed of a core -->
Clock per core

## clock-unit
<!-- Shown: the unit beside the clock speed -->
GHz

## ram-label
<!-- Shown: the label of the memory of a host -->
RAM per host

## ram-unit
<!-- Shown: the unit beside the memory of a host -->
GB

## cpu-load-label
<!-- Shown: the label of the slider for the processor load at peak -->
Peak CPU consumed

## ram-load-label
<!-- Shown: the label of the slider for the memory load at peak -->
Peak RAM consumed

## percent-unit
<!-- Shown: the unit beside a slider -->
%

## happens-title
<!-- Shown: the heading of the second panel -->
When it happens

## happens-note
<!-- Shown: the small note beside that heading -->
hatched: HA reserve

## bar-used
<!-- Shown: above each bar; {used} and {total} are numbers and {unit} is GHz or GB -->
{used} of {total} {unit} used

## bar-today
<!-- Shown: the label of the first bar -->
today

## bar-after
<!-- Shown: the label of the second bar -->
after

## bar-reserve-title
<!-- Shown: the pop-up on the hatched part of the first bar -->
HA admission-control reserve

## bar-reserve
<!-- Shown: under each bar, on the left; {reserve} is a number and {unit} is GHz or GB -->
reserve {reserve} {unit}

## bar-survivors
<!-- Shown: under each bar, on the right; {pct} is the load as a percentage -->
{pct}% of survivors

## verdict-title
<!-- Shown: the title of the verdict box; {failures} is the number of host failures and {word} the verdict word -->
N+{failures}: {word}.

## verdict-text
<!-- Shown: the text of the verdict box; {failures} and {hosts} are numbers, {resource} is CPU or memory, {pct} marks the percentage and {note} is the verdict's note -->
Losing {failures} of {hosts} hosts leaves the {resource} of the survivors at {pct}: {note}.

## breach-note
<!-- Shown: the note under the verdict when the peak load already uses the reserve; {reserve} is the reserve as a percentage -->
Peak consumption already eats into the admission-control reserve ({reserve}% with the default percentage policy). HA would block new reservations at this level, and reserved-but-unprotected load is exactly what fails to restart.

## stat-stay-label
<!-- Shown: the label of the first figure under the panels -->
Stay at or below

## stat-stay-sub
<!-- Shown: the line under the first figure, for one host failure -->
of the full cluster to stay green after {failures} failure

## stat-stay-sub-many
<!-- Shown: the line under the first figure, for several host failures -->
of the full cluster to stay green after {failures} failures

## stat-reserve-label
<!-- Shown: the label of the second figure -->
HA reserve

## stat-reserve-sub
<!-- Shown: the line under the second figure; {failures} and {hosts} are numbers -->
{failures}/{hosts}, the default cluster resource percentage

## stat-survivors-label
<!-- Shown: the label of the third figure -->
Survivors

## stat-survivors-sub
<!-- Shown: the line under the third figure; {ghz} and {gb} are numbers -->
{ghz} GHz · {gb} GB

## green-note
<!-- Shown: the small note under the figures -->
Green means the survivors run at or below 90%. Slot policy and dedicated failover hosts reserve differently from the percentage policy modelled here.

## ask-button
<!-- Shown: the button that asks Agent E2 about this cluster -->
Ask about this cluster

## copy-button
<!-- Shown: the button that copies the result as Markdown -->
Copy as Markdown

## print-button
<!-- Shown: the button that prints the result -->
Print the result

## guide-title
<!-- Shown: the heading of the panel about the Book -->
In the guide

## guide-note
<!-- Shown: the small note beside that heading -->
the book on HA

## guide-text
<!-- Shown: the text in that panel -->
The book reads availability at the provider layer from the vSphere Availability dashboard, which assumes an N+1 design, and recommends enabling HA admission control.

## guide-link
<!-- Shown: the label above the links to the chapters -->
Open the chapter
