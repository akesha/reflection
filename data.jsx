// Reflection prompts + concreteness lexicon + sample data
//
// The five qualities of strong faculty reflection (Schön, Brookfield, Korthagen)
// are wired into the workspace as:
//   - specific      → concreteness check (HEDGE_PATTERNS) + examples per prompt
//   - multi-lens    → lens chips per prompt (LENSES)
//   - evidence      → evidence note slot per prompt
//   - asks why      → "why" follow-up nudge after each answer
//   - decision      → the 5th prompt (closes the Korthagen loop)

const PROMPTS = [
  {
    id: "worked",
    short: "What worked",
    title: "What worked, in concrete terms.",
    instruction: "Name an assignment, a lab, a code review, a design critique, a search-strategy session, a dataset — a structural choice that produced student work or student questions you were glad to encounter. The unit of reflection is the incident, not the semester.",
    placeholder: "The lab, the studio, the problem set, the search log, the moment — and why it produced the work it did…",
    examples: {
      bad: "Lab sections went well this semester. Students seemed engaged with the material.",
      good: "The week-7 \"reverse the requirements\" exercise in ENGR 110 — students were given three working prototypes from last year's cohort and had to write the original design brief that produced each. The studio crit afterward was the first time anyone asked me whether the brief itself was the artifact we should be grading.",
    },
    whyHint: "Which design choice in the assignment produced that response?",
    floor: 30,
    ceil: 220,
  },
  {
    id: "broke",
    short: "What broke",
    title: "What broke, in concrete terms.",
    instruction: "Name where students struggled in ways you did not predict. Where AI use changed what your assignments were measuring. Where pacing missed, where the autograder rewarded the wrong thing, where the lit-search assignment turned into a copy-paste of the first three results.",
    placeholder: "The thing you would not have predicted in week one. The assignment that stopped measuring what you thought it measured…",
    examples: {
      bad: "The ML midterm project didn't land. Students seemed checked out by the end.",
      good: "DATA 220 final project — the open-ended 'pick your own dataset' track. Twelve of forty-two teams ended up with target-leakage in their features and the cross-validation scores didn't catch it; one team's 0.97 F1 was almost entirely explained by a column that encoded the label. The constraint was too loose: there was no checkpoint where someone other than the team had to read the feature list.",
    },
    whyHint: "What assumption about your students or your assessment did this surface?",
    floor: 30,
    ceil: 220,
  },
  {
    id: "surprised",
    short: "What surprised you",
    title: "What surprised you.",
    instruction: "The data point you did not expect. The student question that has been sitting with you. A moment you cannot account for and want to come back to.",
    placeholder: "The thing you didn't have a slot in your model for…",
    examples: {
      bad: "Some students surprised me. The class had a different energy than I expected.",
      good: "Three LIS 510 students who had been quiet through the Boolean and faceted-search units started asking the sharpest questions in the last two weeks — specifically about how a relevance-judged evaluation set is supposed to hold up when the queries themselves are LLM-rewritten. I don't know yet what changed for them, but the questions arrived at the same time.",
    },
    whyHint: "What does this contradict in your prior model of how the course works?",
    floor: 20,
    ceil: 180,
  },
  {
    id: "question",
    short: "One question",
    title: "One question this term left you with.",
    instruction: "Not a list of ten. One. The question you would still be carrying at the end of August whether you wrote it down or not.",
    placeholder: "One sentence. Ends with a question mark.",
    examples: {
      bad: "How can I make the course better next year? What should I do about Copilot?",
      good: "If the LLM writes the boilerplate and the autograder grades the output, what is PSET 1 in CS 187 actually measuring when half the class hands me back a syntactically perfect solution they cannot debug under pressure?",
    },
    whyHint: "Why this question and not the obvious one?",
    floor: 8,
    ceil: 60,
  },
  {
    id: "decision",
    short: "One decision",
    title: "One decision for next year.",
    instruction: "Reflection that does not produce a change in next year's plan is journaling. Name one thing you'll do differently — specific enough that you could explain it to a colleague before September.",
    placeholder: "Concrete enough that future-you reads it in July and knows exactly what to change…",
    examples: {
      bad: "Rework the final project. Be clearer about LLM policies in the syllabus.",
      good: "Replace INFO 340's open-ended final with three constrained briefs (a triage interface, a discovery surface, an admin tool) — teams pick one and must defend the constraint to a non-team reviewer at the midpoint. Rubric grows a row for 'can argue against your own design choice' so the framing question is graded, not just the artifact.",
    },
    whyHint: "What would have to be true in week one for this change to actually take?",
    floor: 20,
    ceil: 200,
  },
];

