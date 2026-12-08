# Advanced troubleshooting

Address: `/tools/advanced-troubleshooting`. This file holds the words of the advanced troubleshooting page: the title, the lines above and below the map, the four regions, the words in each box's detail panel, and the speaker notes of the talk, shown as the short "From the talk" list inside each open box of the map. A note is named by its box, its number, and whether the entry is its title or its note. Change the text under a heading. Keep each heading. The words on the box fronts and the link names are here too. The words of the buttons and links that every tool shares are in common.md.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Advanced Troubleshooting

## browser-description
<!-- Shown: the short description that search results show under the title -->
The five troubleshooting checks, the three maturity levels and the operating model behind them.

## page-name
<!-- Shown: the name of the tool at the top left, after its number, in the line above the title -->
Advanced Troubleshooting

## page-title
<!-- Shown: the big title at the top of the page -->
Advanced Troubleshooting.

## page-intro
<!-- Shown: the sentence under the title -->
The best troubleshooting is not having to. Click a box to read more.

## map-hint
<!-- Shown: the line under the map -->
Click a box to read more, and click it again to close it. The link under a box opens that section of the guide.

## regions-title
<!-- Shown: the heading of the panel that lists the four regions -->
The four regions

## regions-tag
<!-- Shown: the small note beside that heading -->
one argument, left to right

## region-incident
<!-- Shown: the name of the first region -->
The incident

## region-incident-note
<!-- Shown: the line under the name of the first region -->
The unit of cost. Only the first outage is forgiven, and the RCA has exactly one required output: an alert.

## region-availability
<!-- Shown: the name of the second region -->
Availability

## region-availability-note
<!-- Shown: the line under the name of the second region -->
Up or down, input is a log message. Three maturity levels, and the rails get shorter as you climb them.

## region-performance
<!-- Shown: the name of the third region -->
Performance

## region-performance-note
<!-- Shown: the line under the name of the third region -->
Up but slow, input is a metric. Any slowness reduces to five checks, and two of them carry the whole branch.

## region-model
<!-- Shown: the name of the fourth region -->
The operating model

## region-model-note
<!-- Shown: the line under the name of the fourth region -->
Reactive and proactive tracks landing on the same finite set of remediations. Each pass moves work out of the reactive track.

## ask-label
<!-- Shown: the label of the button that asks about the five checks -->
Ask about the five checks

## cites-label
<!-- Shown: the label above the link to the guide -->
Read in the guide

## premise-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the premise box -->
Advanced Troubleshooting

## premise-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the premise box -->
Open cold. The audience came for a troubleshooting talk — tell them the goal is to need less of it. Pause after the headline.

## premise-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the premise box -->
The premise

## premise-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the premise box -->
If a slowness was avoidable, troubleshooting it later is a symptom. Then clear the two obvious objections: security is forensics, capacity shortfall is prevented by policy.

## premise-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the premise box -->
The whole argument

## premise-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the premise box -->
Pull all the way out. Four regions, one loop that returns to where it started. Tell them you will walk it left to right and end back here.

## premise-4-title
<!-- Shown: the title of note 4 in the "From the talk" list of the premise box -->
The closed loop

## premise-4-note
<!-- Shown: the text of note 4 in the "From the talk" list of the premise box -->
Back to the whole map. Each pass around the loop moves work out of the reactive track. Close on the premise: good troubleshooting means you rarely have to troubleshoot.

## incident-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the incident box -->
Incident

## incident-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the incident box -->
The incident is the unit of cost in this talk. Only the first one is forgiven — by customers and by leadership.

## incident-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the incident box -->
First and second occurrence

## incident-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the incident box -->
The root cause analysis (RCA) has exactly one required output: an alert. Say it twice. The whole cost of the first incident is the price of not having had one yet.

## availability-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the availability box -->
Availability

## availability-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the availability box -->
Out through the whole map, then down into the other half of the problem space. Input is a log message. Up or down — black and white, even when it flips.

## availability-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the availability box -->
Three maturity levels

## availability-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the availability box -->
Point at the length of the rails. The words matter less. Six steps, then four, then two. In the ideal row there is no Issue box at all.

## availability-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the availability box -->
Availability

## availability-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the availability box -->
Surface again before branching. The three rungs are behind you; what follows hangs off this card.

## codifying-incident-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the codifying incident box -->
Codifying an incident

## codifying-incident-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the codifying incident box -->
How the lesson actually gets closed out. A recommendation on file is not an implementation.

## codifying-incident-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the codifying incident box -->
Alert and health check

## codifying-incident-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the codifying incident box -->
If it happened on VM 007, nobody analysed your other thousand VMs. And watch for alert storms — review the whole set top-down every time you add one.

## performance-troubleshooting-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the performance troubleshooting box -->
The whole argument

## performance-troubleshooting-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the performance troubleshooting box -->
Availability is closed out. Show where you are before opening the half of the talk that carries the weight.

## performance-troubleshooting-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the performance troubleshooting box -->
Performance

## performance-troubleshooting-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the performance troubleshooting box -->
The second problem type, and the one actually within your control. The input is a metric and never a log.

## performance-troubleshooting-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the performance troubleshooting box -->
Three maturity levels

## performance-troubleshooting-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the performance troubleshooting box -->
Same three rungs, deliberately parallel to availability. The manual row has no RCA at the end of it — that is the whole failure.

## performance-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the performance box -->
The five checks

## performance-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the performance box -->
The structural claim of the talk. When slowness happens, the list of things to check is finite.

## performance-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the performance box -->
One check, then four

## performance-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the performance box -->
Monitoring covers exactly one of the five. Observable does not mean debuggable — you cannot step through a private cloud like code.

## performance-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the performance box -->
The five checks

## performance-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the performance box -->
This card is the hub for everything that follows. Come back to it each time so the branch you take next is obvious.

