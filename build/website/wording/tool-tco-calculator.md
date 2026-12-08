# TCO calculator

Address: `/tools/tco-calculator`. Change the text under each heading. Keep each heading and any word in braces, such as `{years}`: the site fills it in. Every number on the page starts from a default that the visitor replaces with their own value.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
TCO calculator

## browser-description
<!-- Shown: the short description that search results show under the title -->
What a VM costs in your private cloud, what to charge for it, and how much you save against the public cloud.

## page-title
<!-- Shown: the heading at the top of the page -->
TCO calculator

## page-intro
<!-- Shown: the sentence under the heading -->
TCO means total cost of ownership. Work through six steps, from the public cloud price of a VM to the saving of your private cloud. Change any value and every number after it follows.

## method-title
<!-- Shown: the heading of the method panel at the top of the page -->
How to set the budget of a private cloud

## method-1
<!-- Shown: the first line of the method panel -->
Take the public cloud price. It is the ceiling, and the fair comparison from the tenant side.

## method-2
<!-- Shown: the second line of the method panel -->
Make the comparison fair. Ideally use your actual multi-year agreement with the hyperscaler.

## method-3
<!-- Shown: the third line of the method panel -->
Cut that price by half. This is your budget. Aim for half the price. A saving of 20% is too small.

## method-fit-title
<!-- Shown: the heading of the part of the method panel that tells where a private cloud fits -->
Where a private cloud fits

## method-fit-lead
<!-- Shown: the line under that heading -->
A private cloud suits the stable and steady part of your workload.

## method-fit-case
<!-- Shown: the case that the line gives -->
The load of the whole company swings between 1K and 10K VMs in a year. It is highly volatile. For 80% of the time it stays between 1K and 2K.

## method-fit-private-name
<!-- Shown: the name of the first row of the case -->
Private cloud

## method-fit-private-size
<!-- Shown: the size of the first row of the case -->
2K VMs

## method-fit-private-text
<!-- Shown: the text of the first row of the case -->
You commit to long-term capacity, because it is cheaper.

## method-fit-public-name
<!-- Shown: the name of the second row of the case -->
Public cloud

## method-fit-public-size
<!-- Shown: the size of the second row of the case -->
0 to 8K VMs

## method-fit-public-text
<!-- Shown: the text of the second row of the case -->
You pay per use, on demand. Per hour it costs much more, yet it is cheaper than buying capacity for 5 years.

## method-covers-title
<!-- Shown: the heading of the part of the method panel that tells what the comparison covers -->
What the comparison covers

## method-covers-1
<!-- Shown: the first line under that heading -->
Only some public cloud costs are counted. The saving is already above 50%, and more items would complicate the comparison. Public clouds have further costs that are left out.

## method-covers-2
<!-- Shown: the second line under that heading -->
Guest OS, security software and applications are left out. They are the same on both sides.

## method-covers-3
<!-- Shown: the third line under that heading -->
Network egress is left out, so the real saving is higher.

## map-label
<!-- Shown: the label above the row of six boxes -->
The six steps

## map-hint
<!-- Shown: the line under the row of six boxes -->
Each box shows the main number of its step. Select a box to open its step.

## moved-since
<!-- Shown: the line under the row of boxes when an input changed numbers; {n} is the last step that changed -->
The last step to change is step {n}.

## moved-mark
<!-- Shown: the small mark on a number that moved when an input changed -->
changed

## step-number
<!-- Shown: the small label above the title of a step; {n} is the number of the step -->
Step {n} of 6

## back
<!-- Shown: the button that goes to the step before -->
Back

## next
<!-- Shown: the button that goes to the next step -->
Next step

## takes-from
<!-- Shown: the label of the line that lists the numbers a step takes from the steps before -->
Takes from

## takes-from-nothing
<!-- Shown: what the first step says it takes -->
nothing: this step starts the flow

## gives
<!-- Shown: the label of the line that lists the numbers a step hands on -->
Gives

## formula-label
<!-- Shown: a hidden label for the screen reader before the arithmetic of a number -->
Arithmetic

## step-1-title
<!-- Shown: the title of step 1 -->
What does the public cloud charge for a standard VM?

## step-1-short
<!-- Shown: the name of step 1 in its box of the map -->
Public price

## step-1-blurb
<!-- Shown: the lines under the name of step 1 in its box of the map -->
Average the price of Amazon Web Services (AWS), Azure and Google for 1 vCPU, 1 GB of RAM and 1 TB of disk. These vendors price in a straight line, so this works. Your price needs to be lower, and your cost covered.

## step-2-title
<!-- Shown: the title of step 2 -->
How much of one host can you sell?

## step-2-short
<!-- Shown: the name of step 2 in its box of the map -->
Sellable capacity

## step-2-blurb
<!-- Shown: the lines under the name of step 2 in its box of the map -->
Work out the sellable capacity of the ESXi host you plan to buy. Take off buffer, HA and virtualization overhead. Sellable capacity is typically 30% lower than the physical capacity.

## step-3-title
<!-- Shown: the title of step 3 -->
How many standard VMs fit on one host?

## step-3-short
<!-- Shown: the name of step 3 in its box of the map -->
VMs per host

## step-3-blurb
<!-- Shown: the lines under the name of step 3 in its box of the map -->
Count the VMs that fit into the host. Use 2 vCPU for each physical thread as the CPU overcommit ratio.

## step-4-title
<!-- Shown: the title of step 4 -->
How much can one host cost over the years?

## step-4-short
<!-- Shown: the name of step 4 in its box of the map -->
Budget

