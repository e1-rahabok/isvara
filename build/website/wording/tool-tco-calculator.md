# TCO calculator

Address: `/tools/tco-calculator`. Change the text under each heading. Keep each heading and any word in braces, such as `{years}`: the site fills it in. A price or a size in these words is an example that the page marks as an example.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
TCO calculator

## browser-description
<!-- Shown: the short description that search results show under the title -->
What a VM costs in your private cloud, in each class of service, and how that compares with the public cloud. Six steps, and each step shows the numbers it takes from the one before.

## page-title
<!-- Shown: the heading at the top of the page -->
TCO calculator

## page-intro
<!-- Shown: the sentence under the heading -->
TCO means total cost of ownership. Follow the six steps from your VMs to the saving. Each step shows which numbers it takes from the steps before it, and the arithmetic with your values filled in.

## map-label
<!-- Shown: the label above the row of six boxes at the top -->
The six steps

## map-hint
<!-- Shown: the line under the row of six boxes -->
Each box shows its main number. Select a box to jump to its step.

## step-1-title
<!-- Shown: the title of step 1 -->
What VMs must the private cloud run?

## step-2-title
<!-- Shown: the title of step 2 -->
How many VMs fit on one host?

## step-3-title
<!-- Shown: the title of step 3 -->
What does one host cost over the years?

## step-4-title
<!-- Shown: the title of step 4 -->
What does one VM cost in each class of service?

## step-5-title
<!-- Shown: the title of step 5 -->
What does your private cloud cost in total?

## step-6-title
<!-- Shown: the title of step 6 -->
What does the same work cost in the public cloud, and what is the saving?

## step-1-short
<!-- Shown: the name of step 1 in its box of the map -->
Your VMs

## step-2-short
<!-- Shown: the name of step 2 in its box of the map -->
VMs per host

## step-3-short
<!-- Shown: the name of step 3 in its box of the map -->
Cost of one host

## step-4-short
<!-- Shown: the name of step 4 in its box of the map -->
Cost of one VM

## step-5-short
<!-- Shown: the name of step 5 in its box of the map -->
Your private cloud

## step-6-short
<!-- Shown: the name of step 6 in its box of the map -->
Public cloud and saving

## takes-from
<!-- Shown: the label of the line in each step that lists the numbers it uses from earlier steps -->
Takes from

## takes-from-nothing
<!-- Shown: the line of step 1, which uses no earlier number -->
Nothing. This is where you start.

## gives
<!-- Shown: the label of the line in each step that lists the numbers it hands to the next step -->
Gives

## formula-label
<!-- Shown: the label above the arithmetic of a number -->
How it is worked out

## moved-mark
<!-- Shown: the small mark on a number that changed because you changed an input -->
changed

## step-open
<!-- Shown: the button that opens a step -->
Open step

## step-close
<!-- Shown: the button that closes a step -->
Close step

## example-mark
<!-- Shown: the small word beside a value that is an example -->
example

## read-mark
<!-- Shown: the small words beside a value that was read from your RVTools export -->
read from your export

## source-label
<!-- Shown: the label of the line that says where an input comes from -->
Comes from

## step-1-vms
<!-- Shown: the label of the field for the number of VMs -->
Number of VMs

## step-1-vms-source
<!-- Shown: where the number of VMs comes from -->
Your demand plan, or your export

## step-1-mix
<!-- Shown: the label of the fields that split the VMs across classes -->
Share of VMs in each class

## step-1-mix-source
<!-- Shown: where the split comes from -->
Your service catalogue. Silver is the standard class when you have none.

## step-1-vcpu
<!-- Shown: the label of the field for the vCPU of the standard VM -->
vCPU of the standard VM

## step-1-memory
<!-- Shown: the label of the field for the memory of the standard VM -->
Memory of the standard VM, in GB

## step-1-disk
<!-- Shown: the label of the field for the disk of the standard VM -->
Disk of the standard VM, in TB