## performance-4-title
<!-- Shown: the title of note 4 in the "From the talk" list of the performance box -->
The five checks

## performance-4-note
<!-- Shown: the text of note 4 in the "From the talk" list of the performance box -->
One check down. Return to the hub before taking the next one.

## performance-5-title
<!-- Shown: the title of note 5 in the "From the talk" list of the performance box -->
The five checks

## performance-5-note
<!-- Shown: the text of note 5 in the "From the talk" list of the performance box -->
That is consumption walked all the way to the bottom. Back to the hub for the check that is left.

## performance-6-title
<!-- Shown: the title of note 6 in the "From the talk" list of the performance box -->
All of that was one branch

## performance-6-note
<!-- Shown: the text of note 6 in the "From the talk" list of the performance box -->
Pull back over the performance region. Everything they just saw hangs off two of the five checks. That is the scale of the thing.

## performance-metrics-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the performance metrics box -->
Contention — Performance (%)

## performance-metrics-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the performance metrics box -->
This is the artefact people photograph. How deep is the single worst VM; how broad is the 90th percentile. Different fixes.

## capacity-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the capacity box -->
Consumption

## capacity-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the capacity box -->
Check two. Consumption is the why behind contention.

## capacity-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the capacity box -->
Consumption — four shapes

## capacity-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the capacity box -->
The one that surprises people is concurrent peak: security scans across hundreds of guests at the same hour.

## capacity-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the capacity box -->
Consumption

## capacity-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the capacity box -->
Consumption has a chain of its own hanging off it. Surface here, then walk it to the bottom before returning to the five checks.

## configuration-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the configuration box -->
Configuration

## configuration-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the configuration box -->
Check three, and the one nobody budgets for.

## configuration-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the configuration box -->
Configuration — three kinds

## configuration-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the configuration box -->
Land the last one: complexity may never cost latency, it quietly costs money. Track it even when nothing is slow.

## capacity-management-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the capacity management box -->
Capacity management

## capacity-management-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the capacity management box -->
Maximise consumption, minimise contention, stay under the SLA.

## capacity-management-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the capacity management box -->
Two dimensions

## capacity-management-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the capacity management box -->
Counter-intuitive ideal: low capacity remaining with high time remaining. Well used, no risk of running out.

## capacity-management-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the capacity management box -->
Capacity management

## capacity-management-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the capacity management box -->
Surface again. The decision that follows is the one these two dimensions feed.

## stop-provisioning-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the stop provisioning box -->
Stop provisioning

## stop-provisioning-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the stop provisioning box -->
The decision the whole chain has been building to. Is this cluster full?

## stop-provisioning-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the stop provisioning box -->
The rule, and the 36th minute

## stop-provisioning-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the stop provisioning box -->
Dwell on 36, the 36th-worst minute. The average hides it. Then let the room play the machine below before revealing its answer.

## stop-provisioning-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the stop provisioning box -->
Stop provisioning

## stop-provisioning-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the stop provisioning box -->
That rule consults one more number when both dimensions are orange. Surface before going after it.

## risk-metrics-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the risk metrics box -->
Risk (%)

## risk-metrics-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the risk metrics box -->
Reality versus risk. Actual versus potential.

## risk-metrics-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the risk metrics box -->
Red thresholds

## risk-metrics-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the risk metrics box -->
Read early enough and you never troubleshoot at all. The last row is the least obvious number in the set.

## risk-metrics-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the risk metrics box -->
Risk (%)

## risk-metrics-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the risk metrics box -->
One row in that table earns a card of its own. Surface, then go to it.

## cluster-imbalance-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the cluster imbalance box -->
Cluster imbalance

## cluster-imbalance-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the cluster imbalance box -->
That last row gets its own card: high hosts against low hosts, collapsed to one score.

## cluster-imbalance-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the cluster imbalance box -->
High, low, and everything between

## cluster-imbalance-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the cluster imbalance box -->
Deliberately asymmetric bars. 90 not 100, because a host pegged for 300 seconds is already too late. Everything between counts for neither, on purpose.

## advanced-ops-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the advanced ops box -->
The whole argument

## advanced-ops-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the advanced ops box -->
Diagnosis is done. One region left, and it is the one that makes the rest rarer.

## advanced-ops-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the advanced ops box -->
Advanced operations

## advanced-ops-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the advanced ops box -->
Everything so far was diagnosis. This is the model that makes diagnosis rarer.

## advanced-ops-3-title
<!-- Shown: the title of note 3 in the "From the talk" list of the advanced ops box -->
Reactive and proactive

## advanced-ops-3-note
<!-- Shown: the text of note 3 in the "From the talk" list of the advanced ops box -->
Both tracks land on the same finite set of remediations. Reactive shrinks only if you keep codifying.

## alerts-1-title
<!-- Shown: the title of note 1 in the "From the talk" list of the alerts box -->
Alerts

## alerts-1-note
<!-- Shown: the text of note 1 in the "From the talk" list of the alerts box -->
The backstop at the end of the line.

## alerts-2-title
<!-- Shown: the title of note 2 in the "From the talk" list of the alerts box -->
Alerts, first to last

## alerts-2-note
<!-- Shown: the text of note 2 in the "From the talk" list of the alerts box -->
Land this hard. If your operations day starts with the alert queue, the order is inverted.

## detail-advanced-ops-01
<!-- Shown: text in the detail panel of the advanced operations box -->
Reactive

## detail-advanced-ops-02
<!-- Shown: text in the detail panel of the advanced operations box -->
Complaint or alert → walk the same four checks by hand: availability, configuration, capacity, known bugs.

## detail-advanced-ops-03
<!-- Shown: text in the detail panel of the advanced operations box -->
Proactive

## detail-advanced-ops-04
<!-- Shown: text in the detail panel of the advanced operations box -->
Daily automated health check · Insight · Performance Quantification · Monthly Baselining.

