# Infographic: the I/O path

Address: `/infographics/io-path`. This file holds the words of the I/O path page and of its drawing, public/infographics/io-path.svg: node scripts/draw-io-path.mjs draws the SVG again from this file. Change the text under a heading. Keep each heading, and keep any word in braces, such as {title}: the site fills it in. The links to the Book and to the notes are not here.

## browser-title
<!-- Shown: the title of the browser tab and of search results, before " · Infographic" -->
The I/O path of one write

## page-title
<!-- Shown: the heading at the top of the page, and the title of the drawing -->
The I/O path of one write

## page-description
<!-- Shown: the short description under the heading and in search results -->
One write from an application in a VM to the storage hardware: eleven layers, the virtualization boundary and the esxtop latencies, each with its section of the Book.

## kicker
<!-- Shown: the small label above the heading -->
Infographic

## title-suffix
<!-- Shown: the end of the browser tab title; {title} is the title of the page -->
{title} · Infographic

## drawing-subtitle
<!-- Shown: the line under the title inside the drawing -->
From the application in a VM to the storage hardware. Source: the ESXi storage note.

## boundary
<!-- Shown: the label of the dashed line inside the drawing, between the guest driver and the VMM -->
Virtualization boundary

## alt
<!-- Shown: the description of the drawing for a reader who cannot see it -->
The I/O path of one write: eleven layers from the application in a VM, through the guest OS and the hypervisor, to the storage controller memory and the physical media, with the esxtop latencies GAVG, KAVG and DAVG beside the layers they cover.

## stops
<!-- Shown: the sentence under the drawing, and inside it, that says where the drawing stops -->
The drawing stops at controller memory and media, where the notes stop: no array is drawn.

## zone-user
<!-- Shown: the zone of a box, in brackets after its title -->
Guest OS, user space

## zone-kernel
<!-- Shown: the zone of a box, in brackets after its title -->
Guest OS, kernel space

## zone-hypervisor
<!-- Shown: the zone of a box, in brackets after its title -->
Hypervisor, VMM and VMkernel

## zone-hardware
<!-- Shown: the zone of a box, in brackets after its title -->
Storage hardware

## heading-boxes
<!-- Shown: the heading above the text of every box -->
The text of every box

## heading-latencies
<!-- Shown: the heading above the latencies -->
The latencies beside the boxes

## heading-words
<!-- Shown: the heading above the short definitions -->
Words on this page

## heading-book
<!-- Shown: the heading above the links to the Book -->
In the Book

## term-stands-for
<!-- Shown: a short form that is an abbreviation; {term} is the short form, {full} what it stands for, {meaning} what it is -->
{term} stands for {full}: {meaning}

## term-plain
<!-- Shown: a short form that needs no expansion; {term} is the short form, {meaning} what it is -->
{term}: {meaning}

## cite-esxi-traversal
<!-- Shown: the link text to a section of a note, after a box -->
ESXi note, End-to-End Control Plane Traversal

## cite-esxi-spaces
<!-- Shown: the link text to a section of a note, after a box -->
ESXi note, Physical Spaces and Hardware Memory Mapping

## cite-windows-path
<!-- Shown: the link text to a section of a note, after a box -->
Windows note, Software Execution Path

## cite-linux-path
<!-- Shown: the link text to a section of a note, after a box -->
Linux note, Kernel Software Execution Path

## application-title
<!-- Shown: the title of box 1, in the drawing and in the text under it -->
Application (SQL / database)

## application-detail
<!-- Shown: the second line of box 1, in the drawing and in the text under it -->
Write API with O_DIRECT or FILE_FLAG_NO_BUFFERING

## guest-file-system-title
<!-- Shown: the title of box 2, in the drawing and in the text under it -->
Guest file system

## guest-file-system-detail
<!-- Shown: the second line of box 2, in the drawing and in the text under it -->
Offset to guest LBA

## guest-block-layer-title
<!-- Shown: the title of box 3, in the drawing and in the text under it -->
Guest block layer

## guest-block-layer-detail
<!-- Shown: the second line of box 3, in the drawing and in the text under it -->
Packages the request into a bio or an IRP

## pvscsi-driver-title
<!-- Shown: the title of box 4, in the drawing and in the text under it -->
Guest PVSCSI driver

## pvscsi-driver-detail
<!-- Shown: the second line of box 4, in the drawing and in the text under it -->
Writes a descriptor to the PVSCSI command ring in shared RAM, rings the virtual doorbell