## step-1-vm-source
<!-- Shown: where the size of the standard VM comes from -->
The size you sell most. The example is a common size for comparing with the public cloud.

## drop-title
<!-- Shown: the title of the box where you drop an RVTools export -->
Start from your estate

## drop-text
<!-- Shown: the text of the box where you drop an RVTools export -->
Drop an RVTools export here to fill the VMs and the host. The file is read in your browser and goes nowhere.

## drop-class-picker
<!-- Shown: the label of the choice of class for VMs whose cluster name holds no class -->
Class for VMs with no class in the cluster name

## step-2-cores
<!-- Shown: the label of the field for the cores of a host -->
Cores in a host

## step-2-sockets
<!-- Shown: the label of the field for the sockets of a host -->
Sockets in a host

## step-2-speed
<!-- Shown: the label of the field for the CPU speed -->
CPU speed, in GHz

## step-2-memory
<!-- Shown: the label of the field for the memory of a host -->
Memory in a host, in GB

## step-2-cluster
<!-- Shown: the label of the field for the hosts in a cluster -->
Hosts in a cluster

## step-2-spare
<!-- Shown: the label of the field for the spare hosts of a cluster -->
Spare hosts in a cluster, for HA

## step-2-disk
<!-- Shown: the label of the optional field for the disk of a host -->
Usable disk in a host, in TB (optional)

## step-2-disk-hint
<!-- Shown: the line under the optional disk field -->
Leave it empty and the disk is not checked.

## step-2-source
<!-- Shown: where the host inputs come from -->
Your server quote. Overheads and class ratios come from the capacity rows of Agent E2.

## step-2-binding
<!-- Shown: the sentence that names the limit that decides the VMs per host -->
The limit is {limit}.

## step-2-open-planner
<!-- Shown: the link that opens the host in the capacity planner -->
See all six limits in the capacity planner

## step-3-years
<!-- Shown: the label of the field for the years -->
Years to run the hosts

## step-3-licence
<!-- Shown: the label of the field for the licence price -->
Licence, for a core for a year (US$)

## step-3-licence-source
<!-- Shown: where the licence price comes from -->
Your Broadcom quote

## step-3-hardware
<!-- Shown: the label of the field for the price of a server -->
Server with its disks, for a host (US$)

## step-3-hardware-source
<!-- Shown: where the server price comes from -->
Your server vendor quote

## step-3-network
<!-- Shown: the label of the field for the network price -->
Network, for a host (US$)

## step-3-network-source
<!-- Shown: where the network price comes from -->
Your network vendor quote, shared across the hosts

## step-3-staff
<!-- Shown: the label of the field for the staff cost -->
Staff, for a host for a year (US$)

## step-3-staff-source
<!-- Shown: where the staff cost comes from -->
Your finance team: the full cost of the administrators, shared across the hosts

## step-3-support
<!-- Shown: the label of the field for support and install -->
Support and install, for a host (US$)

## step-3-support-source
<!-- Shown: where the support cost comes from -->
Your vendor quotes, with the rack and the install

## step-3-facility
<!-- Shown: the label of the field for the data centre cost -->
Data centre, for a host for a year (US$)

## step-3-facility-source
<!-- Shown: where the data centre cost comes from -->
Your facilities team: rack, power and cooling

## step-3-licensed-cores
<!-- Shown: the sentence that says how many cores are licensed -->
{cores} cores are licensed in each host: {sockets} sockets, each counted at the larger of its cores and {minimum}.

## step-4-class-gold
<!-- Shown: the name of the Gold row -->
Gold

## step-4-class-silver
<!-- Shown: the name of the Silver row -->
Silver

## step-4-class-bronze
<!-- Shown: the name of the Bronze row -->
Bronze

## step-4-column-cost
<!-- Shown: the heading of the column with the cost of one VM for a year -->
Cost of one VM for a year

## step-4-column-cost-ratio
<!-- Shown: the heading of the column with the cost compared with Gold -->
Cost compared with Gold

