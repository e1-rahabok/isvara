// The reasoning of a question (R-PRACTICE-010): the explanation's bullet for each option, by letter. A bullet reads "- A is correct: ..." or "- B is wrong: ...".
// Other lines (the misconception line) are not option reasoning and are never shown.

/** { A: 'text of its bullet', ... } */
export function reasonsByLetter(explanation) {
  const out = {}
  for (const line of String(explanation).split(/\r?\n/)) {
    const m = /^\s*[-*]\s*([A-Z])\s+is\s+(?:correct|wrong|right|incorrect)\s*:\s*(.+\S)\s*$/i.exec(line)
    if (m) out[m[1]] = m[2]
  }
  return out
}
