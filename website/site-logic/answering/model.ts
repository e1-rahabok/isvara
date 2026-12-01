// Model routing. Models are referenced as Gateway strings ("provider/model"),
// so switching is a one-line change and the call is billed pass-through through the
// Vercel AI Gateway. Verify the exact id against https://vercel.com/ai-gateway/models.

import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { LanguageModel } from 'ai';

// Local testing path: when USE_LOCAL=1, talk to an OpenAI-compatible server (Ollama by
// default) instead of the Gateway, so the app runs with no AI_GATEWAY_API_KEY. Override the
// endpoint with LOCAL_BASE_URL and the model tag with LOCAL_MODEL (must be pulled locally).
const USE_LOCAL = process.env.USE_LOCAL === '1';

function localModel(): LanguageModel {
  const provider = createOpenAICompatible({
    name: 'ollama',
    baseURL: process.env.LOCAL_BASE_URL || 'http://localhost:11434/v1',
  });
  return provider.chatModel(process.env.LOCAL_MODEL || 'qwen3');
}

// Primary answerer: Gemini 2.5 Flash via the Gateway. The whole guide is stuffed into its 1M
// context (load-and-ask), so there is no retrieval pipeline or Part-selector. We moved
// up from Flash-Lite because Flash-Lite degenerated into a repetition loop on long, structured
// answers (restating or looping the whole reply, once observed running to ~500k output tokens);
// Flash is far more robust to that. Cost is input-dominated: Flash input is ~3x Flash-Lite
// (~$0.30 vs $0.10 / 1M), still cheap for this corpus, and prefix caching plus the GENERATION
// frequencyPenalty + maxOutputTokens cap stay in place as cost and runaway backstops. Under
// USE_LOCAL=1 this is a local model object instead; streamText accepts a string or a model object.
export const MODEL_PRIMARY: LanguageModel = USE_LOCAL ? localModel() : 'google/gemini-2.5-flash';

// Cheap tier for short/simple questions (see pickModel). Flash-Lite is fine when the answer is
// short; it only degenerated into repetition on long, structured answers, which the grader keeps
// on MODEL_PRIMARY. Input is ~3x cheaper than Flash, so routing simple questions here trims cost.
export const MODEL_LITE: LanguageModel = USE_LOCAL ? localModel() : 'google/gemini-2.5-flash-lite';

// Grade a question and pick the model. Conservative cost router: DEFAULT to the sturdy MODEL_PRIMARY
// (Flash) and downgrade to the cheap MODEL_LITE (Flash-Lite) ONLY when the question is a
// high-confidence SHORT answer: <=12 words, no complexity/long-document markers, and either a simple
// opener or a single measured-value score. Long or complex questions - the ones where Flash-Lite
// looped/restated - always stay on Flash. Pure string heuristic: no extra model call, no latency.
// Because it defaults to Flash and only downgrades short, marker-free questions, a misgrade almost
// always just costs a little more and is very unlikely to reintroduce the repetition loop (which
// needs a long answer). The real loop protection is the route-level guard (site-logic/answering/loopGuard.ts), which
// cuts a degenerating stream deterministically — see GENERATION below for why the SDK params are
// not relied on.
export function pickModel(question: string): LanguageModel {
  if (USE_LOCAL) return MODEL_PRIMARY; // single local model; grading is a no-op
  const q = (question || '').toLowerCase().trim();
  if (!q) return MODEL_PRIMARY;
  const words = q.split(/\s+/).filter(Boolean).length;
  const questionMarks = (q.match(/\?/g) || []).length;

  // Complexity markers -> a long / structured / multi-part answer is likely -> the sturdy model.
  const complex =
    /\b(how|why|compare|comparison|differ|difference|versus|vs\.?|design|architect|size|sizing|plan|planning|list|every|everything|steps?|walk me through|walk through|explain|framework|best practices?|strateg|approach|implement|configure|set up|troubleshoot|trade[- ]?offs?|pros and cons|end to end|deep dive|overview of|summar|runbook|checklist|scorecard|comprehensive|in detail|write (me|a|up|the))\b/.test(q);
  if (complex || words > 18 || questionMarks > 1) return MODEL_PRIMARY;

  // High-confidence SHORT signals -> the cheap model (short answers never triggered the loop).
  const measuredValue = /\d/.test(q) && /(ready|latency|dropped|packet|contention|usage|utili[sz]|\bcpu\b|memory|disk|network|\bms\b|%)/.test(q);
  // \b after each opener so e.g. "what issues…" / "defined…" don't prefix-match "what is" / "define"
  // and get misrouted to Flash-Lite (the dangerous direction: long answers are where it loops).
  const simpleOpener = /^(what is|what's|what are the|which|define|definition of|where|when|who|is|are|does|do|can)\b/.test(q);
  if (words <= 12 && (measuredValue || simpleOpener)) return MODEL_LITE;

  return MODEL_PRIMARY; // when unsure, stay on the sturdy model
}

// Optional escalation tier for the hardest multi-step questions (not used by default;
// wire in later behind a classifier if evals show Gemini missing things).
export const MODEL_ESCALATION = 'anthropic/claude-sonnet-4.6';

export const GENERATION = {
  temperature: 0.2, // grounded, low-creativity answers
  // Gemini can degenerate into a repetition loop on long, structured answers (Flash-Lite ran away
  // to ~500k tokens; Flash itself did it once on 2026-08-27, streaming one word to the 4096 cap).
  // These two SDK params are kept as cheap mitigations but are NOT relied on: the 2026-08-27 loop
  // ran under frequencyPenalty 0.5 (a per-occurrence penalty that should make a 300x single-token
  // repeat impossible, so it evidently does not reach or restrain the model), and the Gateway has
  // been seen both honouring and ignoring maxOutputTokens for Gemini. The deterministic protection
  // is the route-level loop guard (site-logic/answering/loopGuard.ts): it cuts a degenerating stream, aborts the
  // upstream call, and logs the outcome as loop-<reason>.
  frequencyPenalty: 0.5,
  // 4096, not 2048: the question log showed 8 legitimate long answers truncated with
  // finishReason 'length' when the Gateway did honour the cap. Still a cost backstop when
  // honoured (it clipped the 2026-08-27 Flash loop at exactly 4096), but roomy enough for a
  // thorough answer.
  maxOutputTokens: 4096,
} as const;