## step-4-column-guideline
<!-- Shown: the heading of the column with the price guideline compared with Gold -->
Price guideline compared with Gold

## step-4-guideline-source
<!-- Shown: where the price guideline comes from -->
Agent E2, class of service

## step-4-breakeven
<!-- Shown: the sentence with the break-even price of Gold -->
The Gold price that covers the cost of your mix, at the guideline ratios, is US${price} for a VM for a year.

## step-4-order-note
<!-- Shown: the sentence shown when a class costs more per VM than the class above it -->
{lower} costs more per VM than {upper} here. Its expected peak use of {peak} sets the limit before its overcommit does.

## step-5-load-hosts
<!-- Shown: the label of the number of hosts the load needs -->
Hosts the VMs need

## step-5-spare-hosts
<!-- Shown: the label of the number of spare hosts -->
Spare hosts for HA

## step-5-hosts
<!-- Shown: the label of the number of hosts to buy -->
Hosts to buy

## step-5-total
<!-- Shown: the label of the total cost -->
Total cost over {years} years

## step-6-public-price
<!-- Shown: the label of the field for the public cloud price -->
Public cloud price of the standard VM for a year (US$)

## step-6-public-source
<!-- Shown: where the public cloud price comes from -->
Your contract with the cloud provider. The example is an average of three providers and carries no date.

## step-6-extras
<!-- Shown: the label of the field for the extras -->
Extras that the private cloud already includes (%)

## step-6-discount
<!-- Shown: the label of the field for the discount -->
Discount for a multi-year commitment (%)

## step-6-provider
<!-- Shown: the label of the optional field for the provider, region and date -->
Provider, region and date of the price (optional)

## step-6-saving-total
<!-- Shown: the label of the saving over the years -->
Potential saving over {years} years

## step-6-saving-year
<!-- Shown: the label of the saving in a year -->
Potential saving in a year

## step-6-saving-note
<!-- Shown: the sentence under the saving -->
A potential saving is the difference between two estimates. It is no cash and no return on investment.

## step-6-negative
<!-- Shown: the sentence shown when the private cloud costs more -->
The private cloud costs more

## step-6-range-title
<!-- Shown: the heading of the range of the saving -->
How far the saving can move

## step-6-range-low
<!-- Shown: the label of the low end of the range -->
Low end

## step-6-range-high
<!-- Shown: the label of the high end of the range -->
High end

## step-6-range-spread
<!-- Shown: the field for the size of the move in the range -->
Move each input by (%)

## step-6-range-note
<!-- Shown: the sentence that lists the inputs the range moves -->
The low end has {spread}% fewer VMs per host, {spread}% higher private costs and a public price {spread}% lower. The high end moves each the other way.

## step-6-target
<!-- Shown: the sentence about the usual target -->
Customers usually aim at half the public cloud price. The mark on the bar shows that half.

## step-6-classes-title
<!-- Shown: the heading of the table with the saving of each class -->
Saving for one VM, by class

## leaves-out-title
<!-- Shown: the heading of the list of what the comparison leaves out -->
What this comparison leaves out

## leaves-out-guest
<!-- Shown: the first item of the list -->
The Guest OS, security software and applications. They are the same on both sides.

## leaves-out-egress
<!-- Shown: the second item -->
Network egress charges of the public cloud.

## leaves-out-dr
<!-- Shown: the third item -->
Disaster recovery. It needs twice the resource on both sides.

## leaves-out-flexibility
<!-- Shown: the fourth item -->
Pay-per-use flexibility. A private cloud suits the steady part of a load, and the public cloud suits the part that moves.

## leaves-out-residual
<!-- Shown: the fifth item -->
What a host is worth after the years you set.

## leaves-out-kubernetes
<!-- Shown: the sixth item -->
Kubernetes.

## leaves-out-tiering
<!-- Shown: the seventh item -->
Memory tiering. Agent E2 plans on DRAM only.

