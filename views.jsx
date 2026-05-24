// Top-level views: Cover, Shelf, Artifact, Compare
function TopBar({ saveStatus, onHome, view, courseName }) {
  return (
    <div className="topbar">
      <div className="mark" onClick={onHome} style={{cursor:"pointer"}}>
        <span className="glyph">R</span>
        <span>Instructional Reflection</span>
      </div>
      <div className="meta">
        {view === "workspace" && courseName && (
          <span style={{fontFamily:"var(--serif)", fontStyle:"italic", color:"var(--ink-2)"}}>{courseName}</span>
        )}
        <span className={`save-indicator ${saveStatus}`}>
          <span className="dot"></span>
          {saveStatus === "saving" ? "saving…" : "saved"}
        </span>
      </div>
    </div>
  );
}

function Cover({ onBegin, courseCount }) {
  return (
    <div className="shell view-transition">
      <div className="cover">
        <div>
          <span className="stamp">End of term · 20 min · per course</span>
          <h1>Reflection<br/>is not <em>rumination</em>.</h1>
          <p className="sub">A protocol for end-of-term instrumentation</p>
          <p className="preface">
            The semester you just taught is data-rich. Hundreds of small observations sitting in your head right now — about pacing, about which assignments produced the work you were glad to read, about where the AI-use question kept tripping over its own feet.
            <span className="pull">Without structured capture, you have no signal from this term. You only have mood.</span>
            This is the missing measurement. Twenty minutes per course, one document, five prompts. Specific incidents, more than one lens, anchored to evidence, asking why, ending in a decision — so the loop actually closes.
          </p>
          <div style={{display:"flex", gap:14, marginTop:32, alignItems:"center"}}>
            <button className="btn" onClick={onBegin}>
              {courseCount > 0 ? "Open the shelf" : "Begin"} <span className="arrow">→</span>
            </button>
            <span style={{fontFamily:"var(--sans)", fontSize:12, color:"var(--ink-3)", letterSpacing:"0.04em"}}>
              {courseCount > 0 ? `${courseCount} course${courseCount===1?"":"s"} on the shelf` : "Saves locally · no account"}
            </span>
          </div>
        </div>

        <div className="cover-side">
          <div className="protocol-card">
            <span className="corner">Protocol</span>
            <h3>The five prompts</h3>
            <ol>
              <li>What worked, in concrete terms.</li>
              <li>What broke, in concrete terms.</li>
              <li>What surprised you.</li>
              <li>One question this term left you with.</li>
              <li>One decision for next year.</li>
            </ol>
            <p style={{
              marginTop: 18, fontFamily:"var(--sans)", fontSize: 11,
              letterSpacing:"0.12em", textTransform:"uppercase",
              color:"var(--ink-3)", borderTop:"1px solid var(--rule)", paddingTop: 14
            }}>
              Save the document. Name it after the course<br/>and the term. Read it in July.
            </p>
          </div>
          <p className="canvas-note">
            Embedding in Canvas? Add this page as an External URL — your reflections are stored on this device, in your browser. Nothing leaves it.
          </p>
        </div>
      </div>

      <p className="footnote">
        After this post in <em>Reflection Is Not Rumination</em>. The tool implements the protocol; the writing is yours. Concreteness checks are nudges, not gates — you can ignore them, and your draft is yours either way.
      </p>
    </div>
  );
}

