# Health check

Address: `/health-check`. This file holds the words of the health check page: the start screen, the reading screen, the report, and the buttons, counts and hints around them. A word in braces, such as {count}, is filled in by the page: keep it. Change the text under a heading. Keep each heading. The text of each check and finding, the report downloads and the error messages are not here yet; the README lists where they are typed.

## browser-title
<!-- Shown: the title of the browser tab and of the share link -->
Estate health check

## browser-description
<!-- Shown: the description that search results and shared links show -->
Check every cluster in an RVTools export (.xlsx, .xls or .csv) against the guide: findings ranked worst first, downloadable. Read in your browser.

## schema-description
<!-- Shown: the description of the tool in the data that search engines read -->
Load an RVTools export (.xlsx, .xls or its per-tab .csv files): every cluster is checked against the guide’s rules for memory pressure, overcommit, VM size, datastores, snapshots, HA, VMware Tools and limits, with findings ranked worst first and downloadable as a workbook, CSV or PDF. A per-VM export of the four contention counters is scored on the Operations Score. Files are read in the browser and never uploaded.

## schema-home
<!-- Shown: the name of the first step of the trail in the data that search engines read -->
Home

## schema-health-check
<!-- Shown: the name of the second step of the trail in the data that search engines read -->
Health check

## step-vms
<!-- Shown: the name of the first step while a report loads -->
VMs

## step-vms-read
<!-- Shown: the caption of the first step -->
VMs read

## step-hosts
<!-- Shown: the name of the second step -->
hosts

## step-hosts-read
<!-- Shown: the caption of the second step -->
hosts read

## step-counters
<!-- Shown: the name of the second step when only counters are read -->
counters

## step-counters-read
<!-- Shown: the caption of that step -->
readings scored

## step-clusters
<!-- Shown: the name of the third step -->
clusters

## step-clusters-read
<!-- Shown: the caption of the third step -->
clusters read

## step-checks
<!-- Shown: the name of the fourth step -->
checks

## step-checks-read
<!-- Shown: the caption of the fourth step -->
checks run

## stage-default
<!-- Shown: the first word of the reading screen before a step is named -->
Opening

## step-done
<!-- Shown: the state of a step while a report loads -->
✓ done

## step-reading
<!-- Shown: the state of a step while a report loads -->
reading…

## step-queued
<!-- Shown: the state of a step while a report loads -->
queued

## source-default-report
<!-- Shown: the name of the source when none is known, on the report -->
RVTools export

## sample-line
<!-- Shown: the line under “Try the sample estate” -->
{clusters} clusters, {hosts} hosts, {vms} VMs, as an RVTools export with its counters.

## files-count
<!-- Shown: the name of a drop of several files -->
{count} files

## source-default
<!-- Shown: the name of the source when none is known, before files are added -->
export

## source-added
<!-- Shown: the name of the source when files are added to a report -->
{source} + {name}

## stage-opening
<!-- Shown: the first step while a file opens -->
Opening {name}

## error-file
<!-- Shown: the message when a file cannot be read and gives no reason -->
That file could not be read.

## stage-live
<!-- Shown: the step while a live result opens -->
Opening the live result

## source-live
<!-- Shown: the name of the source of a live result -->
{source} · live

## error-live
<!-- Shown: the message when a live link cannot be opened -->
That live link could not be opened.

## source-sample
<!-- Shown: the name of the source of the sample estate -->
sample estate

## basis-line
<!-- Shown: the tag of a check that rests on a line of the guide -->
guide's line

## basis-principle
<!-- Shown: the tag of a check that rests on a principle of the guide -->
guide's principle

## number-0
<!-- Shown: a count in words, in the headline of the report -->
No

## number-1
<!-- Shown: a count in words, in the headline of the report -->
One

## number-2
<!-- Shown: a count in words, in the headline of the report -->
Two

## number-3
<!-- Shown: a count in words, in the headline of the report -->
Three