## step-4-blurb
<!-- Shown: the lines under the name of step 4 in its box of the map -->
Multiply the public cloud price by the number of VMs on a host. Aim to cut the public cloud spend by half. The budget covers everything: people, data centre and licences, and the hardware.

## step-5-title
<!-- Shown: the title of step 5 -->
What does one VM cost, and what should it sell for?

## step-5-short
<!-- Shown: the name of step 5 in its box of the map -->
Cost and price

## step-5-blurb
<!-- Shown: the lines under the name of step 5 in its box of the map -->
Share the budget between CPU, memory and disk, and work out the cost of each unit. Silver sells at the unit cost. Gold is at twice that price, and Bronze at half.

## step-6-title
<!-- Shown: the title of step 6 -->
What do you save?

## step-6-short
<!-- Shown: the name of step 6 in its box of the map -->
Saving

## step-6-blurb
<!-- Shown: the lines under the name of step 6 in its box of the map -->
Apply the price of one host to your VMs. The difference with the public cloud cost is your potential saving.

## s1-q1
<!-- Shown: the first guidance line of step 1 -->
How much would you pay for a typical blank VM if you commit for 1 year in advance?

## s1-q2
<!-- Shown: the second guidance line of step 1 -->
The unit of comparison is one VM with 4 vCPU, 16 GB of RAM and 500 GB of SSD. It is a common size.

## s1-q3
<!-- Shown: the third guidance line of step 1 -->
The size hardly matters, because public cloud prices grow in a straight line with size. 4 vCPU is the more practical choice in real life.

## s1-prices-title
<!-- Shown: the heading of the table of prices -->
The price of this VM at each provider

## s1-prices-date
<!-- Shown: the line under the heading of the table; {date} is the day of the last update, {next} the day of the next -->
Prices read on {date}. The next update is on {next}.

## s1-prices-source
<!-- Shown: the line that names where the prices come from -->
The prices come from the public price lists of AWS, Azure and Google, for a US region and a 1 year commitment paid in advance.

## s1-prices-edit
<!-- Shown: the line that tells the visitor to replace the prices -->
Replace any value with your own price or your agreement with the provider.

## s1-col-provider
<!-- Shown: the heading of the first column of the table of prices -->
Provider

## s1-col-machine
<!-- Shown: the heading of the column of machine types -->
Machine and disk

## s1-col-compute
<!-- Shown: the heading of the column of compute prices -->
Compute, a year

## s1-col-disk
<!-- Shown: the heading of the column of disk prices -->
Disk, a month

## s1-col-extras
<!-- Shown: the heading of the column of extras -->
Extras

## s1-col-plan
<!-- Shown: the heading of the column of service plans -->
Service plan, a year

## s1-col-total
<!-- Shown: the heading of the column of totals -->
Total, a year

## provider-aws
<!-- Shown: the name of AWS -->
AWS

## provider-azure
<!-- Shown: the name of Azure -->
Azure

## provider-google
<!-- Shown: the name of Google -->
Google Cloud

## s1-extras-note
<!-- Shown: the note under the table of prices that tells what extras and the service plan are -->
Extras are a share of compute and disk for network and support, in percent. The service plan counts for 10% of its price. Observability is included.

## s1-cpu-note
<!-- Shown: the note under the table of prices about the CPU generation -->
The CPU is not the latest generation: Intel Xeon of the 5th generation, or Advanced Micro Devices Epyc of the 4th generation. Chips of the Arm type are cheaper, but most applications do not support them.

## s1-average-title
<!-- Shown: the heading above the average price -->
The average price

## s1-split-title
<!-- Shown: the heading of the part that splits the price -->
Split the price into CPU, memory and disk

## s1-split-text
<!-- Shown: the guidance of that part; {vcpu}, {memory} and {disk} are the size of the reference VM -->
The average price of {vcpu} vCPU, {memory} GB of RAM and {disk} TB of disk is divided by these sizes. For simplicity, CPU and memory take about a third each. The prices of public clouds are fairly close to that.

## s1-split-cpu
<!-- Shown: the label of the CPU share -->
Share of CPU

## s1-split-ram
<!-- Shown: the label of the memory share -->
Share of memory

## s1-split-disk
<!-- Shown: the label of the disk share -->
Share of disk

## s1-unit-title
<!-- Shown: the heading above the unit prices -->
The unit price of the public cloud

## s1-unit-text
<!-- Shown: the line under that heading -->
This is the price you need to beat. Aim for 40% cheaper. Compare it with the standard VM of your private cloud.

## s1-vm-title
<!-- Shown: the heading above the size of the standard VM -->
Your standard VM

## s1-vm-text
<!-- Shown: the guidance of that part -->
This is the VM you sell most. The rest of the calculator counts in this size. The public price follows its size in a straight line.

## s1-vcpu
<!-- Shown: the label of the vCPU of the standard VM -->
vCPU of the standard VM

## s1-memory
<!-- Shown: the label of the memory of the standard VM -->
Memory of the standard VM

## s1-disk
<!-- Shown: the label of the disk of the standard VM -->
Disk of the standard VM

## s1-chart-title
<!-- Shown: the title of the bar chart of the providers -->
Price of the reference VM, a year

## s1-chart-average
<!-- Shown: the label of the average bar of that chart -->
Average

## s2-q1
<!-- Shown: the first guidance line of step 2 -->
The sellable capacity of a host is far lower than its physical capacity. It leaves out three items.

## s2-q2
<!-- Shown: the second guidance line of step 2 -->
Cluster HA. This is typically 10%. A cluster of 24 hosts keeps 2 hosts for HA.

