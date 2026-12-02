// The 2am game's debrief citations (R-PRACTICE-007, R-CONTENT-024): each names a concept, and each concept opens the section of
// the Book that explains it. tests/test-2am-debrief.mjs checks that every label the incidents cite is here, and that every
// address is a section of the Book, so a citation never renders as a plain chip.

export const CITE_HREF = {
  'Until you’ve defined good': '/read/exec-summary/what-does-good-look-like#what-does-good-look-like',
  'Reading the storage counters': '/read/part-3/storage#storage',
  'Disk latency and the 10 ms line': '/read/part-3/storage#storage',
  'Sizing from measurement': '/read/part-1/capacity-management#rightsizing',
  'CPU Ready and contention': '/read/part-3/cpu#contention-metrics',
  'Utilisation vs usage': '/read/part-1/performance--capacity#utilization-vs-demand',
  'Two realms: consumer and provider': '/read/part-1/performance-management#the-3-realms',
  'Consumer vs provider realms': '/read/part-1/performance-management#the-3-realms',
  'Snapshots are not backups': '/read/part-1/capacity-management#reclamation',
  'Rules outlive reasons': '/read/part-1/configuration-management#configuration-management',
  'Reading the network counters': '/read/part-3/network#contention-metrics',
  'Measure both ends': '/read/part-3/network#network',
  'Averages and tails': '/read/part-3/network#network',
  'HA and the blast radius': '/read/part-2/availability#vsphere-availability',
  'Ballooning and reclaim': '/read/part-3/memory#memory',
  'Contention is the only proof': '/read/part-1/performance--capacity#contention-vs-consumption',
}

/** The section of the Book for a citation label ("cited · CPU Ready and contention" or the bare concept), or undefined. */
export const citeHref = (label) => CITE_HREF[label.replace(/^cited · /, '')]