## detail-advanced-ops-05
<!-- Shown: text in the detail panel of the advanced operations box -->
Human Expert

## detail-advanced-ops-06
<!-- Shown: text in the detail panel of the advanced operations box -->
Finite Remediation Action

## detail-advanced-ops-07
<!-- Shown: text in the detail panel of the advanced operations box -->
Reactive resolves straight to the action. Proactive findings pass through the expert first — they matter, and they can wait for the expert. Both land on the same closed set, and the same last resort: move the workload out.

## detail-alerts-01
<!-- Shown: text in the detail panel of the alerts box -->
An alert firing means every scheduled check above it already missed the problem.

## detail-alerts-02
<!-- Shown: text in the detail panel of the alerts box -->
A negative guard rail — the last thing in your day that should ever be new information. Week to year, L2 does the deep analysis and long-term planning across capacity, performance and configuration: the same three checks, on a much longer horizon.

## detail-availability-01
<!-- Shown: text in the detail panel of the availability box -->
Manual

## detail-availability-02
<!-- Shown: text in the detail panel of the availability box -->
Issue!

## detail-availability-03
<!-- Shown: text in the detail panel of the availability box -->
Analysis

## detail-availability-04
<!-- Shown: text in the detail panel of the availability box -->
Upload Logs

## detail-availability-05
<!-- Shown: text in the detail panel of the availability box -->
┄▶

## detail-availability-06
<!-- Shown: text in the detail panel of the availability box -->
Waiting

## detail-availability-07
<!-- Shown: text in the detail panel of the availability box -->
Check the rest

## detail-availability-08
<!-- Shown: text in the detail panel of the availability box -->
Optimized

## detail-availability-09
<!-- Shown: text in the detail panel of the availability box -->
Issue!

## detail-availability-10
<!-- Shown: text in the detail panel of the availability box -->
Joint Analysis

## detail-availability-11
<!-- Shown: text in the detail panel of the availability box -->
RCA Report

## detail-availability-12
<!-- Shown: text in the detail panel of the availability box -->
Alert Setup

## detail-availability-13
<!-- Shown: text in the detail panel of the availability box -->
Ideal

## detail-availability-14
<!-- Shown: text in the detail panel of the availability box -->
Call Home

## detail-availability-15
<!-- Shown: text in the detail panel of the availability box -->
Preventive Action

## detail-availability-16
<!-- Shown: text in the detail panel of the availability box -->
There is no "Issue!" box in the ideal row at all. Every arrow you delete from the manual row is time your customers stop feeling.

## detail-capacity-management-01
<!-- Shown: text in the detail panel of the capacity management box -->
Dimension 01 · Consumption

## detail-capacity-management-02
<!-- Shown: text in the detail panel of the capacity management box -->
Capacity Remaining (%)

## detail-capacity-management-03
<!-- Shown: text in the detail panel of the capacity management box -->
— from predictive projection. Ideal pairs a

## detail-capacity-management-04
<!-- Shown: text in the detail panel of the capacity management box -->
low

## detail-capacity-management-05
<!-- Shown: text in the detail panel of the capacity management box -->
capacity remaining with a

## detail-capacity-management-06
<!-- Shown: text in the detail panel of the capacity management box -->
high

## detail-capacity-management-07
<!-- Shown: text in the detail panel of the capacity management box -->
time remaining.

## detail-capacity-management-08
<!-- Shown: text in the detail panel of the capacity management box -->
Time Remaining (days)

## detail-capacity-management-09
<!-- Shown: text in the detail panel of the capacity management box -->
— the runway. Set the threshold to your procurement window.

## detail-capacity-management-10
<!-- Shown: text in the detail panel of the capacity management box -->
Dimension 02 · Contention

## detail-capacity-management-11
<!-- Shown: text in the detail panel of the capacity management box -->
Performance (%)

## detail-capacity-management-12
<!-- Shown: text in the detail panel of the capacity management box -->
— actual slowness. 20-second average, reported every 5 minutes.

## detail-capacity-management-13
<!-- Shown: text in the detail panel of the capacity management box -->
Performance Risk (%)

## detail-capacity-management-14
<!-- Shown: text in the detail panel of the capacity management box -->
— potential slowness. A leading indicator that triggers remediation before it happens.

## detail-capacity-01
<!-- Shown: text in the detail panel of the capacity box -->
Utilization, reservation, allocation — across CPU, memory, disk, network. Disk means input and output operations per second (IOPS) and throughput; network means packets/sec and throughput, each direction.

## detail-capacity-02
<!-- Shown: text in the detail panel of the capacity box -->
One area saturates while the average looks fine. Inter-node across a cluster is usually a monster consumer; intra-node inside a host is usually NUMA.

## detail-capacity-03
<!-- Shown: text in the detail panel of the capacity box -->
Workloads peak together and the combined spike saturates a resource that looked fine on average. Classic trigger: security scans across hundreds of guests at once.

## detail-capacity-04
<!-- Shown: text in the detail panel of the capacity box -->
One oversized VM or pod relative to its provider. Multi-chip-module CPUs compound it — NUMA effects now appear inside a single socket.

## detail-cluster-imbalance-01
<!-- Shown: text in the detail panel of the cluster imbalance box -->
↑ Core utilization

## detail-cluster-imbalance-02
<!-- Shown: text in the detail panel of the cluster imbalance box -->
High

## detail-cluster-imbalance-03
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Low

## detail-cluster-imbalance-04
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Thread utilization →

## detail-cluster-imbalance-05
<!-- Shown: text in the detail panel of the cluster imbalance box -->
High

## detail-cluster-imbalance-06
<!-- Shown: text in the detail panel of the cluster imbalance box -->
— core > 90% and thread > 80%. The limit is 90 because by the time a host is pegged for 300 seconds it's already too late, and NUMA means some cores struggle while others idle.

