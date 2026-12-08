# Health check

Address: `/health-check`. This file holds the words of the health check page: the start screen, the reading screen, the report, and the buttons, counts and hints around them. A word in braces, such as {count}, is filled in by the page: keep it. Change the text under a heading. Keep each heading. The text of each check and finding is not here yet, and neither are the column and sheet names of the downloads; the README lists where they are typed.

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

## counters-no-rows
<!-- Shown: the message when a counters file has no data rows -->
The file has no data rows.

## counters-missing-columns
<!-- Shown: the message when a counters file lacks columns; {columns} lists them -->
No column for {columns}. The template shows the expected headers.

## counters-no-matching-rows
<!-- Shown: the message when no row of a counters file has both a cluster and a VM name -->
No rows had both a cluster and a VM name.

## counters-column-cpu-ready
<!-- Shown: the name of the CPU ready column in the message about missing columns -->
CPU ready (%)

## counters-column-mem-latency
<!-- Shown: the name of the memory latency column in the message about missing columns -->
memory latency (%)

## counters-column-disk-latency
<!-- Shown: the name of the disk latency column in the message about missing columns -->
disk latency (ms)

## counters-column-dropped-packets
<!-- Shown: the name of the dropped packets column in the message about missing columns -->
dropped packets (count)

## counters-column-cluster
<!-- Shown: the name of the cluster column in the message about missing columns -->
cluster

## counters-column-host
<!-- Shown: the name of the host column in the message about missing columns -->
host

## counters-column-vm
<!-- Shown: the name of the VM column in the message about missing columns -->
VM name

## live-link-bad
<!-- Shown: the message when a live link is not a health check result; {why} is one of the reasons below -->
That live link is not a health-check result ({why}).

## live-link-why-version
<!-- Shown: the reason a live link is refused: its version is unknown -->
unknown version

## live-link-why-no-clusters
<!-- Shown: the reason a live link is refused: it holds no clusters -->
no clusters

## live-link-why-too-many
<!-- Shown: the reason a live link is refused: it holds too many clusters -->
too many clusters

## live-link-why-no-counters
<!-- Shown: the reason a live link is refused: it holds no counters -->
no counters

## live-unnamed-cluster
<!-- Shown: the name of a cluster in a live link that gives none -->
Unnamed cluster

## default-source
<!-- Shown: the name of the source when a live link or a fleet view names none -->
VCF Operations

## fleet-no-vms
<!-- Shown: the message when a fleet view holds no VMs -->
No VMs in this fleet view.

## fleet-default-vcenter
<!-- Shown: the name of the vCenter when a fleet view names none -->
vCenter

## fleet-vcenter-product
<!-- Shown: the product name that a fleet view gives each vCenter -->
VMware vCenter Server

## fleet-file-name
<!-- Shown: the name of one vCenter's export of a fleet view; {vcenter} is the vCenter and {source} where the data came from -->
{vcenter} ({source})

## fleet-esxi-version
<!-- Shown: the ESXi version of a host in a fleet view; {version} is the release -->
VMware ESXi {version}

## fleet-esxi-version-build
<!-- Shown: the ESXi version of a host in a fleet view when the build is known; {version} is the release and {build} the build -->
VMware ESXi {version} build-{build}

## sample-datacenter
<!-- Shown: the datacenter of every host and VM of the sample estate -->
DC-LON

## sample-vcenter
<!-- Shown: the vCenter of the sample estate -->
vcenter.sample.isvara.io

## sample-snapshot-old
<!-- Shown: the name of the older snapshots of the sample estate -->
before-upgrade

## sample-snapshot-recent
<!-- Shown: the name of the newer snapshots of the sample estate -->
pre-patch

## sample-os-windows
<!-- Shown: the Windows guest system of VMs in the sample estate -->
Microsoft Windows Server 2022 (64-bit)

## sample-os-rhel
<!-- Shown: the Red Hat guest system of VMs in the sample estate -->
Red Hat Enterprise Linux 9 (64-bit)

## sample-os-ubuntu
<!-- Shown: the Ubuntu guest system of VMs in the sample estate -->
Ubuntu Linux (64-bit)

## sample-cpu-intel
<!-- Shown: the processor of the larger hosts of the sample estate -->
Intel(R) Xeon(R) Gold 6338

## sample-cpu-amd
<!-- Shown: the processor of the smaller hosts of the sample estate -->
AMD EPYC 7343