## vmm-title
<!-- Shown: the title of box 5, in the drawing and in the text under it -->
VMM / virtual device layer

## vmm-detail
<!-- Shown: the second line of box 5, in the drawing and in the text under it -->
Intercepts the doorbell, translates GPA to HPA

## vmfs-title
<!-- Shown: the title of box 6, in the drawing and in the text under it -->
VMFS file system layer

## vmfs-detail
<!-- Shown: the second line of box 6, in the drawing and in the text under it -->
.vmdk offset to VMFS physical block address

## vmkernel-storage-core-title
<!-- Shown: the title of box 7, in the drawing and in the text under it -->
VMkernel storage core (FSS)

## vmkernel-storage-core-detail
<!-- Shown: the second line of box 7, in the drawing and in the text under it -->
Schedules the scsi_cmnd in a VMkernel queue

## psa-hpp-title
<!-- Shown: the title of box 8, in the drawing and in the text under it -->
PSA / HPP path management

## psa-hpp-detail
<!-- Shown: the second line of box 8, in the drawing and in the text under it -->
Routes the request

## native-driver-title
<!-- Shown: the title of box 9, in the drawing and in the text under it -->
Physical native driver

## native-driver-detail
<!-- Shown: the second line of box 9, in the drawing and in the text under it -->
Converts to the hardware protocol, writes the PCIe submission queue, rings its doorbell

## controller-memory-title
<!-- Shown: the title of box 10, in the drawing and in the text under it -->
Storage controller memory

## controller-memory-detail
<!-- Shown: the second line of box 10, in the drawing and in the text under it -->
Onboard NVMe controller or HBA DRAM or SRAM cache

## media-title
<!-- Shown: the title of box 11, in the drawing and in the text under it -->
Physical storage media

## media-detail
<!-- Shown: the second line of box 11, in the drawing and in the text under it -->
Non-volatile NAND flash cells on a motherboard SSD

## latency-gavg
<!-- Shown: the GAVG bracket text under the drawing -->
GAVG: the round trip the VM sees (KAVG + DAVG)

## latency-gavg-cite
<!-- Shown: the link text after the GAVG line -->
ESXi note, esxtop analysis

## latency-kavg
<!-- Shown: the KAVG bracket text under the drawing -->
KAVG: time in the VMkernel storage stack (QAVG + stack overhead)

## latency-kavg-cite
<!-- Shown: the link text after the KAVG line -->
ESXi note, esxtop formulas

## latency-davg
<!-- Shown: the DAVG bracket text under the drawing -->
DAVG: device latency, from submit to the controller until it returns completion

## latency-davg-cite
<!-- Shown: the link text after the DAVG line -->
ESXi note, esxtop formulas

## book-link-1
<!-- Shown: link 1 to the Book's storage sections -->
Part 3, Storage

## book-link-2
<!-- Shown: link 2 to the Book's storage sections -->
Part 2, Storage Performance

## term-lba-short
<!-- Shown: the short form "LBA" in the list of words -->
LBA

## term-lba-meaning
<!-- Shown: the explanation of "LBA" in the list of words; a semicolon splits what it stands for from what it is -->
logical block address; the position of a block on a disk, counted in blocks

## term-bio-irp-short
<!-- Shown: the short form "bio, IRP" in the list of words -->
bio, IRP

## term-bio-irp-meaning
<!-- Shown: the explanation of "bio, IRP" in the list of words; a semicolon splits what it stands for from what it is -->
a bio on Linux, an I/O request packet (IRP) on Windows, the packet that carries one request through the block layer

## term-pvscsi-short
<!-- Shown: the short form "PVSCSI" in the list of words -->
PVSCSI

## term-pvscsi-meaning
<!-- Shown: the explanation of "PVSCSI" in the list of words; a semicolon splits what it stands for from what it is -->
paravirtual SCSI; the virtual disk controller that VMware provides to the guest

## term-vmm-short
<!-- Shown: the short form "VMM" in the list of words -->
VMM

## term-vmm-meaning
<!-- Shown: the explanation of "VMM" in the list of words; a semicolon splits what it stands for from what it is -->
virtual machine monitor; the part of the hypervisor that runs one VM

## term-gpa-short
<!-- Shown: the short form "GPA" in the list of words -->
GPA

## term-gpa-meaning
<!-- Shown: the explanation of "GPA" in the list of words; a semicolon splits what it stands for from what it is -->
guest physical address; what the VM thinks is memory