## detail-cluster-imbalance-07
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Low

## detail-cluster-imbalance-08
<!-- Shown: text in the detail panel of the cluster imbalance box -->
— core < 50% and thread < 40%. A gap wide enough to be operationally meaningful.

## detail-cluster-imbalance-09
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Everything between counts for neither, on purpose.

## detail-cluster-imbalance-10
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Red

## detail-cluster-imbalance-11
<!-- Shown: text in the detail panel of the cluster imbalance box -->
= high hosts with nowhere to migrate to.

## detail-cluster-imbalance-12
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Green

## detail-cluster-imbalance-13
<!-- Shown: text in the detail panel of the cluster imbalance box -->
= balanced and well used.

## detail-cluster-imbalance-14
<!-- Shown: text in the detail panel of the cluster imbalance box -->
Grey

## detail-cluster-imbalance-15
<!-- Shown: text in the detail panel of the cluster imbalance box -->
= wasted capacity. Built from host counts, so a 4-host and a 64-host cluster compare directly.

## detail-codifying-incident-01
<!-- Shown: text in the detail panel of the codifying an incident box -->
Incident!

## detail-codifying-incident-02
<!-- Shown: text in the detail panel of the codifying an incident box -->
Vendor Recommendation

## detail-codifying-incident-03
<!-- Shown: text in the detail panel of the codifying an incident box -->
Holistic Review

## detail-codifying-incident-04
<!-- Shown: text in the detail panel of the codifying an incident box -->
The vendor scopes their fix to the object that broke. If it happened on VM 007, nobody analysed your other thousand VMs.

## detail-codifying-incident-05
<!-- Shown: text in the detail panel of the codifying an incident box -->
Watch for alert storms

## detail-codifying-incident-06
<!-- Shown: text in the detail panel of the codifying an incident box -->
Review the whole alert set top-down, as one integrated system, whenever you add something new — and make sure remediation actions never conflict.

## detail-configuration-01
<!-- Shown: text in the detail panel of the configuration box -->
Incorrect

## detail-configuration-02
<!-- Shown: text in the detail panel of the configuration box -->
— violates best practice or your own standard. Security controls especially can cost performance.

## detail-configuration-03
<!-- Shown: text in the detail panel of the configuration box -->
Outdated

## detail-configuration-04
<!-- Shown: text in the detail panel of the configuration box -->
— check the whole system before updating one part, and never assume a fix was back-ported.

## detail-configuration-05
<!-- Shown: text in the detail panel of the configuration box -->
Complex

## detail-configuration-06
<!-- Shown: text in the detail panel of the configuration box -->
— may never cost latency. It quietly costs money instead.

## detail-configuration-07
<!-- Shown: text in the detail panel of the configuration box -->
Track suboptimal configuration even when nothing is slow today.

## detail-incident-01
<!-- Shown: text in the detail panel of the incident box -->
1st occurrence · nothing in place to catch it

## detail-incident-02
<!-- Shown: text in the detail panel of the incident box -->
Issue!

## detail-incident-03
<!-- Shown: text in the detail panel of the incident box -->
— time elapses —▶

## detail-incident-04
<!-- Shown: text in the detail panel of the incident box -->
Troubleshoot + RCA

## detail-incident-05
<!-- Shown: text in the detail panel of the incident box -->
Alert Set

## detail-incident-06
<!-- Shown: text in the detail panel of the incident box -->
2nd occurrence · the alert already exists

## detail-incident-07
<!-- Shown: text in the detail panel of the incident box -->
Alert Triggered

## detail-incident-08
<!-- Shown: text in the detail panel of the incident box -->
— fast —▶

## detail-incident-09
<!-- Shown: text in the detail panel of the incident box -->
Same problem · minutes

## detail-incident-10
<!-- Shown: text in the detail panel of the incident box -->
Similar problem · the hour

## detail-incident-11
<!-- Shown: text in the detail panel of the incident box -->
The whole cost of the first incident is the price of not yet having an alert. That RCA's one required output is an alert — so the next occurrence never pays it again.

## detail-performance-metrics-01
<!-- Shown: text in the detail panel of the performance metrics box -->
Worst peak, all VMs

## detail-performance-metrics-02
<!-- Shown: text in the detail panel of the performance metrics box -->
How deep

## detail-performance-metrics-03
<!-- Shown: text in the detail panel of the performance metrics box -->
is the single worst VM.

## detail-performance-metrics-04
<!-- Shown: text in the detail panel of the performance metrics box -->
How broad

## detail-performance-metrics-05
<!-- Shown: text in the detail panel of the performance metrics box -->
is the 90th percentile across all of them — halve every number above. One bad actor can't hide a widespread problem.

## detail-performance-troubleshooting-01
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Manual

## detail-performance-troubleshooting-02
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Blame Storming

## detail-performance-troubleshooting-03
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Ping Pong

## detail-performance-troubleshooting-04
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
No RCA

## detail-performance-troubleshooting-05
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Optimized

## detail-performance-troubleshooting-06
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
SLA breached

## detail-performance-troubleshooting-07
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Big Picture

## detail-performance-troubleshooting-08
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Joint Analysis

## detail-performance-troubleshooting-09
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
RCA

## detail-performance-troubleshooting-10
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Alert Setup

## detail-performance-troubleshooting-11
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Ideal

## detail-performance-troubleshooting-12
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
KPI crossed

## detail-performance-troubleshooting-13
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Remediation

## detail-performance-troubleshooting-14
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Optimization

## detail-performance-troubleshooting-15
<!-- Shown: text in the detail panel of the performance troubleshooting box -->
Nobody owns the "what" in the manual row, so every team argues from opinion. The ideal row fires on a leading KPI, before the SLA breaks — so it isn't an incident at all.