// The four lenses (Brookfield) — each carries a richer hint and a concrete example
// to help faculty recognize when they've actually drawn on that lens vs. when
// they've only thought from their own perspective.
const LENSES = [
  {
    id: "self",
    label: "Your own",
    short: "What you noticed in the room, the lab, or the repo",
    hint: "Direct observation as the instructor — what you saw in lab, in studio crits, at the reference desk side-by-side, or in office hours; which questions repeated; where you intervened in a code review or a design review; what you decided to leave alone. The default lens, and the one most reflection runs on alone.",
    example: "I noticed in week 6 that ENGR 110 students stopped asking questions during lecture and started waiting until studio crit — and the questions in studio were noticeably more concrete."
  },
  {
    id: "students",
    label: "Students'",
    short: "Surveys, autograder logs, search histories, commit messages, crits",
    hint: "How the term looked from where they were sitting. Specific sources for our fields: end-of-term evaluations, mid-semester surveys, autograder failure traces, commit-message patterns, notebook revision histories, search-log audits in IR/library science classes, design-crit transcripts, what they posted on Slack/Piazza/Ed.",
    example: "Three of seven mid-semester surveys in DATA 220 flagged the final project as 'impossible to debug without a teammate who can read sklearn source' — and two used the word 'performative' about our notebook-citation policy."
  },
  {
    id: "colleague",
    label: "A colleague's",
    short: "What another instructor, TA, or librarian saw or said",
    hint: "An outside read on your course. A peer observation, a hallway conversation about how the same cohort is showing up in their class, a TA's debrief, an embedded librarian's read on how students approached the literature search, a teaching mentor's question that stuck. Even one data point from outside your head counts.",
    example: "M. teaches the data structures prereq and mentioned her students arrive treating the autograder as the rubric; that reframed why my CS 187 week-2 'explain-your-code' framing kept missing."
  },
  {
    id: "lit",
    label: "Literature",
    short: "CSEd, engineering ed, learning sciences, ACRL frames",
    hint: "A concept or finding from teaching scholarship that names what you saw. CSEd, engineering education, data-science pedagogy, the ACRL Framework for Information Literacy, learning sciences, threshold-concepts work. Doesn't need to be a citation — even 'this looks like a notional-machine misconception' or 'this is the threshold-concept moment Meyer & Land describe' or 'this is exactly the Authority Is Constructed frame' gives you a concept the moment didn't have on its own.",
    example: "Brookfield's lens framework is itself why I'm even noticing that I only ever thought about this term's INFO 340 final from my own view."
  },
];

