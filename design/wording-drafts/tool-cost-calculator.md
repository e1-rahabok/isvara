# Cost and Price calculator

Address: `/tools/cost-calculator`. Change the text under each heading. Keep each heading and any word in braces, such as `{years}`: the site fills it in. A price or a size in these words is an example that the page marks as an example.

## browser-title
<!-- Shown: the title of the browser tab and of search results -->
Cost and Price calculator

## browser-description
<!-- Shown: the short description that search results show under the title -->
What a VM costs in your private cloud, in each class of service, and how that compares with the public cloud. Six steps, and each step shows the numbers it takes from the one before.

## page-title
<!-- Shown: the heading at the top of the page -->
Cost and Price calculator

## page-intro
<!-- Shown: the sentence under the heading -->
Follow the six steps from your VMs to the saving. Each step shows which numbers it takes from the steps before it, and the arithmetic with your values filled in.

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

## phone-title
<!-- Shown: the heading of the box that invites a phone visitor to the desktop -->
The Cost and Price calculator is built for a desktop screen

## phone-text
<!-- Shown: the sentence in that box -->
It takes you through six steps, from your VMs to the saving, and shows the arithmetic of each number. Open this page on a laptop.
