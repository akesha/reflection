# Handoff: Instructional Reflection

A faculty-facing reflection instrument for the end of an academic term, with annual and per-cycle artifacts that accumulate into a promotion-and-tenure record. Designed for instructors in **engineering, computer science, data science, informatics, and library science** — examples and discipline-specific framing live throughout the prompt copy.

The tool also contains an optional **SoTL (Scholarship of Teaching & Learning) layer** — a per-course toggle that adds a methodological scaffold (guiding question · study design · IRB posture · mid-term falsifier · end-of-term claim with evidence) so an instructor can turn one or two of their courses each year into defensible scholarship.

---

## About the design files

The files in `design_files/` are **design references created in HTML + React (loaded via Babel-in-browser)**. They are prototypes showing intended look, copy, and behavior — **not production code to ship as-is**.

The implementation task is to recreate these designs in the target codebase's existing environment (React, Vue, SwiftUI, native, etc.) using its established patterns, design tokens, and libraries. If no environment exists yet, choose the most appropriate framework and implement there.

The HTML prototype is fully working — open `design_files/Instructional Reflection.html` in any modern browser to interact with the real flow. State persists to `localStorage` under `instructional-reflection.v2`.

## Fidelity

**High-fidelity.** Final colors, typography, spacing, copy, and interaction behavior. Recreate pixel-close using the codebase's existing design system, but the warm-academic visual character (cream paper, ink colors, serif body, sans chrome, paper grain) is intentional and should carry over.

---

## Information architecture

```
Cover                                        — manifesto + protocol summary
  ↓
Shelf                                        — term picker, courses, practice rail
  ├── Workspace (per course, tabbed)
  │     ├── Reflection           — Section 0 + 5 prompts
  │     ├── What I tried         — log of changes attempted this term
  │     ├── Artifact archive     — student-work artifacts kept for later
  │     └── Study (SoTL)         — scholarship layer; off by default
  │           ↓ on close-out
  │     Artifact                 — read-only July document
  │
  ├── Compare                    — side-by-side of two courses
  └── Practice rail
        ├── Memo                 — annual response-to-feedback memo
        ├── Philosophy           — annual philosophy addendum
        ├── Retro                — per-cycle retrospective ritual
        └── Trajectory           — across-terms visualization
```

The reflection itself is a **6-step protocol** (1 data review + 5 prompts):

```
Section 0 · Canvas data review (pre-write, disconfirms memory)
  ↓
Prompt 1 · What worked, in concrete terms
Prompt 2 · What broke, in concrete terms
Prompt 3 · What surprised you
Prompt 4 · One question this term left you with
Prompt 5 · One decision for next year     ← closes the Korthagen loop
```

Each prompt has an instruction, useful-vs-useless examples, a textarea with concreteness check (hedge-phrase highlighting), an optional AI second-read, Brookfield lens chips (your own / students' / colleague's / literature), an evidence slot, and a why-follow-up nudge. Quality scoring across the five qualities (specific · multi-lens · evidence-grounded · asks why · closes the loop) renders in the artifact view.

---

## Design tokens

**Colors** (paper-stock palette — warm academic):

```css
--paper:      #f5efe4;  /* base page */
--paper-2:    #ebe3d3;  /* cards, sidebar */
--paper-edge: #ddd2bd;  /* hover */
--ink:        #1f1b16;  /* body text */
--ink-2:      #3d362d;  /* secondary text */
--ink-3:      #6b5f50;  /* meta */
--ink-4:      #9b8e7c;  /* subtle */
--rule:       #d4c8b1;  /* dividers */
--rule-soft:  #e3d9c4;  /* hairline dividers */
--accent:     #7a3a1f;  /* iron-oxide red — emphasis */
--accent-2:   #4d5d3a;  /* moss green — completion */
--accent-3:   #b88a3e;  /* ochre — SoTL accent, retro accent */
--flag:       #a83d2a;  /* concreteness flag */
--flag-bg:    #f3e0d6;  /* flag background */
--good:       #4d5d3a;  /* same as accent-2 */
```

**Typography:**
- Body / titles: **Newsreader** (Google Fonts; opsz 6–72, weights 300/400/500, italic supported)
- Chrome / labels / buttons: **Inter Tight** (weights 400/500/600)
- Numerals / code / step badges: **JetBrains Mono**

**Type rules:**
- Body 15–16px / 1.6 with `text-wrap: pretty`
- Display headings 32–56px Newsreader 400, -0.01em tracking, italic via `<em>` for accent
- Eyebrows 11px Inter Tight 500, 0.14em tracking, uppercase
- Mono only in step badges and counters