## number-4
<!-- Shown: a count in words, in the headline of the report -->
Four

## number-5
<!-- Shown: a count in words, in the headline of the report -->
Five

## number-6
<!-- Shown: a count in words, in the headline of the report -->
Six

## number-7
<!-- Shown: a count in words, in the headline of the report -->
Seven

## number-8
<!-- Shown: a count in words, in the headline of the report -->
Eight

## number-9
<!-- Shown: a count in words, in the headline of the report -->
Nine

## review-powered-off
<!-- Shown: the title of a group under “To review” -->
Powered-off VMs

## review-ha-overhead
<!-- Shown: the title of a group under “To review” -->
HA overhead in small clusters

## review-orphans
<!-- Shown: the title of a group under “To review” -->
Orphaned files

## cell-ready
<!-- Shown: the name of the CPU ready reading in a matrix cell -->
ready

## cell-mem
<!-- Shown: the name of the memory latency reading in a matrix cell -->
mem

## cell-disk
<!-- Shown: the name of the disk latency reading in a matrix cell -->
disk

## cell-dropped
<!-- Shown: the dropped packets reading in a matrix cell -->
{count} dropped

## cell-reading
<!-- Shown: a counter reading in a matrix cell -->
{name} {value}

## source-ops-export
<!-- Shown: where a check came from, in the question sent to Ask -->
a VCF Operations export

## source-rvtools-export
<!-- Shown: where a check came from, in the question sent to Ask -->
an RVTools export

## size-line
<!-- Shown: the size of a cluster under its name in the matrix -->
{hosts} hosts · {vms} VMs

## size-counters-only
<!-- Shown: the size of a cluster known only from the counters -->
{readings} VMs · counters only

## headline-none
<!-- Shown: the headline when no check could run -->
No check could run on this export.

## headline-red-one
<!-- Shown: the headline when one cluster is in the red -->
{count} cluster needs you now.

## headline-red-many
<!-- Shown: the headline when several clusters are in the red -->
{count} clusters need you now.

## headline-amber-one
<!-- Shown: the headline when one cluster needs attention -->
{count} cluster needs attention.

## headline-amber-many
<!-- Shown: the headline when several clusters need attention -->
{count} clusters need attention.

## headline-no-red
<!-- Shown: the headline when no cluster is in the red but there are findings -->
No cluster is in the red.

## headline-all-fine
<!-- Shown: the headline when there are no findings -->
Every cluster is inside the guide's rules.

## summary-missing
<!-- Shown: the line under the headline when no check could run -->
It is missing the tabs or columns the checks need; they are listed below.

## summary-start
<!-- Shown: the line under the headline: where to start -->
Start with {cluster}: {title}.

## summary-pass
<!-- Shown: the line under the headline when every check passed -->
Every check passed.

## meta-cluster-one
<!-- Shown: the count of clusters above the headline, for one cluster -->
{count} cluster

## meta-clusters
<!-- Shown: the count of clusters above the headline -->
{count} clusters

## meta-hosts
<!-- Shown: the count of hosts above the headline -->
{count} hosts

## meta-vms
<!-- Shown: the count of VMs above the headline -->
{count} VMs

## meta-vcenters
<!-- Shown: the count of vCenters above the headline -->
{count} vCenters

## meta-exported
<!-- Shown: the date of the export above the headline -->
exported {date}

## meta-counters
<!-- Shown: where the live counters came from, above the headline -->
counters {source}

## meta-with-counters
<!-- Shown: the note above the headline when counters came with the export -->
with contention counters

## download-report
<!-- Shown: a download link under the headline -->
Report (.xlsx)

## download-findings
<!-- Shown: a download link under the headline -->
Findings (.csv)

## download-pdf
<!-- Shown: a download link under the headline -->
PDF

## download-anonymised
<!-- Shown: a download link under the headline -->
Anonymised export

