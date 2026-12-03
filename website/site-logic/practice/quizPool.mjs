// The quiz pool built from Agent E2's export (R-PRACTICE-009, R-CONTENT-026), shared by the page and the scripts. Only this reads the export for the quiz; the pure checks
// are in quizData.mjs. A question without a main knowledge id is left out (R-PRACTICE-002).
import { readFileSync } from 'node:fs'
import { readExport, field } from '../../scripts/lib/export-reader.mjs'
import { parseQuestion, quizSelection } from './questions.mjs'
import { place } from './topics.mjs'

export const DATA_FILE = 'book/quiz-data.json'
export const LEFT_OUT_FILE = 'book/quiz-left-out.json'

const readJson = (file, empty) => { try { return JSON.parse(readFileSync(file, 'utf8')) } catch (e) { if (e.code === 'ENOENT') return empty; throw e } }

/**
 * The quiz data (R-PRACTICE-003, R-PRACTICE-012) from two files, so a hand edit and a generated file never share one:
 * `book/quiz-data.json` is written by `npm run pin:quiz` and holds { fingerprints: { question id: { file id: fingerprint } } };
 * `book/quiz-left-out.json` is edited by hand and holds { left_out: [{ id, reason }] }, the questions QA found to need a value worked out.
 * Returns { fingerprints, left_out: [id], reasons: { id: reason } }. An absent file is an empty one.
 */
export function readData(file = DATA_FILE, leftOutFile = LEFT_OUT_FILE) {
  const gen = readJson(file, { fingerprints: {} }), list = readJson(leftOutFile, { left_out: [] }).left_out ?? []
  return { fingerprints: gen.fingerprints ?? {}, left_out: list.map((e) => e.id), reasons: Object.fromEntries(list.map((e) => [e.id, e.reason ?? ''])) }
}

/** Every question of the export, as the checks read it. */
export function exportedQuestions(ex = readExport()) {
  return ex.questions.map((r) => ({
    id: field(r, 'id'), text: field(r, 'text'), attachments: field(r, 'attachments'), cites_no_file: field(r, 'cites_no_file'),
    scenario_words: field(r, 'scenario_words'), longest_option_words: field(r, 'longest_option_words'),
  }))
}

/** The pool before the left-out list: the short questions with a cited file, no attachment and a main knowledge id, each with its topic and lens. */
export function buildPool(ex = readExport()) {
  const titles = new Map(ex.records.map((r) => [field(r, 'id'), field(r, 'title')]))
  const pool = []
  for (const r of quizSelection(ex.questions)) {
    const where = place(field(r, 'main_knowledge'))
    if (!where) continue
    const text = field(r, 'text')
    const p = parseQuestion(text)
    pool.push({
      id: field(r, 'id'), text, ...where, title: p.title, scenario: p.scenario, options: p.options, answers: p.answers, explanation: p.explanation,
      knowledge: field(r, 'knowledge').map((k) => ({ id: k.id, fingerprint: k.fingerprint, title: titles.get(k.id) ?? k.id })),
    })
  }
  return pool
}

/** The fingerprint of every knowledge file in the export: file id -> fingerprint. */
export const knowledgeFingerprints = (ex = readExport()) => new Map(ex.records.map((r) => [field(r, 'id'), field(r, 'fingerprint')]))