## leaves-out-people
<!-- Shown: the eighth item -->
The cost of the people who work between the two clouds.

## sources-title
<!-- Shown: the heading of the list of sources -->
Where each number comes from

## sources-book
<!-- Shown: the link to the section of the Book -->
The Book: Is your IaaS cheaper than public cloud?

## action-ask
<!-- Shown: the button that opens Ask with the result -->
Ask about this result

## action-copy
<!-- Shown: the button that copies the result as Markdown -->
Copy as Markdown

## action-print
<!-- Shown: the button that opens the print report -->
Print report

## not-official
<!-- Shown: the line under the saving that says the result is no official assessment -->
This is the author's guide and not an official assessment by Broadcom or VMware.

## formula-count-gold
<!-- Shown: the arithmetic of the number of Gold VMs -->
{count} Gold VMs = {vms} VMs × {share} of {total} shares in all, rounded

## formula-count-bronze
<!-- Shown: the arithmetic of the number of Bronze VMs -->
{count} Bronze VMs = {vms} VMs × {share} of {total} shares in all, rounded

## formula-count-silver
<!-- Shown: the arithmetic of the number of Silver VMs -->
{count} Silver VMs = {vms} VMs − {gold} Gold VMs − {bronze} Bronze VMs

## formula-fit-alloc-cpu
<!-- Shown: the arithmetic of the VMs per host when the CPU allocation limit decides -->
{fit} VMs per host = the CPU allocation limit: {overcommit} vCPU for each thread × {threads} usable threads ÷ {vcpu} vCPU per VM, rounded down

## formula-fit-alloc-mem
<!-- Shown: the arithmetic of the VMs per host when the memory allocation limit decides -->
{fit} VMs per host = the memory allocation limit: {usable} GB usable × {overcommit} memory overcommit ÷ {memory} GB per VM, rounded down

## formula-fit-res-cpu
<!-- Shown: the arithmetic of the VMs per host when the CPU reservation limit decides -->
{fit} VMs per host = the CPU reservation limit: {ghz} GHz that can be reserved ÷ ({vcpu} vCPU × {reserved}% reserved × {speed} GHz) per VM, rounded down

## formula-fit-res-mem
<!-- Shown: the arithmetic of the VMs per host when the memory reservation limit decides -->
{fit} VMs per host = the memory reservation limit: {usable} GB usable ÷ ({memory} GB × {reserved}% reserved) per VM, rounded down

## formula-fit-util-cpu
<!-- Shown: the arithmetic of the VMs per host when the CPU limit of expected peak use decides -->
{fit} VMs per host = the CPU limit, {threads} usable threads ÷ {perVm} threads per VM, rounded down. {perVm} threads is {vcpu} vCPU × {peak}% expected peak use.

## formula-fit-util-mem
<!-- Shown: the arithmetic of the VMs per host when the memory limit of expected peak use decides -->
{fit} VMs per host = the memory limit, {usable} GB usable ÷ {perVm} GB per VM, rounded down. {perVm} GB is {memory} GB × {peak}% expected peak use.

## formula-fit-disk
<!-- Shown: the arithmetic of the VMs per host when the disk decides -->
{fit} VMs per host = the disk limit, {disk} TB usable in a host ÷ {vmDisk} TB per VM, rounded down

## formula-host-cost
<!-- Shown: the arithmetic of the cost of one host over the years -->
US${total} for a host over {years} years = licence US${licence} + hardware US${hardware} + network US${network} + support and install US${support} + staff US${staff} + data centre US${facility}

## formula-host-cost-year
<!-- Shown: the arithmetic of the cost of one host for a year -->
US${year} for a host for a year = US${total} ÷ {years} years

## formula-cost-vm
<!-- Shown: the arithmetic of the cost of one VM for a year -->
US${cost} for a VM for a year = US${host} for a host for a year ÷ {fit} VMs per host