## sample-esxi
<!-- Shown: the ESXi version of every host of the sample estate -->
VMware ESXi 8.0.3 build-24280767

## anonymised-note-title
<!-- Shown: the first line of the About sheet of an anonymised workbook -->
Anonymised by the Isvara health check (isvara.io/health-check)

## anonymised-note-names
<!-- Shown: the second line of the About sheet of an anonymised workbook -->
Every VM, host, cluster, datacenter, vCenter, datastore, snapshot and disk name is replaced; the same original always gets the same replacement.

## anonymised-note-columns
<!-- Shown: the third line of the About sheet of an anonymised workbook -->
Only the columns the health check reads are kept: no IP addresses, DNS names, annotations, folders, paths or custom attributes.

## anonymised-note-reuse
<!-- Shown: the fourth line of the About sheet of an anonymised workbook -->
Drop this workbook on the health check to get the same scores as the original.

## anonymised-zombie-message
<!-- Shown: the message of a zombie file in the vHealth sheet of an anonymised workbook -->
Possibly a zombie file

## anonymised-zombie-type
<!-- Shown: the type of a zombie file in the vHealth sheet of an anonymised workbook -->
Zombie

## anonymised-message-removed
<!-- Shown: the message of any other health entry in the vHealth sheet of an anonymised workbook -->
Message removed

## counters-from-live
<!-- Shown: the source of the counters in a report that was read live; {source} is where it was read from -->
read live from {source}

## counters-from-live-at
<!-- Shown: the source of the counters in a report that was read live, with its time; {source} is where it was read from and {at} the time -->
read live from {source} at {at} UTC

## counters-from-export
<!-- Shown: the source of the counters in a report that was read from a file -->
from a VCF Operations export

## report-scope-contention
<!-- Shown: the sentence in the downloads that says contention was scored; {vms} is the number of VMs and {where} where the counters came from -->
Contention (CPU ready, memory and disk latency, dropped packets) is scored on the Operations Score curve from the counters for {vms} VMs, {where}. RVTools figures are read at export time.

## report-scope-snapshot
<!-- Shown: the sentence in the downloads that says contention was not scored -->
RVTools is one snapshot of inventory and configuration. It carries no contention counters (CPU ready, memory and disk latency, dropped packets), so this is not an Operations Score. Add a VCF Operations export of the four counters for that.

## report-basis-threshold
<!-- Shown: the basis of a finding whose number the guide gives -->
guide's threshold

## report-basis-principle
<!-- Shown: the basis of a finding whose number is Isvara's reading of a principle -->
guide's principle, Isvara's bands

## report-default-source
<!-- Shown: the name of the source in the downloads when none is given -->
RVTools export

## report-utc
<!-- Shown: a time in the downloads; {time} is the date and the hour -->
{time} UTC

## report-not-in-export
<!-- Shown: the value in the downloads for a fact that the export does not hold -->
not in the export

## report-none
<!-- Shown: the value in the downloads for an empty list -->
none

## report-na
<!-- Shown: the value in the downloads and the PDF for a score that does not apply -->
n/a

## report-not-scored
<!-- Shown: the band of a cluster that is not scored, in the workbook and the PDF -->
not scored

## report-title
<!-- Shown: the name of the report, on the first row of the workbook and at the top of the PDF -->
Health check

## report-summary-title
<!-- Shown: the first row of the Summary sheet of the workbook -->
Isvara health check

## report-label-exported
<!-- Shown: the label of the export date on the Summary sheet -->
Exported (vMetaData)

## report-label-rvtools-version
<!-- Shown: the label of the RVTools version on the Summary sheet -->
RVTools version

## report-label-vcenter
<!-- Shown: the label of the vCenter on the Summary sheet when there is one -->
vCenter

## report-label-vcenters
<!-- Shown: the label of the vCenters on the Summary sheet when there are several -->
vCenters

## report-label-tabs
<!-- Shown: the label of the tabs read on the Summary sheet -->
Tabs read

## report-label-counters
<!-- Shown: the label of the contention counters on the Summary sheet -->
Contention counters

## report-counters-live
<!-- Shown: the contention counters on the Summary sheet when they were read live; {vms} is the number of VMs and {where} where they came from -->
{vms} VMs, {where}

## report-counters-matched
<!-- Shown: the contention counters on the Summary sheet when they came from a file; {vms} is the number of VMs, {where} where they came from and {matched} how many match the inventory -->
{vms} VMs, {where}, {matched} matched to the RVTools inventory