**Shadow:** `0 1px 0 rgba(0,0,0,0.04), 0 18px 40px -24px rgba(60,45,25,0.25)` — used sparingly.
**Spacing:** rough multiples of 6 (6, 12, 18, 24, 32, 48, 60, 88).
**Paper grain:** body has a fixed dual radial-gradient overlay at 0.6 opacity. Reproduce or substitute.

---

## Screens

### 1 · Cover

Two-column. Left: manifesto headline (`Reflection / is not <em>rumination</em>.`), lede paragraph with a pull-quote inline, primary CTA. Right: a "Protocol" card with corner label, ordered list of the five prompts, and a Canvas-embedding note.

**Critical copy:** preserve verbatim from `views.jsx` Cover component. Italics, em-dashes, sentence pacing are intentional.

### 2 · Shelf

- Header row: "The shelf" eyebrow + H2 "Your courses, this term." on left; editable term picker + "N of M reflected" italic on right.
- Course rows: 2-digit course number, course code/name + section/enrollment meta, mini-pip progress (5 pips, fill moss-green when answered), status pill ("Not started" / "N/5 prompts" / "Loop closed"). Whole row clickable.
- Course meta line includes inline conditional spans: red italic "Section 00 not done" when prompts answered but data review skipped; grey italic "§00 reviewed" when data review completed; moss italic counts for tried/archived/study items.
- "+ Add a course" affordance below the list.
- Shelf actions: ghost button "Open the July artifact" (when ≥1 course done) + link button "Compare side-by-side" (when ≥2).
- **Practice rail** at the bottom: eyebrow + H3 + 2×2 grid of practice cards (memo, philosophy, retro, trajectory). Each card has cadence label, title, italic sub-description, and state ("not yet started" / "drafted" — moss-green left border when filled).

### 3 · Workspace (per-course)

Two-column grid. Left sidebar `.workspace-side` ~280px sticky:
- Crumb back-link to shelf
- Document name (editable input)
- Course code/section/enrollment meta line
- **Checklist**: "The protocol" — 6 numbered items (00 Data review + 5 prompts). Active item ink-colored, completed items checked off. Step 5 styled distinctly to mark loop closure.
- **Five qualities** mini reference list — sticky reminder of what the artifact view scores for
- **Timer**: elapsed time + countdown to suggested 20:00

Right pane top: **course tabs** — Reflection · What I tried · Artifact archive · **Study**. Right-aligned italic counts on each.

**Reflection tab → PromptPage** body:
- Eyebrow with prompt index
- H2 prompt title
- Italic instruction paragraph
- `<details>` "Useful vs. useless" with two example cards
- Textarea editor (paper-2 background)
- Editor footer: word count w/ floor/ceil + "Check this for mood vs. signal" link button
- **Concreteness flags** when hedge phrases detected (after 5 words)
- **AI second-read** result panel when triggered
- **Follow-ups** (revealed at 15+ words):
  - **LensChips** — Brookfield's four lenses, hover-expanding hint card with definition + concrete example
  - **Evidence slot** — collapsible disclosure → input
  - **Why hint** — one-line nudge specific to the prompt
- Prev/next nav with `⌘+↵` keyboard hint

**What I tried tab → TriedLog:** rows with three short fields per attempt (change · why · outcome), prior-term attempts crossed out below.

**Artifact archive tab → ArtifactArchive:** rows with kind selector (rubric, assignment brief, lesson plan, lab manual, etc.), filename, freeform annotation textarea on paper-2 background.

**Study tab → StudyPanel** — see *SoTL Layer* section below.

**Section 0 · Data Review** is rendered inside the Reflection tab when `step === "data"`. Distinct layout: three "what to look for" checkboxes (Assignment submission patterns / Score distributions / Engagement timing), notes textarea, and an "I've reviewed and acknowledge what data is and isn't" caveat checkbox before the user can advance to prompt 1. Reference rail of these three cues persists alongside subsequent prompts so the data stays visible without context-switching.

### 4 · Artifact (July document)

A single, print-ready document version of one course's reflection. Top: stamped header (course code, term, completion date). Body: each prompt rendered as a `<section>` with the question as italic display heading, answer as body prose, lens chips and evidence note inline. **Five-quality scoring panel** at the bottom showing horizontal pips per quality. `@media print` already strips chrome.

### 5 · Compare

Side-by-side read-only of two courses' answers, prompt-by-prompt. Course picker dropdowns at top.

### 6 · Memo / Philosophy / Retro / Trajectory

All share `.practice-pane` chrome: head with eyebrow + H2 + italic lede, then `.memo-fields` stack of labeled textareas (mono badge number, italic hint, paper-2 textarea with left rule).

