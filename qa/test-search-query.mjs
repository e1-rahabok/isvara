// The query language of the site search (R-SEARCH-001 to R-SEARCH-004, R-SEARCH-006 marks, R-SEARCH-008 suggestions, R-SEARCH-011 speed on the server):
//   T-SEARCH-001a to 001e, 002a, 002b, 003a to 003c, 004a, 004b, 006a, 008a, 011a.
//   node ../../qa/test-search-query.mjs        from build/website: the search on fixtures and on the real Book, no server
import { readFileSync } from 'node:fs'
import { loadCorpus } from '../build/website/site-logic/book-reading/corpus.mjs'
import { bestSectionOf, parseQuery, searchDetailed, warm } from '../build/website/site-logic/book-reading/searchEngine.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const same = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort())

const where = (part, num, chapterNum, chapterTitle, partTitle) => ({ part, partTitle, partAltitude: '', num, chapterNum, chapterTitle })
const sec = (title, text, href, loc) => ({ bookTitle: loc.partTitle, title, href, text, textLower: text.toLowerCase(), titleLower: title.toLowerCase(), ...loc })
const P3 = (num, chapterNum, chapterTitle) => where('part-3', num, chapterNum, chapterTitle, 'Part 3')
const P1 = (num, chapterNum, chapterTitle) => where('part-1', num, chapterNum, chapterTitle, 'Part 1')
const fixture = {
  sections: [
    sec('CPU Ready', 'CPU ready is the time a vCPU waits for a core. Ready time rises when memory is short.', '/f/s1', P3('2.1', '2', 'CPU')),
    sec('Ballooning', 'Ballooning reclaims memory from a guest. The balloon driver runs in the guest.', '/f/s2', P3('3.1', '3', 'Memory')),
    sec('Co-stop', 'Co-stop holds back a vCPU whose sibling is behind. The co-stop value is read for each vCPU.', '/f/s3', P3('2.3', '2', 'CPU')),
    sec('Costop counter', 'The costop counter shows ready time. Stop reading it when it is flat. The co-stop sits apart from the other numbers, and a value is elsewhere.', '/f/s4', P1('5.2', '5', 'Counters')),
    sec('Memory', 'Memory is a shared resource. The cpu and the memory of a host are shared.', '/f/s5', P1('1.2', '1', 'Concepts')),
    sec('Memory limits', 'A limit caps what a guest may use. The cpu limit works the same way.', '/f/s6', P1('1.3', '1', 'Concepts')),
    sec('Metric names', 'The cpus of a host are counted. The metric cpu-ready is a summation. The word scpu is not a metric.', '/f/s7', P3('2.4', '2', 'CPU')),
    sec('Odd word', 'Only scpu appears here.', '/f/s8', P1('4.1', '4', 'Odd')),
    sec('Threads', 'Hyperthreading shares a core between two threads. The esxtop command shows it.', '/f/s9', P3('2.2', '2', 'CPU')),
    sec('Memory tiers', 'Memory tiers split the memory of a host in two.', '/f/s10', P1('2.1', '2', 'Resources')),
  ],
  notes: [{ noteTitle: 'Linux Queue Note', bookTitle: 'Linux Queue Note', title: 'The multi-queue layer', href: '/read/notes/linux-disk-queue-architecture-i-o-data-path#the-multi-queue-layer', text: 'blk-mq splits the queue per core.', textLower: 'blk-mq splits the queue per core.', titleLower: 'the multi-queue layer' }],
  figures: [{ bookTitle: 'Part 3', title: 'Ballooning', href: '/f/s2#fig-image1', src: '/book-media/part-3/image1.png', alt: 'Balloon and memory graph', around: 'The balloon grows when memory is short.', textLower: 'balloon and memory graph the balloon grows when memory is short.', ...P3('3.1', '3', 'Memory') }],
  terms: {
    glossary: [{ term: 'DRS', meaning: 'Moves a VM to a host with room.', also: [], file: '' }, { term: 'Co-stop', meaning: 'vCPU state: held back because a sibling is behind.', also: ['CoStop'], file: '' }],
    misreadings: [],
    metricNames: [],
    userTerms: [],
  },
}
const run = (q, opts, ix = fixture) => searchDetailed(ix, q, opts)
const hrefs = (q, opts, ix = fixture) => run(q, opts, ix).results.filter((r) => r.kind === 'section').map((r) => r.href)
const all = (q) => run(q).results.map((r) => r.href)

