// Questions of Agent E2's Level 4 set, read from the export word for word (R-E2-036, R-PRACTICE-009).
// Pure: no file access. The records come from readExport().questions; nothing here writes a question.

const SECTION = /^## (.+?)\s*$/gm
const OPTION = /^\s*[-*]\s*([A-Z])\.\s+(.*\S)\s*$/

/** The text of the section with this heading, or ''. */
function section(text, name) {
  const heads = [...text.matchAll(SECTION)]
  for (let i = 0; i < heads.length; i++) {
    if (heads[i][1].trim().toLowerCase() === name) {
      const end = i + 1 < heads.length ? heads[i + 1].index : text.length
      return text.slice(heads[i].index + heads[i][0].length, end).trim()
    }
  }
  return ''
}

/** A question file's text as a reader sees it: the scenario and question lines, the options by letter, the correct letters
 *  and the explanation. The `## Notes` and `## Metadata` sections are never shown. */
export function parseQuestion(text) {
  const lines = section(text, 'prompt').split(/\r?\n/)
  const scenario = []
  const options = []
  for (const line of lines) {
    const o = OPTION.exec(line)
    if (o) options.push({ letter: o[1], text: o[2] })
    else scenario.push(line)
  }
  const answers = section(text, 'answers').split(',').map((a) => a.trim()).filter(Boolean)
  const title = /^# (.+)$/m.exec(text)?.[1] ?? ''
  return { title, scenario: scenario.join('\n').trim(), options, answers, explanation: section(text, 'explanation') }
}

/** The questions a set may draw on: they cite a knowledge file, carry no attachment (a chart or a CSV the page cannot show), the scenario and question have at most `maxWords` words and
 *  every option at most `maxOption`. Ordered by the words of the scenario and question, then by id. */
export function eligible(records, { maxWords, maxOption }) {
  return records
    .filter((r) => !r.cites_no_file && r.attachments === 0 && r.scenario_words <= maxWords && r.longest_option_words <= maxOption)
    .sort((a, b) => a.scenario_words - b.scenario_words || (a.id < b.id ? -1 : 1))
}

/** The quiz's pool: every eligible question of at most 100 words (R-PRACTICE-009). */
export function quizSelection(records, { maxWords = 100, maxOption = 25 } = {}) {
  return eligible(records, { maxWords, maxOption })
}

/** A question counts right only when the ticked options are exactly the correct ones (R-PRACTICE-002). */
export function isRight(correct, ticked) {
  const a = [...new Set(correct)].sort().join(',')
  const b = [...new Set(ticked)].sort().join(',')
  return ticked.length > 0 && a === b
}