- **Memo** (annual): 4 fields — what was raised, what you're taking up, what you're not, the reasoning. Reasoning field framed as the credibility-earning piece.
- **Philosophy addendum** (annual): 3 fields — where thinking shifted, where reinforced, what you'd defend more strongly. Prior years stacked below for dossier-week assembly.
- **Retrospective** (per 5-term cycle): 3 fields — stop / commit / improving-without-noticing. Surfaces this term's "decision" answers above as re-reading context.
- **Trajectory**: data view, not entry surface. Header row of term labels; one row per course with reflection completion (pips), changes-attempted count, artifacts-archived count.

---

## SoTL layer (Study tab)

Off by default. When toggled on per course, adds a methodological scaffold around the term's reflection so it can travel as scholarship.

**Header:** eyebrow "Scholarship of teaching & learning" · H2 "Turn this term's reflection into a defensible claim." · lede paragraph framing reflection-ends-in-decision vs. scholarship-ends-in-claim · pill toggle ("Studying this course" / "Not studying this course") on the right.

**Empty state** (when off): a paragraph reminder ("Most terms, most courses, this stays off. Turn it on for the one or two courses each year where you're running an intervention you'd want to defend") plus a five-step preview checklist.

**Active form** (when on), three sections:

1. **Pre-term plan** (5 fields)
   - Guiding question (textarea) — written before week one
   - Study design (select) — Descriptive · Quasi-experimental · Design-based · Phenomenographic · Classroom action research. Selecting one reveals an italic hint about that design.
   - IRB status (select) — Not human subjects · Exempt · Expedited · Full · Pending. Hint pattern same as design.
   - Consent approach (select) — Opt-in · Opt-out · Waiver · N/A. Hint pattern same.
   - Target output (input) — venue this travels to (workshop, paper, panel, brief).

2. **Mid-term checkpoint** (1 field)
   - "What would disconfirm your hypothesis by week 8?" — the most rigorous SoTL move; named in advance so the study can be falsified.

3. **End-of-term claim** (4 fields)
   - The claim itself (textarea) — gets a **stricter hedge readout** that fires only inside the claim. Patterns include "students seemed to learn", "in my experience", "clearly showed". Defined in `data.jsx` as `CLAIM_HEDGES` separate from `HEDGE_PATTERNS`.
   - Evidence the claim rests on (textarea)
   - Where the claim does *not* travel (textarea) — generalizability bounds
   - Falsifier (textarea) — what evidence next term would force a retraction

**Quality readout** at the bottom: four pips that light up as the form fills:
- **Rigor** — design named, claim and evidence both meet length thresholds
- **Ethical** — IRB and consent both selected
- **Disseminable** — output venue named + claim ≥60 chars
- **Generalizability** — bounds and falsifier both written

In a real implementation, replace these length-based heuristics with a proper rubric or LLM-graded scoring.

**Storage:** `course.study = { enabled, question, design, irb, consent, outputVenue, midtermCheckin, claim, claimEvidence, falsifier, generalizability }`.

---

## State management

Single store, persisted to `localStorage` under `instructional-reflection.v2`. Schema (see `state.jsx`):

```ts
{
  view: "cover" | "shelf" | "workspace" | "artifact" | "compare"
      | "memo" | "philosophy" | "retro" | "trajectory",
  term: string,                  // e.g. "Spring 2026"
  activeCourseId: string | null,
  activePromptIdx: number,       // 0..4
  activeTab: "reflection" | "tried" | "artifacts" | "study",
  courses: Course[],
  feedbackMemos: { [academicYear: string]: Memo },
  philosophyAddenda: { [academicYear: string]: Addendum },
  retrospectives: { [termKey: string]: Retro },
}

interface Course {
  id: string;
  code: string;          // e.g. "CS 187"
  name: string;
  section: string;
  enrollment: number;
  docName: string;
  answers:  { worked, broke, surprised, question, decision: string };
  lenses:   { [promptId]: ("self"|"students"|"colleague"|"lit")[] };
  evidence: { [promptId]: string };
  dataReview: {
    looked: { submissions, scores, engagement: boolean },
    notes: string,
    completedAt: number | null,
    acknowledgedCaveats: boolean,
  };
  tried:     TriedItem[];      // { id, term, change, why, outcome }
  artifacts: ArtifactItem[];   // { id, kind, name, note, addedAt }
  study: {                     // SoTL layer — off by default
    enabled: boolean,
    question: string,
    design: string,            // one of STUDY_DESIGN_TYPES.id
    irb: string,               // one of IRB_STATUSES.id
    consent: string,           // one of CONSENT_APPROACHES.id
    outputVenue: string,
    midtermCheckin: string,
    claim: string,
    claimEvidence: string,
    falsifier: string,
    generalizability: string,
  };
  startedAt: number | null;
  completedAt: number | null;
  timeSpent: number;
}
```

`loadState()` migrates v1→v2 by backfilling missing fields including the `study` block.