## detail-performance-01
<!-- Shown: text in the detail panel of the performance box -->
Monitoring

## detail-performance-02
<!-- Shown: text in the detail panel of the performance box -->
1 check

## detail-performance-03
<!-- Shown: text in the detail panel of the performance box -->
Contention — the "What"

## detail-performance-04
<!-- Shown: text in the detail panel of the performance box -->
The primary metric. Defines the problem and quantifies the slowness. Start here.

## detail-performance-05
<!-- Shown: text in the detail panel of the performance box -->
Troubleshooting

## detail-performance-06
<!-- Shown: text in the detail panel of the performance box -->
4 checks

## detail-performance-07
<!-- Shown: text in the detail panel of the performance box -->
Observable doesn't mean debuggable. You can't step through a private cloud like code — you reason from these five.

## detail-premise-01
<!-- Shown: text in the detail panel of the premise box -->
If a slowness was avoidable, troubleshooting it later is a sign your architecture or operations already failed upstream.

## detail-premise-02
<!-- Shown: text in the detail panel of the premise box -->
Explicitly out of scope

## detail-premise-03
<!-- Shown: text in the detail panel of the premise box -->
Security

## detail-premise-04
<!-- Shown: text in the detail panel of the premise box -->
Forensic work after an attacker is already in — not troubleshooting.

## detail-premise-05
<!-- Shown: text in the detail panel of the premise box -->
Capacity Shortfall

## detail-premise-06
<!-- Shown: text in the detail panel of the premise box -->
Prevented by policy and automatic closure, so nobody diagnoses it.

## detail-risk-metrics-01
<!-- Shown: text in the detail panel of the risk metrics box -->
Red thresholds

## detail-risk-metrics-02
<!-- Shown: text in the detail panel of the risk metrics box -->
ESXi CPU thread utilization

## detail-risk-metrics-03
<!-- Shown: text in the detail panel of the risk metrics box -->
Net CPU overcommit ratio

## detail-risk-metrics-04
<!-- Shown: text in the detail panel of the risk metrics box -->
ESXi memory ballooned

## detail-risk-metrics-05
<!-- Shown: text in the detail panel of the risk metrics box -->
Net memory overcommit

## detail-risk-metrics-06
<!-- Shown: text in the detail panel of the risk metrics box -->
ESXi CPU imbalance

## detail-risk-metrics-07
<!-- Shown: text in the detail panel of the risk metrics box -->
CPU monster VM ÷ host

## detail-risk-metrics-08
<!-- Shown: text in the detail panel of the risk metrics box -->
ESXi disk IOPS

## detail-risk-metrics-09
<!-- Shown: text in the detail panel of the risk metrics box -->
Memory monster VM ÷ host

## detail-risk-metrics-10
<!-- Shown: text in the detail panel of the risk metrics box -->
Percentage of vMotion

## detail-risk-metrics-11
<!-- Shown: text in the detail panel of the risk metrics box -->
Inter-host CPU imbalance

## detail-risk-metrics-12
<!-- Shown: text in the detail panel of the risk metrics box -->
That last row — inter-host CPU imbalance — is the least obvious number in the whole set. It gets its own card.

## detail-stop-provisioning-01
<!-- Shown: text in the detail panel of the stop provisioning box -->
No

## detail-stop-provisioning-02
<!-- Shown: text in the detail panel of the stop provisioning box -->
Either Capacity or Performance is

## detail-stop-provisioning-03
<!-- Shown: text in the detail panel of the stop provisioning box -->
red

## detail-stop-provisioning-04
<!-- Shown: text in the detail panel of the stop provisioning box -->
.

## detail-stop-provisioning-05
<!-- Shown: text in the detail panel of the stop provisioning box -->
Check

## detail-stop-provisioning-06
<!-- Shown: text in the detail panel of the stop provisioning box -->
Both

## detail-stop-provisioning-07
<!-- Shown: text in the detail panel of the stop provisioning box -->
orange

## detail-stop-provisioning-08
<!-- Shown: text in the detail panel of the stop provisioning box -->
→ go to Performance Risk. Prod:

## detail-stop-provisioning-09
<!-- Shown: text in the detail panel of the stop provisioning box -->
orange

## detail-stop-provisioning-10
<!-- Shown: text in the detail panel of the stop provisioning box -->
or

## detail-stop-provisioning-11
<!-- Shown: text in the detail panel of the stop provisioning box -->
red

## detail-stop-provisioning-12
<!-- Shown: text in the detail panel of the stop provisioning box -->
→ no. Non-prod:

## detail-stop-provisioning-13
<!-- Shown: text in the detail panel of the stop provisioning box -->
red

## detail-stop-provisioning-14
<!-- Shown: text in the detail panel of the stop provisioning box -->
→ no.

## detail-stop-provisioning-15
<!-- Shown: text in the detail panel of the stop provisioning box -->
Yes

## detail-stop-provisioning-16
<!-- Shown: text in the detail panel of the stop provisioning box -->
Every other permutation.

## detail-stop-provisioning-17
<!-- Shown: text in the detail panel of the stop provisioning box -->
36

## detail-stop-provisioning-18
<!-- Shown: text in the detail panel of the stop provisioning box -->
Play the machine

## detail-stop-provisioning-19
<!-- Shown: text in the detail panel of the stop provisioning box -->
Scenario

## detail-stop-provisioning-20
<!-- Shown: text in the detail panel of the stop provisioning box -->
of

## detail-stop-provisioning-21
<!-- Shown: text in the detail panel of the stop provisioning box -->
next scenario ▸

## detail-stop-provisioning-22
<!-- Shown: text in the detail panel of the stop provisioning box -->
Provision

## detail-stop-provisioning-23
<!-- Shown: text in the detail panel of the stop provisioning box -->
Stop