## s2-q3
<!-- Shown: the third guidance line of step 2 -->
Hypervisor overhead. NSX, vSAN and vSphere take 10 to 15%.

## s2-q4
<!-- Shown: the fourth guidance line of step 2 -->
Other buffer. This is typically 10 to 20%, depending on the overcommit ratio.

## s2-q5
<!-- Shown: the fifth guidance line of step 2 -->
In normal operations these three items become your headroom. It protects you from short bursts.

## s2-q6
<!-- Shown: the sixth guidance line of step 2 -->
Disaster recovery is separate. It does not change the comparison, because the public cloud needs twice the resources too.

## s2-host-title
<!-- Shown: the heading above the host -->
The ESXi host

## s2-host-text
<!-- Shown: the line under that heading -->
The size of the host decides how many VMs the cluster runs.

## s2-cores
<!-- Shown: the label of the cores of a host -->
Cores in a host

## s2-cores-hint
<!-- Shown: the hint under the cores -->
64 is a common number for current server CPUs.

## s2-memory
<!-- Shown: the label of the memory of a host -->
Memory in a host, in GB

## s2-tiering
<!-- Shown: the label of memory tiering -->
Memory tiering, as a multiple of the DIMM size

## s2-tiering-hint
<!-- Shown: the hint under memory tiering -->
2 means NVMe memory as big as the DIMMs. The model keeps it at 1 times the DIMM size to be conservative.

## s2-hyp-title
<!-- Shown: the heading above the hypervisor overhead -->
Hypervisor overhead

## s2-hyp-text
<!-- Shown: the line under that heading -->
This is the allocation for the VMkernel, vSAN and NSX. The vSAN file service is a VM and not a kernel module, so it is left out.

## s2-hyp-threads
<!-- Shown: the label of the hypervisor threads -->
Threads of the hypervisor

## s2-hyp-memory
<!-- Shown: the label of the hypervisor memory -->
Memory of the hypervisor, in GB

## s2-buffers-title
<!-- Shown: the heading above the buffers -->
Buffers

## s2-ha
<!-- Shown: the label of the HA buffer -->
Cluster HA buffer

## s2-ha-hint
<!-- Shown: the hint under the HA buffer -->
The model is based on one ESXi host, so HA becomes a buffer. A cluster of 9 hosts plus 1 spare gives 10%.

## s2-buffer
<!-- Shown: the label of the other buffer -->
Other buffer

## s2-buffer-hint
<!-- Shown: the hint under the other buffer -->
You plan to use 85% of the capacity left after HA and hypervisor overhead.

## s2-threads-note
<!-- Shown: the note about threads -->
Hyper-threading gives 2 threads for each core. The public cloud sells threads. This is about capacity and not performance, so threads make more sense.

## s2-buffer-note
<!-- Shown: the note under the total buffer -->
This is a good and conservative buffer. It gives headroom for occasional spikes in performance.

## s2-tiered-note
<!-- Shown: the note under the memory with tiering -->
This is conservative. The full amount of the NVMe is available.

## s2-draw-1-title
<!-- Shown: the title of the first drawing of step 2 -->
Where the capacity of the host goes

## s2-draw-buffer
<!-- Shown: the label of the buffer box of the drawing; {pct} is the percentage -->
Buffer ({pct}%)

## s2-draw-ha
<!-- Shown: the label of the HA box of the drawing; {pct} is the percentage -->
HA ({pct}%)

## s2-draw-hyp
<!-- Shown: the label of the hypervisor box of the drawing; {pct} is the percentage -->
Hypervisor overhead ({pct}%)

## s2-draw-sellable
<!-- Shown: the label of the sellable box of the drawing; {overcommit} is the overcommit ratio -->
Sellable capacity ({overcommit} vCPU : 1 pThread)

## s2-draw-2-title
<!-- Shown: the title of the second drawing of step 2 -->
Sellable capacity and headroom

## s2-draw-headroom
<!-- Shown: the label of the headroom box -->
headroom

## s2-draw-actual
<!-- Shown: the label of the big box of the second drawing -->
Actual capacity

## s2-draw-actual-sub
<!-- Shown: the line under that label -->
Total available

## s2-draw-sellable-2
<!-- Shown: the label of the sellable box of the second drawing -->
Sellable capacity

## s2-draw-sellable-2-sub
<!-- Shown: the line under that label -->
Overcommit

## s3-q1
<!-- Shown: the first guidance line of step 3 -->
Now that you know the sellable capacity, count how many standard VMs it holds.

## s3-overcommit
<!-- Shown: the label of the overcommit ratio -->
CPU overcommit: vCPU for each thread

## s3-overcommit-hint
<!-- Shown: the hint under the overcommit ratio -->
2 means 2 vCPU : 1 pThread. AWS uses 1:1, as it has no DRS and no vMotion. Counted per core, this is 4:1, which is a common ratio.

## s3-vm-title
<!-- Shown: the heading above the standard VM -->
The standard VM

## s3-cpu-title
<!-- Shown: the heading of the CPU part -->
CPU

## s3-memory-title
<!-- Shown: the heading of the memory part -->
Memory

## s3-summary-title
<!-- Shown: the heading of the summary part -->
Summary

## s3-binding-cpu
<!-- Shown: the line that tells that CPU decides the number of VMs on a host -->
The limit that decides is CPU.

## s3-binding-memory
<!-- Shown: the line that tells that memory decides the number of VMs on a host -->
The limit that decides is memory.