## download-anonymised-hint
<!-- Shown: the hint of the Anonymised export link -->
Your export with every name replaced, for sharing: drop it here again for the same scores

## download-preparing
<!-- Shown: a download link while the file is made -->
Preparing…

## report-kicker
<!-- Shown: the small line above the headline of a report -->
Health check · {source}

## not-scored
<!-- Shown: the word where a score is missing -->
not scored

## cluster-score
<!-- Shown: the score of the selected cluster -->
{score}/100 · {band}

## cluster-size
<!-- Shown: the size line of the selected cluster -->
{hosts} hosts · {vmsOn} of {vms} VMs on · {vcpus} vCPU on {threads} threads · {vram} of {phys} GiB RAM configured

## cluster-counters-only
<!-- Shown: the size line of a cluster that is only in the counters -->
{readings} VMs in the counters; this cluster is not in an RVTools export

## class-none
<!-- Shown: the choice of no class of service -->
None

## class-graded
<!-- Shown: the line under the class of service buttons when a class is chosen -->
Overcommit graded at {cpu}:1 vCPU and {mem}:1 memory{origin}.

## class-from-name
<!-- Shown: the end of that line when the class comes from the cluster's name -->
, from the cluster's name

## class-pick
<!-- Shown: the line under the class of service buttons when none is chosen -->
Pick the class this cluster is sold as and overcommit is graded against it.

## status-no-data
<!-- Shown: the status of an area without data -->
no data

## status-all-pass
<!-- Shown: the status of an area where every check passes -->
all pass

## checks-only-work
<!-- Shown: the button that folds the list of checks -->
Show only what needs work

## checks-show-all
<!-- Shown: the button that opens the list of all checks -->
Show all {count} checks

## ask-cluster
<!-- Shown: the question that “Ask about” sends for the selected cluster -->
In {cluster} (from {source}), the worst check is: {title}. {detail} Where do I start, according to the guide?

## findings-one
<!-- Shown: the count of findings above the list, for one finding -->
{count} finding

## findings-many
<!-- Shown: the count of findings above the list -->
{count} findings

## finding-open
<!-- Shown: the hint of a cluster name in the list of findings -->
Open {cluster}

## finding-score
<!-- Shown: the score of a finding -->
{score}/100 · {band}

## findings-fewer
<!-- Shown: the button that folds the list of findings -->
Show fewer

## findings-show-all
<!-- Shown: the button that opens the whole list of findings -->
Show all {count} findings

## review-empty
<!-- Shown: the note under “To review” when nothing is listed -->
Nothing to reclaim or redesign in this export.

## review-needs-export
<!-- Shown: the note under “To review” when there is no RVTools export -->
Reclamation and design come from the RVTools export.

## counters-only-text
<!-- Shown: the text of the panel that asks for the RVTools export -->
Scored on contention alone, from {count} VMs {source}. Add the RVTools export to check memory, CPU, storage and configuration too.

## two-sources-live
<!-- Shown: the text of the panel “Two sources, one report” for live counters -->
Contention: {count} VMs {source}, matched to clusters by name. Everything else is from RVTools.

## two-sources-file
<!-- Shown: the text of the panel “Two sources, one report” for a counters file -->
Contention: {count} VMs from VCF Operations, {matched} matched to the RVTools export. Everything else is from RVTools.

## matched-all
<!-- Shown: the word for every VM matched to the RVTools export -->
all

## two-sources-only
<!-- Shown: the end of that text: names found only in the counters -->
Only in the counters: {names}.

## not-checked
<!-- Shown: a line of the list “From this export” -->
Not checked: {item}

## ui-health-check
<!-- Shown: the health check start page: “Health check” -->
Health check

## ui-cluster-scores-from-an-rvtools
<!-- Shown: the health check start page: “Cluster scores from an RVTools export” -->
Cluster scores from an RVTools export