// T-SEARCH-001a: AND, OR, exclusion.
expect(same(hrefs('cpu memory'), ['/f/s1', '/f/s5', '/f/s6']), '001a: "cpu memory" finds only the sections that hold both (a word in the title counts)')
expect(same(hrefs('cpu OR memory'), ['/f/s1', '/f/s2', '/f/s3', '/f/s5', '/f/s6', '/f/s7', '/f/s8', '/f/s10']), '001a: "cpu OR memory" finds the sections that hold either')
expect(same(hrefs('cpu -memory'), ['/f/s3', '/f/s7', '/f/s8']), `001a: "cpu -memory" finds the sections of cpu that lack memory (got ${hrefs('cpu -memory')})`)
expect(!hrefs('cpu -memory').includes('/f/s6'), '001a: a section that holds memory only in its title is removed by -memory')

// T-SEARCH-001b: phrases.
expect(same(hrefs('"co-stop value"'), ['/f/s3']), '001b: "co-stop value" finds the section that holds those words together, not the one that holds them apart')
expect(same(hrefs('"co-stop value'), hrefs('"co-stop value"')), '001b: an unclosed quote at the end gives the same result as the closed one')
expect(hrefs('"co stop"').includes('/f/s3') && hrefs('"co stop"').includes('/f/s4'), '001b: "co stop" finds co-stop')
expect(!hrefs('"co stop"').includes('/f/s7'), '001b: "co stop" does not find a section with neither')

// T-SEARCH-001c: a hyphen inside a word, an excluded phrase, OR binds tighter than the space.
expect(hrefs('co-stop').includes('/f/s3'), '001c: co-stop is one word: the section that holds "stop" is not removed')
expect(same(hrefs('cpu -"ready time"'), ['/f/s3', '/f/s5', '/f/s6', '/f/s7', '/f/s8']), `001c: -"ready time" removes the sections that hold the phrase (got ${hrefs('cpu -"ready time"')})`)
{
  const cpu = new Set(hrefs('cpu'))
  const either = new Set([...hrefs('ready'), ...hrefs('costop')])
  expect(same(hrefs('cpu ready OR costop'), [...cpu].filter((h) => either.has(h))), '001c: "cpu ready OR costop" equals cpu and (ready or costop)')
  expect(hrefs('cpu ready OR costop').length > 0, '001c: the check on the OR is not an empty one')
}

// T-SEARCH-001d: nothing to search for, the ninth word, 201 characters.
for (const q of ['-memory', 'a', '', 'a b c']) {
  const r = run(q)
  expect(r.results.length === 0 && r.reason === 'add-a-word', `001d: "${q}" returns no results and the reason add-a-word`)
}
{
  const nine = 'cpu memory ready value stop guest host limit shared'
  const r = run(nine)
  expect(r.dropped === 1 && parseQuery(nine).items.length === 8, '001d: the ninth word is ignored and the response says so')
  const long = `cpu${' '.repeat(220)}zzzz`
  const l = run(long)
  expect(l.cut === true && same(l.results.map((x) => x.href), run('cpu').results.map((x) => x.href)), '001d: a query longer than 200 characters is cut and the response says so')
  expect(run('cpu').cut === false, '001d: a short query is not cut')
}