## s3-next
<!-- Shown: the line that leads to the budget -->
Now that you know how many VMs fit, the budget follows by multiplying with the public price of one VM.

## s3-draw-title
<!-- Shown: the title of the drawing of step 3 -->
VMs that fit on one host

## s3-draw-cpu
<!-- Shown: the label of the CPU bar -->
By CPU

## s3-draw-memory
<!-- Shown: the label of the memory bar -->
By memory

## s3-draw-fit
<!-- Shown: the label of the result bar -->
On the host

## s4-q1
<!-- Shown: the first guidance line of step 4 -->
Public cloud price multiplied by the number of VMs on a host is your total budget.

## s4-q2
<!-- Shown: the second guidance line of step 4 -->
Decide on the saving. Aim to cut your public cloud spend by half. Yes, you save the company half of the cost.

## s4-q3
<!-- Shown: the third guidance line of step 4 -->
The result is the budget of one ESXi host with HA included. It covers everything, including people and data centre hosting. It is more than the price of hardware and software.

## s4-years
<!-- Shown: the label of the years -->
Years to run the hosts

## s4-years-hint
<!-- Shown: the hint under the years -->
5 years make more sense than 3. The public cloud keeps its hardware for 6 to 7 years, so you may end up with older CPUs and memory.

## s4-other
<!-- Shown: the label of the other costs -->
Other costs of the public cloud, in percent

## s4-other-hint
<!-- Shown: the hint under the other costs -->
Other charges of the public cloud that your private cloud already includes, such as on-site support and VCF features.

## s4-discount
<!-- Shown: the label of the discount -->
Discount of the 5-year agreement, in percent

## s4-discount-hint
<!-- Shown: the hint under the discount -->
A discount for paying upfront. You lose the financial flexibility of the cloud, because you lock in for the years. It has become leasing.

## s4-target
<!-- Shown: the label of the saving target -->
Target saving, in percent

## s4-target-hint
<!-- Shown: the hint under the target saving -->
Aim for 50% cheaper. It is a target that you set, and the result of step 6 shows what you reach.

## s4-vcf-title
<!-- Shown: the heading above the VCF cost -->
VCF cost

## s4-vcf-cores
<!-- Shown: the label of the licensed cores -->
Cores to license

## s4-vcf-list
<!-- Shown: the label of the list price -->
List price of a core, a year

## s4-vcf-paid
<!-- Shown: the label of the paid price -->
Paid price of a core, a year

## s4-vcf-paid-hint
<!-- Shown: the hint under the paid price -->
Adjust it to your actual quotation.

## s4-split-title
<!-- Shown: the heading above the other costs of a host -->
What the rest of the budget pays for

## s4-server
<!-- Shown: the label of the server cost -->
Hardware: server and vSAN, for the years

## s4-server-hint
<!-- Shown: the hint under the server cost -->
No GPU. A quote from Broadcom for this server was US$29K.

## s4-network
<!-- Shown: the label of the network cost -->
Hardware: top-of-rack switch, prorated

## s4-admin
<!-- Shown: the label of the admin cost -->
Administration, prorated

## s4-admin-hint
<!-- Shown: the hint under the admin cost -->
Use the total loaded cost of the people. It is more than salary and bonus.

## s4-support
<!-- Shown: the label of the support cost -->
Support, for the years

## s4-support-hint
<!-- Shown: the hint under the support cost -->
Includes rack and install.

## s4-facility
<!-- Shown: the label of the facility cost -->
Data centre facility, for the years

## s4-facility-hint
<!-- Shown: the hint under the facility cost -->
Rack, UPS, power and cooling.

## s4-balance-note
<!-- Shown: the note under the balance -->
The balance should be US$0. If it is positive, you have money to spend, or you can save even more. If it is negative, the plan costs more than the budget.

## s4-balance-positive
<!-- Shown: the line when the balance is positive -->
The balance is positive: you have room to spend more or to save more.

## s4-balance-zero
<!-- Shown: the line when the balance is close to zero -->
The balance is close to zero: the plan fits the budget.

## s4-balance-negative
<!-- Shown: the line when the balance is negative -->
The balance is negative: the plan costs more than the budget. Lower a cost or the target saving. The costs start at the values of a past quote and do not follow the monthly cloud prices, so the first view may not balance. Replace them with your own quote.

## s4-draw-title
<!-- Shown: the title of the budget drawing -->
The budget of one host, step by step

## s4-draw-box-1
<!-- Shown: the caption under the first box of the budget drawing; {vcpu}, {memory} and {disk} are the size of the standard VM -->
The amount a public cloud charges for a {vcpu} vCPU, {memory} GB RAM, {disk} TB disk VM.

## s4-draw-box-1b
<!-- Shown: the second caption under the first box -->
The price is the average of 3 hyperscalers. It is paid upfront, so it is discounted already.

## s4-draw-box-1c
<!-- Shown: the third caption under the first box -->
It leaves out Kubernetes, Guest OS, security, compliance, network firewall and load balancer, replication and advanced monitoring.

## s4-draw-box-1-unit
<!-- Shown: the unit under the first box -->
per year

## s4-draw-box-2
<!-- Shown: the caption under the second box; {cores} are the cores, {memory} the memory in GB, {tiered} the memory with tiering -->
The number of standard VMs that fit comfortably into a {cores} core ESXi host with hyper-threading and memory tiering ({memory} GB + {tiered} GB).

## s4-draw-box-2b
<!-- Shown: the second caption under the second box; {buffer} is the total buffer in percent -->
A buffer of {buffer}% covers vSphere cluster HA, the sellable capacity and the hypervisor overhead.

