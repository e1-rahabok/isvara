// A quiz round lives only in this browser (R-PRACTICE-014). Every read and write is guarded: a private window or blocked storage must not break the page.
export type RoundOn = { topic: string; lens?: string }; // a topic, or a crossing of a topic and a lens (R-PRACTICE-002)
export type QuizRecord = {
  round: string[]; // the ids of the round in play, in order
  on?: RoundOn; // what the round is on
  answers: Record<string, string[]>; // id -> the options ticked and checked (locked)
  seen: Record<string, Record<string, number>>; // round key -> id -> times asked
  results: Record<string, boolean>; // id -> right on the latest answer; the mastery map reads it (R-PRACTICE-004)
  reported?: boolean; // the round's score was sent once
}
export const QUIZ_KEY = 'isvara:quiz'
export const EMPTY_QUIZ: QuizRecord = { round: [], answers: {}, seen: {}, results: {} }

export function readQuiz(): QuizRecord {
  try {
    const raw = localStorage.getItem(QUIZ_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return {
        round: Array.isArray(p.round) ? p.round : [],
        on: p.on && typeof p.on.topic === 'string' ? { topic: p.on.topic, ...(typeof p.on.lens === 'string' ? { lens: p.on.lens } : {}) } : undefined,
        results: p.results && typeof p.results === 'object' ? p.results : {},
        answers: p.answers && typeof p.answers === 'object' ? p.answers : {},
        seen: p.seen && typeof p.seen === 'object' ? p.seen : {},
        reported: p.reported === true,
      }
    }
  } catch {}
  return EMPTY_QUIZ
}
export function writeQuiz(r: QuizRecord) {
  try { localStorage.setItem(QUIZ_KEY, JSON.stringify(r)) } catch {}
}