## ui-bring-an-rvtools-export-and
<!-- Shown: the health check start page: “Bring an RVTools export, and the four contention counters…” -->
Bring an RVTools export, and the four contention counters from VCF Operations if you have them.

## ui-drop-an-rvtools-export-here
<!-- Shown: the health check start page: “Drop an RVTools export here” -->
Drop an RVTools export here

## ui-xlsx-xls-or-its-per
<!-- Shown: the health check start page: “.xlsx, .xls or its per-tab .csv files · with the counters…” -->
.xlsx, .xls or its per-tab .csv files · with the counters .csv alongside, if you have it · or click to choose

## ui-read-in-your-browser-never
<!-- Shown: the health check start page: “read in your browser, never uploaded” -->
read in your browser, never uploaded

## ui-vcf-operations-mcp
<!-- Shown: the health check start page: “VCF Operations · MCP” -->
VCF Operations · MCP

## ui-connect-live-data
<!-- Shown: the health check start page: “Connect live data” -->
Connect live data

## ui-your-ai-agent-reads-the
<!-- Shown: the health check start page: “Your AI agent reads the four counters and opens the score…” -->
Your AI agent reads the four counters and opens the scores here.

## ui-connect
<!-- Shown: the health check start page: “Connect →” -->
Connect →

## ui-no-data-to-hand
<!-- Shown: the health check start page: “No data to hand?” -->
No data to hand?

## ui-try-the-sample-estate
<!-- Shown: the health check start page: “Try the sample estate” -->
Try the sample estate

## ui-download-it
<!-- Shown: the health check start page: “Download it” -->
Download it

## ui-load-sample
<!-- Shown: the health check start page: “Load sample →” -->
Load sample →

## ui-no-agent-drop-a-csv
<!-- Shown: the health check start page: “No agent? Drop a CSV of the four counters with the export.” -->
No agent? Drop a CSV of the four counters with the export.

## ui-get-the-template
<!-- Shown: the health check start page: “Get the template ↓” -->
Get the template ↓

## ui-reading-the-export
<!-- Shown: the health check start page: “Reading the export” -->
Reading the export

## ui-in-your-browser-nothing-is
<!-- Shown: the health check start page: “in your browser · nothing is uploaded” -->
in your browser · nothing is uploaded

## ui-ask-where-to-start
<!-- Shown: the health check report: “Ask where to start” -->
Ask where to start

## ui-check-another-export
<!-- Shown: the health check report: “Check another export” -->
Check another export

## ui-download
<!-- Shown: the health check report: “Download” -->
Download

## ui-estate-score
<!-- Shown: the health check report: “estate score” -->
estate score

## ui-health-matrix
<!-- Shown: the health check report: “Health matrix” -->
Health matrix

## ui-worst-check-per-area-click
<!-- Shown: the health check report: “worst check per area · click a cluster” -->
worst check per area · click a cluster

## ui-cluster
<!-- Shown: the health check report: “CLUSTER” -->
CLUSTER

## ui-score
<!-- Shown: the health check report: “SCORE” -->
SCORE

## ui-class-of-service
<!-- Shown: the health check report: “Class of service” -->
Class of service

## ui-classes-of-service
<!-- Shown: the health check report: “Classes of service →” -->
Classes of service →

## ui-no-vms-of-this-cluster
<!-- Shown: the health check report: “No VMs of this cluster are in the counters.” -->
No VMs of this cluster are in the counters.

## ui-ask-about
<!-- Shown: the health check report: “Ask about” -->
Ask about

## ui-show-on-the-guide-map
<!-- Shown: the health check report: “Show on the guide map” -->
Show on the guide map

## ui-fix-in-this-order
<!-- Shown: the health check report: “Fix in this order” -->
Fix in this order

## ui-no-findings-every-check-is
<!-- Shown: the health check report: “No findings: every check is green.” -->
No findings: every check is green.

## ui-ask
<!-- Shown: the health check report: “Ask” -->
Ask