## s4-draw-box-2-unit
<!-- Shown: the unit under the second box -->
VM

## s4-draw-box-3
<!-- Shown: the caption under the third box; {years} are the years -->
Over {years} years. The public cloud keeps its hardware for 7 years, which explains the long list of hardware choices from earlier years.

## s4-draw-box-3-unit
<!-- Shown: the unit under the third box -->
years

## s4-draw-box-4
<!-- Shown: the caption under the fourth box -->
A discounted agreement with a public cloud, for the years. It is locked in, so you lose the flexibility of the cloud. It has become leasing.

## s4-draw-box-4-unit
<!-- Shown: the unit under the fourth box; {years} are the years -->
for {years} years

## s4-draw-box-5
<!-- Shown: the caption under the fifth box; {target} is the target saving -->
The budget left after the cut of {target}%.

## s4-draw-box-5b
<!-- Shown: the second caption under the fifth box; {years} are the years -->
Per ESXi host for {years} years.

## s4-draw-box-5c
<!-- Shown: the third caption under the fifth box; {target} is the target saving -->
With this budget your private cloud can be {target}% cheaper, because it also includes Kubernetes, Guest OS, security, compliance, network firewall and load balancer, replication and advanced monitoring.

## s4-draw-box-5-unit
<!-- Shown: the unit under the fifth box; {years} are the years -->
for {years} years

## s4-bar-title
<!-- Shown: the title of the bar of the split of the budget -->
Where the budget of one host goes

## s4-bar-vcf
<!-- Shown: the name of the VCF part of that bar -->
VCF

## s4-bar-server
<!-- Shown: the name of the server part -->
Server

## s4-bar-network
<!-- Shown: the name of the network part -->
Network

## s4-bar-admin
<!-- Shown: the name of the administration part -->
People

## s4-bar-support
<!-- Shown: the name of the support part -->
Support

## s4-bar-facility
<!-- Shown: the name of the data centre part -->
Data centre

## s4-bar-balance
<!-- Shown: the name of the balance part -->
Balance

## s5-q1
<!-- Shown: the first guidance line of step 5 -->
Cost is what enterprise IT pays. It is about the infrastructure.

## s5-q2
<!-- Shown: the second guidance line of step 5 -->
Price is what IT charges its customers, the lines of business. It is about the workload, such as a VM.

## s5-q3
<!-- Shown: the third guidance line of step 5 -->
The long-term price has to beat the public cloud, so the application team sees the value.

## s5-q4
<!-- Shown: the fourth guidance line of step 5 -->
The public cloud sets the price. The application team does not care whether the infrastructure team makes a loss, as long as they pay less.

## s5-share-title
<!-- Shown: the heading above the cost shares -->
Share the cost between CPU, memory and disk

## s5-share-text
<!-- Shown: the line under that heading -->
The word rationing avoids confusion with the allocation model. Split the cost in three, as the public cloud price is split.

## s5-share-cpu
<!-- Shown: the label of the CPU cost share -->
Share of CPU

## s5-share-ram
<!-- Shown: the label of the memory cost share -->
Share of memory

## s5-share-disk
<!-- Shown: the label of the disk cost share -->
Share of disk

## s5-share-hint
<!-- Shown: the hint under the shares -->
Adjust the shares by hand, so the price stays consistent with the public cloud comparison.

## s5-capacity-title
<!-- Shown: the heading above the sellable capacity of a host -->
What one host sells

## s5-capacity-threads
<!-- Shown: the label of the sellable threads -->
Sellable threads

## s5-capacity-memory
<!-- Shown: the label of the sellable memory -->
Sellable memory, in GB of DIMM

## s5-capacity-memory-note
<!-- Shown: the note under the sellable memory -->
The DIMM is counted and the NVMe is not, as the NVMe is cost and not capacity.

## s5-capacity-disk
<!-- Shown: the label of the sellable disk -->
Disk, in TB

## s5-unit-title
<!-- Shown: the heading above the unit costs -->
The cost of one unit, a year

## s5-unit-text
<!-- Shown: the line under that heading -->
The cost of a unit does not depend on the price or on the overcommit ratio. It is per year.

## s5-price-title
<!-- Shown: the heading above the class prices -->
The price of each class of service

## s5-price-text
<!-- Shown: the line under that heading -->
Your price must be lower than the public cloud, and still cover your cost.

## s5-price-note-1
<!-- Shown: the first note under the class prices -->
Silver is the standard offering and the default.

## s5-price-note-2
<!-- Shown: the second note under the class prices -->
Gold costs twice as much, and Bronze half. This applies to compute. Storage costs the same in every class, for simplicity.

## s5-price-note-3
<!-- Shown: the third note under the class prices -->
No profit or buffer is added. You may not sell all the sellable capacity, but you may also exceed the overcommit ratio.

## s5-col-class
<!-- Shown: the heading of the column of classes -->
Class of service

## s5-col-overcommit
<!-- Shown: the heading of the column of overcommit ratios -->
Overcommit

## s5-col-cpu
<!-- Shown: the heading of the column of CPU prices -->
CPU, a vCPU a year

## s5-col-memory
<!-- Shown: the heading of the column of memory prices -->
Memory, a GB a year

## s5-col-disk
<!-- Shown: the heading of the column of disk prices -->
Disk, a TB a year

## s5-col-vm
<!-- Shown: the heading of the column of VM prices -->
Standard VM, a year

## s5-col-cheaper
<!-- Shown: the heading of the column of savings against the public cloud -->
Cheaper than the public cloud by

## s5-class-gold
<!-- Shown: the name of the Gold class -->
Gold