## term-hpa-short
<!-- Shown: the short form "HPA" in the list of words -->
HPA

## term-hpa-meaning
<!-- Shown: the explanation of "HPA" in the list of words; a semicolon splits what it stands for from what it is -->
host physical address; where the memory really is

## term-vmfs-short
<!-- Shown: the short form "VMFS" in the list of words -->
VMFS

## term-vmfs-meaning
<!-- Shown: the explanation of "VMFS" in the list of words; a semicolon splits what it stands for from what it is -->
Virtual Machine File System; the file system ESXi puts on a datastore, which holds the .vmdk files

## term-fss-short
<!-- Shown: the short form "FSS" in the list of words -->
FSS

## term-fss-meaning
<!-- Shown: the explanation of "FSS" in the list of words; a semicolon splits what it stands for from what it is -->
file system switch; the VMkernel layer that sends a request to the right file system

## term-psa-short
<!-- Shown: the short form "PSA" in the list of words -->
PSA

## term-psa-meaning
<!-- Shown: the explanation of "PSA" in the list of words; a semicolon splits what it stands for from what it is -->
pluggable storage architecture; the layer that chooses the path to the device

## term-hpp-short
<!-- Shown: the short form "HPP" in the list of words -->
HPP

## term-hpp-meaning
<!-- Shown: the explanation of "HPP" in the list of words; a semicolon splits what it stands for from what it is -->
high-performance plugin; the plugin that sends requests down that path

## term-hba-short
<!-- Shown: the short form "HBA" in the list of words -->
HBA

## term-hba-meaning
<!-- Shown: the explanation of "HBA" in the list of words; a semicolon splits what it stands for from what it is -->
host bus adapter; a storage card

## term-nvme-pcie-short
<!-- Shown: the short form "NVMe, PCIe" in the list of words -->
NVMe, PCIe

## term-nvme-pcie-meaning
<!-- Shown: the explanation of "NVMe, PCIe" in the list of words; a semicolon splits what it stands for from what it is -->
the NVMe protocol for flash disks, and the PCIe bus they sit on

## term-scsi-short
<!-- Shown: the short form "SCSI" in the list of words -->
SCSI

## term-scsi-meaning
<!-- Shown: the explanation of "SCSI" in the list of words; a semicolon splits what it stands for from what it is -->
Small Computer System Interface; the command set that storage controllers understand

## term-sram-short
<!-- Shown: the short form "SRAM" in the list of words -->
SRAM

## term-sram-meaning
<!-- Shown: the explanation of "SRAM" in the list of words; a semicolon splits what it stands for from what it is -->
static random-access memory; the fast memory on a storage controller

## term-nand-short
<!-- Shown: the short form "NAND" in the list of words -->
NAND

## term-nand-meaning
<!-- Shown: the explanation of "NAND" in the list of words; a semicolon splits what it stands for from what it is -->
not-and, the gate type behind flash memory; the cells that hold the data on a flash disk

## term-esxtop-short
<!-- Shown: the short form "esxtop" in the list of words -->
esxtop

## term-esxtop-meaning
<!-- Shown: the explanation of "esxtop" in the list of words; a semicolon splits what it stands for from what it is -->
the ESXi command that shows live performance counters

## term-gavg-short
<!-- Shown: the short form "GAVG" in the list of words -->
GAVG

## term-gavg-meaning
<!-- Shown: the explanation of "GAVG" in the list of words; a semicolon splits what it stands for from what it is -->
guest average latency; the round trip the VM sees

## term-kavg-short
<!-- Shown: the short form "KAVG" in the list of words -->
KAVG

## term-kavg-meaning
<!-- Shown: the explanation of "KAVG" in the list of words; a semicolon splits what it stands for from what it is -->
kernel average latency; the time spent in the VMkernel storage stack

## term-davg-short
<!-- Shown: the short form "DAVG" in the list of words -->
DAVG

## term-davg-meaning
<!-- Shown: the explanation of "DAVG" in the list of words; a semicolon splits what it stands for from what it is -->
device average latency; the time the device takes to answer

## term-qavg-short
<!-- Shown: the short form "QAVG" in the list of words -->
QAVG

## term-qavg-meaning
<!-- Shown: the explanation of "QAVG" in the list of words; a semicolon splits what it stands for from what it is -->
queue average latency; the time a request waits in the VMkernel queue
