// A knowledge file of Agent E2 as a page (R-CONTENT-024): a citation that no section of the Book covers opens /knowledge/<id>,
// the file as Agent E2 reads it, with the note that it is written for an AI model. The page's words are in wording/knowledge-file.md; KNOWLEDGE_NOTE is the note that the MCP tool returns.

export const KNOWLEDGE_NOTE = 'Agent E2, the AI model, reads this file in this form. Where the Book explains the same point for readers, follow the link to the Book.'

/** The page of one record of the export's ai-knowledge records: { id, title, sections: [{ heading, text }], note }. */
export function knowledgeView(record, note) {
  return {
    id: record.id,
    title: record.title,
    sections: (record.sections ?? []).map((s) => ({ heading: s.heading, text: s.text })),
    note,
  }
}

/**
 * Citations of the form /knowledge/<id> in a text: [{ id, line }].
 * An id is lower-case words and slashes, as the export names them.
 */
export function knowledgeCitations(text) {
  const out = []
  text.split('\n').forEach((l, i) => { for (const m of l.matchAll(/\/knowledge\/([a-z0-9][a-z0-9/_-]*[a-z0-9])/g)) out.push({ id: m[1], line: i + 1 }) })
  return out
}