## s5-class-silver
<!-- Shown: the name of the Silver class -->
Silver

## s5-class-bronze
<!-- Shown: the name of the Bronze class -->
Bronze

## s5-overcommit-gold
<!-- Shown: the overcommit of Gold -->
1 vCPU : 1 pThread

## s5-overcommit-silver
<!-- Shown: the overcommit of Silver -->
2 vCPU : 1 pThread

## s5-overcommit-bronze
<!-- Shown: the overcommit of Bronze -->
4 vCPU : 1 pThread

## s5-why-gold
<!-- Shown: the reason of the Gold price -->
Gold is justified by a higher reservation, better support and higher availability.

## s5-why-silver
<!-- Shown: the reason of the Silver price -->
Silver is the default VM when there is no class of service.

## s5-why-bronze
<!-- Shown: the reason of the Bronze price -->
Bronze suits test and development environments.

## s5-public-row
<!-- Shown: the name of the row of the public cloud -->
Public cloud

## s5-compare-title
<!-- Shown: the heading above the comparison of units -->
Your cost and the public cloud price

## s5-compare-public
<!-- Shown: the name of the public cloud column -->
Public cloud price

## s5-compare-cost
<!-- Shown: the name of the cost column -->
Your cost

## s5-compare-cpu
<!-- Shown: the name of the CPU row; the unit is a vCPU for the public price and a thread for the cost -->
CPU

## s5-compare-memory
<!-- Shown: the name of the memory row -->
Memory

## s5-compare-disk
<!-- Shown: the name of the disk row -->
Disk

## s5-draw-title
<!-- Shown: the title of the drawing of the class prices -->
Price of the standard VM, a year

## s6-q1
<!-- Shown: the first guidance line of step 6 -->
ROI is not applicable here. Infrastructure is an expense. The money a customer spends on products and services never comes back, let alone grows.

## s6-q2
<!-- Shown: the second guidance line of step 6 -->
A percentage next to ROI, such as VCF delivering 10% ROI, is confusing. A CIO who spends US$100 million does not get US$110 million after one year.

## s6-q3
<!-- Shown: the third guidance line of step 6 -->
Use potential savings instead. They are potential because they are no hard cash.

## s6-q4
<!-- Shown: the fourth guidance line of step 6 -->
Potential savings are the public cloud cost minus the private cloud cost. If you want to use ROI, treat the potential savings as the ROI. The ROI of VCF is the lower TCO against the alternatives.

## s6-q5
<!-- Shown: the fifth guidance line of step 6 -->
The saving is on the total cost and is no saving for each VM, because many vendors sell a multi-year agreement. It is shown per year, as both sides are paid one year in advance.

## s6-vms
<!-- Shown: the label of the number of VMs -->
Number of VMs

## s6-vms-hint
<!-- Shown: the hint under the number of VMs -->
1,000 is easy to think in. In real life you save more, as the total number of VMs is typically above 10K.

## s6-years-note
<!-- Shown: the note under the years -->
Years of the comparison, as set in step 4: {years}.

## s6-public-title
<!-- Shown: the heading above the public cloud -->
Public cloud

## s6-public-note
<!-- Shown: the note under the public cloud total -->
How does this compare with your actual agreement?

## s6-private-title
<!-- Shown: the heading above the private cloud -->
Private cloud

## s6-private-note
<!-- Shown: the note under the hosts -->
In a private cloud the unit of purchase is one ESXi host.

## s6-saving-title
<!-- Shown: the heading above the savings -->
Potential savings

## s6-saving-note
<!-- Shown: the note under the savings -->
Public cloud minus private cloud. The saving is shown per year and in a straight line.

## s6-positive
<!-- Shown: the sentence of the result when the private cloud costs less; {saving} is the saving, {years} the years, {pct} the percentage -->
Your private cloud is potentially US${saving} cheaper over {years} years. That is {pct}% of the public cloud cost.

## s6-negative
<!-- Shown: the sentence of the result when the private cloud costs more -->
With these values your private cloud costs more than the public cloud.

## s6-draw-public
<!-- Shown: the title of the public side of the drawing -->
Public cloud

## s6-draw-private
<!-- Shown: the title of the private side of the drawing -->
Private cloud

## s6-draw-workload
<!-- Shown: the label of the workload row -->
Workload

## s6-draw-infra
<!-- Shown: the label of the infrastructure row -->
Infrastructure

## s6-draw-not-free
<!-- Shown: the label of the paid rows -->
Not free

## s6-draw-free
<!-- Shown: the label of the free rows -->
Free

## s6-draw-save
<!-- Shown: the label of the saving box; {pct} is the percentage -->
{pct}% save

## s6-draw-title
<!-- Shown: the title of the drawing of the two sides -->
Who pays for what

## s6-bars-title
<!-- Shown: the title of the bars of the two totals -->
Total cost over the years

## s6-bar-public
<!-- Shown: the name of the public bar -->
Public cloud

## s6-bar-private
<!-- Shown: the name of the private bar -->
Private cloud

## s6-hosts-title
<!-- Shown: the title of the row of hosts; {hosts} is their number -->
{hosts} hosts to buy

## num-price-aws
<!-- Shown: the name of the number price-aws -->
Price of the VM at AWS, a year

## num-price-azure
<!-- Shown: the name of the number price-azure -->
Price of the VM at Azure, a year

## num-price-google
<!-- Shown: the name of the number price-google -->
Price of the VM at Google Cloud, a year

## num-vm-year
<!-- Shown: the name of the number vm-year -->
Average price of the reference VM, a year

