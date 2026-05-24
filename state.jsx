// Storage + utility hooks
const STORAGE_KEY = "instructional-reflection.v2";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // migrate from v1
      const v1 = localStorage.getItem("instructional-reflection.v1");
      return v1 ? JSON.parse(v1) : null;
    }
    return JSON.parse(raw);
  } catch (e) { return null; }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function termKey(term) { return term.replace(/\s+/g, "-").toLowerCase(); }
function academicYear(term) {
  const m = term.match(/(\d{4})/);
  if (!m) return term;
  const yr = parseInt(m[1]);
  return /fall/i.test(term) ? `${yr}–${yr+1}` : `${yr-1}–${yr}`;
}

function defaultState() {
  return {
    term: "Spring 2026",
    courses: SAMPLE_COURSES.map(c => ({
      ...c,
      docName: `${c.code} — Spring 2026 reflection`,
      answers: { worked: "", broke: "", surprised: "", question: "", decision: "" },
      lenses:  { worked: [], broke: [], surprised: [], question: [], decision: [] },
      evidence:{ worked: "", broke: "", surprised: "", question: "", decision: "" },
      dataReview: {
        looked: { submissions: false, scores: false, engagement: false },
        notes: "",
        completedAt: null,
        acknowledgedCaveats: false,
      },
      tried:   [],
      artifacts: [],
      study: {
        enabled: false,
        question: "",
        design: "",
        irb: "",
        consent: "",
        outputVenue: "",
        midtermCheckin: "",
        claim: "",
        claimEvidence: "",
        falsifier: "",
        generalizability: "",
      },
      startedAt: null,
      completedAt: null,
      timeSpent: 0,
    })),
    feedbackMemos: {},
    philosophyAddenda: {},
    retrospectives: {},
    activeCourseId: null,
    activeTab: "reflection",
    view: "cover",
    activePromptIdx: 0,
  };
}

function useStickyState(defaults) {
  const [state, setState] = React.useState(() => {
    const loaded = loadState();
    if (loaded && loaded.courses) {
      loaded.courses = loaded.courses.map(c => ({
        ...c,
        answers:  { worked:"", broke:"", surprised:"", question:"", decision:"", ...(c.answers||{}) },
        lenses:   { worked:[], broke:[], surprised:[], question:[], decision:[], ...(c.lenses||{}) },
        evidence: { worked:"", broke:"", surprised:"", question:"", decision:"", ...(c.evidence||{}) },
        dataReview: c.dataReview || {
          looked: { submissions: false, scores: false, engagement: false },
          notes: "",
          completedAt: null,
          acknowledgedCaveats: false,
        },
        tried:    c.tried || [],
        artifacts: c.artifacts || [],
        study: c.study || {
          enabled: false,
          question: "",
          design: "",
          irb: "",
          consent: "",
          outputVenue: "",
          midtermCheckin: "",
          claim: "",
          claimEvidence: "",
          falsifier: "",
          generalizability: "",
        },
      }));
      loaded.feedbackMemos = loaded.feedbackMemos || {};
      loaded.philosophyAddenda = loaded.philosophyAddenda || {};
      loaded.retrospectives = loaded.retrospectives || {};
      loaded.activeTab = loaded.activeTab || "reflection";
      return loaded;
    }
    return defaults();
  });
  React.useEffect(() => { saveState(state); }, [state]);
  return [state, setState];
}

function useSaveIndicator(deps) {
  const [status, setStatus] = React.useState("saved"); // saved | saving
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    setStatus("saving");
    const t = setTimeout(() => setStatus("saved"), 600);
    return () => clearTimeout(t);
  }, deps);
  return status;
}

function wordCount(s) {
  if (!s) return 0;
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function findHedges(text) {
  if (!text) return [];
  const hits = [];
  for (const p of HEDGE_PATTERNS) {
    const matches = text.match(p.re);
    if (matches) {
      hits.push({ phrase: matches[0], why: p.why });
    }
  }
  // dedupe by why
  const seen = new Set();
  return hits.filter(h => {
    if (seen.has(h.why)) return false;
    seen.add(h.why);
    return true;
  });
}

function highlightHedges(text) {
  if (!text) return text;
  let parts = [text];
  for (const p of HEDGE_PATTERNS) {
    const next = [];
    for (const part of parts) {
      if (typeof part !== "string") { next.push(part); continue; }
      let last = 0;
      let m;
      const re = new RegExp(p.re.source, "gi");
      while ((m = re.exec(part)) !== null) {
        if (m.index > last) next.push(part.slice(last, m.index));
        next.push(<span key={`${p.re.source}-${m.index}`} className="hedge">{m[0]}</span>);
        last = m.index + m[0].length;
      }
      if (last < part.length) next.push(part.slice(last));
    }
    parts = next;
  }
  return parts;
}

function fmtTime(ms) {
  const s = Math.floor(ms / 1000);
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

// Shorthand classes utility
function cx(...xs) { return xs.filter(Boolean).join(" "); }

Object.assign(window, {
  loadState, saveState, defaultState, useStickyState, useSaveIndicator,
  wordCount, findHedges, highlightHedges, fmtTime, cx,
  termKey, academicYear,
  STORAGE_KEY,
});
