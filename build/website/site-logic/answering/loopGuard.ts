// Degenerate-repetition guard for streamed answers. Gemini can (rarely, stochastically) fall into
// a repetition death-spiral on long structured answers: first on Flash-Lite (~500k tokens, the
// reason for the model move), then observed once on Flash itself (2026-08-27, "physical physical
// physical …" for 4096 tokens on a turn-2 question). The SDK-level backstops are not reliable
// protection: maxOutputTokens only bounds the cost of the garbage (the user still receives it all),
// and frequencyPenalty demonstrably failed to prevent a single word being emitted hundreds of times
// in a row. This is the deterministic layer: a pure string detector (mirroring site-logic/answering/injectionScan's
// no-latency style) that the chat route runs over the outgoing stream, cutting the answer short the
// moment it degenerates instead of letting up to 4096 tokens of noise reach the reader.
//
// Thresholds are deliberately far beyond anything a legitimate answer produces (verified against
// the pre-generated sample answers and the book Markdown itself): a word repeated 25 times in a
// row, or one short phrase repeated verbatim eight times back to back at the tail of the text.
// Detection only — what to do on a trip (abort, notice, telemetry) is the caller's job.

const MIN_LEN = 1200; // never judge a short answer; real loops are a long-answer pathology
const CHECK_EVERY = 512; // chars of new text between scans (each scan is well under a millisecond)
const TAIL = 2048; // the window scanned; a live loop always saturates the tail of the stream
const WORD_RUN = 25; // consecutive identical words ("physical physical physical …")
const MIN_PERIOD = 8; // shortest phrase cycle considered, in chars
const MAX_PERIOD = 200; // longest phrase cycle considered ("will be responsible for sharing …")
const CYCLES = 8; // verbatim back-to-back repeats of one phrase that count as a loop

export type LoopReason = 'word-run' | 'phrase-cycle';

// Scan a stream tail for hard degeneration. Pure and allocation-light; returns the reason or null.
export function detectDegeneration(tail: string): LoopReason | null {
  // 1) One word emitted over and over. Tokens must carry a letter or digit and be >= 3 chars so
  //    table padding and punctuation runs ("| | |", "===") can never count.
  const words = tail.split(/\s+/);
  let run = 1;
  for (let i = 1; i < words.length; i++) {
    if (words[i].length >= 3 && /[a-z0-9]/i.test(words[i]) && words[i] === words[i - 1]) {
      if (++run >= WORD_RUN) return 'word-run';
    } else {
      run = 1;
    }
  }

  // 2) One short phrase cycling verbatim at the end of the text. A periodic tail matches its own
  //    last `p` chars window-for-window regardless of where the stream cut the cycle, so this needs
  //    no alignment. The unit must contain a letter, so rules/dividers can never count.
  for (let p = MIN_PERIOD; p <= MAX_PERIOD; p++) {
    if (tail.length < p * CYCLES) break;
    const unit = tail.slice(-p);
    if (!/[a-z]/i.test(unit)) continue;
    let cycles = 1;
    for (let k = 2; k <= CYCLES; k++) {
      if (tail.slice(-p * k, -p * (k - 1)) !== unit) break;
      cycles++;
    }
    if (cycles >= CYCLES) return 'phrase-cycle';
  }

  return null;
}

// Streaming accumulator: feed() every text delta; it re-scans the tail every CHECK_EVERY chars once
// the answer is long enough, latches the first trip, and keeps the text so the caller can log what
// was actually kept.
export class LoopWatch {
  private text = '';
  private sinceCheck = 0;
  tripped: LoopReason | null = null;

  feed(delta: string): LoopReason | null {
    if (this.tripped) return this.tripped;
    this.text += delta;
    this.sinceCheck += delta.length;
    if (this.text.length < MIN_LEN || this.sinceCheck < CHECK_EVERY) return null;
    this.sinceCheck = 0;
    this.tripped = detectDegeneration(this.text.slice(-TAIL));
    return this.tripped;
  }

  /** Everything forwarded to the client before the trip (the kept part of the answer). */
  answer(): string {
    return this.text;
  }
}

// Post-hoc form for non-streaming callers (the MCP ask_isvara tool): replay a complete text
// through the same watch and, on a trip, return only the part before the loop began.
export function cutDegenerate(text: string): { text: string; tripped: LoopReason | null } {
  const w = new LoopWatch();
  for (let i = 0; i < text.length; i += 512) {
    if (w.feed(text.slice(i, i + 512))) return { text: w.answer(), tripped: w.tripped };
  }
  // The whole text is in hand, so the tail is judged once more: a loop shorter than the scan interval at the very end still counts.
  if (text.length >= MIN_LEN) {
    const tripped = detectDegeneration(text.slice(-TAIL));
    if (tripped) return { text: dropLoop(text, tripped), tripped };
  }
  return { text, tripped: null };
}

// The text without the loop at its end: a repeated word is kept once, and a repeated phrase is kept once.
function dropLoop(text: string, reason: LoopReason): string {
  if (reason === 'word-run') {
    const m = text.match(/(\S{3,})(?:\s+\1)+\s*$/);
    return m ? text.slice(0, m.index! + m[1].length) : text;
  }
  for (let p = MIN_PERIOD; p <= MAX_PERIOD; p++) {
    const unit = text.slice(-p);
    if (!/[a-z]/i.test(unit)) continue;
    let end = text.length;
    while (end - p >= 0 && text.slice(end - p, end) === unit) end -= p;
    if ((text.length - end) / p >= CYCLES) return text.slice(0, end + p);
  }
  return text;
}
