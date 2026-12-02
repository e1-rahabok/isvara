// A quiz round lives only in this browser (R-PRACTICE-014). Every read and write is guarded: a private window or blocked storage must not break the page.
export type QuizRecord = {
  round: string[]; // the ids of the round in play, in order
  answers: Record<string, string[]>; // id -> the options ticked and checked (locked)
  seen: Record<string, Record<string, number>>; // round key -> id -> times asked
  reported?: boolean; // the round's score was sent once
}
export const QUIZ_KEY = 'isvara:quiz'
export const EMPTY_QUIZ: QuizRecord = { round: [], answers: {}, seen: {} }

export function readQuiz(): QuizRecord {
  try {
    const raw = localStorage.getItem(QUIZ_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return {
        round: Array.isArray(p.round) ? p.round : [],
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
