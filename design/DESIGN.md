# Isvara — Design System and Art Direction

> Machine-readable design guidance for Claude Code and contributors. Feed this to the agent
> before building or reshaping any UI.
> These rules are enforceable, not aspirational. Where a design choice is free, do not spend it
> on a generic default.

## 1. Positioning (the north star)

**One line:** an instrument, not a brochure. Editorial calm on the surface, a precise
operations console underneath, where the only spectacle is the product proving its own thesis.

Restraint and clarity are on-brand, because the product argues for evidence over noise. We are **editorial counter-programming**,
not the dark-neon-WebGL look that is now commodity.

**Audience:** IT operations, infrastructure engineers, SREs, platform owners, architects. They distrust marketing
flash. We earn credibility through restraint and by demonstrating, never by claiming.

## 2. Primary Rule

**Demonstrate, do not decorate.** Motion, colour and imagery exist to prove the product works:
the score computing, the estate reacting, the diagnosis resolving, the co-pilot citing. If an
element does not carry meaning or demonstrate the product, cut it.

A corollary: **make the system feel alive and causal.** One control should visibly move many
real things at once (the score, the estate, the verdict), so the reader learns the thesis by
acting, not by reading a claim about it.

## 3. Flow and wayfinding

The page is a single argument with an obvious throughline. The reader should never wonder where
they are or what to do next.

- **One master control is the spine of the experience.** A single CPU Ready slider drives the
  gauge, the live estate, and the framing of the diagnosis. Cause and effect must be immediate
  and synchronous.
- **Every section hands off to the next.** The hero ends with a breach prompt that points to
  the diagnosis; the diagnosis opens by referring back to the control the reader just moved
  ("You moved the score. Now watch it become proof."); the diagnosis ends with a next move.
- **The breach state is the connector.** When the control crosses into breach, surface a clear,
  single call to the next step, never a wall of options.
- **Give long sections a progress spine.** The scrollytelling diagnosis carries a vertical rail
  that fills as the reader advances, with a dot per beat and a live "n/5" on the stage, so
  position is always legible. A thin top scroll-progress bar reinforces it.
- **Continuity copy over decoration.** Short connective lines between sections do more for flow
  than any transition effect.

## 4. Dual-tone, mapped to the altitude model

- **Light editorial** (default): Understand, all reading, explaining, the front door.
- **Dark instrument panel** (`data-theme="dark"`): Operate and Master, the live diagnosis,
  dashboards, the console interior. Dark is used because the surface is for operating, never
  because it looks modern.

The shift between the two is a deliberate, designed moment, not a hard cut. See the arc bridge
in section 10.

## 5. Colour (colour carries meaning, never decoration)

Monochrome slate foundation; one rationed signal colour (teal); orange reserved strictly for
warning and the leading indicator; the four-band scale appears only on the score and its kin.

**Rules**
- **Teal is the single accent.** One primary action per screen, plus the idea of "good /
  evidence". No second accent colour.