## report-label-estate-score
<!-- Shown: the label of the estate score on the Summary sheet -->
Estate score (VM-weighted)

## report-label-estate-band
<!-- Shown: the label of the estate band on the Summary sheet -->
Estate band

## report-label-clusters
<!-- Shown: the label of the number of clusters on the Summary sheet -->
Clusters

## report-label-hosts
<!-- Shown: the label of the number of hosts on the Summary sheet -->
Hosts

## report-label-vms
<!-- Shown: the label of the number of VMs on the Summary sheet -->
VMs

## report-label-powered-on
<!-- Shown: the label of the number of powered-on VMs on the Summary sheet -->
Powered on

## report-label-templates
<!-- Shown: the label of the number of templates on the Summary sheet -->
Templates

## report-label-datastores
<!-- Shown: the label of the number of datastores on the Summary sheet -->
Datastores

## report-label-snapshots
<!-- Shown: the label of the number of snapshots on the Summary sheet -->
Snapshots

## report-label-findings
<!-- Shown: the label of the number of findings on the Summary sheet -->
Findings

## report-how-title
<!-- Shown: the heading of the explanation on the Summary sheet -->
How to read this

## report-how-checks
<!-- Shown: the first line of the explanation on the Summary sheet -->
Each check applies a rule from the private-cloud guide at isvara.io. Scores use the site's four bands: green 75-100, yellow 50-74, orange 25-49, red 0-24.

## report-how-weightage
<!-- Shown: the second line of the explanation on the Summary sheet -->
A cluster's score combines its checks with the guide's progressive weightage (green x1, yellow x2, orange x4, red x8). The estate score weights clusters by VM count.

## report-how-overcommit
<!-- Shown: the third line of the explanation on the Summary sheet -->
Overcommit is graded against the cluster's class of service when it has one (Gold, Silver or Bronze, set on the screen or read from the cluster's name); otherwise against the guide's general levels.