// Hedge / vague phrases that signal mood-not-signal
const HEDGE_PATTERNS = [
  { re: /\bdidn'?t (really )?land\b/gi, why: "“didn't land” — name what specifically fell short." },
  { re: /\bfelt off\b/gi, why: "“felt off” — describe the moment, not the feeling." },
  { re: /\bseemed (engaged|disengaged|checked out|fine|off|distracted|interested|lost|confused)\b/gi, why: "“seemed ___” — describe what they did, not what they seemed." },
  { re: /\bwent (well|poorly|fine|great|okay)\b/gi, why: "“went ___” — what specifically happened?" },
  { re: /\bkind of\b/gi, why: "“kind of” — pick a side. Did it or didn't it?" },
  { re: /\bsort of\b/gi, why: "“sort of” — pick a side." },
  { re: /\boverall\b/gi, why: "“overall” — name the assignment, not the average." },
  { re: /\bin general\b/gi, why: "“in general” — be specific about a moment." },
  { re: /\b(students|the class|they) (were|are|seem|seemed) (good|bad|great|fine|strong|weak|engaged|disengaged|tough|hard|easy|sharp)\b/gi, why: "Vague summary of students — name a specific student question, lab, or commit." },
  { re: /\bnot sure (what|why|how)\b/gi, why: "“not sure” — write what you do remember; come back to the rest." },
  { re: /\ba lot of\b/gi, why: "“a lot of” — quantify, even loosely (\"more than half\", \"three students\", \"most submissions\")." },
  { re: /\bhard semester\b/gi, why: "“hard semester” — what made this one different from the last?" },
  { re: /\bgood semester\b/gi, why: "“good semester” — name one moment that earned the word." },
  { re: /\bvibe\b/gi, why: "“vibe” — describe the room, not its mood." },
  { re: /\benergy was (low|high|off|weird)\b/gi, why: "“energy was ___” — describe what students did." },
  { re: /\bthe code (was|wasn'?t) (good|bad|clean|messy)\b/gi, why: "“the code was ___” — point to a specific function, PR, or test." },
];

// The five qualities — used in the artifact view to score each prompt
const QUALITIES = [
  { id: "specific",  label: "Specific",       sub: "Names an incident, not a semester" },
  { id: "lenses",    label: "Multi-lens",     sub: "Draws on more than your own view" },
  { id: "evidence",  label: "Evidence-grounded", sub: "References actual artifacts" },
  { id: "why",       label: "Asks why",       sub: "Moves past description to design" },
  { id: "decision",  label: "Closes the loop", sub: "Ends in a change you'd act on" },
];

// Sample courses to seed first-time use — engineering, CS, data science,
// informatics, and library science.
const SAMPLE_COURSES = [
  { id: "c1", code: "CS 187",   name: "Data Structures & Algorithms",          section: "01", enrollment: 96 },
  { id: "c2", code: "DATA 220", name: "Applied Machine Learning",              section: "A",  enrollment: 42 },
  { id: "c3", code: "INFO 340", name: "Human-Centered Information Systems",    section: "—",  enrollment: 28 },
  { id: "c4", code: "LIS 510",  name: "Information Retrieval & Search",        section: "01", enrollment: 22 },
  { id: "c5", code: "ENGR 110", name: "Intro to Engineering Design",           section: "B",  enrollment: 64 },
];

// ─────────────────────────────────────────────────────────────────────────────
// SoTL — Scholarship of Teaching & Learning extensions
// ─────────────────────────────────────────────────────────────────────────────
//
// Reflection captures private signal. SoTL turns that signal into a public,
// methodologically defensible claim about student learning. The minimum loop:
//   pre-term protocol → evidence plan → mid-term checkpoint → claim → output.
//
// Activated per-course by toggling course.study.enabled = true.

const STUDY_DESIGN_TYPES = [
  { id: "descriptive",         label: "Descriptive",                 hint: "Characterizing what's happening — patterns in submissions, errors, search logs, design choices. No causal claim." },
  { id: "quasi-experimental",  label: "Quasi-experimental",          hint: "Comparing sections, cohorts, or terms with an intervention but no random assignment. Watch for confounds." },
  { id: "design-based",        label: "Design-based research",       hint: "Iterative cycles of designing, deploying, and refining a teaching intervention with theoretical claims about why it works." },
  { id: "phenomenographic",    label: "Phenomenographic",            hint: "Mapping the qualitatively different ways students experience or understand a concept. Interviews and conceptual artifacts." },
  { id: "action",              label: "Classroom action research",   hint: "You are the researcher of your own practice. Cycles of plan → act → observe → reflect, documented." },
];

const IRB_STATUSES = [
  { id: "not-human-subjects", label: "Not human subjects research", hint: "Pure curriculum or pedagogy reflection without identifiable student data." },
  { id: "exempt",             label: "Exempt",                       hint: "Determined exempt by your IRB — typically educational settings, anonymous data." },
  { id: "expedited",          label: "Expedited",                    hint: "Minimal-risk study reviewed by an IRB chair or designee." },
  { id: "full",               label: "Full review",                  hint: "Convened-board review for higher-risk or vulnerable-population work." },
  { id: "pending",            label: "Pending",                      hint: "Submitted, not yet determined. Don't collect identifiable data until you have a determination." },
];

const CONSENT_APPROACHES = [
  { id: "opt-in",  label: "Opt-in consent",  hint: "Students actively choose to have their work included; non-consenting students' data excluded from analysis." },
  { id: "opt-out", label: "Opt-out consent", hint: "Students notified; their data is included unless they opt out. Acceptable for some exempt studies — confirm with your IRB." },
  { id: "waiver",  label: "Waiver",          hint: "IRB-granted waiver of consent — typically for de-identified educational records analysis." },
  { id: "na",      label: "Not applicable",  hint: "No identifiable student data being analyzed (e.g. only your own teaching materials and reflections)." },
];

// The sixth prompt — only appears when course.study.enabled.
// Replaces the question/decision feel with a defensible-claim feel.
const CLAIM_PROMPT = {
  id: "claim",
  short: "The claim",
  title: "What can you now claim, defensibly, about student learning in this course?",
  instruction: "Reflection ends in a decision. Scholarship ends in a claim — a sentence about student learning that you could defend to a colleague who reads your evidence with a skeptical eye. Name what the evidence supports, what it does not, and what would falsify it.",
  whyHint: "Where does your evidence stop, and what claim would you have to retract if you ran this again?",
  floor: 60,
  ceil: 280,
};

// Tighter hedge patterns that fire only inside the claim prompt.
// These would be too aggressive for the regular reflection prompts
// (where "students seemed to learn" might be honest signal), but for a
// scholarship claim, "seemed" is a tell that the evidence isn't there yet.
const CLAIM_HEDGES = [
  { re: /\bstudents (seemed|appeared) to (learn|understand|grasp|get|pick up)\b/gi, why: "“seemed to learn” — what artifact shows the learning? A claim needs an evidence anchor." },
  { re: /\b(probably|likely|maybe|perhaps) (learned|understood|improved|got)\b/gi, why: "Hedged learning verbs in a claim — be specific about what your evidence does and doesn't support." },
  { re: /\bI think (students|they) (learned|understood|got)\b/gi, why: "“I think” isn't a claim. State the claim, then qualify it with what evidence supports it." },
  { re: /\bin my experience\b/gi, why: "“In my experience” is the reflection lens, not the scholarship lens. Anchor the claim to this term's evidence." },
  { re: /\bclearly (showed|demonstrated|indicates?)\b/gi, why: "“clearly showed” — name the artifact and the comparison that earned the word." },
];

// SoTL-specific quality bars, layered on top of the existing five reflection
// qualities when course.study.enabled. Rendered in the artifact view.
const SOTL_QUALITIES = [
  { id: "generalizability", label: "Generalizability", sub: "Names where the claim travels and where it doesn't" },
  { id: "rigor",            label: "Rigor",            sub: "Method named; evidence supports the claim" },
  { id: "disseminable",     label: "Disseminable",     sub: "Could a colleague critique it without you in the room?" },
  { id: "ethical",          label: "Ethical",          sub: "IRB and consent posture documented" },
];