## ui-to-review
<!-- Shown: the health check report: “To review” -->
To review

## ui-not-scored
<!-- Shown: the health check report: “not scored” -->
not scored

## ui-add-the-four-counters
<!-- Shown: the health check report: “Add the four counters” -->
Add the four counters

## ui-rvtools-has-no-contention-counters
<!-- Shown: the health check report: “RVTools has no contention counters, so this is not an Ope…” -->
RVTools has no contention counters, so this is not an Operations Score. Add CPU ready, memory and disk latency and dropped packets per VM from VCF Operations (99th percentile over a month) for a Contention score per cluster.

## ui-add-the-counters-csv
<!-- Shown: the health check report: “Add the counters (.csv)” -->
Add the counters (.csv)

## ui-add-the-rvtools-export
<!-- Shown: the health check report: “Add the RVTools export” -->
Add the RVTools export

## ui-two-sources-one-report
<!-- Shown: the health check report: “Two sources, one report” -->
Two sources, one report

## ui-from-this-export
<!-- Shown: the health check report: “From this export” -->
From this export

## read-no-file
<!-- Shown: the message when no file was chosen -->
No file chosen.

## read-unknown-type
<!-- Shown: the message when a dropped file is of no accepted kind; {names} lists the files -->
{names}: expected an RVTools export (.xlsx, .xls or .csv) or a CSV of the four counters.

## read-too-big
<!-- Shown: the message when the files are over the size limit; {size} and {limit} are megabytes -->
That is {size} MB; the health check reads up to {limit} MB in the browser. Export the vInfo, vCPU, vMemory, vHost, vCluster, vDatastore, vSnapshot, vTools and vPartition tabs only.

## read-unrecognised-csv
<!-- Shown: the message when a CSV is neither an RVTools tab nor a counters export; {name} is the file -->
{name} is neither an RVTools tab (vInfo, vHost, vCluster, ...) nor a per-VM export of the four counters (CPU ready, memory latency, disk latency, dropped packets).

## read-counters-error
<!-- Shown: the message when the counters file has a fault; {name} is the file and {reason} says what is wrong -->
{name}: {reason}

## read-second-export
<!-- Shown: the message when a second RVTools export is added to a report that has one -->
This report already has an RVTools export. To combine exports, choose "Check another export" and drop them together.

## read-empty
<!-- Shown: the message when the export holds no VMs and no hosts -->
No VMs or hosts found. The health check needs at least the vInfo or vHost tab of an RVTools export.

## stage-reading
<!-- Shown: the step while a file is read; {name} is the file -->
Reading {name}

## stage-checking
<!-- Shown: the step while the clusters are checked -->
Checking every cluster

## link-too-long
<!-- Shown: the message when a link is too long; {what} names the link -->
That {what} is too long to be one Isvara made.

## link-damaged
<!-- Shown: the message when a link is damaged; {what} names the link -->
That {what} is damaged: it may have been cut short when it was copied.

## link-no-inflate
<!-- Shown: the message when the browser cannot open a link; {what} names the link -->
This browser cannot open a {what}. Try a current Chrome, Edge, Firefox or Safari.

## link-too-large
<!-- Shown: the message when a link opens to too much data; {what} names the link -->
That {what} is too large to be one Isvara made.

## link-name-live
<!-- Shown: the name of a live link inside the link messages -->
live link

## note-missing-column
<!-- Shown: a note under "From this export" when a tab of the export lacks a column that checks need -->
{tab} has no {columns} column, so the checks that use it are partial.

## note-no-tab
<!-- Shown: the note when no dropped file looks like an RVTools tab -->
None of {names} looks like an RVTools tab.

## error-workbook-unreadable
<!-- Shown: the message when a workbook cannot be opened -->
{name} could not be opened as an Excel workbook: it may be damaged, password-protected or not really a spreadsheet. Export it again from RVTools, or export the tabs as .csv.