// T-SEARCH-001e: with the regular-expression switch on, no operator applies.
{
  expect(hrefs('co-?stop', { regex: true }).includes('/f/s3'), '001e: with the switch on, co-?stop finds Co-stop')
  expect(run('cpu -memory', { regex: true }).results.length === 0 && run('cpu -memory').results.length > 0, '001e: with the switch on, "cpu -memory" is a pattern and not an exclusion')
}

// T-SEARCH-002a: stars.
expect(hrefs('cpu*').includes('/f/s7') && hrefs('cpu*').includes('/f/s1'), '002a: cpu* matches cpu, cpus and cpu-ready')
expect(!hrefs('cpu*').includes('/f/s8') && hrefs('cpu').includes('/f/s8'), '002a: cpu* does not match scpu, while the plain word does')
expect(hrefs('*ready').includes('/f/s1') && hrefs('*ready').includes('/f/s7'), '002a: *ready matches ready and cpu-ready')
expect(hrefs('co*stop').includes('/f/s3') && hrefs('co*stop').includes('/f/s4'), '002a: co*stop matches co-stop and costop')
for (const q of ['*', 'c*']) {
  const r = run(`${q} cpu`)
  expect(r.starsLeftOut.length === 1 && same(r.results.map((x) => x.href), run('cpu').results.map((x) => x.href)), `002a: "${q}" is left out of the query and the response says so`)
}

// T-SEARCH-002b: a star in a phrase, and a pattern that does not backtrack.
{
  const withDash = { ...fixture, sections: [...fixture.sections, sec('Rates', 'The cpu-ready time of a vm.', '/f/s11', P3('2.5', '2', 'CPU'))] }
  expect(hrefs('"cpu* time"', {}, withDash).includes('/f/s11'), '002b: a star inside a phrase works the same way')
  const filler = 'alpha beta gamma delta epsilon zeta eta theta iota kappa lambda '.repeat(20000).slice(0, 1_400_000)
  const big = { ...fixture, sections: [sec('Big', filler, '/f/big', P3('9.9', '9', 'Big'))] }
  run('*a*b*c', {}, big)
  const t0 = performance.now()
  run('*a*b*c', {}, big)
  const ms = performance.now() - t0
  expect(ms < 50, `002b: *a*b*c over 1.4 MB ends inside 50 ms (took ${ms.toFixed(1)} ms)`)
}

// T-SEARCH-003a to 003b: spelling help.
{
  for (const [typed, real, href] of [['ballon', 'balloon', '/f/s2'], ['hyperthreding', 'hyperthreading', '/f/s9'], ['esxtpo', 'esxtop', '/f/s9']]) {
    const r = run(typed)
    expect(r.results.some((x) => x.href === href) && r.replaced.some((x) => x.from === typed && x.to.includes(real)), `003a: ${typed} finds the section of ${real} and the response names the replaced word`)
  }
  expect(run('cpu').replaced.length === 0 && run('cpux').replaced.length === 0, '003b: a word of four letters or fewer is never replaced')
  const real = { ...fixture, sections: [...fixture.sections, sec('Vmotoin page', 'The vmotoin word is spelled so here.', '/f/s12', P3('6.1', '6', 'Moves'))] }
  expect(run('vmotoin', {}, real).replaced.length === 0, '003b: a word that the index holds is never replaced')
  expect(run('"ballon"').results.length === 0 && run('"ballon"').replaced.length === 0, '003b: a word in quotes is not replaced')
  expect(hrefs('memory -ballon').includes('/f/s2'), '003b: an excluded word is not replaced, so -ballon does not remove the sections of balloon')
  expect(run('co-?stop').replaced.length === 0 && run('co-?stop').results.length === 0, '003b: a word with a symbol that is no letter, digit or hyphen is never replaced')
  expect(run('ballon*').replaced.length === 0, '003b: a word with a star is not replaced')
}