**Auto-save:** debounced via `useStickyState` (writes ~200ms after the last change). `useSaveIndicator` drives the topbar "saving / saved" pill.

---

## Interactions & behavior

- **Concreteness check** — `HEDGE_PATTERNS` scanned every keystroke after 5 words. Flagged phrases listed in a side-panel with a one-line "why" each. Never blocks.
- **Claim hedge check** — `CLAIM_HEDGES` only inside the SoTL claim textarea. Stricter — phrases acceptable in reflection ("seemed", "in my experience") get flagged in scholarship.
- **AI second read** — calls `window.claude.complete(...)` (Anthropic helper). In a real codebase, route through a server endpoint with the same prompt structure.
- **Lens chips** — clicking toggles selection; hovering reveals hint card with definition + concrete example.
- **Evidence slot** — collapsed by default; click to reveal input.
- **Follow-ups gate** — lens/evidence/why nudges appear after 15 words.
- **Keyboard** — `⌘/Ctrl+↵` advances to next prompt or closes the loop.
- **Twenty-minute timer** — visual only, never gates. Switches messaging from countdown to "past the 20-minute mark, wrap when you're ready."
- **Print** — from the artifact view, `window.print()` hits the `@media print` stylesheet.

---

## Tweaks panel

A floating panel toggles aids on/off:
- Concreteness check
- AI second read
- Word count
- Twenty-minute timer
- Useful-vs-useless examples
- Reset / load samples

Each toggle drives a `data-*` attribute on `<html>` and an inline stylesheet hides the corresponding UI. In production, keep the user-relevant toggles (concreteness, examples) and remove the dev affordances.

---

## Sample / seed data

Five sample courses spanning the disciplines:

| Code | Name | Section | Enrollment |
|---|---|---|---|
| CS 187 | Data Structures & Algorithms | 01 | 96 |
| DATA 220 | Applied Machine Learning | A | 42 |
| INFO 340 | Human-Centered Information Systems | — | 28 |
| LIS 510 | Information Retrieval & Search | 01 | 22 |
| ENGR 110 | Intro to Engineering Design | B | 64 |

Prompt examples reference each in turn (ENGR studio crit · DATA leakage · LIS relevance judgments · CS PSETs · INFO design briefs). Hedge patterns include CS-specific tells like *"the code was good/bad/clean/messy"*. Brookfield literature lens references CSEd, engineering education, ACRL Framework for Information Literacy, learning sciences, threshold concepts.

When implementing, keep these examples as the seed defaults — they're the cue that the tool was built for these faculty, not generic.

---

## Files in this bundle

```
design_files/
├── Instructional Reflection.html   # entry point — open in browser to interact
├── styles.css                      # all styles, design tokens, print rules
├── data.jsx                        # PROMPTS, LENSES, HEDGE_PATTERNS, QUALITIES,
│                                   #   SAMPLE_COURSES, STUDY_DESIGN_TYPES,
│                                   #   IRB_STATUSES, CONSENT_APPROACHES,
│                                   #   CLAIM_PROMPT, CLAIM_HEDGES, SOTL_QUALITIES
├── state.jsx                       # storage, hooks, defaultState, helpers
├── views.jsx                       # TopBar, Cover, Shelf, AddCourseModal
├── workspace.jsx                   # Workspace shell, PromptPage, LensChips
├── datareview.jsx                  # Section 0 — Canvas data review
├── practices.jsx                   # TriedLog, ArtifactArchive, FeedbackMemo,
│                                   #   PhilosophyAddendum, Retrospective, Trajectory
├── sotl.jsx                        # StudyPanel, ClaimHedgeReadout,
│                                   #   StudyQualityReadout
├── artifact.jsx                    # July artifact view + Compare
├── app.jsx                         # top-level App, view routing, Tweaks integration
└── tweaks-panel.jsx                # starter component for the Tweaks panel
```

Open `Instructional Reflection.html` directly in any modern browser. No build step. Saves to localStorage.

---

## Implementation notes

- `window.claude.complete()` is an Anthropic-internal helper available in hosted artifacts. In a real codebase, swap for a server endpoint that calls the Claude API with a similar mood-vs-signal prompt.
- `localStorage` is fine for v1. If multi-device sync becomes a requirement, the schema is small enough to back with any document store keyed on `(user, term)`.
- The Tweaks panel is a designer/dev affordance — keep only user-relevant toggles in production.
- All copy is intentional. Faculty teaching tools fail when they sound like productivity tools; the warm-academic tone is the point. Preserve italics, em-dashes, and the deliberate sentence pacing in the prompt instructions.
- The SoTL layer is genuinely optional — if the audience for the deployment is teaching-focused faculty without a research mandate, hide the Study tab entirely rather than weakening the claim-vs-decision distinction. The reflection works as a complete tool without it.