- **Drawings with a key.** Inside a drawing that has a key, colour tells one thing apart from another, and the key names each colour in words. The hues are the project's system picture: blue Agent E2, purple isvara.io, green the VCF vCommunity Adapter, orange the model, grey PCM, and in the Spec-driven Development pictures teal for files that people write and an outline with no tint for an outside service. A hue means the same system in every drawing of the site. In the step cards of the same page, colour means who acts (You, Architect, You and the architect, Implementer, QA) and a key above the cards says so. The hues never appear outside a drawing with a key. Each hue has a light and a dark value.
- **Orange is warning only** (and the score's leading-indicator band). Never decorative.
- The **four-band** red / orange / yellow / green appears only on the operations score, the
  gauge, the estate health, and the verdict. Never as UI chrome.
- On white, use the **darker band tones** for text and numerals (red #b91c1c, orange #c2410c,
  yellow #a16207, green #15803d); reserve the lighter band hues for fills and arcs.
- **Greys do the work.** Every border, divider and disabled state lives on its own step.

## 6. Typography

- **Display and body:** Space Grotesk. **Utility, labels, data:** IBM Plex Mono.
- **Ration the mono.** Eyebrows, labels, metadata, keyboard hints, section numbers, and every
  metric and threshold (tabular figures). Never body text, never multi-column.
- **Display restraint (the anti-loud rule):** never a weight above 600. Tighten negative
  tracking as size grows (about -0.032em at the hero, easing to 0 at body).
- **Body** 16 to 17px, line-height ~1.6, reading measure capped near 70ch.
- **All numbers tabular:** `font-variant-numeric: tabular-nums`.

## 7. Spacing, grid, shape

- **4px base unit.** Use multiples religiously: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96.
- **Blueprint grid substrate** at about 5 to 8% opacity under surfaces. Felt before it is seen.
- **Radius:** 14 to 18px for the console and cards, 8px controls, 999px reserved for the one
  pill CTA.
- **Elevation:** cards earn depth from a 1px inset hairline border plus a stacked low-opacity
  shadow, never from fills or heavy drops.

## 8. Components, instruments and microstates

Every interactive element ships **six designed states**: rest, hover, focus-visible, active,
disabled, loading. Every data surface ships an **empty state**. The focus ring is designed (a
2px teal ring with offset), never the browser default, never removed.

Two instruments are load-bearing and must stay faithful to the books:

- **The operations score gauge.** A 270-degree radial dial. The value arc is coloured by the
  current band; boundary ticks sit at 25 / 50 / 75; the centre shows the score and a mono
  "score" label; a band tag and a one-line reading sit beside it. On first paint the gauge
  sweeps from zero to its value. The score and band derive from the shared thresholds (CPU
  Ready 2.5%, memory latency 1.0%, disk latency 10ms, dropped packets zero) in `site-logic/calculators/opsScore.ts`,
  the same maths the agent's `computeOpsScore` tool uses. Do not fork the formula.
- **The live estate.** A row of host nodes. Most sit calm in teal; the one hosting the VM in
  question warms to orange and then reddens as contention rises, labelled with the VM and a
  status read ("1 host contended"). It is real domain illustration (hosts, a named VM), not an
  abstract graphic, which is why it is allowed. It is driven by the same master control and
  shares the score logic.

## 9. Motion

Motion is communication, budgeted and purposeful.

- **Easing tokens:** `--ease-out: cubic-bezier(.22,.61,.36,1)`; `--ease-spring:
  cubic-bezier(.34,1.56,.64,1)` for tactile controls only.
- **Durations:** micro 120 to 180ms; reveals 400 to 700ms; the gauge sweep and counter
  count-ups about 900ms; sequences stagger 60 to 90ms.
- **Orchestrate one entrance.** The console rises and the gauge sweeps on load; that is the
  page's one staged moment. Elsewhere, prefer scroll-triggered reveals over ambient motion.
- **Reduced motion is mandatory.** Behind `prefers-reduced-motion: reduce`, drop transforms,
  draw-ons and sweeps, and show the final state. Guard any element that starts at opacity 0.
- **Performance budget:** sub-2s first view; animate only `transform` and `opacity` (the gauge
  arc and estate bars are the deliberate exceptions, kept cheap).

## 10. The signature moments (where boldness is spent)

1. **The hero is one operations console.** A kinetic headline cycles the symptoms ("it's slow /
   the storage / the network") and resolves to "it's contention", with the proof line beneath.
   Beside it, the console: the score gauge, the master CPU Ready control with a drag hint, the
   live estate, and a breach prompt that appears on breach and points to the diagnosis. Moving
   the one control moves the gauge, the estate and the status together. This is the product
   working in the hero, not a description of it.
2. **The arc bridge.** Between the light hero and the dark diagnosis, a full-width band carries
   a red-to-green operations arc that draws on scroll, over a light-to-dark gradient, so the
   reader physically travels from reactive and complaint-based to proactive and evidence-led.
   The transition is the bridge.
3. **The scrollytelling diagnosis** of "a VM is slow", on the dark instrument panel, with a
   progress spine. Five beats: the complaint, the two realms, granted versus consumed, the
   proof (contention counters counting up past their thresholds), and the verdict (a banded
   score, a citation to the exact chapter href, and a defensible next move). It opens by
   referring to the control the reader just moved.
4. **The live co-pilot.** The docked rail and command bar shown actually answering and citing
   the source via the real `/api/ask`, never a static screenshot.

Spend boldness in these. The estate-as-living-system is the one real risk the page takes; keep
everything else quiet, and resist piling on further effects (cursor-tilt 3D, ambient particles),
which tip the page from instrument toward gimmick.

## 11. Refused patterns

- No decorative 3D, floating orbs, gradient blobs, or a WebGL mesh-gradient hero.
- No second accent colour. No display weight above 600. No gradient miniaturisation.
- No unmodified component-library look; customise to this system.
- No monospace body text.
- No motion for its own sake. No dark mode chosen because it looks modern.
- No marketing-speak. Write from the user's side of the screen, active voice, sentence case.

## 12. Drop-in tokens

```css
:root {
  /* light — editorial */
  --bg: #fbfdff;
  --surface: #ffffff;
  --ink: #0f172a;
  --ink-2: #334155;
  --muted: #64748b;
  --line: #e2e8f0;
  --line-strong: #cbd5e1;
  --grid: rgba(15, 23, 42, 0.05);
  --accent: #0f766e;        /* teal — the one signal colour */
  --accent-ink: #0b5d56;
  --warn: #ea580c;          /* warning / leading indicator only */
  --b-red: #ef6a5e;  --b-orange: #f59e4b;  --b-yellow: #f2cf4a;  --b-green: #3fbf6f;
  --t-red: #b91c1c;  --t-orange: #c2410c;  --t-yellow: #a16207;  --t-green: #15803d; /* on white */

  --r-card: 14px;  --r-control: 8px;
  --ease-out: cubic-bezier(.22, .61, .36, 1);
  --ease-spring: cubic-bezier(.34, 1.56, .64, 1);
  --font-display: "Space Grotesk", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}

[data-theme="dark"] {
  /* dark — instrument panel */
  --bg: #0b1220;
  --surface: #111a2b;
  --ink: #e8eef6;
  --ink-2: #a9b6c8;
  --muted: #7c8aa0;
  --line: rgba(148, 163, 184, 0.16);
  --line-strong: rgba(148, 163, 184, 0.28);
  --grid: rgba(148, 163, 184, 0.06);
  --accent: #2dd4bf;
  --accent-ink: #5eead4;
  --warn: #fb923c;
}
```

## 13. Definition of done (check every screen)

- [ ] One primary action, teal, rationed. Everything else quiet.
- [ ] Mono only on labels, metadata and metrics; all numbers tabular.
- [ ] Display weight <= 600; negative tracking scales with size.
- [ ] 4px spacing system; blueprint grid <= 8% on light surfaces.
- [ ] Six states on every control; a designed focus ring that is never removed.
- [ ] Colour carries meaning; the four-band scale appears only on the score, gauge, estate and verdict.
- [ ] The score gauge and estate derive from the shared `site-logic/calculators/opsScore.ts`; the formula is not forked.
- [ ] One orchestrated entrance; motion budgeted; reduced-motion shows the final state.
- [ ] The flow is legible: a clear next step at every section, a progress spine on long sections.
- [ ] Sub-2s first view; only transform and opacity animated (gauge and estate excepted).
- [ ] The screen reads as an instrument, not a brochure.