// T-SEARCH-004a and 004b: filters.
expect(hrefs('memory part:3').length > 0 && hrefs('memory part:3').every((h) => ['/f/s1', '/f/s2'].includes(h)), '004a: "memory part:3" returns only Part 3 results')
expect(same(hrefs('memory part:"Part 3"'), hrefs('memory part:3')), '004a: part:"Part 3" means the Part 3 book')
expect(same(hrefs('memory chapter:2'), ['/f/s1', '/f/s10']), `004a: "memory chapter:2" returns only Chapter 2 of each Part (got ${hrefs('memory chapter:2')})`)
expect(same(hrefs('memory chapter:2.1'), ['/f/s1', '/f/s10']), '004a: chapter:2.1 means the sections numbered 2.1')
expect(same(hrefs('memory chapter:resources'), ['/f/s10']), '004a: chapter:resources means the chapter titled Resources')
{
  const r = run('type:figure balloon')
  expect(r.results.length > 0 && r.results.every((x) => x.kind === 'figure'), '004b: "type:figure balloon" returns only figures')
  const n = run('type:note blk-mq')
  expect(n.results.length > 0 && n.results.every((x) => x.kind === 'note'), '004b: "type:note blk-mq" returns the note')
  expect(run('memory -type:figure').results.length > 0 && !run('memory -type:figure').results.some((x) => x.kind === 'figure') && run('memory').results.some((x) => x.kind === 'figure'), '004b: "memory -type:figure" returns no figure')
  const u = run('memory type:fgure')
  expect(u.filterNotes.length === 1 && u.filterNotes[0].problem === 'value' && u.filterNotes[0].names.includes('figure') && same(u.results.map((x) => x.href), run('memory').results.map((x) => x.href)), '004b: "memory type:fgure" answers with the unknown-value note and still returns the memory results')
  const name = run('colour:red cpu')
  expect(name.filterNotes[0]?.problem === 'name' && name.filterNotes[0].names.includes('type') && name.results.length > 0, '004b: an unknown filter name is named and the rest of the query still runs')
  expect(same(run('type:figure').results.map((x) => x.kind), ['figure']), '004b: a filter alone lists the matching items')
  expect(same(run('part:3').results.filter((x) => x.kind === 'section').map((x) => x.href), fixture.sections.filter((s) => s.part === 'part-3').map((s) => s.href)) && run('part:3').results.filter((x) => x.kind === 'section').map((x) => x.href).join() === fixture.sections.filter((s) => s.part === 'part-3').map((s) => s.href).join(), '004b: a filter alone lists the items in the order of the Book')
  expect(run('type:figure OR type:note').results.every((x) => ['figure', 'note'].includes(x.kind)) && run('type:figure type:note').results.length === run('type:figure OR type:note').results.length, '004b: two type filters mean either')
}

// T-SEARCH-006a: what to mark.
{
  const mark = (r, field) => (r.marks[field] ?? []).map(([s, e]) => (field === 'title' ? r.title : r.snippet).slice(s, e).toLowerCase())
  const r = run('cpu "ready time"')
  const first = r.results.find((x) => x.href === '/f/s1')
  expect(first && mark(first, 'snippet').includes('ready time') && mark(first, 'snippet').some((m) => /cpu/.test(m)), '006a: a phrase marks its words in one range, and the words of the query are marked')
  expect(mark(first, 'title').includes('cpu'), '006a: the title is marked')
  const ex = run('guest -ballooning')
  expect(ex.results.every((x) => !mark(x, 'snippet').some((m) => /balloon/.test(m))), '006a: an excluded word has no mark')
  const ty = run('ballon')
  const ballon = ty.results.find((x) => x.href === '/f/s2')
  expect(ballon && mark(ballon, 'snippet').includes('balloon'), '006a: a typo marks the replacement word')
  const st = run('cpu*')
  expect(st.results.some((x) => mark(x, 'snippet').includes('cpu-ready')), '006a: a star marks the whole word')
  for (const q of ['cpu memory', 'cpu OR memory', '"co-stop value"', 'cpu*', 'ballon', 'memory part:3', 'cpu -memory']) {
    for (const x of run(q).results) {
      const bad = ['title', 'snippet'].some((f) => x.marks[f].some(([s, e]) => !(s >= 0 && e > s && e <= (f === 'title' ? x.title : x.snippet).length)))
      expect(!bad && x.marks.title && x.marks.snippet, `006a: every range of a result of "${q}" lies inside its text`)
    }
  }
  expect(run('co-?stop', { regex: true }).results.some((x) => mark(x, 'title').some((m) => /co-?stop/.test(m))), '006a: with the switch on, the text the pattern matched is marked')
}