## formula-cost-ratio
<!-- Shown: the arithmetic of the cost of a class compared with Gold -->
{ratio} = US${cost} for a VM ÷ US${gold} for a Gold VM

## formula-breakeven
<!-- Shown: the arithmetic of the Gold price that covers the cost of the mix -->
US${price} for a Gold VM for a year = US${fleet} for all hosts for a year ÷ {weighted} VMs counted at the Gold price (a Silver VM counts {silverRatio}, a Bronze VM {bronzeRatio})

## formula-load-hosts
<!-- Shown: the arithmetic of the hosts the VMs need -->
{hosts} hosts = {gold} Gold VMs ÷ {fitGold} + {silver} Silver VMs ÷ {fitSilver} + {bronze} Bronze VMs ÷ {fitBronze} per host = {exact}, rounded up

## formula-clusters
<!-- Shown: the arithmetic of the number of clusters -->
{clusters} clusters = {load} hosts ÷ ({size} hosts in a cluster − {spare} spare) = {exact}, rounded up

## formula-spare-hosts
<!-- Shown: the arithmetic of the spare hosts -->
{spareHosts} spare hosts = {clusters} clusters × {spare} spare in each

## formula-hosts
<!-- Shown: the arithmetic of the hosts to buy -->
{hosts} hosts to buy = {load} hosts the VMs need + {spareHosts} spare hosts

## formula-total
<!-- Shown: the arithmetic of the total cost -->
US${total} = {hosts} hosts × US${hostCost} for a host over {years} years

## formula-public-year
<!-- Shown: the arithmetic of the public cloud price of a VM after extras and discount -->
US${net} for a VM for a year = US${price} × (1 + {extras}% extras) × (1 − {discount}% discount)

## formula-public-total
<!-- Shown: the arithmetic of the public cloud cost over the years -->
US${total} = {vms} VMs × US${net} for a VM for a year × {years} years

## formula-saving-total
<!-- Shown: the arithmetic of the saving over the years -->
US${saving} = US${public} in the public cloud − US${private} in the private cloud

## formula-saving-year
<!-- Shown: the arithmetic of the saving in a year -->
US${year} = US${saving} ÷ {years} years

## formula-saving-pct
<!-- Shown: the arithmetic of the saving as a share of the public cloud cost -->
{pct}% = US${saving} ÷ US${public}

## formula-class-saving
<!-- Shown: the arithmetic of the saving of one VM of a class in a year -->
US${saving} = US${net} for a VM in the public cloud − US${cost} for a VM in this class

## formula-private-share
<!-- Shown: the arithmetic of the private cloud cost as a share of the public cloud cost -->
{share}% = US${total} in the private cloud ÷ US${public} in the public cloud

## formula-range-low
<!-- Shown: the arithmetic of the low end of the saving -->
US${value} over {years} years = the same arithmetic with VMs per host, private costs and the public price each moved {spread}% the bad way

## formula-range-high
<!-- Shown: the arithmetic of the high end of the saving -->
US${value} over {years} years = the same arithmetic with VMs per host, private costs and the public price each moved {spread}% the good way

## limit-alloc-cpu
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
CPU allocation

## limit-alloc-mem
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
memory allocation

## limit-res-cpu
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
CPU reservation

## limit-res-mem
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
memory reservation

## limit-util-cpu
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
CPU expected peak use

## limit-util-mem
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
memory expected peak use

## limit-disk
<!-- Shown: the name of a limit, in the sentence that says which limit decides -->
disk

## problem-vms
<!-- Shown: the line that says an input cannot be worked with -->
Enter at least 1 VM.

## problem-mix
<!-- Shown: the line that says an input cannot be worked with -->
Each share of the mix must be zero or more.

## problem-vm-size
<!-- Shown: the line that says an input cannot be worked with -->
The standard VM needs at least 1 vCPU and some memory.

## problem-host
<!-- Shown: the line that says an input cannot be worked with -->
The host needs at least 1 core, a speed and some memory, and no more sockets than cores.