## detail-capacity-title-1
<!-- Shown: text in the detail panel of the capacity box -->
High Consumption

## detail-capacity-title-2
<!-- Shown: text in the detail panel of the capacity box -->
Imbalance

## detail-capacity-title-3
<!-- Shown: text in the detail panel of the capacity box -->
Concurrent Peak

## detail-capacity-title-4
<!-- Shown: text in the detail panel of the capacity box -->
Monster Consumer

## detail-performance-check-1
<!-- Shown: text in the detail panel of the performance box -->
Consumption

## detail-performance-check-2
<!-- Shown: text in the detail panel of the performance box -->
Configuration

## detail-performance-check-3
<!-- Shown: text in the detail panel of the performance box -->
Availability

## detail-performance-check-4
<!-- Shown: text in the detail panel of the performance box -->
Bugs

## detail-performance-metrics-band-green
<!-- Shown: text in the detail panel of the performance metrics box -->
Green

## detail-performance-metrics-band-yellow
<!-- Shown: text in the detail panel of the performance metrics box -->
Yellow

## detail-performance-metrics-band-orange
<!-- Shown: text in the detail panel of the performance metrics box -->
Orange

## detail-performance-metrics-band-red
<!-- Shown: text in the detail panel of the performance metrics box -->
Red

## detail-performance-metrics-metric-ready
<!-- Shown: text in the detail panel of the performance metrics box -->
vCPU Ready

## detail-performance-metrics-metric-costop
<!-- Shown: text in the detail panel of the performance metrics box -->
vCPU Co-Stop

## detail-performance-metrics-metric-memory
<!-- Shown: text in the detail panel of the performance metrics box -->
Memory Latency

## detail-performance-metrics-metric-disk
<!-- Shown: text in the detail panel of the performance metrics box -->
R/W Disk Latency

## detail-stop-provisioning-poll-1-a
<!-- Shown: text in the detail panel of the stop provisioning box -->
Capacity · Orange

## detail-stop-provisioning-poll-1-b
<!-- Shown: text in the detail panel of the stop provisioning box -->
Performance · Orange

## detail-stop-provisioning-poll-1-c
<!-- Shown: text in the detail panel of the stop provisioning box -->
Risk · 55%

## detail-stop-provisioning-poll-1-d
<!-- Shown: text in the detail panel of the stop provisioning box -->
Prod cluster

## detail-stop-provisioning-poll-1-why
<!-- Shown: text in the detail panel of the stop provisioning box -->
both dimensions orange and Prod risk is above 50%. STOP.

## detail-stop-provisioning-poll-2-a
<!-- Shown: text in the detail panel of the stop provisioning box -->
Capacity · Green

## detail-stop-provisioning-poll-2-b
<!-- Shown: text in the detail panel of the stop provisioning box -->
Performance · Orange

## detail-stop-provisioning-poll-2-c
<!-- Shown: text in the detail panel of the stop provisioning box -->
Risk · 40%

## detail-stop-provisioning-poll-2-d
<!-- Shown: text in the detail panel of the stop provisioning box -->
Prod cluster

## detail-stop-provisioning-poll-2-why
<!-- Shown: text in the detail panel of the stop provisioning box -->
only one dimension is orange, so risk is never consulted. PROVISION.

## detail-stop-provisioning-poll-3-a
<!-- Shown: text in the detail panel of the stop provisioning box -->
Capacity · Orange

## detail-stop-provisioning-poll-3-b
<!-- Shown: text in the detail panel of the stop provisioning box -->
Performance · Orange

## detail-stop-provisioning-poll-3-c
<!-- Shown: text in the detail panel of the stop provisioning box -->
Risk · 80% red

## detail-stop-provisioning-poll-3-d
<!-- Shown: text in the detail panel of the stop provisioning box -->
Non-prod cluster

## detail-stop-provisioning-poll-3-why
<!-- Shown: text in the detail panel of the stop provisioning box -->
non-prod tolerates orange risk, but 80% is red. STOP.

## detail-stop-provisioning-percentile
<!-- Shown: text in the detail panel of the stop provisioning box -->
144 data points in 12 hours, so the 95th percentile lands on the 36th-worst minute. An average would smooth away exactly the spike you're trying to catch.

## detail-stop-provisioning-matched
<!-- Shown: text in the detail panel of the stop provisioning box -->
✓ You matched the machine —

## detail-stop-provisioning-disagrees
<!-- Shown: text in the detail panel of the stop provisioning box -->
✗ The machine disagrees —

## detail-stop-provisioning-idle
<!-- Shown: text in the detail panel of the stop provisioning box -->
Poll the room, then answer.

## card-incident-kicker
<!-- Shown: the small line at the top of the incident box -->
The Problem

## card-incident-title
<!-- Shown: the title of the incident box -->
Incident

## card-incident-lede
<!-- Shown: the sentence under the title of the incident box -->
Only the first outage is forgiven.

## card-incident-chip-1
<!-- Shown: chip 1 at the bottom of the incident box -->
1st: troubleshoot + RCA

## card-incident-chip-2
<!-- Shown: chip 2 at the bottom of the incident box -->
2nd: alert → minutes

## card-availability-kicker
<!-- Shown: the small line at the top of the availability box -->
Type of problem · input: logs

## card-availability-title
<!-- Shown: the title of the availability box -->
Availability

## card-availability-lede
<!-- Shown: the sentence under the title of the availability box -->
Up or down. Black and white, even when it flips intermittently.

## card-availability-chip-1
<!-- Shown: chip 1 at the bottom of the availability box -->
Manual · 6

## card-availability-chip-2
<!-- Shown: chip 2 at the bottom of the availability box -->
Optimized · 4

## card-availability-chip-3
<!-- Shown: chip 3 at the bottom of the availability box -->
Ideal · 2

