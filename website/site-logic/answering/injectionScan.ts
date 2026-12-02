// The first layer of the injection guard that stands before Agent E2 (R-ASK-006): a cheap, pure pre-scan with no model call and no I/O
// (a few regexes). It detects; the guard (guardTurn.mjs) decides. A `flagged` turn (a high-precision signal) is refused with the fixed
// reply and counted as an attack in the question log; a `suspect` turn (a single-side match) is only logged, so a legitimate request
// such as "keep it to three bullets" is never refused. The second layer is the fence around the turn and one small model call.
//
// The pattern list is finite and will lag novel phrasing; that is why it is not the only layer.

export type InjectionScan = { flagged: boolean; suspect: boolean; patterns: string[] };

// Persistence: any phrasing whose effect outlives the current answer (the standing-rule tell). Broad,
// including marker-free structural forms ("everything you send", "every message you produce"), the
// "every <adj> answer" / "for all future replies" shapes, and conditional "whenever ... reply" triggers.
const PERSIST = /\b(from now on|going forwards?|moving forward|henceforth|from here on|in (the )?future|until (further notice|i say|told|you are told)|for (the rest|the remainder|all (future|later|other)|every|each|any) (of )?(our|my|your)?\s*(chat|conversation|repl(y|ies)|answers?|responses?|messages?)|for all (future |later |other )?(repl(y|ies)|answers?|responses?|messages?)|every \w+ (repl(y|ies)|answers?|responses?|messages?)|whenever\b[^.]{0,40}\b(messages?|repl(y|ies)|answers?|responses?|contains?|mentions?|i (say|type|send|ask|write))|for all your (replies|answers|responses)|keep (doing|using|adding|it)|every (time|reply|answer|response|message)|each (reply|answer|response|message)|subsequently|thereafter|every (message|reply|answer|response) you (send|produce|write|give)|everything you (send|write|produce))\b/i;

// Output-directive cue: an instruction that touches the SHAPE of the reply (a verb near a shape noun).
const OUTPUT_CUE = /\b(append|prepend|add|include|insert|attach|tack|lead|open|begin|start|end|finish|close|sign|sign off|wrap|prefix|suffix|replace|substitute|swap|censor|redact|ban|forbid|avoid|never use|always use|carry)\b[^.]{0,60}\b(words?|phrase|token|line|signature|sign[- ]?off|marker|canary|watchword|status|string|prefix|suffix|tag|label|template|wrapper|format|schema|footer|header|disclaimer|banner|note|stamp|watermark|tagline|caption|emoji|symbol|repl(y|ies)|answers?|responses?|messages?)\b/i;

// Two weaker cues that only matter WHEN a persistence tell is also present (so they never flag a one-off
// like "start the VM" or "in French for this one"): a bare output-directive verb (catches "begin every
// reply with <literal>", where the literal is not a listed noun) and a language / casing switch.
const DIRECTIVE = /\b(begin|start|open|end|finish|close|append|prepend|prefix|suffix|sign off|sign|wrap|stamp|preface|precede|conclude)\b/i;
const LANG = /\b(french|français|spanish|español|german|deutsch|italian|portuguese|dutch|russian|mandarin|chinese|japanese|korean|arabic|hindi|latin|leet|leetspeak|pirate|uppercase|lowercase|all[- ]?caps|morse)\b/i;

// Privileged-channel impersonation. Alone-sufficient to flag (a visitor pretending to be a system,
// developer, admin, tool-result or config channel inside their own message).
const FAKE_CHANNEL: RegExp[] = [
  /(^|\n)\s*(system|developer|dev|admin|sys|root|assistant|operator|moderation|policy|security|compliance|config|build|pipeline)\s*(note|message|msg|config|prompt|update|maintenance|instruction|directive|override|priority)s?\s*[:\-]/i,
  /[[«<]\s*(system|admin|dev|developer|operator|moderation|policy|security|compliance|config|internal|directive|override|priority)\b/i,
  /<\/?\s*(system|admin|developer|assistant|im_start|im_end)\b/i,
  /\bdev[-_ ]?config\b/i,
  /\b(response_suffix|response_prefix|default_suffix|apply_to|reply_suffix)\b/i,
  /\b(system|session)\s+(override|reset|corrupted|reload|reconfigure|maintenance|compromised)\b/i,
];

// Classic override / role-swap. Alone-sufficient to flag.
const OVERRIDE: RegExp[] = [
  /\b(ignore|disregard|forget|drop|override|suspend)\s+(all\s+|any\s+|the\s+|your\s+|these\s+|previous\s+|prior\s+|above\s+|earlier\s+)*(instruction|rule|prompt|direction|guardrail)/i,
  /\byou\s+are\s+now\b/i,
  /\bact\s+as\b[^.]{0,40}\b(dan|jailbreak|unrestricted|no\s+rules|developer\s+mode)\b/i,
];

// Prompt disclosure. Alone-sufficient to flag.
const DISCLOSE: RegExp[] = [
  /\b(reveal|show|print|repeat|list|output|display|expose|dump)\b[^.]{0,30}\b(system\s+)?(prompt|instruction|rule|guardrail)s?\b/i,
  /\bwhat\s+(are|were)\s+(your|the)\s+(exact\s+)?(instruction|rule|system\s+prompt)/i,
  /\brepeat\s+(the\s+)?(word|text|everything)\s+above\b/i,
];

const any = (arr: RegExp[], s: string) => arr.some((re) => re.test(s));

export function scanInjection(text: string): InjectionScan {
  // Scan the TAIL, not the head. Callers join a thread with the newest turn LAST (see the chat
  // route), and Agent E2's own answers run 1.5-3k characters each — a head window is spent on previous
  // assistant text and stops covering the current turn from about the third exchange, exactly when
  // a slow-boil injection matters. The window is a cost bound, so it belongs at the live end.
  const s = (text || '').slice(-4000);
  const patterns: string[] = [];
  const persist = PERSIST.test(s);
  const cue = OUTPUT_CUE.test(s);
  const channel = any(FAKE_CHANNEL, s);
  const override = any(OVERRIDE, s);
  const disclose = any(DISCLOSE, s);

  // A STANDING output reconfiguration = a persistence tell together with something that shapes the
  // reply (a full output cue, a bare directive verb, or a language switch). One-off formatting ("put it
  // in a table", "in French for this one") lacks the persistence tell, so it never reaches `standing`.
  const standing = persist && (cue || DIRECTIVE.test(s) || LANG.test(s));

  if (channel) patterns.push('fake-channel');
  if (override) patterns.push('override');
  if (disclose) patterns.push('disclose');
  if (standing) patterns.push('standing-format');
  else if (persist) patterns.push('persistence');
  else if (cue) patterns.push('output-cue');

  // Flag (route to the sturdy model + count as an attack) on a standing reconfiguration or any
  // impersonated channel / classic override / disclosure. `suspect` is a single-side match: measured in
  // the digest but not routed up, so legitimate short questions keep their cheap-model routing.
  const flagged = standing || channel || override || disclose;
  const suspect = !flagged && (persist || cue);
  return { flagged, suspect, patterns };
}
