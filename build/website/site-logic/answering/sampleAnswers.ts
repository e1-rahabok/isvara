import answers from '@/site-logic/answering/sample-answers.json';

// Pre-generated, book-cited answers to the four "Try asking" sample questions (listed in user-interface/frame/model.ts).
// Those prompts are clicked far more often than they are typed, so the chat route serves these
// directly instead of paying for an LLM round-trip (see app/api/chat/route.ts). Regenerate with
// `node scripts/gen-sample-answers.mjs` (needs a running server) whenever the sample questions or the
// books change; it flags any cited /read/... href that does not resolve, to fix before storing.

// Normalise a question for matching: trim, collapse whitespace, unify smart quotes with straight ones,
// and lowercase, so a click (smart quotes) and a typed variant both hit the same cache entry.
function normalise(s: string): string {
  return s
    .trim()
    .replace(/[‘’ʼ′`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

const byNormalised = new Map<string, string>(
  Object.entries(answers as Record<string, string>).map(([q, a]) => [normalise(q), a]),
);

// The cached markdown answer for a sample question, or null if the question is not one of them.
export function sampleAnswer(question: string): string | null {
  return byNormalised.get(normalise(question)) ?? null;
}