// T-SEARCH-008a: what to offer when nothing is found.
{
  const r = run('cpu -cpu')
  const s = r.suggestions ?? []
  expect(r.results.length === 0 && s[0]?.kind === 'without-exclusions' && s[0].query === 'cpu' && s[0].count === run('cpu').total, '008a: an exclusion that removes every result offers the query without it, with its count')
  const f = run('ballooning type:figure memory type:note')
  void f
  const g = run('guest type:note').suggestions ?? []
  expect(g.some((x) => x.kind === 'without-filter' && x.filter === 'type:note' && x.count > 0), '008a: a filter that removes every result offers the query without it')
  const d = (run('cpux').suggestions ?? []).find((x) => x.kind === 'did-you-mean')
  expect(d?.word === 'cpu', '008a: a word of under five letters offers the nearest word of the index')
  const withDrs = { ...fixture, sections: [...fixture.sections, sec('DRS', 'DRS moves a VM to a host with room. '.repeat(12), '/f/s11', P3('7.1', '7', 'Placement'))] }
  expect((run('drz', {}, withDrs).suggestions ?? []).some((x) => x.kind === 'glossary' && x.term === 'DRS' && x.href === '/f/s11'), '008a: a word one edit from a glossary term, under five letters, offers that term with the address of its section')
  expect((run('drz').suggestions ?? []).every((x) => x.kind !== 'glossary'), '008a: a glossary term that has no section of the Book is not offered')
  expect((run('zzqxjvk').suggestions ?? []).length === 0, '008a: a nonsense word offers nothing else (the box adds the Ask row)')
  expect((run('cpu').suggestions ?? null) === null, '008a: a query with results offers nothing')
  expect((run('cpu -cpu -memory -ballooning -guest -host').suggestions ?? []).length <= 4, '008a: at most four suggestions')
}

