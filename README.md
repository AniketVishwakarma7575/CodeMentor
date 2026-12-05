# CodeMentor AI

**AI code review that explains itself — and proves it.**

Every finding arrives with a fix that has already been applied, parsed, linted
and tested in a scratch worktree; a CWE and OWASP mapping; the taint path from
user input to dangerous sink; and the concept behind the mistake, tracked over
time so the tool can tell you *this is the third time you've hit this*.

```bash
npm install
npm run dev      # http://localhost:3000  →  redirects to /reviews
```

> This repository is the **frontend**. Analysis results are realistic fixtures in
> `src/data/` shaped to the exact contract a real backend would emit — see
> [Wiring a real backend](#wiring-a-real-backend).

---

## The problem this exists to solve

Static analysis tools have a trust problem, and it is not an accuracy problem.

A typical SAST run produces a few hundred findings. Each one is a rule id, a file
and a line. The developer's first question is *"is this real?"* and the second is
*"what do I actually type?"* — and most tools answer neither. So the findings get
triaged into a backlog, the backlog gets marked `wontfix`, and the tool becomes a
CI step people route around.

CodeMentor AI is built on the premise that a review is only worth reading if it
answers four things, in this order:

| Question | How the product answers it |
|---|---|
| **Is this real?** | A confidence score, the engine that found it, and the taint trace from source to sink |
| **Does it matter?** | Three short columns: what's wrong, why it matters, what happens if ignored |
| **What do I type?** | A committable diff, not prose describing a diff |
| **Did you check?** | Four verification results — patch applies, parses, lint clean, tests pass |

That last row is the whole product. Anyone can generate a patch. The difference
between *an AI suggested something* and *an AI suggested something and then
verified it* is the difference between a tool you skim and a tool you trust.

---

## How a run works

Analysis takes 40–90 seconds. Rather than hide that behind a spinner, the run
screen streams it — so by the time the score lands, you have already watched
eight findings arrive with their rule ids attached. The number is a summary of
something you saw happen, not an assertion you have to accept.

```mermaid
flowchart LR
  A[Clone] --> B[Detect languages]
  B --> C[Static analysis<br/>ESLint]
  C --> D[Security scan<br/>Checkmarx SAST]
  D --> E[Complexity<br/>SonarQube]
  E --> F[AI review<br/>CodeMentor]
  F --> G[Verify fixes]
  G --> H[Score + quality gate]
```

Each stage streams its own status, duration and a live count of findings
discovered so far. Findings appear in the list the moment an analyzer reports
one — not batched at the end.

**Partial failure is a first-class state.** If the duplication indexer times out,
that stage goes `degraded`, says so in plain language, and the run continues.
A whole analysis lost because one sub-task exceeded its budget is a tool that
trains you to ignore it.

---

## Anatomy of a finding

The finding card is the hero component, and it carries a lot. What keeps it
scannable is a strict rhythm and **progressive disclosure** — the summary is
always visible, the depth is one click away.

**Always visible**

1. **Provenance** — severity, category, CWE, line, confidence %, remediation
   effort, and whether it is new in this PR
2. **Title**
3. **Three columns** — what's wrong · why it matters · if ignored
4. **The fix** — a syntax-highlighted diff with a unified/split toggle
5. **Verification** — four checks, each with its own glyph
6. **Trade-off** — what the fix costs you
7. **The concept** — linked, with difficulty, read time, and recurrence count
8. **Actions** — apply, explain, not an issue, snooze

**One click away**

- **Full explanation** — the long-form "why", written to be read
- **Data flow** — the ordered taint trace, Checkmarx-style:
  `source → propagator → sanitiser? → sink`, each step with file, line and snippet

### Verification is allowed to fail

One fixture deliberately ships a patch whose **tests fail** and another whose
**lint fails on an undefined import**. This is not an oversight.

A product that only ever renders four green ticks isn't showing verification —
it's showing decoration. The moment a user sees a red cross with
`23/24 · orders.spec.js:118 expects 204 for an unauthenticated delete`, the other
findings' green ticks start meaning something.

### Severity is never colour alone

Every severity renders on **three channels — colour, shape and a written label**,
enforced by `src/components/severity.tsx` being the only path that draws one.

| | Critical | High | Medium | Low | Info |
|---|---|---|---|---|---|
| **Shape** | filled octagon | filled triangle | filled diamond | filled dot | hollow ring |

The glyphs are shape-*ranked*, so the ladder survives greyscale printing, a Slack
screenshot at 40%, and deuteranopia. This is not defensive box-ticking: running
the palette through a CVD validator shows critical↔high separating by ΔE 9.8
against a floor of 15 — **red and orange are hard to tell apart by hue even with
full colour vision**, because they sit ~22° apart. That is a fact about the
industry-standard severity convention, and it is why the icon and label are
structural rather than decorative.

---

## The learning loop

This is the half that makes it a *mentor* rather than a linter.

Every finding links to a concept. Every concept tracks how many times you have
hit it. The system watches that number over time and surfaces the headline
metric on `/learning`:

> **−47%** — you repeat a mistake CodeMentor has already explained to you 47%
> less often than you did three months ago.
> *31 repeats per 100 findings → 16 per 100.*

The denominator sits directly beside the claim, because a headline metric without
one is marketing.

A concept page is: a summary, numbered key points, a **vulnerable vs. safe
worked example** side by side, and a check-yourself question that explains *why*
the right answer is right — including when the plausible-looking option is wrong
for a subtle reason.

The skill profile then ranks concepts by trend, so the screen can say something
genuinely useful: *N+1 queries is the only concept you are getting worse at, and
it accounts for 45 minutes of the current debt.*

---

## Screens

| Route | What it is |
|---|---|
| `/reviews` | **The review screen.** Three resizable panes with persisted splits: file tree with severity dots, code with findings inline at their exact lines, and the finding card. |
| `/runs` | The live run — streaming stages, findings arriving as found, cancel, re-run, collapsed raw log. |
| `/insights` | Repository dashboard — score gauge, SonarQube-style quality gate, seven weighted sub-dimensions, 30-commit trends, top offenders. |
| `/learning` | Concept library, skill profile, and the repeat-mistake headline. |
| `/learning/[slug]` | A single concept: key points, vulnerable/safe example, check-yourself question. |
| `/report/[id]` | Public, printable, Slack-linkable report — with its own Open Graph card designed for a 360px-wide Slack preview. |
| `/tokens` | **Swatch sheet** — every design token, both themes side by side. |
| `/repositories`, `/settings` | Supporting screens. |

---

## Design principles

The full argument is in [`design-system.md`](./design-system.md). The short
version:

**The accent is contrast, not hue.** Primary actions are high-contrast neutral,
the way Linear and Vercel do it. The entire information architecture rests on a
five-step severity ladder, and every chromatic pixel spent on chrome is salience
stolen from that ladder. There is exactly one blue in the system and it is
`info`, which doubles as the focus ring.

**Borders, not shadows.** Two shadows exist in the whole product, and they are
only permitted on layers that genuinely float — the command palette, popovers,
dialogs. No card has a shadow. A 1px border at low opacity reads as more precise.

**Density is respect.** 13px UI, 26px tree rows, 20px code lines. Roughly 1.4×
the density of a consumer app, because senior engineers read fast and want more
on screen.

**Motion must justify itself.** Every animation shows causality, shows a state
change, or masks latency. Nothing exceeds 400ms. Nothing animates on initial page
load except skeleton → content. `prefers-reduced-motion` strips movement and
keeps opacity — built into the variants, not retrofitted.

**Designed against real data.** A 4,218-line file, a 428-character minified line,
a 12-segment vendor path, a 148-character finding title. Interfaces designed
against three tidy rows break the moment they meet a real repo.

[`CRITIQUE.md`](./CRITIQUE.md) is the design-director pass on this codebase —
what still looks assembled, where the hierarchy is wrong, what breaks at 4K and
at 100 findings, the accessibility gaps that remain, and the ten highest-leverage
fixes ranked by impact per hour. It names real failures, including ones not yet
fixed.

---

## Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router + TypeScript | Report and concept pages are server components |
| Styling | Tailwind v4 + CSS variables | Token layer lives in CSS, so themes swap with no re-render |
| Components | Hand-rolled on Radix primitives | The default component-library look *is* the tell |
| Code display | **Shiki, server-side** | Tokenised on the server into `{content, cssVar}` pairs |
| Diffs | Custom renderer | Needed severity gutter, line numbers and tokens in one grid |
| Charts | Recharts, restyled to tokens | Solid hairline grid, no dashes, no value on every point |
| Motion | Framer Motion | `src/lib/motion.ts` — 120/180/260/400ms, `[0.16, 1, 0.3, 1]` |
| Live updates | SSE-shaped contract | `src/lib/run-stream.ts` mirrors the real event payloads |
| Fonts | `next/font` self-hosted | Inter + JetBrains Mono, no third-party request, no layout shift |

### Two architectural decisions worth knowing

**Shiki never enters the client bundle.** Highlighting runs on the server and
emits `{ c: "const", v: "keyword" }` pairs; the client renders
`color: var(--code-keyword)`. This saves ~1.2MB of JavaScript, makes theme
switching a variable swap rather than a re-tokenise, and — because we own the row
markup instead of a generated `<pre>` — lets the severity gutter, sticky line
numbers and inline finding markers live *inside* the code grid rather than
floating on top of it.

**Selection state is read from `searchParams` on the server, not
`useSearchParams`.** That hook opts the whole subtree out of prerendering, which
would mean the flagship screen shipping a skeleton on every cold load and
painting code only after hydration. Subsequent changes go through
`history.replaceState`, because `j`/`k` can fire several times a second and a
router transition per keystroke is visible lag.

---

## Reference points

The domain model is deliberately shaped after the tools engineers already trust,
so the vocabulary is recognisable in the first ten seconds:

- **SonarQube** — quality gate with pass/fail conditions, A–E ratings per
  dimension, issue taxonomy (vulnerability / bug / code smell / security
  hotspot), technical debt expressed as remediation *time*, coverage and
  duplication as first-class metrics, stable rule keys (`S3776`).
- **ESLint** — rule ids, the `fixable` flag, and the distinction between a
  mechanical `--fix` patch and an AI suggestion.
- **Checkmarx** — SAST taint analysis with an ordered source → sink data-flow
  trace, CWE and OWASP Top 10 mapping, confidence scoring.
- **CodeRabbit** — conversational review with committable suggestion blocks.
- **Lighthouse** — 0–100 weighted category scores, banded 0–49 / 50–89 / 90+.

---

## Keyboard

Keyboard navigation is not optional in a developer tool.

| | |
|---|---|
| `⌘K` | Command palette — jumps to any finding, file, branch or concept |
| `/` | Focus search |
| `?` | Shortcut sheet |
| `[` | Collapse / expand nav rail |
| `⌘⇧L` | Toggle theme |
| `j` / `k` | Next / previous finding |
| `a` | Apply the suggested fix |
| `e` | Explain in full |
| `x` | Not an issue |
| `s` | Snooze |
| `l` | Open the linked concept |
| `d` | Toggle unified / split diff |
| `1` `2` `0` | Severity filters / clear |
| `⌘Z` | Undo |

`src/lib/shortcuts.ts` is the single source of truth — the `?` sheet renders from
the same array the handlers read, so documentation and behaviour cannot drift.
Single-letter bindings are suppressed while a text field has focus.

---

## Project structure

```
src/
  app/
    (app)/            shell-wrapped routes — reviews, runs, insights, learning…
    report/[id]/      public report + generated Open Graph image
    tokens/           design-token swatch sheet
    globals.css       the token layer — every colour, type step, radius
  components/
    review/           the review screen: code viewer, finding card, diff, tree
    run/              streaming pipeline screen
    charts/           Recharts wrappers restyled to tokens
    learning/         concept blocks and the self-check question
    shell/            rail, top bar, ⌘K palette, shortcut sheet
    severity.tsx      the ONLY path that renders a severity
  lib/
    motion.ts         the complete motion system, typed
    highlight.ts      server-side Shiki → CSS-variable tokens
    shiki-theme.ts    custom TextMate theme, nine colours
    run-stream.ts     SSE-shaped run event stream
    shortcuts.ts      the keymap, single source of truth
    types.ts          the domain model
  data/               realistic fixtures
```

---

## Desktop app (Windows)

The Electron desktop app is currently a **demo build**. It opens directly to
the review workspace, skips sign-in, and uses the sample data in `src/data/`.
It does not require a user ID or password, connect to the backend, or analyse
the files on your PC.

To install a built app, run
`my-app-desktop/release/CodeMentor Setup 1.0.0.exe` and follow the installer.
The setup wizard can create desktop and Start menu shortcuts. Launch
**CodeMentor** from either shortcut. If an older build is installed, uninstall
it before installing the updated one. The installer is not code-signed, so
Windows may show an unknown-publisher warning.

To build the Windows installer from source, install Node.js, then run
`npm install` from the repository root and `npm install` from `my-app-desktop`.
From `my-app-desktop`, run `npm run dist`. The installer is written to
`my-app-desktop/release/`. See the [desktop guide](my-app-desktop/README.md)
for detailed instructions and troubleshooting.

---

## Wiring a real backend

Three seams, each isolated to one file:

1. **Run events** — `src/lib/run-stream.ts` exports `subscribeToRun(onEvent)`.
   Replace the scripted timers with an `EventSource` against
   `/api/runs/:id/events`; the `stage` / `finding` / `log` / `done` payload
   shapes are already the contract.
2. **Findings** — `src/data/findings.ts` conforms to the `Finding` interface in
   `src/lib/types.ts`. Swap the array for a fetch.
3. **Highlighting** — `tokenizeCode()` in `src/lib/highlight.ts` already runs
   server-side; point it at real file contents.

SSE rather than WebSockets because run progress is strictly one-directional —
the client never sends anything back except a cancel, which is a plain `DELETE`.

---

## Mock data

Designed against the hard case, not three tidy rows: a **4,218-line file**, a
**428-character minified line**, a **12-segment vendor path**, a **148-character
finding title**, and a suggested fix whose **tests fail**.