## problem-cluster
<!-- Shown: the line that says an input cannot be worked with -->
A cluster needs at least 1 host more than its spare hosts.

## problem-years
<!-- Shown: the line that says an input cannot be worked with -->
Enter at least 1 year.

## problem-fit
<!-- Shown: the line that says an input cannot be worked with -->
No VM of this size fits on the host. Make the host larger or the VM smaller.

## problem-price
<!-- Shown: the line that says an input cannot be worked with -->
The public cloud price cannot be negative.

## number-count-gold
<!-- Shown: a number of step 1, in the lists "Takes from" and "Gives" -->
Gold VMs

## number-count-silver
<!-- Shown: a number of step 1 -->
Silver VMs

## number-count-bronze
<!-- Shown: a number of step 1 -->
Bronze VMs

## number-fit-gold
<!-- Shown: a number of step 2 -->
Gold VMs per host

## number-fit-silver
<!-- Shown: a number of step 2 -->
Silver VMs per host

## number-fit-bronze
<!-- Shown: a number of step 2 -->
Bronze VMs per host

## number-licensed-cores
<!-- Shown: a number of step 3 -->
Licensed cores in a host

## number-host-cost
<!-- Shown: a number of step 3 -->
Cost of one host over the years

## number-host-cost-year
<!-- Shown: a number of step 3 -->
Cost of one host for a year

## number-cost-vm-gold
<!-- Shown: a number of step 4 -->
Cost of one Gold VM for a year

## number-cost-vm-silver
<!-- Shown: a number of step 4 -->
Cost of one Silver VM for a year

## number-cost-vm-bronze
<!-- Shown: a number of step 4 -->
Cost of one Bronze VM for a year

## number-breakeven
<!-- Shown: a number of step 4 -->
Gold price that covers your cost

## number-clusters
<!-- Shown: a number of step 5 -->
Clusters

## number-public-year-vm
<!-- Shown: a number of step 6 -->
Public cloud cost of one VM for a year, with extras and discount

## number-public-total
<!-- Shown: a number of step 6 -->
Public cloud cost over the years

## number-saving-pct
<!-- Shown: a number of step 6 -->
Potential saving as a share of the public cloud cost

## number-private-share
<!-- Shown: a number of step 6 -->
Private cloud cost as a share of the public cloud cost

## step-number
<!-- Shown: the small number above the title of a step -->
Step {n}

## where-from-label
<!-- Shown: the label of the line that names where the numbers of a step come from -->
Where this comes from

## step-1-rows
<!-- Shown: where the numbers of step 1 come from -->
Your own numbers, or your RVTools export.

## step-2-rows
<!-- Shown: where the numbers of step 2 come from -->
Agent E2 planning figures: {threads} hypervisor threads, {memory} GB hypervisor memory, DRAM only, and the overcommit, reservation and expected peak use of each class, at commit {commit}.

## step-3-rows
<!-- Shown: where the numbers of step 3 come from -->
Agent E2 licensing figure: VCF is licensed for at least {minimum} cores for each CPU. The prices are yours.

## step-4-rows
<!-- Shown: where the numbers of step 4 come from -->
Agent E2 class price guideline: Silver costs {silver} and Bronze {bronze} of the Gold price ({gold}). The prices you enter are yours.

## step-5-rows
<!-- Shown: where the numbers of step 5 come from -->
Arithmetic on steps 1 to 4. No row and no input of its own.

## step-6-rows
<!-- Shown: where the numbers of step 6 come from -->
Your public cloud price, and arithmetic on steps 1 to 5. Agent E2, file IaaS business: customers usually aim at half the public cloud price.

## step-2-column-class
<!-- Shown: the heading of the column with the class -->
Class

## step-2-column-fit
<!-- Shown: the heading of the column with the VMs per host -->
VMs per host

## step-2-column-limit
<!-- Shown: the heading of the column with the limit that decides -->
Limit that decides

## step-3-years-source
<!-- Shown: where the years come from -->
Your finance team: the years you keep a host. The example is the author's.