// The real index: 003c and 011a.
{
  const t0 = performance.now()
  const real = loadCorpus('.')
  warm(real)
  const loaded = performance.now() - t0
  expect(real.sections.length > 100 && real.figures.length > 0 && real.notes.length > 0, '011a: the real index is built')

  // T-SEARCH-008a on the real index: every glossary suggestion has an address.
  {
    let seen = 0
    const bad = []
    const words = new Set(['cpu', 'memory', 'contention', 'host', 'vm', 'latency', 'storage', 'network', 'cluster', 'datastore'])
    for (const g of real.terms.glossary) for (const w of g.term.toLowerCase().split(/[^a-z0-9-]+/).filter((x) => x.length >= 3)) words.add(w)
    for (const w of words) {
      for (const x of run(`${w} -${w}`, {}, real).suggestions ?? []) {
        if (x.kind !== 'glossary') continue
        seen++
        if (typeof x.href !== 'string' || !x.href.startsWith('/')) bad.push(`${w}: ${x.term}`)
      }
    }
    expect(seen > 0 && bad.length === 0, `008a: every glossary suggestion on the real index has an address (${seen} seen; without: ${bad.slice(0, 5).join(', ')})`)
    // Every glossary term is accounted for, and its section is the right one (R-SEARCH-008, T-SEARCH-008d).
    const reviewed = JSON.parse(readFileSync(new URL('../build/website/site-logic/book-reading/glossaryTargets.json', import.meta.url), 'utf8'))
    const whole = (hay, name) => new RegExp(`(^|[^a-z0-9])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(hay)
    const lonely = []
    const wrong = []
    let withSection = 0
    for (const g of real.terms.glossary) {
      const sec = bestSectionOf(real, g.term)
      const base = g.term.replace(/\s*\([^)]*\)\s*$/, '').toLowerCase()
      const words = g.term.toLowerCase().replace(/\([^)]*\)/g, ' ').split(/[^a-z0-9%-]+/).filter((w) => w.length >= 2)
      if (!sec) {
        if (Object.hasOwn(reviewed, g.term) && reviewed[g.term] === null) { lonely.push(`${g.term} (reviewed: no section explains it)`); continue }
        const held = real.sections.some((x) => x.text.length >= 300 && words.every((w) => whole(x.textLower, w)))
        lonely.push(`${g.term}${held ? ' (a section holds its words)' : ' (no section holds its words)'}`)
        continue
      }
      withSection++
      if (sec.text.length < 300 || /review list/i.test(sec.title)) wrong.push(`${g.term} -> ${sec.title} (a stub or a review list)`)
      else if (typeof reviewed[g.term] !== 'string' && !(whole(sec.textLower, base) || words.every((w) => whole(sec.textLower, w)))) wrong.push(`${g.term} -> ${sec.title} (the section lacks the name and its words)`)
    }
    expect(wrong.length === 0, `008a: no glossary term opens a stub, a review list or a section that lacks its name (${wrong.slice(0, 6).join('; ')})`)
    expect(withSection + lonely.length === real.terms.glossary.length && lonely.every((x) => !x.endsWith('holds its words)') || x.endsWith('no section holds its words)')), `008a: every glossary term has a section, or a true reason (${lonely.filter((x) => x.endsWith('a section holds its words)')).join(', ')})`)
    for (const [t, href] of Object.entries({
      'Active (memory)': '/read/part-3/memory/vm', 'Physical CPU (esxtop)': '/read/part-3/provider-objects/esxtop', 'Efficiency (CPU)': '/read/part-3/cpu/architecture',
      'Efficacy (CPU)': '/read/part-3/cpu/architecture', 'Contention (VCF Operations)': '/read/part-3/cpu/vm', 'VM CPU Latency': '/read/part-3/cpu/vm',
      'Entitlement (memory)': '/read/part-3/the-world-of-metrics/metrics-nuances', 'Demand (capacity)': '/read/part-3/provider-objects/capacity',
      'Noisy neighbour': '/read/part-1/performance-management/noisy-neighbor', 'Crown jewels': '/read/part-1/your-private-cloud/purpose-driven-architecture',
    })) expect(bestSectionOf(real, t)?.href === href, `008a: the term ${t} opens ${href} (got ${bestSectionOf(real, t)?.href})`)
    for (const t of ['Green zone', 'Flow', 'Property', 'Enterprise Readiness', 'ESXi']) expect(Object.hasOwn(reviewed, t) && reviewed[t] === null && !bestSectionOf(real, t), `008a: the term ${t} has no section (reviewed: the Book's sections use the word in another sense)`)
    // The text of each reviewed target holds a word that only the term's own subject uses.
    const holds = { 'Physical CPU (esxtop)': ['pcpu'], 'Efficiency (CPU)': ['hyper-threading', 'efficiency'], 'Contention (VCF Operations)': ['contention'], 'VM CPU Latency': ['cpu latency'], 'Value (pillar)': ['price', 'cost'], 'Demand (capacity)': ['demand'], 'Noisy neighbour': ['noisy neighbor'], 'Crown jewels': ['crown jewel'], 'ESXi Memory Usage (%)': ['esxi memory'], 'VM Memory Latency': ['memory latency'], 'Model': ['model'] }
    for (const [t, words] of Object.entries(holds)) {
      const sec = bestSectionOf(real, t)
      expect(!!sec && words.every((w) => whole(sec.textLower, w)), `008a: the section of ${t} holds ${words.join(' and ')} as whole words (${sec?.href})`)
    }
    for (const [t, href] of Object.entries(reviewed)) if (t !== '_note' && typeof href === 'string') expect(real.sections.some((x) => x.href === href), `008a: the reviewed target of ${t} is a section of the Book (${href})`)
    console.log(`008a: ${withSection} of ${real.terms.glossary.length} glossary terms have a section; without: ${lonely.join(', ') || 'none'}`)
  }

  // T-SEARCH-003c: every glossary term and metric name typed with one letter dropped finds its own entry among the first five results.
  const missed = []
  let tried = 0
  const own = (r, kind, title) => r.results.filter((x) => x.kind === kind).slice(0, 5).some((x) => x.title === title)
  for (const g of real.terms.glossary) {
    const w = g.term.split(/\s+/).sort((a, b) => b.length - a.length)[0].replace(/[^A-Za-z0-9-]/g, '')
    if (w.length < 6 || /\s/.test(g.term)) continue
    if (!own(run(g.term, { cap: 5 }, real), 'glossary', g.term)) continue // an entry that has no section of the Book is not listed, typed right or not
    tried++
    const typed = g.term.replace(w, w.slice(0, Math.floor(w.length / 2)) + w.slice(Math.floor(w.length / 2) + 1))
    if (!own(run(typed, { cap: 5 }, real), 'glossary', g.term)) missed.push(`glossary ${g.term} <- ${typed}`)
  }
  for (const m of real.terms.metricNames) {
    const w = m.title.split(/\s+/).filter((x) => /^[A-Za-z]+$/.test(x)).sort((a, b) => b.length - a.length)[0]
    if (!w || w.length < 6) continue
    if (!own(run(m.title, { cap: 5 }, real), 'metric', m.title)) continue
    tried++
    const typed = m.title.replace(w, w.slice(0, Math.floor(w.length / 2)) + w.slice(Math.floor(w.length / 2) + 1))
    if (!own(run(typed, { cap: 5 }, real), 'metric', m.title)) missed.push(`metric ${m.title} <- ${typed}`)
  }
  console.log(`003c: ${tried - missed.length} of ${tried} terms and metric names found with one letter dropped${missed.length ? `; not found:\n  ${missed.join('\n  ')}` : ''}`)
  expect(tried > 20 && missed.length / tried <= 0.1, `003c: at least nine in ten terms are found with one letter dropped (${missed.length} of ${tried} are not)`)

  // T-SEARCH-011a: 100 queries with every operator, the 95th percentile at most 150 ms.
  const words = ['cpu', 'memory', 'ready', 'balloon', 'storage', 'latency', 'datastore', 'vmotion', 'drs', 'esxtop', 'network', 'host', 'cluster', 'contention', 'swap', 'co-stop', 'usage', 'demand', 'capacity', 'noisy']
  const shapes = [
    (a, b) => `${a} ${b}`, (a, b) => `${a} OR ${b}`, (a, b) => `${a} -${b}`, (a, b) => `"${a} ${b}"`, (a) => `${a}*`, (a) => `*${a.slice(1)}`,
    (a, b) => `${a} part:3`, (a) => `${a} chapter:2`, (a) => `type:figure ${a}`, (a, b) => `${a} ${b.slice(0, -1)}${b.slice(-2, -1)}x`, (a, b) => `${a} ${b} -type:note`, (a, b) => `-${a} ${b} OR ${a}*`,
  ]
  const times = []
  for (let i = 0; i < 100; i++) {
    const q = shapes[i % shapes.length](words[i % words.length], words[(i * 7 + 3) % words.length])
    const t = performance.now()
    run(q, {}, real)
    times.push(performance.now() - t)
  }
  times.sort((a, b) => a - b)
  const p95 = times[94]
  console.log(`011a: index built in ${loaded.toFixed(0)} ms; 100 queries, 95th percentile ${p95.toFixed(1)} ms, slowest ${times[99].toFixed(1)} ms`)
  expect(p95 <= 150, `011a: the 95th percentile of 100 queries is at most 150 ms (was ${p95.toFixed(1)} ms)`)
}

// T-SEARCH-004a (type:tool alone), 004c (server part) and 005a: the tools, the tutorial and the applications.
{
  const ent = (kind, bookTitle, title, href, text) => ({ kind, bookTitle, title, href, text, textLower: `${title} ${text}`.toLowerCase(), titleLower: title.toLowerCase() })
  const withEntries = {
    ...fixture,
    entries: [
      ent('tool', 'Tool', 'Super Metric Builder', '/tools/super-metric', 'Compose a super metric.'),
      ent('tool', 'Tool', 'Capacity Planner', '/tools/capacity-planner', 'Size classes on your hosts and plan capacity.'),
      ent('tool', 'Tool', 'Failover Capacity', '/tools/failover-capacity', 'What is left after hosts fail, in a test.'),
      ent('tutorial', 'Tutorial: The method', 'The interview', '/how-its-built/05#the-interview', 'The agent asks what capacity you need.'),
      ent('app', 'Application', 'Private Cloud Manager', '/applications', 'A web application for capacity and performance.'),
    ],
  }
  const tools = run('type:tool', {}, withEntries).results
  expect(tools.length === 3 && tools.every((r) => r.kind === 'tool') && tools.map((r) => r.title).join() === 'Super Metric Builder,Capacity Planner,Failover Capacity', '004a: "type:tool" alone lists every tool, in the order of the list')
  const cap = run('type:tool capacity', {}, withEntries).results
  expect(cap.length === 2 && cap.every((r) => r.kind === 'tool') && cap[0].title === 'Capacity Planner', '004c: "type:tool capacity" lists only tools and the Capacity Planner first')
  const kinds = run('capacity', {}, withEntries).results.map((r) => r.kind)
  expect(['tool', 'tutorial', 'app'].every((k) => kinds.includes(k)), '005a: one query finds a tool, a tutorial heading and an application')
  expect(run('capacity -failover type:tool', {}, withEntries).results.map((r) => r.title).join() === 'Capacity Planner', '005a: the language of R-SEARCH-001 to 004 works on the entries')
  expect(run('capacity type:app', {}, withEntries).results.every((r) => r.kind === 'app'), '005a: type:app keeps the applications')

  const real = loadCorpus('.')
  warm(real)
  const kindsOf = (q) => new Set(run(q, {}, real).results.map((r) => r.kind))
  expect(kindsOf('capacity').has('tool') && kindsOf('capacity').has('section'), '005a: on the real index, capacity returns Book and Tools')
  expect(kindsOf('spec-driven').has('tutorial'), '005a: on the real index, spec-driven returns Tutorial')
  expect(kindsOf('vcenter').has('app'), '005a: on the real index, vcenter returns Applications')
  expect(kindsOf('zzqxjvk').size === 0, '005a: a nonsense word returns no group')
  const listed = run('type:tool', {}, real).results
  expect(listed.length >= 6 && listed.every((r) => r.kind === 'tool'), '004a: on the real index, type:tool alone lists every tool')
  const first = run('type:tool capacity', {}, real).results
  expect(first.length > 0 && first.every((r) => r.kind === 'tool') && first[0].title === 'Capacity Planner', '004c: on the real index, type:tool capacity lists tools and the Capacity Planner first')
  expect(run('type:app', {}, real).results.map((r) => r.title).join() === 'Private Cloud Manager,Your own vCenter,VCF vCommunity Adapter', '005a: type:app lists the three applications')
  expect(run('type:tutorial interview', {}, real).results.length > 0, '005a: type:tutorial finds the sections of the tutorial')
}

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('search query tests pass')