## num-unit-cpu
<!-- Shown: the name of the number unit-cpu -->
Price of a vCPU, a year

## num-unit-ram
<!-- Shown: the name of the number unit-ram -->
Price of a GB of memory, a year

## num-unit-disk
<!-- Shown: the name of the number unit-disk -->
Price of a TB of disk, a year

## num-standard-vm-year
<!-- Shown: the name of the number standard-vm-year -->
Public cloud price of your standard VM, a year

## num-threads
<!-- Shown: the name of the number threads -->
Threads in a host

## num-usable-threads
<!-- Shown: the name of the number usable-threads -->
Usable threads

## num-sellable-threads
<!-- Shown: the name of the number sellable-threads -->
Sellable threads

## num-buffer-total
<!-- Shown: the name of the number buffer-total -->
Total buffer

## num-sellable-memory
<!-- Shown: the name of the number sellable-memory -->
Sellable memory, in GB

## num-sellable-memory-tiered
<!-- Shown: the name of the number sellable-memory-tiered -->
Sellable memory with tiering, in GB

## num-vcpu-capacity
<!-- Shown: the name of the number vcpu-capacity -->
Sellable vCPU of a host

## num-fit-cpu
<!-- Shown: the name of the number fit-cpu -->
VMs by CPU

## num-fit-memory
<!-- Shown: the name of the number fit-memory -->
VMs by memory

## num-fit
<!-- Shown: the name of the number fit -->
VMs on one host

## num-overcommit-actual
<!-- Shown: the name of the number overcommit-actual -->
Actual overcommit, vCPU for each thread

## num-public-per-host
<!-- Shown: the name of the number public-per-host -->
Public cloud price of the VMs of one host, for the years

## num-budget-host
<!-- Shown: the name of the number budget-host -->
Budget of one host, for the years

## num-invest-host
<!-- Shown: the name of the number invest-host -->
Total investment for one host, for the years

## num-vcf-cost
<!-- Shown: the name of the number vcf-cost -->
VCF cost, for the years

## num-remaining
<!-- Shown: the name of the number remaining -->
Remaining cost after VCF

## num-balance
<!-- Shown: the name of the number balance -->
Remaining balance

## num-cost-year
<!-- Shown: the name of the number cost-year -->
Cost of one host, a year

## num-cost-unit-cpu
<!-- Shown: the name of the number cost-unit-cpu -->
Cost of a thread, a year

## num-cost-unit-ram
<!-- Shown: the name of the number cost-unit-ram -->
Cost of a GB of DIMM, a year

## num-cost-unit-disk
<!-- Shown: the name of the number cost-unit-disk -->
Cost of a TB of disk, a year

## num-price-vm-gold
<!-- Shown: the name of the number price-vm-gold -->
Gold standard VM, a year

## num-price-vm-silver
<!-- Shown: the name of the number price-vm-silver -->
Silver standard VM, a year

## num-price-vm-bronze
<!-- Shown: the name of the number price-vm-bronze -->
Bronze standard VM, a year

## num-cheaper-gold
<!-- Shown: the name of the number cheaper-gold -->
Gold is cheaper than the public cloud by

## num-cheaper-silver
<!-- Shown: the name of the number cheaper-silver -->
Silver is cheaper than the public cloud by

## num-cheaper-bronze
<!-- Shown: the name of the number cheaper-bronze -->
Bronze is cheaper than the public cloud by

## num-hosts
<!-- Shown: the name of the number hosts -->
ESXi hosts needed

## num-public-total
<!-- Shown: the name of the number public-total -->
Public cloud total cost

## num-private-total
<!-- Shown: the name of the number private-total -->
Private cloud total cost

## num-saving-total
<!-- Shown: the name of the number saving-total -->
Potential savings over the years

## num-saving-year
<!-- Shown: the name of the number saving-year -->
Potential savings a year

## num-saving-pct
<!-- Shown: the name of the number saving-pct -->
Potential savings, in percent

## formula-provider-year
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{year} = ({compute} compute + 12 months × {disk} disk) + {extras}% extras ({extrasAmount}) + {planShare} for the service plan ({plan} × 10%)

## formula-average
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{average} = the average of {aws}, {azure} and {google}

## formula-unit-cpu
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} for a vCPU = {year} × {share}% ÷ {size} vCPU

## formula-unit-ram
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} for a GB = {year} × {share}% ÷ {size} GB

## formula-unit-disk
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} for a TB = {year} × {share}% ÷ {size} TB

## formula-standard-vm
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{year} = {vcpu} vCPU × {cpu} + {memory} GB × {ram} + {disk} TB × {diskUnit}

## formula-threads
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{threads} threads = {cores} cores × 2 with hyper-threading

## formula-usable-threads
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{usable} threads = ({threads} threads − {hypervisor} for the hypervisor) × (1 − {ha}% HA)

## formula-sellable-threads
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{sellable} threads = {usable} usable threads × (1 − {buffer}% buffer)

## formula-buffer-total
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{total} = 1 − {sellable} sellable threads ÷ {threads} threads

## formula-sellable-memory
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{sellable} GB = {memory} GB × (1 − {ha}% HA) × (1 − {buffer}% buffer) − {hypervisor} GB for the hypervisor

## formula-sellable-memory-tiered
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{tiered} GB = {sellable} GB × {tiering} for memory tiering

## formula-vcpu-capacity
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{capacity} vCPU = {sellable} sellable threads × {overcommit} vCPU for each thread

## formula-fit-cpu
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{fit} VMs = {capacity} sellable vCPU ÷ {size} vCPU for each VM, rounded down

