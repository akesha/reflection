# Instructional Reflection

> A quiet column on teaching, and a small browser-based instrument that goes with it.

This repository contains:

1. **The blog post** — *Reflection Is Not Rumination.* An essay arguing that most end-of-term faculty "reflection" is actually rumination, and proposing a five-prompt, twenty-minute-per-course protocol as the missing instrument.
2. **The tool** — *Instructional Reflection.* A small browser-based instrument that walks an instructor through the protocol, one course at a time. Saves to `localStorage`; no account, no server, no analytics.
3. **The facilitator guide** — for running faculty-development sessions using the protocol.
4. **A design + implementation handoff** — colors, typography, IA, state schema, and per-screen specs (`HANDOFF.md`).

All files are static HTML/CSS/JSX, transpiled in-browser by Babel. **No build step.** Open any `.html` file directly in a modern browser.

---

## Files

```
.
├── index.html                          # The blog post (entry point — GitHub Pages serves this)
├── Reflection Is Not Rumination.html   # Same as index.html, original filename
├── Instructional Reflection.html       # The tool (linked from the blog post CTA)
├── Facilitator Guide.html              # The facilitator guide
├── styles.css                          # All tool styles + design tokens
│
├── app.jsx                             # Top-level routing
├── views.jsx                           # Cover, Shelf, TopBar, AddCourseModal
├── workspace.jsx                       # Per-course workspace + PromptPage + LensChips
├── datareview.jsx                      # Section 0 — Canvas data review
├── practices.jsx                       # Tried log, Artifact archive, Memo,
│                                       #   Philosophy addendum, Retro, Trajectory
├── sotl.jsx                            # Scholarship-of-Teaching-and-Learning layer
├── artifact.jsx                        # July artifact view + Compare
├── state.jsx                           # localStorage, hooks, default state, migrations
├── data.jsx                            # Prompts, lenses, hedge patterns, samples
├── tweaks-panel.jsx                    # Floating Tweaks panel (designer affordance)
│
├── HANDOFF.md                          # Design system + per-screen spec for implementers
├── LICENSE                             # MIT
└── .gitignore
```

---

## Running locally

No install. No build.

```bash
# clone
git clone <repo-url>
cd instructional-reflection

# serve (any static server works — pick one)
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000/`.

You can also just **double-click `index.html`**. The blog post will open from `file://`. The tool's React app needs to be served over `http://` because Babel-in-browser loads its `.jsx` files via `fetch()`.

---

## GitHub Pages

This repo is structured to serve directly from GitHub Pages. After pushing:

1. Settings → Pages
2. Source: **Deploy from a branch**
3. Branch: `main` · folder: `/ (root)`
4. Save.

Pages will serve `index.html` (the blog post) at the repo's URL. The tool is one click away via the in-post CTA.

---

## What's intentional

A few decisions worth preserving when you adapt this:

- **Warm-academic visual character.** Cream paper, ink-black body, serif (Newsreader), sans for chrome (Inter Tight), mono for step counters (JetBrains Mono). Faculty tools that look like productivity tools fail. The paper grain, italics, em-dashes, and deliberate sentence pacing are part of the argument.
- **One document per course, not per term.** The unit of pedagogical thinking is the course.
- **Five prompts, in this order.** *What worked · What broke · What surprised you · One question · One decision.* Each one is designed to be unanswerable in mood-language.
- **A `Section 0` data-review gate.** Faculty pre-write their reflection from gradebook artifacts before any prose. Disconfirms the May-fog version of the term.
- **No analytics, no account, no server.** Auto-saves to `localStorage` under `instructional-reflection.v2`. If multi-device sync is needed later, the schema is small enough to back with any document store keyed on `(user, term)`.
- **An optional SoTL layer.** Off by default. For the one or two courses a year where an instructor is running an intervention they'd want to defend as scholarship, the same protocol can be wrapped in a methodological scaffold (guiding question, IRB posture, falsifier named in advance, claim with evidence). Most courses, most terms, this stays off.

---

## What's stubbed

These are obvious places to swap for production-grade equivalents in a real codebase:

- **`window.claude.complete()`** — the AI second-read calls a host-provided Anthropic helper. In a real deployment, route through a server endpoint with the same mood-vs-signal prompt.
- **`localStorage`** — fine for v1. Schema in `state.jsx` is small enough to back with any document store keyed on `(user, term)` if multi-device sync becomes a requirement.
- **Quality scoring (five qualities, SoTL rigor)** — currently length-and-heuristic-based. Replace with a proper rubric or LLM-graded scoring.
- **Tweaks panel** — designer/dev affordance. In production, keep the user-relevant toggles (concreteness check, examples) and remove the rest.

---

## Implementation notes

See `HANDOFF.md` for the full design system, IA, state schema, and per-screen specs.

This is **high-fidelity design reference** — final colors, typography, spacing, copy, and interaction behavior. The HTML prototype is fully working, but it's intended as a reference for re-implementation in whatever framework the production codebase uses (React, Vue, SwiftUI, native). Recreate pixel-close using your existing design system, but the warm-academic visual character is intentional and should carry over.

---

## Credits

With debts to **Donald Schön** (*The Reflective Practitioner*), **Stephen Brookfield** (*Becoming a Critically Reflective Teacher*), and **Fred Korthagen** on the ALACT cycle — and to every TA who has ever told the author, gently, that the assignment was measuring the wrong thing.

## License

MIT — see `LICENSE`.
