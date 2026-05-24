// Practice surfaces beyond the anchor reflection:
//   - tried log (per term, per course)
//   - artifact archive (per course)
//   - feedback memo (annual)
//   - philosophy addendum (annual)
//   - retrospective (per term)

function uid() { return "x" + Math.random().toString(36).slice(2, 9); }

// ——— Per-course "What I Tried" log ———
function TriedLog({ course, term, onChange }) {
  const items = course.tried || [];
  const thisTerm = items.filter(i => i.term === term);
  const otherTerms = items.filter(i => i.term !== term);

  const add = () => onChange([...items, { id: uid(), term, change: "", why: "", outcome: "" }]);
  const update = (id, patch) => onChange(items.map(i => i.id === id ? { ...i, ...patch } : i));
  const remove = (id) => onChange(items.filter(i => i.id !== id));

  return (
    <div className="practice-pane fade-in">
      <div className="practice-head">
        <p className="eyebrow">Practice · per term</p>
        <h2>What I tried in <em>{course.code}</em> this term.</h2>
        <p className="lede">
          Three to five lines per term. Distinct from reflection because reflection captures what you noticed; this captures what you intentionally <em>did</em>. Six terms of these is the pedagogical-innovation evidence a P&T dossier wants but rarely gets.
        </p>
      </div>

      <div className="tried-list">
        {thisTerm.length === 0 && (
          <p className="empty-line">No entries yet for {term}.</p>
        )}
        {thisTerm.map((item, i) => (
          <div className="tried-row" key={item.id}>
            <div className="tried-num">{String(i+1).padStart(2,"0")}</div>
            <div className="tried-fields">
              <div className="tf">
                <label>The change you made</label>
                <input
                  value={item.change}
                  onChange={e => update(item.id, { change: e.target.value })}
                  placeholder="e.g. Replaced INFO 340's open final with three constrained briefs and midpoint defense"
                />
              </div>
              <div className="tf">
                <label>Why you made it</label>
                <input
                  value={item.why}
                  onChange={e => update(item.id, { why: e.target.value })}
                  placeholder="e.g. Last term's submissions clustered on the same scaffold"
                />
              </div>
              <div className="tf">
                <label>What happened</label>
                <input
                  value={item.outcome}
                  onChange={e => update(item.id, { outcome: e.target.value })}
                  placeholder="e.g. Three distinct submission patterns; rubric row needed rework"
                />
              </div>
            </div>
            <button className="tried-remove" onClick={() => remove(item.id)} title="Remove">×</button>
          </div>
        ))}
        <button className="btn ghost small" onClick={add} style={{marginTop:14}}>+ Add an entry</button>
      </div>

      {otherTerms.length > 0 && (
        <div className="tried-history">
          <p className="eyebrow" style={{marginTop:36, marginBottom:14}}>Prior terms</p>
          {otherTerms.map(item => (
            <div className="tried-history-row" key={item.id}>
              <div className="th-term">{item.term}</div>
              <div className="th-body">
                <div className="th-change">{item.change || "—"}</div>
                {item.outcome && <div className="th-outcome">→ {item.outcome}</div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ——— Per-course artifact archive ———
const ARTIFACT_KINDS = ["Syllabus", "Assignment", "Rubric", "Student work (anon.)", "Lesson plan", "Other"];

function ArtifactArchive({ course, onChange }) {
  const items = course.artifacts || [];
  const add = () => onChange([...items, { id: uid(), kind: ARTIFACT_KINDS[0], name: "", annotation: "" }]);
  const update = (id, patch) => onChange(items.map(i => i.id === id ? { ...i, ...patch } : i));
  const remove = (id) => onChange(items.filter(i => i.id !== id));

  return (
    <div className="practice-pane fade-in">
      <div className="practice-head">
        <p className="eyebrow">Practice · per course</p>
        <h2>Annotated artifact archive.</h2>
        <p className="lede">
          One entry per teaching artifact: the syllabus, a key assignment, a rubric, anonymized student work where you have permission. One paragraph saying what you were trying for and what changed since the last version. Without the archive, dossier exhibits get reconstructed (and lightly fabricated) the week the dossier is due.
        </p>
      </div>

      <div className="artifact-list">
        {items.length === 0 && (
          <p className="empty-line">No artifacts archived yet.</p>
        )}
        {items.map(item => (
          <div className="artifact-row" key={item.id}>
            <div className="ar-head">
              <select value={item.kind} onChange={e => update(item.id, { kind: e.target.value })}>
                {ARTIFACT_KINDS.map(k => <option key={k}>{k}</option>)}
              </select>
              <input
                className="ar-name"
                value={item.name}
                onChange={e => update(item.id, { name: e.target.value })}
                placeholder="Name or filename — e.g. INFO 340 final brief v3 · LIS 510 search-log rubric · PSET 4 oral-defense rubric"
              />
              <button className="tried-remove" onClick={() => remove(item.id)}>×</button>
            </div>
            <textarea
              className="ar-annotation"
              value={item.annotation}
              onChange={e => update(item.id, { annotation: e.target.value })}
              placeholder="What you were trying for. What changed since the last version. One paragraph."
              rows={3}
            />
          </div>
        ))}
        <button className="btn ghost small" onClick={add} style={{marginTop:14}}>+ Add an artifact</button>
      </div>
    </div>
  );
}

// ——— Annual: Feedback memo ———
function FeedbackMemo({ year, memo, onChange, onClose }) {
  const m = memo || { raised: "", taking: "", leaving: "", why: "" };
  const upd = (k, v) => onChange({ ...m, [k]: v });

  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>
      <div className="practice-pane wide">
        <div className="practice-head">
          <p className="eyebrow">Annual · once a year · ~30 minutes</p>
          <h2>Response-to-feedback memo, <em>{year}</em>.</h2>
          <p className="lede">
            One page. The format is simple. The memo creates explicit evidence that you read, considered, and acted on feedback — the part of teaching trajectory evaluations alone cannot show. It's also defensible if a review committee asks about a dip in any single term's evals.
          </p>
        </div>

        <div className="memo-fields">
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">01</span> What was raised</label>
            <p className="memo-hint">From student evaluations and any peer feedback this year. Specific, even if the source is anonymous.</p>
            <textarea value={m.raised} onChange={e => upd("raised", e.target.value)} rows={5}
              placeholder="e.g. DATA 220 mid-semester surveys flagged the final project as 'impossible to debug without sklearn source.' Peer observation in ENGR 110 noted week-2 framing felt rushed. End-of-term LIS 510 comments split on the LLM-rewritten-query policy." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">02</span> What you are taking seriously</label>
            <p className="memo-hint">What the feedback got right, and what you'll change. Concrete enough that a reader knows whether you did it.</p>
            <textarea value={m.taking} onChange={e => upd("taking", e.target.value)} rows={5}
              placeholder="e.g. INFO 340 final restructured into three constrained briefs with a midpoint defense. The rubric grows a row for 'argues against own design choice'." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">03</span> What you are not taking up — and why</label>
            <p className="memo-hint">The honest version. What you considered, weighed, and chose to leave alone. This is the entry that earns the memo its credibility.</p>
            <textarea value={m.leaving} onChange={e => upd("leaving", e.target.value)} rows={5}
              placeholder="e.g. Several comments asked for shorter readings; I'm keeping the current load. Reading is the labor the course is teaching." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">04</span> The reasoning</label>
            <p className="memo-hint">A paragraph that connects the choices. The committee reads this one closely.</p>
            <textarea value={m.why} onChange={e => upd("why", e.target.value)} rows={5}
              placeholder="e.g. Across the year, the strongest signal is that students do not yet have a frame for prompts as artifacts of their own thinking. The changes above all push toward that frame." />
          </div>
        </div>

        <p className="footnote">Save it, date it, keep it. Six of these makes the dossier write itself.</p>
      </div>
    </div>
  );
}

// ——— Annual: Philosophy addendum ———
function PhilosophyAddendum({ year, addendum, onChange, onClose, allAddenda }) {
  const a = addendum || { shifted: "", reinforced: "", defend: "" };
  const upd = (k, v) => onChange({ ...a, [k]: v });
  const priorYears = Object.keys(allAddenda || {}).filter(y => y !== year).sort().reverse();

  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>
      <div className="practice-pane wide">
        <div className="practice-head">
          <p className="eyebrow">Annual · ten or fifteen minutes</p>
          <h2>Teaching philosophy addendum, <em>{year}</em>.</h2>
          <p className="lede">
            Not a rewrite. Two or three sentences each, capturing where your thinking shifted, where it was reinforced, what you'd defend more strongly now. By the time the dossier statement is due, you have five or six of these to assemble from rather than a blank page and a panic.
          </p>
        </div>

        <div className="memo-fields">
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">①</span> Where my thinking shifted</label>
            <textarea value={a.shifted} onChange={e => upd("shifted", e.target.value)} rows={3}
              placeholder="What you'd say differently than you would have last year. Two or three sentences." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">②</span> Where it was reinforced</label>
            <textarea value={a.reinforced} onChange={e => upd("reinforced", e.target.value)} rows={3}
              placeholder="A position you held that the year confirmed — and what confirmed it." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">③</span> What I'd defend more strongly now</label>
            <textarea value={a.defend} onChange={e => upd("defend", e.target.value)} rows={3}
              placeholder="Something you'd argue for more directly than last year. Why." />
          </div>
        </div>

        {priorYears.length > 0 && (
          <div className="prior-addenda">
            <p className="eyebrow" style={{marginBottom: 14, marginTop: 36}}>Prior years</p>
            {priorYears.map(y => {
              const p = allAddenda[y];
              return (
                <div className="addendum-row" key={y}>
                  <div className="ad-year">{y}</div>
                  <div className="ad-body">
                    {p.shifted && <p><span className="ad-label">Shifted ·</span> {p.shifted}</p>}
                    {p.reinforced && <p><span className="ad-label">Reinforced ·</span> {p.reinforced}</p>}
                    {p.defend && <p><span className="ad-label">Defend ·</span> {p.defend}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ——— Per-cycle: Retrospective ———
function Retrospective({ term, retro, allRetros, allCourses, onChange, onClose }) {
  const r = retro || { stop: "", commit: "", improved: "" };
  const upd = (k, v) => onChange({ ...r, [k]: v });
  const priorTerms = Object.keys(allRetros || {}).filter(t => t !== termKey(term)).sort().reverse();

  // Pull recent decisions from courses for context
  const recentDecisions = (allCourses || []).map(c => ({
    code: c.code,
    decision: c.answers?.decision || ""
  })).filter(d => d.decision.trim().length > 0);

  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>
      <div className="practice-pane wide">
        <div className="practice-head">
          <p className="eyebrow">Per cycle · every five terms · ~45 minutes</p>
          <h2>Retrospective &mdash; what's accumulating.</h2>
          <p className="lede">
            Re-read your prior reflection documents. Write a short pattern memo. Trajectory is what review committees want, and trajectory is invisible from inside any single term — that's what this is for. The only one of the five whose value comes from accumulation, not any single instance.
          </p>
        </div>

        {recentDecisions.length > 0 && (
          <div className="retro-context">
            <p className="eyebrow" style={{marginBottom:10}}>Recent decisions, for re-reading</p>
            {recentDecisions.map((d, i) => (
              <div className="retro-decision" key={i}>
                <span className="rd-code">{d.code}</span>
                <span className="rd-text">{d.decision}</span>
              </div>
            ))}
          </div>
        )}

        <div className="memo-fields">
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">↺</span> Things you keep doing that you should stop</label>
            <textarea value={r.stop} onChange={e => upd("stop", e.target.value)} rows={4}
              placeholder="The pattern you only see by re-reading several terms at once." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">→</span> Things you keep meaning to do that you should commit to</label>
            <textarea value={r.commit} onChange={e => upd("commit", e.target.value)} rows={4}
              placeholder="What's been on the list across multiple terms without happening." />
          </div>
          <div className="memo-field">
            <label className="memo-label"><span className="memo-num">↗</span> Things that have improved without you noticing</label>
            <textarea value={r.improved} onChange={e => upd("improved", e.target.value)} rows={4}
              placeholder="The drift in the right direction that your in-the-moment notes never named." />
          </div>
        </div>

        {priorTerms.length > 0 && (
          <div className="prior-addenda">
            <p className="eyebrow" style={{marginBottom: 14, marginTop: 36}}>Prior retrospectives</p>
            {priorTerms.map(t => {
              const p = allRetros[t];
              return (
                <div className="addendum-row" key={t}>
                  <div className="ad-year">{t}</div>
                  <div className="ad-body">
                    {p.stop && <p><span className="ad-label">Stop ·</span> {p.stop}</p>}
                    {p.commit && <p><span className="ad-label">Commit ·</span> {p.commit}</p>}
                    {p.improved && <p><span className="ad-label">Improved ·</span> {p.improved}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ——— Trajectory view ———
function Trajectory({ state, onClose }) {
  // For now, we have one term of data. Build a small structure that scales.
  const terms = [state.term];
  const courses = state.courses;

  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>
      <div className="shelf-header" style={{marginTop: 20}}>
        <div>
          <p className="eyebrow" style={{marginBottom:8}}>Trajectory</p>
          <h2>What's accumulating across terms.</h2>
        </div>
      </div>

      <div className="trajectory-grid">
        <div className="traj-row traj-head">
          <div className="traj-cell traj-label"></div>
          {terms.map(t => <div className="traj-cell traj-term" key={t}>{t}</div>)}
        </div>
        {courses.map(c => {
          const filled = PROMPTS.filter(p => (c.answers[p.id]||"").trim()).length;
          const tried = (c.tried || []).filter(t => t.term === state.term).length;
          return (
            <div className="traj-row" key={c.id}>
              <div className="traj-cell traj-label">{c.code}</div>
              {terms.map(t => (
                <div className="traj-cell traj-data" key={t}>
                  <div className="traj-bar-row">
                    <span className="traj-bar-label">Reflection</span>
                    <div className="traj-bar-track">
                      {[0,1,2,3,4].map(i => <span key={i} className={cx("traj-pip", i<filled && "on")} />)}
                    </div>
                  </div>
                  <div className="traj-bar-row">
                    <span className="traj-bar-label">What I tried</span>
                    <div className="traj-bar-track">
                      <span className="traj-count">{tried}</span>
                      <span className="traj-count-label">{tried === 1 ? "change attempted" : "changes attempted"}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <p className="footnote">
        One term in. Six terms of this — five small artifacts per year, kept consistently — is a stronger P&T case than any single dossier-week effort can match.
      </p>
    </div>
  );
}

Object.assign(window, {
  TriedLog, ArtifactArchive, FeedbackMemo, PhilosophyAddendum, Retrospective, Trajectory,
  uid,
});
