// The quiz's record lives only in this browser (R-PRACTICE-004). Every read and write is guarded: a private window or blocked storage must not break a page.
export type QuizRecord = { history: { id: string; topics: string[]; lens: string; right: boolean }[]; seen: Record<string, Record<string, number>> }
export const QUIZ_KEY = 'isvara:quiz'
export const EMPTY_QUIZ: QuizRecord = { history: [], seen: {} }

export function readQuiz(): QuizRecord {
  try {
    const raw = localStorage.getItem(QUIZ_KEY)
    if (raw) { const p = JSON.parse(raw); return { history: Array.isArray(p.history) ? p.history : [], seen: p.seen && typeof p.seen === 'object' ? p.seen : {} } }
  } catch {}
  return EMPTY_QUIZ
}
export function writeQuiz(r: QuizRecord) {
  try { localStorage.setItem(QUIZ_KEY, JSON.stringify(r)) } catch {}
}
export function clearQuiz() {
  try { localStorage.removeItem(QUIZ_KEY) } catch {}
}
