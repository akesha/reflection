// Section 0 — Canvas data review
// Pre-reflection step. The user looks at Canvas in another tab; we capture
// what they saw plus the framing about what the data does and does not tell you.

const CANVAS_LOOKS = [
  {
    id: "submissions",
    title: "Assignment submission patterns",
    hint: "Where did late submissions cluster? Which assignments had the most missing work? Any week where the pattern broke from the rest of the term?",
    placeholder: "e.g. Late cluster on PSET 4 — 18/96 students. Lab 7 missing from the same six across the term.",
  },
  {
    id: "scores",
    title: "Score distributions on the highest-stakes assessments",
    hint: "Two or three assessments only — the ones that mattered. Where did students bunch? Where did they split? Which rubric rows were doing the work?",
    placeholder: "e.g. Midterm bimodal — most clustered 82–88, eleven submissions in the 60s. Final-project rubric row \"can defend their code\" averaged lowest.",
  },
  {
    id: "engagement",
    title: "Week-over-week engagement curve",
    hint: "Where did the curve fall off? Where did it bounce back? Did the drop track an assignment, a topic, a date on the calendar?",
    placeholder: "e.g. Sharp dip weeks 6–7, recovered by week 9. The dip lined up with the recursion unit — coincidence or not, worth noting.",
  },
];

function DataReview({ course, onChange, onContinue }) {
  const dr = course.dataReview;
  const setLooked = (id, val) =>
    onChange({ ...dr, looked: { ...dr.looked, [id]: val } });
  const setNotes = (notes) => onChange({ ...dr, notes });
  const setAck = (acknowledgedCaveats) => onChange({ ...dr, acknowledgedCaveats });

  const allLooked = CANVAS_LOOKS.every(l => dr.looked[l.id]);
  const ready = allLooked && dr.acknowledgedCaveats;

  const markComplete = () => {
    onChange({ ...dr, completedAt: dr.completedAt || Date.now() });
    onContinue();
  };

  return (
    <div className="data-review fade-in">
      <div className="practice-head">
        <p className="eyebrow">Section 00 · before the reflection · ~5 minutes</p>
        <h2>Pull the Canvas data <em>first</em>.</h2>
        <p className="lede">
          Memory smooths over patterns. The data does not. Five minutes in Canvas now turns the protocol from memory-only into memory-plus-data — so the reflection can be disconfirmed by what was actually there, not rubber-stamped by what you remember.
        </p>
      </div>

      <div className="dr-framing">
        <div className="dr-framing-card">
          <p className="dr-eyebrow">What this data is</p>
          <p>Activity. Submissions. Scores in the gradebook. Three specific looks below. They surface things memory smooths over: late submission clusters, score distributions, mid-term engagement dips.</p>
        </div>
        <div className="dr-framing-card cant">
          <p className="dr-eyebrow">What this data is <em>not</em></p>
          <p>Learning. Canvas measures activity, not understanding. The student doing the reading on paper, working in a study group outside the LMS, or routing around the platform with accommodations looks "absent" here while doing fine in the course.</p>
          <ul className="dr-cant-list">
            <li>High activity ≠ engaged learning.</li>
            <li>Low activity ≠ disengagement.</li>
            <li>Heavy LMS use is itself a demographic.</li>
          </ul>
        </div>
      </div>

      <div className="dr-order-note">
        <span className="dr-order-num">01</span>
        <p>
          Open Canvas in another tab. Do all three looks <em>before</em> writing anything below. Confirmation bias is fast in this data — done after the reflection, the analytics will read in a mood-shaped way and find what you expected.
        </p>
      </div>

      <div className="dr-looks">
        {CANVAS_LOOKS.map((l, i) => (
          <div className={cx("dr-look", dr.looked[l.id] && "checked")} key={l.id}>
            <label className="dr-look-head">
              <input
                type="checkbox"
                checked={!!dr.looked[l.id]}
                onChange={e => setLooked(l.id, e.target.checked)}
              />
              <span className="dr-look-num">{String(i+1).padStart(2,"0")}</span>
              <span className="dr-look-title">{l.title}</span>
            </label>
            <p className="dr-look-hint">{l.hint}</p>
          </div>
        ))}
      </div>

      <div className="dr-notes">
        <label className="dr-notes-label">Notes — what surprised you, what confirmed, what you want to bring into the reflection</label>
        <p className="dr-notes-hint">
          You'll see these on the right side of every prompt as you write. They're a reference, not a script — the reflection is still yours to compose.
        </p>
        <textarea
          value={dr.notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="One paragraph or a few bullets — whatever fits how you took the data in. Specific over comprehensive."
          rows={6}
        />
      </div>

      <label className="dr-ack">
        <input
          type="checkbox"
          checked={!!dr.acknowledgedCaveats}
          onChange={e => setAck(e.target.checked)}
        />
        <span>
          I read the data as <strong>activity, not learning</strong>. I'll treat what's below as one input, not ground truth.
        </span>
      </label>

      <div className="dr-continue-row">
        <button
          className={cx("btn", !ready && "disabled")}
          onClick={markComplete}
          disabled={!ready}
        >
          Begin the reflection <span className="arrow">→</span>
        </button>
        <button className="btn link" onClick={onContinue}>
          Skip for this term
        </button>
      </div>

      <p className="footnote">
        Canvas analytics are one input. The student in the back row whose questions sharpened in week 12 — the data probably doesn't show that. The protocol does.
      </p>
    </div>
  );
}

// Sidebar reference — shows the user's own data-review notes while they
// write the reflection. Compact, dismissible, never the focus.
function DataReviewReference({ course }) {
  const [open, setOpen] = React.useState(true);
  const dr = course.dataReview;
  const hasContent = (dr?.notes || "").trim().length > 0 || CANVAS_LOOKS.some(l => dr?.looked?.[l.id]);
  if (!hasContent) return null;

  return (
    <div className={cx("dr-reference", open && "open")}>
      <button className="dr-ref-toggle" onClick={() => setOpen(o => !o)}>
        <span className="dr-ref-caret">{open ? "−" : "+"}</span>
        <span>What the data showed</span>
        <span className="dr-ref-meta">Section 00 notes</span>
      </button>
      {open && (
        <div className="dr-ref-body">
          {(dr.notes || "").trim() ? (
            <p className="dr-ref-notes">{dr.notes}</p>
          ) : (
            <p className="dr-ref-empty">You marked the looks complete but didn't capture notes. Open Section 00 to add them.</p>
          )}
          <p className="dr-ref-caveat">
            Activity, not learning — one input, not ground truth.
          </p>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { DataReview, DataReviewReference, CANVAS_LOOKS });
