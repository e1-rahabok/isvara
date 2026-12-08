// The first infographic, the I/O path (R-CONTENT-014): one write from an application in a VM to the storage hardware.
// Every box is a step of the ESXi note's end-to-end traversal (section 4) or one of its physical spaces (section 3), in the note's own words,
// shortened to fit a box. Each box cites its section of a note as a link. Nothing here is written by a model beyond that shortening.
// The words are in wording/infographic-io-path.md; each function takes the function that reads the wording.

const ESXI = '/read/notes/vmware-esxi-disk-queue-architecture-i-o-data-path'
const WIN = '/read/notes/windows-disk-queue-architecture-i-o-data-path'
const LIN = '/read/notes/linux-disk-queue-architecture-i-o-data-path'

/** zone: where the box sits. The order is the order of the write. */
export function layers(wording) {
  const TRAVERSAL = { label: wording('infographic-io-path', 'cite-esxi-traversal'), href: `${ESXI}#4-end-to-end-control-plane-traversal` }
  const SPACES = { label: wording('infographic-io-path', 'cite-esxi-spaces'), href: `${ESXI}#3-physical-spaces--hardware-memory-mapping` }
  const WIN_PATH = { label: wording('infographic-io-path', 'cite-windows-path'), href: `${WIN}#4-software-execution-path-the-control-plane` }
  const LIN_PATH = { label: wording('infographic-io-path', 'cite-linux-path'), href: `${LIN}#4-linux-kernel-software-execution-path-the-control-plane` }
  return [
    { id: 'application', zone: wording('infographic-io-path', 'zone-user'), title: wording('infographic-io-path', 'application-title'), detail: wording('infographic-io-path', 'application-detail'), cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
    { id: 'guest-file-system', zone: wording('infographic-io-path', 'zone-kernel'), title: wording('infographic-io-path', 'guest-file-system-title'), detail: wording('infographic-io-path', 'guest-file-system-detail'), cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
    { id: 'guest-block-layer', zone: wording('infographic-io-path', 'zone-kernel'), title: wording('infographic-io-path', 'guest-block-layer-title'), detail: wording('infographic-io-path', 'guest-block-layer-detail'), cites: [TRAVERSAL, WIN_PATH, LIN_PATH] },
    { id: 'pvscsi-driver', zone: wording('infographic-io-path', 'zone-kernel'), title: wording('infographic-io-path', 'pvscsi-driver-title'), detail: wording('infographic-io-path', 'pvscsi-driver-detail'), cites: [TRAVERSAL] },
    { id: 'vmm', zone: wording('infographic-io-path', 'zone-hypervisor'), title: wording('infographic-io-path', 'vmm-title'), detail: wording('infographic-io-path', 'vmm-detail'), cites: [TRAVERSAL] },
    { id: 'vmfs', zone: wording('infographic-io-path', 'zone-hypervisor'), title: wording('infographic-io-path', 'vmfs-title'), detail: wording('infographic-io-path', 'vmfs-detail'), cites: [TRAVERSAL] },
    { id: 'vmkernel-storage-core', zone: wording('infographic-io-path', 'zone-hypervisor'), title: wording('infographic-io-path', 'vmkernel-storage-core-title'), detail: wording('infographic-io-path', 'vmkernel-storage-core-detail'), cites: [TRAVERSAL] },
    { id: 'psa-hpp', zone: wording('infographic-io-path', 'zone-hypervisor'), title: wording('infographic-io-path', 'psa-hpp-title'), detail: wording('infographic-io-path', 'psa-hpp-detail'), cites: [TRAVERSAL] },
    { id: 'native-driver', zone: wording('infographic-io-path', 'zone-hypervisor'), title: wording('infographic-io-path', 'native-driver-title'), detail: wording('infographic-io-path', 'native-driver-detail'), cites: [TRAVERSAL] },
    { id: 'controller-memory', zone: wording('infographic-io-path', 'zone-hardware'), title: wording('infographic-io-path', 'controller-memory-title'), detail: wording('infographic-io-path', 'controller-memory-detail'), cites: [SPACES] },
    { id: 'media', zone: wording('infographic-io-path', 'zone-hardware'), title: wording('infographic-io-path', 'media-title'), detail: wording('infographic-io-path', 'media-detail'), cites: [SPACES] },
  ]
}

/** Where the drawing's brackets begin and end: indexes into layers(). */
export function latencies(wording) {
  return [
    { id: 'GAVG', from: 4, to: 10, text: wording('infographic-io-path', 'latency-gavg'), cite: { label: wording('infographic-io-path', 'latency-gavg-cite'), href: `${ESXI}#5-esxi-storage-queue-metrics-esxtop-analysis` } },
    { id: 'KAVG', from: 4, to: 8, text: wording('infographic-io-path', 'latency-kavg'), cite: { label: wording('infographic-io-path', 'latency-kavg-cite'), href: `${ESXI}#key-latency--queue-formulas-in-esxtop` } },
    { id: 'DAVG', from: 9, to: 10, text: wording('infographic-io-path', 'latency-davg'), cite: { label: wording('infographic-io-path', 'latency-davg-cite'), href: `${ESXI}#key-latency--queue-formulas-in-esxtop` } },
  ]
}

/** The Book's sections on the storage path, for the page. */
export function bookSections(wording) {
  return [
    { label: wording('infographic-io-path', 'book-link-1'), href: '/read/part-3/storage' },
    { label: wording('infographic-io-path', 'book-link-2'), href: '/read/part-2/performance/storage-performance' },
  ]
}

/** The short forms on the drawing, each said in full once, so a reader who does not know them can follow the boxes. */
export function terms(wording) {
  return [
    [wording('infographic-io-path', 'term-lba-short'), wording('infographic-io-path', 'term-lba-meaning')],
    [wording('infographic-io-path', 'term-bio-irp-short'), wording('infographic-io-path', 'term-bio-irp-meaning')],
    [wording('infographic-io-path', 'term-pvscsi-short'), wording('infographic-io-path', 'term-pvscsi-meaning')],
    [wording('infographic-io-path', 'term-vmm-short'), wording('infographic-io-path', 'term-vmm-meaning')],
    [wording('infographic-io-path', 'term-gpa-short'), wording('infographic-io-path', 'term-gpa-meaning')],
    [wording('infographic-io-path', 'term-hpa-short'), wording('infographic-io-path', 'term-hpa-meaning')],
    [wording('infographic-io-path', 'term-vmfs-short'), wording('infographic-io-path', 'term-vmfs-meaning')],
    [wording('infographic-io-path', 'term-fss-short'), wording('infographic-io-path', 'term-fss-meaning')],
    [wording('infographic-io-path', 'term-psa-short'), wording('infographic-io-path', 'term-psa-meaning')],
    [wording('infographic-io-path', 'term-hpp-short'), wording('infographic-io-path', 'term-hpp-meaning')],
    [wording('infographic-io-path', 'term-hba-short'), wording('infographic-io-path', 'term-hba-meaning')],
    [wording('infographic-io-path', 'term-nvme-pcie-short'), wording('infographic-io-path', 'term-nvme-pcie-meaning')],
    [wording('infographic-io-path', 'term-scsi-short'), wording('infographic-io-path', 'term-scsi-meaning')],
    [wording('infographic-io-path', 'term-sram-short'), wording('infographic-io-path', 'term-sram-meaning')],
    [wording('infographic-io-path', 'term-nand-short'), wording('infographic-io-path', 'term-nand-meaning')],
    [wording('infographic-io-path', 'term-esxtop-short'), wording('infographic-io-path', 'term-esxtop-meaning')],
    [wording('infographic-io-path', 'term-gavg-short'), wording('infographic-io-path', 'term-gavg-meaning')],
    [wording('infographic-io-path', 'term-kavg-short'), wording('infographic-io-path', 'term-kavg-meaning')],
    [wording('infographic-io-path', 'term-davg-short'), wording('infographic-io-path', 'term-davg-meaning')],
    [wording('infographic-io-path', 'term-qavg-short'), wording('infographic-io-path', 'term-qavg-meaning')],
  ]
}

/** One line of the list of words: "X stands for Y: Z" or "X: Z". */
export function termLine(wording, term, text) {
  const parts = text.split('; ')
  const full = parts[0]
  const meaning = parts.slice(1).join('; ')
  if (parts.length < 2) return wording('infographic-io-path', 'term-plain', { term, meaning: text })
  return wording('infographic-io-path', 'term-stands-for', { term, full, meaning })
}

/** Where the drawing stops: the notes end at the controller and the media, so nothing behind them is drawn. */
export const stops = (wording) => wording('infographic-io-path', 'stops')

export const alt = (wording) => wording('infographic-io-path', 'alt')

const W = 860
const BOX_H = 62
const GAP = 32
const TOP = 70
const X = 70
const BOX_W = 560

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const y = (i) => TOP + i * (BOX_H + GAP)

/** The SVG: light panel, dark text, Arial, so it reads the same in both themes and in an <img>. */
export function drawIoPath(wording) {
  const LAYERS = layers(wording)
  const LATENCIES = latencies(wording)
  const ALT = alt(wording)
  const STOPS = stops(wording)
  const H = y(LAYERS.length) - GAP + 56
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ALT)}" font-family="Arial, Helvetica, sans-serif">`]
  out.push(`<rect width="${W}" height="${H}" rx="12" fill="#ffffff"/>`)
  out.push(`<text x="${X}" y="36" font-size="18" font-weight="700" fill="#111111">${esc(wording('infographic-io-path', 'page-title'))}</text>`)
  out.push(`<text x="${X}" y="56" font-size="13" fill="#444444">${esc(wording('infographic-io-path', 'drawing-subtitle'))}</text>`)
  const fill = { [wording('infographic-io-path', 'zone-user')]: '#e8f0fe', [wording('infographic-io-path', 'zone-kernel')]: '#dbe7fb', [wording('infographic-io-path', 'zone-hypervisor')]: '#e6f4ea', [wording('infographic-io-path', 'zone-hardware')]: '#fdf0d5' }
  LAYERS.forEach((l, i) => {
    const top = y(i)
    if (i > 0) out.push(`<line x1="${X + BOX_W / 2}" y1="${top - GAP}" x2="${X + BOX_W / 2}" y2="${top - 4}" stroke="#555555" stroke-width="1.5"/><polygon points="${X + BOX_W / 2 - 5},${top - 8} ${X + BOX_W / 2 + 5},${top - 8} ${X + BOX_W / 2},${top - 1}" fill="#555555"/>`)
    out.push(`<g data-layer="${l.id}"><rect x="${X}" y="${top}" width="${BOX_W}" height="${BOX_H}" rx="6" fill="${fill[l.zone]}" stroke="#555555"/>`)
    out.push(`<text x="${X + 14}" y="${top + 24}" font-size="16" font-weight="700" fill="#111111">${i + 1}. ${esc(l.title)}</text>`)
    out.push(`<text x="${X + 14}" y="${top + 46}" font-size="13" fill="#222222">${esc(l.detail)}</text></g>`)
  })
  // The virtualization boundary between the guest driver and the VMM.
  const by = y(4) - GAP / 2
  out.push(`<line x1="${X - 30}" y1="${by}" x2="${X + BOX_W + 30}" y2="${by}" stroke="#b3261e" stroke-width="1.5" stroke-dasharray="6 4"/><text x="${X + BOX_W}" y="${by - 4}" text-anchor="end" font-size="11.5" fill="#b3261e">${esc(wording('infographic-io-path', 'boundary'))}</text>`)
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
export const ioPathText = (wording) => [...layers(wording).map((l, i) => `${i + 1}. ${l.title}: ${l.detail}`), ...latencies(wording).map((m) => m.text)]