function Shelf({ state, setState, onOpen, onAddCourse, onArtifact, onCompare, onMemo, onPhilosophy, onRetro, onTrajectory }) {
  const completed = state.courses.filter(c => c.completedAt).length;
  const triedCount = state.courses.reduce((n, c) => n + (c.tried || []).filter(t => t.term === state.term).length, 0);
  const archivedCount = state.courses.reduce((n, c) => n + (c.artifacts || []).length, 0);
  const yr = academicYear(state.term);
  const hasMemo = !!state.feedbackMemos[yr] && Object.values(state.feedbackMemos[yr]).some(v => (v||"").trim());
  const hasPhil = !!state.philosophyAddenda[yr] && Object.values(state.philosophyAddenda[yr]).some(v => (v||"").trim());
  const tk = termKey(state.term);
  const hasRetro = !!state.retrospectives[tk] && Object.values(state.retrospectives[tk]).some(v => (v||"").trim());

  return (
    <div className="shell view-transition">
      <div className="shelf-header">
        <div>
          <p className="eyebrow" style={{marginBottom:8}}>The shelf</p>
          <h2>Your courses, this term.</h2>
        </div>
        <div className="term-meta">
          <input
            value={state.term}
            onChange={e => setState({ ...state, term: e.target.value })}
            style={{
              border:"none", background:"transparent", textAlign:"right",
              fontFamily:"var(--sans)", fontSize:12, letterSpacing:"0.16em",
              textTransform:"uppercase", color:"var(--ink-3)", outline:"none",
              borderBottom:"1px dashed var(--rule)", padding:"4px 0"
            }}
          />
          <div style={{marginTop:6, fontFamily:"var(--serif)", fontStyle:"italic", fontSize:14, textTransform:"none", letterSpacing:0, color:"var(--ink-2)"}}>
            {completed} of {state.courses.length} reflected
          </div>
        </div>
      </div>

      <div>
        {state.courses.map((c, i) => {
          const total = PROMPTS.length;
          const filled = PROMPTS.filter(p => c.answers[p.id]?.trim().length > 0).length;
          const status = filled === 0 ? "Not started" : filled === total ? "Loop closed" : `${filled}/${total} prompts`;
          const cls = filled === total ? "done" : filled > 0 ? "in-progress" : "";
          const myTried = (c.tried||[]).filter(t => t.term === state.term).length;
          const myArtifacts = (c.artifacts||[]).length;
          const dataDone = !!c.dataReview?.completedAt;
          return (
            <div className="course-row" key={c.id} onClick={() => onOpen(c.id)}>
              <span className="num">{String(i+1).padStart(2, "0")}</span>
              <div className="title-block">
                <p className="name">{c.code} — {c.name}</p>
                <div className="meta">
                  Section {c.section} · {c.enrollment} students
                  {filled > 0 && !dataDone && (
                    <span className="data-pending"> · Section 00 not done</span>
                  )}
                  {dataDone && (
                    <span className="data-mini-done"> · §00 reviewed</span>
                  )}
                  {(myTried > 0 || myArtifacts > 0) && (
                    <span className="course-meta-extra">
                      {myTried > 0 && ` · ${myTried} tried`}
                      {myArtifacts > 0 && ` · ${myArtifacts} archived`}
                    </span>
                  )}
                </div>
              </div>
              <div className="progress-mini">
                {PROMPTS.map((_, j) => <span key={j} className={cx("pip", j<filled && "done")}></span>)}
              </div>
              <div className={cx("status", cls)}>{status}</div>
            </div>
          );
        })}
        <div className="add-course-row" onClick={onAddCourse}>
          <span className="plus">+</span>
          <span>Add a course</span>
        </div>
      </div>

      <div className="shelf-actions">
        {completed > 0 && (
          <button className="btn ghost" onClick={onArtifact}>
            Open the July artifact <span className="arrow">→</span>
          </button>
        )}
        {completed >= 2 && (
          <button className="btn link" onClick={onCompare}>Compare side-by-side</button>
        )}
      </div>

      <div className="practice-rail">
        <div className="practice-rail-head">
          <p className="eyebrow">Surrounding practices · for promotion & tenure</p>
          <h3>Five small artifacts a year. Six years of these is a stronger dossier than any single dossier-week effort.</h3>
        </div>
        <div className="practice-grid">
          <button className={cx("practice-card", hasMemo && "filled")} onClick={onMemo}>
            <span className="pc-cadence">Annual · {yr}</span>
            <span className="pc-title">Response-to-feedback memo</span>
            <span className="pc-sub">What was raised. What you're taking up, and what you're not, and why.</span>
            <span className="pc-state">{hasMemo ? "drafted" : "not yet started"}</span>
          </button>
          <button className={cx("practice-card", hasPhil && "filled")} onClick={onPhilosophy}>
            <span className="pc-cadence">Annual · {yr}</span>
            <span className="pc-title">Philosophy addendum</span>
            <span className="pc-sub">Where your thinking shifted, was reinforced, and what you'd defend more strongly now.</span>
            <span className="pc-state">{hasPhil ? "drafted" : "not yet started"}</span>
          </button>
          <button className={cx("practice-card", hasRetro && "filled")} onClick={onRetro}>
            <span className="pc-cadence">Per cycle · 5 terms</span>
            <span className="pc-title">Retrospective ritual</span>
            <span className="pc-sub">Stop. Commit. Improving without you noticing. The accumulation view.</span>
            <span className="pc-state">{hasRetro ? "drafted" : "not yet started"}</span>
          </button>
          <button className="practice-card" onClick={onTrajectory}>
            <span className="pc-cadence">Across terms</span>
            <span className="pc-title">Trajectory</span>
            <span className="pc-sub">{triedCount} change{triedCount===1?"":"s"} attempted · {archivedCount} artifact{archivedCount===1?"":"s"} archived this term.</span>
            <span className="pc-state">view →</span>
          </button>
        </div>
      </div>

      <p className="footnote">
        Saved locally. Each course gets its own document, its own twenty-minute window, and its own version that you can come back to in July when you have to make decisions about fall.
      </p>
    </div>
  );
}

function AddCourseModal({ onSave, onClose, term }) {
  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [section, setSection] = React.useState("01");
  const [enrollment, setEnrollment] = React.useState(24);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Add a course to the shelf</h3>
        <div className="field">
          <label>Course code</label>
          <input value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. CS 187" autoFocus />
        </div>
        <div className="field">
          <label>Course name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Writing in the Age of Generation" />
        </div>
        <div style={{display:"grid", gridTemplateColumns:"1fr 1fr", gap:14}}>
          <div className="field">
            <label>Section</label>
            <input value={section} onChange={e => setSection(e.target.value)} />
          </div>
          <div className="field">
            <label>Enrollment</label>
            <input type="number" value={enrollment} onChange={e => setEnrollment(parseInt(e.target.value)||0)} />
          </div>
        </div>
        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={!code || !name} onClick={() => onSave({ code, name, section, enrollment, term })}>
            Add to shelf <span className="arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { TopBar, Cover, Shelf, AddCourseModal });