## card-codifying-incident-kicker
<!-- Shown: the small line at the top of the codifying an incident box -->
Availability → Codifying

## card-codifying-incident-title
<!-- Shown: the title of the codifying an incident box -->
Codifying an Incident

## card-codifying-incident-lede
<!-- Shown: the sentence under the title of the codifying an incident box; {emphasis} is the word set in italics -->
A lesson only counts once it’s closed with an alert {emphasis} a health check.

## card-codifying-incident-lede-emphasis
<!-- Shown: the word in italics in that sentence -->
and

## card-codifying-incident-chip-1
<!-- Shown: chip 1 at the bottom of the codifying an incident box -->
Alert set-up

## card-codifying-incident-chip-2
<!-- Shown: chip 2 at the bottom of the codifying an incident box -->
Health check

## card-performance-troubleshooting-kicker
<!-- Shown: the small line at the top of the performance box -->
Type of problem · input: metric

## card-performance-troubleshooting-title
<!-- Shown: the title of the performance box -->
Performance

## card-performance-troubleshooting-lede
<!-- Shown: the sentence under the title of the performance box -->
Up, just slow. Random, may not reproduce — and within your control.

## card-performance-troubleshooting-chip-1
<!-- Shown: chip 1 at the bottom of the performance box -->
Manual · no RCA

## card-performance-troubleshooting-chip-2
<!-- Shown: chip 2 at the bottom of the performance box -->
Optimized · 5

## card-performance-troubleshooting-chip-3
<!-- Shown: chip 3 at the bottom of the performance box -->
Ideal · no incident

## card-performance-kicker
<!-- Shown: the small line at the top of the five checks box -->
Deep dive

## card-performance-title
<!-- Shown: the title of the five checks box -->
The Five Checks

## card-performance-lede
<!-- Shown: the sentence under the title of the five checks box -->
Any slowness reduces to five checks.

## card-performance-chip-1
<!-- Shown: chip 1 at the bottom of the five checks box -->
Contention

## card-performance-chip-2
<!-- Shown: chip 2 at the bottom of the five checks box -->
Consumption

## card-performance-chip-3
<!-- Shown: chip 3 at the bottom of the five checks box -->
Configuration

## card-performance-chip-4
<!-- Shown: chip 4 at the bottom of the five checks box -->
Availability

## card-performance-chip-5
<!-- Shown: chip 5 at the bottom of the five checks box -->
Bugs

## card-performance-metrics-kicker
<!-- Shown: the small line at the top of the contention box -->
Check 01 · Contention

## card-performance-metrics-title
<!-- Shown: the title of the contention box -->
Performance (%)

## card-performance-metrics-lede
<!-- Shown: the sentence under the title of the contention box -->
How deep? How broad? Green → yellow → orange → red.

## card-capacity-kicker
<!-- Shown: the small line at the top of the capacity box -->
Check 02 · Consumption

## card-capacity-title
<!-- Shown: the title of the capacity box -->
Capacity

## card-capacity-lede
<!-- Shown: the sentence under the title of the capacity box; {emphasis} is the word set in italics -->
Consumption explains {emphasis} contention happens — four shapes.

## card-capacity-lede-emphasis
<!-- Shown: the word in italics in that sentence -->
why

## card-capacity-chip-1
<!-- Shown: chip 1 at the bottom of the capacity box -->
High consumption

## card-capacity-chip-2
<!-- Shown: chip 2 at the bottom of the capacity box -->
Imbalance

## card-capacity-chip-3
<!-- Shown: chip 3 at the bottom of the capacity box -->
Concurrent peak

## card-capacity-chip-4
<!-- Shown: chip 4 at the bottom of the capacity box -->
Monster consumer

## card-configuration-kicker
<!-- Shown: the small line at the top of the configuration box -->
Check 03 · Configuration

## card-configuration-title
<!-- Shown: the title of the configuration box -->
Configuration

## card-configuration-lede
<!-- Shown: the sentence under the title of the configuration box -->
Three kinds, and some are harder to see than others.

## card-configuration-chip-1
<!-- Shown: chip 1 at the bottom of the configuration box -->
Incorrect

## card-configuration-chip-2
<!-- Shown: chip 2 at the bottom of the configuration box -->
Outdated

## card-configuration-chip-3
<!-- Shown: chip 3 at the bottom of the configuration box -->
Complex

## card-capacity-management-kicker
<!-- Shown: the small line at the top of the capacity management box -->
Capacity → Management

## card-capacity-management-title
<!-- Shown: the title of the capacity management box -->
Capacity Management

## card-capacity-management-lede
<!-- Shown: the sentence under the title of the capacity management box; {first} and {second} are its two coloured phrases -->
{first} {second} Stay under the SLA.

## card-capacity-management-lede-first
<!-- Shown: the first coloured phrase of that sentence -->
Maximize consumption.

## card-capacity-management-lede-second
<!-- Shown: the second coloured phrase of that sentence -->
Minimize contention.

## card-capacity-management-chip-1
<!-- Shown: chip 1 at the bottom of the capacity management box -->
Capacity remaining

## card-capacity-management-chip-2
<!-- Shown: chip 2 at the bottom of the capacity management box -->
Time remaining

## card-capacity-management-chip-3
<!-- Shown: chip 3 at the bottom of the capacity management box -->
Performance %

## card-capacity-management-chip-4
<!-- Shown: chip 4 at the bottom of the capacity management box -->
Risk %

## card-stop-provisioning-kicker
<!-- Shown: the small line at the top of the stop provisioning box -->
The Decision

## card-stop-provisioning-title
<!-- Shown: the title of the stop provisioning box -->
Stop Provisioning

## card-stop-provisioning-lede
<!-- Shown: the sentence under the title of the stop provisioning box -->
Is this cluster full? Production is held to a stricter bar.

## card-risk-metrics-kicker
<!-- Shown: the small line at the top of the risk box -->
Leading indicator