## report-how-basis
<!-- Shown: the fourth line of the explanation on the Summary sheet -->
"Basis" says whether the guide gives the number used for red, or only the principle (the band edges are then Isvara's).

## report-not-checked
<!-- Shown: the heading of the list of checks skipped for want of a tab on the Summary sheet -->
Not checked (tab missing from the export)

## report-notes-title
<!-- Shown: the heading of the notes from reading the file on the Summary sheet -->
Notes from reading the file

## report-area-contention
<!-- Shown: the name of the contention area in the Area column of the findings -->
Contention

## report-area-memory
<!-- Shown: the name of the memory area in the Area column of the findings -->
Memory

## report-area-cpu
<!-- Shown: the name of the CPU area in the Area column of the findings -->
CPU

## report-area-storage
<!-- Shown: the name of the storage area in the Area column of the findings -->
Storage

## report-area-config
<!-- Shown: the name of the configuration area in the Area column of the findings -->
Configuration

## report-pdf-exported
<!-- Shown: the export date in the subtitle of the PDF; {date} is the day -->
exported {date}

## report-pdf-no-date
<!-- Shown: the export date in the subtitle of the PDF when the export holds none -->
export date not recorded

## report-pdf-size
<!-- Shown: the size of a cluster in the PDF; {hosts} and {vms} are the counts -->
{hosts} hosts · {vms} VMs

## report-pdf-size-counters
<!-- Shown: the size of a cluster in the PDF that only has counters; {readings} is the number of VMs -->
{readings} VMs (counters)

## report-pdf-score
<!-- Shown: the score of a finding in the PDF; {score} is the number and {band} its band -->
{score}/100 {band}

## report-pdf-totals
<!-- Shown: the counts after the file name at the top of the PDF -->
{clusters} clusters, {hosts} hosts, {vms} VMs

## report-pdf-estate
<!-- Shown: the estate score line of the PDF; {score} is the score with its band and {findings} the number of findings -->
Estate score {score}, VM-weighted. {findings} findings, worst first below.

## report-pdf-clusters
<!-- Shown: the heading of the clusters table in the PDF -->
Clusters

## report-pdf-th-cluster
<!-- Shown: the heading of the first column of the clusters table in the PDF -->
Cluster

## report-pdf-th-score
<!-- Shown: the heading of the last column of the clusters table in the PDF -->
Score

## report-pdf-fix-order
<!-- Shown: the heading of the findings in the PDF -->
Fix in this order

## report-pdf-no-findings
<!-- Shown: the line of the PDF when there is no finding -->
No findings: every check is green.

## report-pdf-more
<!-- Shown: the line of the PDF when more findings exist than it shows; {count} is how many more -->
{count} more in the workbook download.

## report-pdf-review
<!-- Shown: the heading of the items to review in the PDF -->
To review

## report-pdf-about-title
<!-- Shown: the heading of the last section of the PDF -->
About this report

## report-pdf-about
<!-- Shown: the last section of the PDF; {scope} is the sentence that says whether contention was scored -->
Each check applies a rule from the guide; "guide's principle" means the guide gives the rule but not the number, and the band edges are Isvara's. {scope}

## lens-contention
<!-- Shown: the name of the Contention area, in the matrix and the filters -->
Contention

## lens-memory
<!-- Shown: the name of the Memory area -->
Memory

## lens-cpu
<!-- Shown: the name of the CPU area -->
CPU

## lens-storage
<!-- Shown: the name of the Storage area -->
Storage

## lens-config
<!-- Shown: the name of the Configuration area -->
Configuration

## unit-vm-one
<!-- Shown: the noun after a count of one VM, in findings -->
VM

## unit-vm-many
<!-- Shown: the noun after a count of VMs, in findings -->
VMs

## unit-host-one
<!-- Shown: the noun after a count of one host, in findings -->
host

## unit-host-many
<!-- Shown: the noun after a count of hosts, in findings -->
hosts

## unit-powered-off-vm-one
<!-- Shown: the noun after a count of one powered-off VM, in the items to review -->
powered-off VM

## unit-powered-off-vm-many
<!-- Shown: the noun after a count of powered-off VMs, in the items to review -->
powered-off VMs

## unit-orphan-one
<!-- Shown: the noun after a count of one orphaned file, in the items to review -->
orphaned file

## unit-orphan-many
<!-- Shown: the noun after a count of orphaned files, in the items to review -->
orphaned files

## needs-one-tab
<!-- Shown: the reason a check could not run when it needs one RVTools tab; {tab} is the tab name -->
Needs the {tab} tab.

## needs-two-tabs
<!-- Shown: the reason a check could not run when it needs two RVTools tabs; {first} and {second} are the tab names -->
Needs the {first} and {second} tabs.

## skipped-one-tab
<!-- Shown: a line of the list of checks that could not run, for a check that needs one tab; {label} is the check, {tab} the tab -->
{label}: needs the {tab} tab

## skipped-two-tabs
<!-- Shown: a line of the list of checks that could not run, for a check that needs two tabs -->
{label}: needs the {first} and {second} tabs

## value-not-applicable
<!-- Shown: the short reading of a check that does not apply to hosts outside a cluster -->
n/a

## value-no-data
<!-- Shown: the short reading of a check that the export lacks the data for -->
no data

## check-standalone-title
<!-- Shown: the title of a check that does not apply to hosts outside a cluster; {label} is the check -->
{label}: not for standalone hosts

## check-standalone-detail
<!-- Shown: the detail of a check that does not apply to hosts outside a cluster -->
Hosts outside a cluster cannot fail over to one another, so this check does not apply.

## check-not-in-export-title
<!-- Shown: the title of a check that the export lacks the data for; {label} is the check -->
{label}: not in this export

## cluster-standalone
<!-- Shown: the name of the group of hosts that belong to no cluster -->
Standalone hosts

## cluster-label-where
<!-- Shown: a cluster name that repeats, with its vCenter or datacenter; {name} is the cluster, {where} the place -->
{name} ({where})

## finding-ask
<!-- Shown: the question sent to Ask for a finding; {cluster} is the cluster, {source} says where the check came from, {title} and {detail} are the finding -->
In {cluster} (from {source}): {title}. {detail} What does the guide say I should check or change?

## contention-name-cpu-ready
<!-- Shown: the name of the CPU ready counter in findings and checks -->
CPU ready

## contention-name-mem-latency
<!-- Shown: the name of the memory latency counter in findings and checks -->
Memory latency

## contention-name-disk-latency
<!-- Shown: the name of the disk latency counter in findings and checks -->
Disk latency

## contention-name-dropped-packets
<!-- Shown: the name of the dropped packets counter in findings and checks -->
Dropped packets

## reading-packets
<!-- Shown: a counter reading in packets; {value} is the number -->
{value} packets

## reading-ms
<!-- Shown: a counter reading in milliseconds; {value} is the number -->
{value} ms

## contention-missing
<!-- Shown: the reason a contention check could not run -->
Needs the four counters per VM from VCF Operations: RVTools does not carry them.

## contention-rule
<!-- Shown: the rule of a contention check; {name} is the counter in lower case, {limit} the guide's threshold -->
The guide's service-level threshold for {name} is {limit}. Scored on the Operations Score curve (the same one as the dial): a reading at the threshold scores 75, the floor of green, and 4x the threshold scores 0. The cluster's depth is the guide's average of worsts, the mean of its worst 5% of VMs (just the worst VM in a cluster of 20 or fewer), so one outlier VM does not set it; the count over the threshold is the breadth.

## contention-cite
<!-- Shown: the label of the link a contention check points to; {name} is the counter -->
Part 3 · {name}

## contention-title-dropping
<!-- Shown: the title of a finding when VMs drop packets; {count} is the number of VMs with their noun, {value} the worst reading, {vm} the VM -->
{count} dropping packets, worst {value} on {vm}

## contention-title-over
<!-- Shown: the title of a finding when VMs are over a counter's threshold; {name} is the counter, {limit} the threshold -->
{name}: {count} over {limit}, worst {value} on {vm}

## contention-title-none-dropping
<!-- Shown: the title of the check when no VM drops packets -->
No VM dropping packets

## contention-title-within
<!-- Shown: the title of the check when every VM is within a counter's threshold -->
{name} within {limit} on every VM

## contention-detail-dropping
<!-- Shown: the detail of a finding when VMs drop packets; {count} is the VMs over, {of} the VMs read -->
{count} of {of} dropped packets; the worst, {vm}, dropped {value}.

## contention-detail-dropping-none
<!-- Shown: the detail of the check when no VM drops packets; {count} is the VMs read, with their noun -->
None of the {count} dropped a packet.

## contention-detail-tolerates-none
<!-- Shown: the last sentence of the dropped packets detail -->
The guide tolerates none.

## contention-detail-worst
<!-- Shown: the first sentence of the detail of a counter check; {vm} is the worst VM -->
The worst VM, {vm}, reads {value} against the guide's threshold of {limit}.

## contention-detail-over
<!-- Shown: the sentence that counts the VMs over a counter's threshold -->
{count} of {of} are over it.

## contention-detail-over-none
<!-- Shown: the sentence that says no VM is over a counter's threshold; {count} is the VMs read, with their noun -->
None of the {count} is over it.

## contention-detail-average
<!-- Shown: the sentence that says what the depth averages when it is more than the worst VM; {top} is how many VMs, {depth} the average -->
The worst {top} average {depth}, which is what scores.

## cite-compute-configuration
<!-- Shown: the label of the link to the compute configuration of the Book -->
Part 1 · Compute configuration

## review-powered-off-title
<!-- Shown: the title of the powered-off VMs to review; {count} is the VMs with their noun, {size} the space they hold -->
{count} holding {size}

## review-powered-off-detail
<!-- Shown: the detail of the powered-off VMs to review -->
Powered-off VMs still take datastore capacity. The guide: the longer one has been off, the lower the risk of deleting it, ideally with the owner's confirmation.

## review-powered-off-cite
<!-- Shown: the label of the link of the powered-off VMs to review -->
Part 1 · Powered off VM

## review-ha-overhead-title
<!-- Shown: the title of the small cluster to review; {count} is the hosts with their noun, {share} the share held for HA -->
{count}: {share} of the cluster held for HA

## review-ha-overhead-detail
<!-- Shown: the detail of the small cluster to review -->
Small clusters pay a high HA overhead (the guide: "a three-node cluster has 33% overhead while a 10-node cluster has 10%").

## review-cluster-estate
<!-- Shown: the place named for items to review that belong to the whole estate -->
Estate

## review-orphans-title
<!-- Shown: the title of the orphaned files to review; {count} is the files with their noun -->
{count} flagged by RVTools

## review-orphans-detail
<!-- Shown: the detail of the orphaned files to review -->
Files on a datastore no longer associated with any VM. The guide expects orphaned disks to be 0: reclaim them.

## review-orphans-cite
<!-- Shown: the label of the link of the orphaned files to review -->
Part 2 · Datastore analysis
