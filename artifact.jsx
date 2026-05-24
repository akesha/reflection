// July artifact + side-by-side compare

function Artifact({ state, courseId, onClose, onPrint }) {
  const course = state.courses.find(c => c.id === courseId);
  if (!course) return null;
  const dateStr = new Date(course.completedAt || course.startedAt || Date.now()).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  // Score the reflection on the five qualities.
  const scoreSpecific = () => {
    let answered = 0, hedgeFree = 0;
    for (const p of PROMPTS) {
      const a = (course.answers[p.id] || "").trim();
      if (a.length > 0) answered++;
      if (a.length > 20 && findHedges(a).length === 0) hedgeFree++;
    }
    return answered === 0 ? 0 : Math.round((hedgeFree / PROMPTS.length) * 100);
  };
  const scoreLenses = () => {
    const all = new Set();
    for (const p of PROMPTS) (course.lenses?.[p.id] || []).forEach(l => all.add(l));
    return Math.round((all.size / LENSES.length) * 100);
  };
  const scoreEvidence = () => {
    let withEvidence = 0, total = 0;
    for (const p of PROMPTS) {
      if ((course.answers[p.id] || "").trim()) {
        total++;
        if ((course.evidence?.[p.id] || "").trim()) withEvidence++;
      }
    }
    return total === 0 ? 0 : Math.round((withEvidence / total) * 100);
  };
  const scoreWhy = () => {
    // crude: looks for "because", "why", "since", in answers
    let withWhy = 0, total = 0;
    for (const p of PROMPTS) {
      const a = (course.answers[p.id] || "").trim();
      if (a.length > 30) {
        total++;
        if (/\b(because|since|the reason|what surfaced|that suggested|implies?|so that)\b/i.test(a)) withWhy++;
      }
    }
    return total === 0 ? 0 : Math.round((withWhy / total) * 100);
  };
  const scoreDecision = () => {
    const d = (course.answers.decision || "").trim();
    return d.length >= 30 ? 100 : d.length > 0 ? 50 : 0;
  };
  const scores = {
    specific: scoreSpecific(),
    lenses: scoreLenses(),
    evidence: scoreEvidence(),
    why: scoreWhy(),
    decision: scoreDecision(),
  };

  const sections = PROMPTS.map(p => ({ key: p.id, label: p.short, title: p.title }));

  const exportMd = () => {
    const md = [
      `# ${course.docName}`,
      ``,
      `**${course.code} — ${course.name}**  `,
      `Section ${course.section} · ${course.enrollment} students · ${state.term}  `,
      `Recorded ${dateStr}`,
      ``,
      ...sections.flatMap(s => {
        const a = course.answers[s.key]?.trim() || "_(left blank)_";
        const lensList = (course.lenses?.[s.key] || []).map(id => LENSES.find(l => l.id === id)?.label).filter(Boolean);
        const ev = course.evidence?.[s.key]?.trim();
        return [
          `## ${s.label}`,
          ``,
          a,
          ``,
          ...(lensList.length ? [`*Lenses: ${lensList.join(", ")}*`, ``] : []),
          ...(ev ? [`*Evidence: ${ev}*`, ``] : []),
        ];
      }),
    ].join("\n");
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${course.code.replace(/\s+/g, "-")}-${state.term.replace(/\s+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>

      <div className="artifact">
        <div className="masthead">
          <div>
            <p className="eyebrow" style={{marginBottom:6}}>End-of-term reflection</p>
            <h2>{course.code} — {course.name}</h2>
          </div>
          <div className="stamp-block">
            {state.term}<br/>
            Section {course.section} · {course.enrollment}<br/>
            Recorded {dateStr}
          </div>
        </div>

        <div className="quality-bars">
          <p className="qb-heading">Five qualities · how this reflection scores itself</p>
          {QUALITIES.map(q => (
            <div className="qb-row" key={q.id}>
              <div className="qb-label">
                <span className="qb-name">{q.label}</span>
                <span className="qb-sub">{q.sub}</span>
              </div>
              <div className="qb-track"><span className="qb-fill" style={{width: `${scores[q.id]}%`}}></span></div>
              <div className="qb-num">{scores[q.id]}</div>
            </div>
          ))}
        </div>

        {sections.map((s, i) => {
          const lensList = (course.lenses?.[s.key] || []).map(id => LENSES.find(l => l.id === id)?.label).filter(Boolean);
          const ev = course.evidence?.[s.key]?.trim();
          return (
            <div className="artifact-section" key={s.key}>
              <div className="heading">
                <span className="num">{String(i+1).padStart(2,"0")}</span>
                {s.label}
              </div>
              <div>
                <div className={cx("body", !course.answers[s.key]?.trim() && "empty")}>
                  {course.answers[s.key]?.trim() || "Left blank — not every prompt has to be answered."}
                </div>
                {(lensList.length > 0 || ev) && (
                  <div className="annotations">
                    {lensList.length > 0 && (
                      <div className="annotation">
                        <span className="ann-label">Lenses</span>
                        {lensList.join(" · ")}
                      </div>
                    )}
                    {ev && (
                      <div className="annotation">
                        <span className="ann-label">Evidence</span>
                        {ev}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        <div className="artifact-actions">
          <button className="btn" onClick={onPrint}>Print / save as PDF</button>
          <button className="btn ghost" onClick={exportMd}>Download as Markdown</button>
          <button className="btn link" onClick={onClose}>Back to shelf</button>
        </div>

        <p className="footnote">
          Read this in July when you have to make decisions about fall. The point of the artifact is that it stops being your reconstructed memory and starts being evidence — and that the loop closes on a decision, not a feeling.
        </p>
      </div>
    </div>
  );
}

function Compare({ state, onClose }) {
  const courses = state.courses.filter(c =>
    Object.values(c.answers).some(v => v.trim().length > 0)
  );
  const sections = PROMPTS.map(p => ({ key: p.id, label: p.short }));
  return (
    <div className="shell view-transition">
      <p className="crumbs"><a onClick={onClose}>← The shelf</a></p>
      <div className="shelf-header" style={{marginTop: 20}}>
        <div>
          <p className="eyebrow" style={{marginBottom:8}}>Side by side</p>
          <h2>The term, in five rows.</h2>
        </div>
        <div className="term-meta">{state.term} · {courses.length} course{courses.length===1?"":"s"}</div>
      </div>
      <div className="compare-grid" style={{"--cols": courses.length}}>
        <div className="row">
          <div className="cell head"></div>
          {courses.map(c => (
            <div className="cell head" key={c.id}>
              {c.code}
              <div style={{fontFamily:"var(--serif)", fontStyle:"italic", textTransform:"none", letterSpacing:0, color:"var(--ink-2)", fontSize:14, marginTop:4}}>
                {c.name}
              </div>
            </div>
          ))}
        </div>
        {sections.map(s => (
          <div className="row" key={s.key}>
            <div className="cell label">{s.label}</div>
            {courses.map(c => {
              const v = c.answers[s.key]?.trim();
              return (
                <div key={c.id} className={cx("cell", !v && "empty", s.key === "decision" && v && "decision-cell")}>
                  {v || "—"}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="footnote">
        Patterns across the term often live in the differences between courses, not the average of them. The decisions row is where next year's plan starts to take shape.
      </p>
    </div>
  );
}

Object.assign(window, { Artifact, Compare });
