// The first infographic, the I/O path (R-CONTENT-014): one write from an application in a VM to the storage hardware.
// Every box is a step of the ESXi note's end-to-end traversal (section 4) or one of its physical spaces (section 3), in the note's own words,
// shortened to fit a box. Each box cites its section of a note as a link. Nothing here is written by a model beyond that shortening.

const ESXI = '/read/notes/vmware-esxi-disk-queue-architecture-i-o-data-path'
const WIN = '/read/notes/windows-disk-queue-architecture-i-o-data-path'
const LIN = '/read/notes/linux-disk-queue-architecture-i-o-data-path'
const TRAVERSAL = { label: 'ESXi note, End-to-End Control Plane Traversal', href: `${ESXI}#4-end-to-end-control-plane-traversal` }
const SPACES = { label: 'ESXi note, Physical Spaces and Hardware Memory Mapping', href: `${ESXI}#3-physical-spaces--hardware-memory-mapping` }
const WIN_PATH = { label: 'Windows note, Software Execution Path', href: `${WIN}#4-software-execution-path-the-control-plane` }
const LIN_PATH = { label: 'Linux note, Kernel Software Execution Path', href: `${LIN}#4-linux-kernel-software-execution-path-the-control-plane` }

/** zone: where the box sits. The order is the order of the write. */
export const LAYERS = [
  { id: 'application', zone: 'Guest OS, user space', title: 'Application (SQL / database)', detail: 'Write API with O_DIRECT or FILE_FLAG_NO_BUFFERING', cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
  { id: 'guest-file-system', zone: 'Guest OS, kernel space', title: 'Guest file system', detail: 'Offset to guest LBA', cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
  { id: 'guest-block-layer', zone: 'Guest OS, kernel space', title: 'Guest block layer', detail: 'Packages the request into a bio or an IRP', cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
  { id: 'pvscsi-driver', zone: 'Guest OS, kernel space', title: 'Guest PVSCSI driver', detail: 'Writes a descriptor to the PVSCSI command ring in shared RAM, rings the virtual doorbell', cites: [TRAVERSAL] },
  { id: 'vmm', zone: 'Hypervisor, VMM and VMkernel', title: 'VMM / virtual device layer', detail: 'Intercepts the doorbell, translates GPA to HPA', cites: [TRAVERSAL] },
  { id: 'vmfs', zone: 'Hypervisor, VMM and VMkernel', title: 'VMFS file system layer', detail: '.vmdk offset to VMFS physical block address', cites: [TRAVERSAL] },
  { id: 'vmkernel-storage-core', zone: 'Hypervisor, VMM and VMkernel', title: 'VMkernel storage core (FSS)', detail: 'Schedules the scsi_cmnd in a VMkernel queue', cites: [TRAVERSAL] },
  { id: 'psa-hpp', zone: 'Hypervisor, VMM and VMkernel', title: 'PSA / HPP path management', detail: 'Routes the request', cites: [TRAVERSAL] },
  { id: 'native-driver', zone: 'Hypervisor, VMM and VMkernel', title: 'Physical native driver', detail: 'Converts to the hardware protocol, writes the PCIe submission queue, rings its doorbell', cites: [TRAVERSAL] },
  { id: 'controller-memory', zone: 'Storage hardware', title: 'Storage controller memory', detail: 'Onboard NVMe controller or HBA DRAM or SRAM cache', cites: [SPACES] },
  { id: 'media', zone: 'Storage hardware', title: 'Physical storage media', detail: 'Non-volatile NAND flash cells on a motherboard SSD', cites: [SPACES] },
]

/** The latencies of esxtop, each over the boxes it covers (indexes into LAYERS). */
export const LATENCIES = [
  { id: 'GAVG', from: 4, to: 10, text: 'GAVG: the round trip the VM sees (KAVG + DAVG)', cite: { label: 'ESXi note, esxtop analysis', href: `${ESXI}#5-esxi-storage-queue-metrics-esxtop-analysis` } },
  { id: 'KAVG', from: 4, to: 8, text: 'KAVG: time in the VMkernel storage stack (QAVG + stack overhead)', cite: { label: 'ESXi note, esxtop formulas', href: `${ESXI}#key-latency--queue-formulas-in-esxtop` } },
  { id: 'DAVG', from: 9, to: 10, text: 'DAVG: device latency, from submit to the controller until it returns completion', cite: { label: 'ESXi note, esxtop formulas', href: `${ESXI}#key-latency--queue-formulas-in-esxtop` } },
]

/** The Book's sections on the storage path, for the page. */
export const BOOK_SECTIONS = [
  { label: 'Part 3, Storage', href: '/read/part-3/storage#storage' },
  { label: 'Part 2, Storage Performance', href: '/read/part-2/performance#storage-performance' },
]

/** The short forms on the drawing, each said in full once, so a reader who does not know them can follow the boxes. */
export const TERMS = [
  ['LBA', 'logical block address; the position of a block on a disk, counted in blocks'],
  ['bio, IRP', 'a bio on Linux, an I/O request packet (IRP) on Windows, the packet that carries one request through the block layer'],
  ['PVSCSI', 'paravirtual SCSI; the virtual disk controller that VMware provides to the guest'],
  ['VMM', 'virtual machine monitor; the part of the hypervisor that runs one VM'],
  ['GPA', 'guest physical address; what the VM thinks is memory'],
  ['HPA', 'host physical address; where the memory really is'],
  ['VMFS', 'Virtual Machine File System; the file system ESXi puts on a datastore, which holds the .vmdk files'],
  ['FSS', 'file system switch; the VMkernel layer that sends a request to the right file system'],
  ['PSA', 'pluggable storage architecture; the layer that chooses the path to the device'],
  ['HPP', 'high-performance plugin; the plugin that sends requests down that path'],
  ['HBA', 'host bus adapter; a storage card'],
  ['NVMe, PCIe', 'the NVMe protocol for flash disks, and the PCIe bus they sit on'],
  ['SCSI', 'Small Computer System Interface; the command set that storage controllers understand'],
  ['SRAM', 'static random-access memory; the fast memory on a storage controller'],
  ['NAND', 'not-and, the gate type behind flash memory; the cells that hold the data on a flash disk'],
  ['esxtop', 'the ESXi command that shows live performance counters'],
  ['GAVG', 'guest average latency; the round trip the VM sees'],
  ['KAVG', 'kernel average latency; the time spent in the VMkernel storage stack'],
  ['DAVG', 'device average latency; the time the device takes to answer'],
  ['QAVG', 'queue average latency; the time a request waits in the VMkernel queue'],
]

/** Where the drawing stops: the notes end at the controller and the media, so nothing behind them is drawn. */
export const STOPS = 'The drawing stops at controller memory and media, where the notes stop: no array is drawn.'

export const ALT = 'The I/O path of one write: eleven layers from the application in a VM, through the guest OS and the hypervisor, to the storage controller memory and the physical media, with the esxtop latencies GAVG, KAVG and DAVG beside the layers they cover.'

const W = 860
const BOX_H = 62
const GAP = 32
const TOP = 70
const X = 70
const BOX_W = 560

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const y = (i) => TOP + i * (BOX_H + GAP)

/** The SVG: light panel, dark text, Arial, so it reads the same in both themes and in an <img>. */
export function drawIoPath() {
  const H = y(LAYERS.length) - GAP + 56
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ALT)}" font-family="Arial, Helvetica, sans-serif">`]
  out.push(`<rect width="${W}" height="${H}" rx="12" fill="#ffffff"/>`)
  out.push(`<text x="${X}" y="36" font-size="18" font-weight="700" fill="#111111">The I/O path of one write</text>`)
  out.push(`<text x="${X}" y="56" font-size="13" fill="#444444">From the application in a VM to the storage hardware. Source: the ESXi storage note.</text>`)
  const fill = { 'Guest OS, user space': '#e8f0fe', 'Guest OS, kernel space': '#dbe7fb', 'Hypervisor, VMM and VMkernel': '#e6f4ea', 'Storage hardware': '#fdf0d5' }
  LAYERS.forEach((l, i) => {
    const top = y(i)
    if (i > 0) out.push(`<line x1="${X + BOX_W / 2}" y1="${top - GAP}" x2="${X + BOX_W / 2}" y2="${top - 4}" stroke="#555555" stroke-width="1.5"/><polygon points="${X + BOX_W / 2 - 5},${top - 8} ${X + BOX_W / 2 + 5},${top - 8} ${X + BOX_W / 2},${top - 1}" fill="#555555"/>`)
    out.push(`<g data-layer="${l.id}"><rect x="${X}" y="${top}" width="${BOX_W}" height="${BOX_H}" rx="6" fill="${fill[l.zone]}" stroke="#555555"/>`)
    out.push(`<text x="${X + 14}" y="${top + 24}" font-size="16" font-weight="700" fill="#111111">${i + 1}. ${esc(l.title)}</text>`)
    out.push(`<text x="${X + 14}" y="${top + 46}" font-size="13" fill="#222222">${esc(l.detail)}</text></g>`)
  })
  // The virtualization boundary between the guest driver and the VMM.
  const by = y(4) - GAP / 2
  out.push(`<line x1="${X - 30}" y1="${by}" x2="${X + BOX_W + 30}" y2="${by}" stroke="#b3261e" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${X + BOX_W}" y="${by - 4}" text-anchor="end" font-size="11.5" fill="#b3261e">Virtualization boundary</text>`)
  // The latencies, as brackets right of the boxes.
  LATENCIES.forEach((m, k) => {
    const x = X + BOX_W + 40 + k * 70
    const y1 = y(m.from) + 6
    const y2 = y(m.to) + BOX_H - 6
    out.push(`<g data-latency="${m.id}"><path d="M ${X + BOX_W + 14} ${y1} H ${x} V ${y2} H ${X + BOX_W + 14}" fill="none" stroke="#1a56a3" stroke-width="1.6"/><text transform="translate(${x + 16} ${(y1 + y2) / 2}) rotate(90)" text-anchor="middle" font-size="13" font-weight="700" fill="#1a56a3">${m.id}</text></g>`)
  })
  out.push(`<text x="${X}" y="${y(LAYERS.length) - GAP + 36}" font-size="12.5" fill="#444444">${esc(STOPS)}</text>`)
  out.push('</svg>')
  return out.join('\n') + '\n'
}

/** The text of every box and every bracket, for under the drawing and for a check. */
export const ioPathText = () => [...LAYERS.map((l, i) => `${i + 1}. ${l.title}: ${l.detail}`), ...LATENCIES.map((m) => m.text)]