## formula-fit-memory
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{fit} VMs = {capacity} GB of sellable memory ÷ {size} GB for each VM, rounded down

## formula-fit-min
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{fit} VMs = the lower of {cpu} VMs by CPU and {memory} VMs by memory

## formula-overcommit-actual
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{actual} : 1 = {fit} VMs × {vcpu} vCPU ÷ {threads} threads after the hypervisor, or {perCore} : 1 against a physical core

## formula-public-per-host
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{total} = {year} a year × {years} years × {fit} VMs

## formula-budget-host
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{budget} = {total} × (1 + {other}% other costs) × (1 − {discount}% discount)

## formula-invest-host
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{invest} = {budget} × (1 − {target}% target saving), rounded to the nearest 1,000

## formula-vcf-cost
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{cost} = {paid} for a core a year × {cores} cores × {years} years

## formula-remaining
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{remaining} = {invest} − {vcf} for VCF

## formula-balance
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{balance} = {remaining} − {spent} for hardware, people, support and data centre

## formula-cost-year
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{year} = {invest} ÷ {years} years

## formula-cost-unit-cpu
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} = {year} × {share}% ÷ {capacity} sellable threads

## formula-cost-unit-ram
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} = {year} × {share}% ÷ {capacity} GB of sellable DIMM

## formula-cost-unit-disk
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{unit} = {year} × {share}% ÷ {capacity} TB of disk

## formula-price-vm
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{price} = {vcpu} vCPU × {cpu} + {memory} GB × {ram} + {disk} TB × {diskUnit}

## formula-cheaper
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{cheaper} = 1 − {price} ÷ {publicPrice} public cloud price

## formula-hosts
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{hosts} hosts = {vms} VMs ÷ {fit} VMs on one host, rounded up

## formula-public-total
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{total} = {year} × {years} years × {vms} VMs × (1 + {other}% other costs) × (1 − {discount}% discount)

## formula-private-total
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{total} = {invest} for one host × {hosts} hosts

## formula-saving-total
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{saving} = {public} public cloud − {private} private cloud

## formula-saving-year
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{year} = {saving} ÷ {years} years, rounded down to 1,000

## formula-saving-pct
<!-- Shown: the arithmetic of a number, with the values of the visitor filled in -->
{pct}% = {saving} ÷ {public}

## leaves-out-title
<!-- Shown: the heading of the list of what the comparison leaves out -->
What the comparison leaves out

## leaves-out-1
<!-- Shown: the first item of that list -->
Kubernetes, Guest OS, security, compliance, network firewall and load balancer, replication and advanced monitoring. The private cloud price includes them, and the public cloud price does not.

## leaves-out-2
<!-- Shown: the second item of that list -->
Network egress of the public cloud. Including it makes the saving higher.

## leaves-out-3
<!-- Shown: the third item of that list -->
Disaster recovery. It needs twice the resources in both clouds, so it does not change the comparison.

## leaves-out-4
<!-- Shown: the fourth item of that list -->
The flexibility of the public cloud. A long agreement locks it away.

## sources-title
<!-- Shown: the heading of the links at the end of the page -->
Read more

## sources-book
<!-- Shown: the link to the Book -->
The Book: your private cloud

## sources-planner
<!-- Shown: the link to the capacity planner -->
The capacity planner

## action-copy
<!-- Shown: the button that copies the result -->
Copy as Markdown

## action-print
<!-- Shown: the button that prints the report -->
Print the report

## action-ask
<!-- Shown: the button that asks Agent E2 about the result -->
Ask about this result

## reset-label
<!-- Shown: the button that sets every value back to its default -->
Reset to the defaults

## not-official
<!-- Shown: the line at the end of the page -->
This is an estimate from the values you enter. It is no quote, no official assessment and no promise of a saving.

## markdown-source
<!-- Shown: the last line of the copied Markdown; {date} is the day of the last price update -->
Public cloud prices of {date}.

## print-subtitle
<!-- Shown: the subtitle of the printed report; {vms} are the VMs, {years} the years -->
{vms} VMs over {years} years

## ask-seed
<!-- Shown: the question sent to Agent E2; {vms}, {years}, {fit}, {hosts}, {saving} -->
My private cloud has {vms} VMs over {years} years. {fit} VMs fit on a host and I need {hosts} hosts. The potential saving is US${saving}. What should I check?

## last-update
<!-- Shown: the line that shows the day of the last price update next to the result; {date} is that day, {next} the next update -->
Public cloud prices updated on {date}. The next update is on {next}.

## problem-prices
<!-- Shown: a message that tells which value to correct -->
A price must be a number above zero, and a cost cannot be negative.

## problem-shares
<!-- Shown: a message that tells which value to correct -->
The shares of CPU and memory must add up to 100% or less.

## problem-vm-size
<!-- Shown: a message that tells which value to correct -->
The standard VM needs a vCPU, a memory and a disk above zero.

## problem-host
<!-- Shown: a message that tells which value to correct -->
The host needs cores, memory and buffers that leave capacity to sell.

## problem-fit
<!-- Shown: a message that tells which value to correct -->
No VM of this size fits on the host. Make the host bigger or the VM smaller.

## problem-years
<!-- Shown: a message that tells which value to correct -->
The years must be 1 or more.

## problem-vms
<!-- Shown: a message that tells which value to correct -->
The number of VMs must be 1 or more.

## problem-saving-target
<!-- Shown: a message that tells which value to correct -->
The percentages of the discount, the other costs and the target saving must lie between 0 and 99.