## card-risk-metrics-title
<!-- Shown: the title of the risk box -->
Risk (%)

## card-risk-metrics-lede
<!-- Shown: the sentence under the title of the risk box -->
Reality vs. risk. Read early enough, you never troubleshoot at all.

## card-risk-metrics-chip-1
<!-- Shown: chip 1 at the bottom of the risk box -->
Utilization

## card-risk-metrics-chip-2
<!-- Shown: chip 2 at the bottom of the risk box -->
Allocation

## card-risk-metrics-chip-3
<!-- Shown: chip 3 at the bottom of the risk box -->
Monster VM

## card-risk-metrics-chip-4
<!-- Shown: chip 4 at the bottom of the risk box -->
Cluster balance

## card-cluster-imbalance-kicker
<!-- Shown: the small line at the top of the cluster imbalance box -->
Risk → Cluster balance

## card-cluster-imbalance-title
<!-- Shown: the title of the cluster imbalance box -->
Cluster Imbalance

## card-cluster-imbalance-lede
<!-- Shown: the sentence under the title of the cluster imbalance box -->
High hosts vs. low hosts, collapsed to one score — any cluster size.

## card-advanced-ops-kicker
<!-- Shown: the small line at the top of the advanced operations box -->
The Solution

## card-advanced-ops-title
<!-- Shown: the title of the advanced operations box -->
Advanced Operations

## card-advanced-ops-lede
<!-- Shown: the sentence under the title of the advanced operations box -->
Two tracks, same endpoint — reactive shrinks as proactive grows.

## card-advanced-ops-chip-1
<!-- Shown: chip 1 at the bottom of the advanced operations box -->
Reactive · complaint-driven

## card-advanced-ops-chip-2
<!-- Shown: chip 2 at the bottom of the advanced operations box -->
Proactive · scheduled

## card-alerts-kicker
<!-- Shown: the small line at the top of the alerts box -->
Operating model → Alerts

## card-alerts-title
<!-- Shown: the title of the alerts box -->
Alerts

## card-alerts-lede
<!-- Shown: the sentence under the title of the alerts box -->
The backstop at the end of the line.

## card-alerts-chip-1
<!-- Shown: chip 1 at the bottom of the alerts box -->
NOC: now

## card-alerts-chip-2
<!-- Shown: chip 2 at the bottom of the alerts box -->
Daily check: 2×

## card-alerts-chip-3
<!-- Shown: chip 3 at the bottom of the alerts box -->
Business app: 4×

## card-alerts-chip-4
<!-- Shown: chip 4 at the bottom of the alerts box -->
Alerts: negative

## premise-kicker
<!-- Shown: the small line at the top of the first box -->
VMware Cloud Foundation 9

## premise-title
<!-- Shown: the big title of the first box -->
Advanced Troubleshooting

## premise-subtitle
<!-- Shown: the line under the title of the first box -->
How to architect a self-driving private cloud

## premise-thesis
<!-- Shown: the thesis of the talk in the first box; {emphasis} is the phrase set in italics -->
The best practice for troubleshooting turns out to be {emphasis} in the first place.

## premise-thesis-emphasis
<!-- Shown: the phrase in italics in that sentence -->
not to troubleshoot

## region-01-name
<!-- Shown: the name of region 1 in the heading above its boxes -->
The incident

## region-02-name
<!-- Shown: the name of region 2 in the heading above its boxes -->
Availability

## region-03-name
<!-- Shown: the name of region 3 in the heading above its boxes -->
Performance

## region-04-name
<!-- Shown: the name of region 4 in the heading above its boxes -->
The operating model

## cite-premise
<!-- Shown: the name of the guide section that the link under the premise box opens -->
Complaint-based Operations

## cite-incident
<!-- Shown: the name of the guide section that the link under the incident box opens -->
Day 2

## cite-availability
<!-- Shown: the name of the guide section that the link under the availability box opens -->
Availability

## cite-codifying-incident
<!-- Shown: the name of the guide section that the link under the codifying incident box opens -->
Alerts Planning

## cite-performance-troubleshooting
<!-- Shown: the name of the guide section that the link under the performance troubleshooting box opens -->
A Day in the Life of a Cloud Admin

## cite-performance
<!-- Shown: the name of the guide section that the link under the performance box opens -->
Performance · vSphere metrics

## cite-performance-metrics
<!-- Shown: the name of the guide section that the link under the performance metrics box opens -->
VM Performance (%)

## cite-capacity
<!-- Shown: the name of the guide section that the link under the capacity box opens -->
Contention vs Consumption

## cite-configuration
<!-- Shown: the name of the guide section that the link under the configuration box opens -->
Configuration Management

## cite-capacity-management
<!-- Shown: the name of the guide section that the link under the capacity management box opens -->
Capacity Management

## cite-stop-provisioning
<!-- Shown: the name of the guide section that the link under the stop provisioning box opens -->
Capacity Model

## cite-risk-metrics
<!-- Shown: the name of the guide section that the link under the risk metrics box opens -->
4 Dimensions of Capacity

## cite-cluster-imbalance
<!-- Shown: the name of the guide section that the link under the cluster imbalance box opens -->
CPU Consumption Metrics

## cite-advanced-ops
<!-- Shown: the name of the guide section that the link under the advanced ops box opens -->
Proactive Operations

## cite-alerts
<!-- Shown: the name of the guide section that the link under the alerts box opens -->
Alert

## box-close
<!-- Shown: the bar at the bottom of an open box -->
Close

## box-open
<!-- Shown: the bar at the bottom of a closed box -->
Read more

## talk-heading
<!-- Shown: the heading above the speaker notes inside an open box -->
From the talk

## guide-link
<!-- Shown: the link under each box; {label} is the name of the guide section -->
Read in the guide: {label} ↗