## step-6-extras-source
<!-- Shown: where the extras come from -->
Your cloud contract: other charges that the private cloud already includes.

## step-6-discount-source
<!-- Shown: where the discount comes from -->
Your cloud contract: the discount for paying for several years in advance.

## step-6-spread-source
<!-- Shown: where the size of the move comes from -->
Your choice.

## step-6-positive
<!-- Shown: the sentence shown when the private cloud costs less -->
The private cloud costs less: a potential saving of US${saving} over {years} years, which is {pct}% of the public cloud cost.

## step-6-bar-private
<!-- Shown: the label of the private cloud bar -->
Private cloud

## step-6-bar-public
<!-- Shown: the label of the public cloud bar -->
Public cloud

## step-6-target-mark
<!-- Shown: the label of the mark at half of the public cloud cost -->
Half of the public cost

## step-6-classes-column-class
<!-- Shown: the heading of the class column of the saving table -->
Class

## step-6-classes-column-saving
<!-- Shown: the heading of the saving column of the saving table -->
Saving for one VM in a year

## example-differs
<!-- Shown: the note beside the worked example that says where it differs from the author's workbook -->
This example departs from the author's workbook on purpose. The workbook keeps a remaining balance of each host's budget, and this page has none. The workbook plans 12 hypervisor threads and memory tiering. Agent E2 plans {threads} threads and DRAM only. The figures differ because of it: a host costs US${hostCost} over 5 years here and US$169,000 over 5 years in the workbook, {hosts} hosts cost US${total} over 5 years here and US$3,887,000 in the workbook, and a host holds {fit} VMs here and 44 in the workbook.

## example-note
<!-- Shown: the note under the title that says the prices are examples -->
Every price and size marked "example" is a value to replace with your own. The source of each example is shown beside it.

## reset-label
<!-- Shown: the button that returns every input to its example -->
Use the examples again

## drop-button
<!-- Shown: the label of the file button in the box where you drop an RVTools export -->
Choose an RVTools file

## drop-reading
<!-- Shown: the line shown while the export is read -->
Reading your export in this browser

## drop-done
<!-- Shown: the line shown when the export has filled step 1 and step 2 -->
Filled from your export: {vms} VMs and a host of {cores} cores.

## drop-no-host
<!-- Shown: the line shown when the export holds VMs and no hosts -->
The export holds no hosts, so step 2 keeps its examples.

## sources-class-of-service
<!-- Shown: the link to the Agent E2 file on class of service -->
Class of service (Agent E2)

## sources-planning
<!-- Shown: the link to the Agent E2 file on class of service planning -->
Class of service planning (Agent E2)

## sources-host-spec
<!-- Shown: the link to the Agent E2 file on the host specification -->
Host specification from class of service (Agent E2)

## sources-cost-price
<!-- Shown: the link to the Agent E2 file on cost and price -->
Cost and price (Agent E2)

## sources-planner
<!-- Shown: the link to the capacity planner -->
Capacity planner

## print-subtitle
<!-- Shown: the line under the title of the print report -->
{vms} VMs over {years} years

## markdown-source
<!-- Shown: the last line of the copied Markdown -->
Numbers from the Agent E2 capacity catalog at commit {commit}. Prices marked as examples are examples.

## ask-seed
<!-- Shown: the question that "Ask about this result" hands to Ask -->
I plan {vms} VMs for {years} years on hosts of {cores} cores and {memory} GB. The TCO calculator gives {hosts} hosts to buy, US${total} in all, and a potential saving of US${saving} against the public cloud. Is this a sound comparison, and what does it leave out?

## moved-since
<!-- Shown: the line above the map that tells which step changed last -->
The last change reached step {n}.

## step-4-order-note-other
<!-- Shown: the sentence shown when a class costs more per VM than the class above it and its limit is not expected peak use -->
{lower} costs more per VM than {upper} here. Its limit is {limit}.
