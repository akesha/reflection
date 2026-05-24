// Per-course workspace: prompt-by-prompt with auto-save, hedge check, AI nudge,
// lens chips (Brookfield), evidence slot, and "why" follow-up.

function LensChips({ value, onChange }) {
  const [expandedHint, setExpandedHint] = React.useState(null);
  const toggle = (id) => {
    if (value.includes(id)) onChange(value.filter(x => x !== id));
    else {
      onChange([...value, id]);
      setExpandedHint(id);
    }
  };
  const showHint = expandedHint || (value.length > 0 ? value[value.length - 1] : null);
  const lens = showHint ? LENSES.find(l => l.id === showHint) : null;
  return (
    <div className="lens-chips">
      <span className="lens-label">Lenses drawn on · which views informed this answer?</span>
      <div className="lens-row">
        {LENSES.map(l => (
          <button
            key={l.id}
            className={cx("lens-chip", value.includes(l.id) && "on")}
            onClick={() => toggle(l.id)}
            onMouseEnter={() => setExpandedHint(l.id)}
            onMouseLeave={() => setExpandedHint(null)}
            type="button"
          >
            <span className="dot"></span>{l.label}
          </button>
        ))}
      </div>
      {lens && (
        <div className="lens-hint fade-in" key={lens.id}>
          <div className="lens-hint-name">{lens.label} lens — <span className="lens-hint-short">{lens.short}</span></div>
          <p className="lens-hint-body">{lens.hint}</p>
          <p className="lens-hint-example"><span className="ex-label">e.g.</span> <em>{lens.example}</em></p>
        </div>
      )}
      {!lens && (
        <p className="lens-meta">
          Most reflection runs on lens one alone — your own view. Tag the others when you've actually drawn on them. Even one beyond yourself sharpens the read.
        </p>
      )}
    </div>
  );
}

function PromptPage({ course, promptIdx, setPromptIdx, onAnswer, onLenses, onEvidence, onClose }) {
  const prompt = PROMPTS[promptIdx];
  const value = course.answers[prompt.id] || "";
  const lenses = course.lenses?.[prompt.id] || [];
  const evidence = course.evidence?.[prompt.id] || "";
  const [aiCheck, setAiCheck] = React.useState(null);
  const [evidenceOpen, setEvidenceOpen] = React.useState(!!evidence);
  const editorRef = React.useRef(null);

  const wc = wordCount(value);
  const hedges = React.useMemo(() => findHedges(value), [value]);
  const wcClass = wc === 0 ? "" : wc < prompt.floor ? "under" : wc > prompt.ceil ? "over" : "good";

  React.useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (promptIdx < PROMPTS.length - 1) setPromptIdx(promptIdx + 1);
        else onClose();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [promptIdx]);

  const requestAiCheck = async () => {
    if (!value.trim() || value.trim().length < 20) {
      setAiCheck({ state: "err", text: "Write a few sentences first, then I'll check it." });
      return;
    }
    setAiCheck({ state: "loading", text: "Reading…" });
    try {
      const text = await window.claude.complete(
        `You are reviewing a faculty member's end-of-term reflection. The prompt was: "${prompt.title}" — ${prompt.instruction}

Their answer:
"""
${value}
"""

In 2-3 short sentences, tell them honestly: is this signal or mood? Score it lightly against five qualities of strong reflection: (1) specific to an incident, not a semester; (2) draws on more than their own view; (3) references actual artifacts/evidence; (4) asks why, not just what; (5) ends in something actionable. Point at the ONE quality most missing and the smallest concrete edit that would fix it. Be terse and warm. Address them as "you". Don't restate their answer.`
      );
      setAiCheck({ state: "done", text: text.trim() });
    } catch (e) {
      setAiCheck({ state: "err", text: "Couldn't reach the check service. Try again in a moment." });
    }
  };

  const showWhy = wc >= Math.min(15, prompt.floor);

  return (
    <div className="prompt-page fade-in" key={promptIdx}>
      <p className="step-label">Prompt {promptIdx + 1} of {PROMPTS.length}{prompt.id === "decision" ? " · closes the loop" : ""}</p>
      <h2>{prompt.title}</h2>
      <p className="prompt-instruction">{prompt.instruction}</p>

      <details className="examples">
        <summary>
          <span className="chev">›</span>
          Useful vs. useless — see what concreteness looks like
        </summary>
        <div className="examples-body">
          <div className="example bad">
            <div className="tag">Mood · skip this</div>
            <p className="quote">"{prompt.examples.bad}"</p>
          </div>
          <div className="example good">
            <div className="tag">Signal · believable in July</div>
            <p className="quote">"{prompt.examples.good}"</p>
          </div>
        </div>
      </details>

      <div className="editor-wrap">
        <textarea
          ref={editorRef}
          className={cx("editor", hedges.length > 0 && wc > 5 && "flagged")}
          value={value}
          placeholder={prompt.placeholder}
          onChange={e => onAnswer(prompt.id, e.target.value)}
          autoFocus
        />
      </div>

      <div className="editor-footer">
        <span className={cx("wordcount", wcClass)}>
          <span className="num">{wc}</span> words · suggested {prompt.floor}–{prompt.ceil}
          {wc > 0 && wc < prompt.floor && <span style={{marginLeft:10, color:"var(--ink-4)"}}>· keep going, you're under</span>}
          {wc > prompt.ceil && <span style={{marginLeft:10, color:"var(--ink-4)"}}>· tighten — concision is the point</span>}
        </span>
        <button className="btn link" onClick={requestAiCheck} disabled={aiCheck?.state === "loading"}>
          {aiCheck?.state === "loading" ? "Reading…" : "Check this for mood vs. signal"}
        </button>
      </div>

      {hedges.length > 0 && wc > 5 && (
        <div className="flags">
          <span className="label">Concreteness check · gentle nudge</span>
          <div>
            Found {hedges.length} hedge{hedges.length > 1 ? "s" : ""} that often mark mood, not signal:
            <ul style={{margin:"8px 0 0", paddingLeft:"1.1em"}}>
              {hedges.slice(0, 4).map((h, i) => (
                <li key={i} style={{marginBottom:4}}>
                  <span className="hedge">{h.phrase}</span>
                  <span className="nudge" style={{display:"block", marginTop:2}}>{h.why}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {aiCheck && (
        <div className={cx("ai-check", aiCheck.state === "loading" && "loading")}>
          <span className="label">Mood vs. signal · second read</span>
          {aiCheck.text}
        </div>
      )}

      {showWhy && (
        <div className="follow-ups fade-in">
          <LensChips value={lenses} onChange={(l) => onLenses(prompt.id, l)} />

          <div className="evidence-slot">
            <button
              className={cx("evidence-toggle", evidenceOpen && "open")}
              onClick={() => setEvidenceOpen(o => !o)}
              type="button"
            >
              <span className="caret">+</span>
              {evidence ? "Evidence noted" : "Anchor this to evidence"}
              <span className="hint">— a student artifact, a quote, a gradebook pattern, a prompt</span>
            </button>
            {evidenceOpen && (
              <input
                className="evidence-input"
                value={evidence}
                onChange={e => onEvidence(prompt.id, e.target.value)}
                placeholder="e.g. PSET 4 commit history Mar 14 · Studio crit notes Apr 2 · LIS 510 search-log audit week 9 · DATA 220 mid-semester survey Q4 · Autograder logs week 7"
                autoFocus={!evidence}
              />
            )}
          </div>

          {prompt.whyHint && (
            <div className="why-hint">
              <span className="label">One step further · why</span>
              {prompt.whyHint}
            </div>
          )}
        </div>
      )}

      <div className="prompt-nav">
        <button
          className="btn ghost"
          disabled={promptIdx === 0}
          onClick={() => setPromptIdx(promptIdx - 1)}
        >
          <span className="arrow">←</span> Previous
        </button>
        <span style={{fontFamily:"var(--sans)", fontSize:11, color:"var(--ink-4)", letterSpacing:"0.04em"}}>
          <span className="kbd">⌘</span> + <span className="kbd">↵</span> to advance
        </span>
        {promptIdx < PROMPTS.length - 1 ? (
          <button className="btn" onClick={() => setPromptIdx(promptIdx + 1)}>
            Next prompt <span className="arrow">→</span>
          </button>
        ) : (
          <button className="btn" onClick={onClose}>
            Close the loop <span className="arrow">→</span>
          </button>
        )}
      </div>
    </div>
  );
}

function Workspace({ state, setState, course, onClose }) {
  const promptIdx = state.activePromptIdx;
  const setPromptIdx = (i) => setState({ ...state, activePromptIdx: Math.max(0, Math.min(PROMPTS.length-1, i)) });

  const [elapsed, setElapsed] = React.useState(course.timeSpent || 0);
  const startRef = React.useRef(Date.now());
  React.useEffect(() => {
    const t = setInterval(() => {
      setElapsed((course.timeSpent || 0) + (Date.now() - startRef.current));
    }, 1000);
    return () => {
      clearInterval(t);
      setState(s => ({
        ...s,
        courses: s.courses.map(c => c.id === course.id
          ? { ...c, timeSpent: (c.timeSpent || 0) + (Date.now() - startRef.current) }
          : c
        )
      }));
    };
  }, [course.id]);

  const updateCourse = (patch) => {
    setState(s => ({
      ...s,
      courses: s.courses.map(c => c.id === course.id ? { ...c, ...patch } : c)
    }));
  };
  const updateDataReview = (dataReview) => updateCourse({ dataReview });

  // step: "data" | promptIdx (0..PROMPTS.length-1)
  const [step, setStep] = React.useState(() => {
    if (course.dataReview?.completedAt) return 0;
    const anyAnswered = Object.values(course.answers || {}).some(v => v.trim());
    return anyAnswered ? 0 : "data";
  });

  const onAnswer = (promptId, text) => {
    const newAnswers = { ...course.answers, [promptId]: text };
    const filled = Object.values(newAnswers).filter(v => v.trim().length > 0).length;
    updateCourse({
      answers: newAnswers,
      startedAt: course.startedAt || Date.now(),
      completedAt: filled === PROMPTS.length ? (course.completedAt || Date.now()) : null,
    });
  };
  const onLenses = (promptId, lensList) => {
    updateCourse({ lenses: { ...course.lenses, [promptId]: lensList } });
  };
  const onEvidence = (promptId, text) => {
    updateCourse({ evidence: { ...course.evidence, [promptId]: text } });
  };

  const filled = PROMPTS.map(p => (course.answers[p.id] || "").trim().length > 0);
  const dataDone = !!course.dataReview?.completedAt;
  const targetMs = 20 * 60 * 1000;
  const remainingMs = Math.max(0, targetMs - elapsed);

  // Step navigation: "data" first, then 0..PROMPTS.length-1
  const goToPrompt = (i) => { setStep(i); setPromptIdx(i); };
  const goToData = () => setStep("data");

  return (
    <div className="shell view-transition">
      <div className="progress-bar">
        <span className={cx("seg seg-data", step === "data" && "active", dataDone && "done")} title="Section 00 · Canvas data review"></span>
        {PROMPTS.map((_, i) => (
          <span key={i} className={cx("seg", step === i && "active", filled[i] && "done")}></span>
        ))}
      </div>

      <div className="workspace">
        <aside className="workspace-side">
          <p className="crumbs">
            <a onClick={onClose}>← The shelf</a>
          </p>
          <span className="doc-name-label">Document</span>
          <input
            className="doc-name"
            value={course.docName}
            onChange={e => updateCourse({ docName: e.target.value })}
          />
          <p style={{fontFamily:"var(--sans)", fontSize:11, color:"var(--ink-4)", letterSpacing:"0.04em", marginTop:8}}>
            {course.code} · Section {course.section} · {course.enrollment} students
          </p>

          <div className="checklist">
            <p className="heading">The protocol</p>
            <div
              className={cx("checklist-item", "data-step", dataDone && "done", step === "data" && "active")}
              onClick={goToData}
              style={{position:"relative"}}
            >
              <span className="num">00</span>
              <span>Canvas data review <span className="checklist-tag">before</span></span>
              <span className="check"></span>
            </div>
            {PROMPTS.map((p, i) => (
              <div
                key={p.id}
                className={cx("checklist-item", filled[i] && "done", step === i && "active", p.id === "decision" && "decision-step")}
                onClick={() => goToPrompt(i)}
                style={{position:"relative"}}
              >
                <span className="num">{String(i+1).padStart(2,"0")}</span>
                <span>{p.short}</span>
                <span className="check"></span>
              </div>
            ))}
          </div>

          <div className="qualities-mini">
            <p className="heading">Five qualities</p>
            <ul>
              {QUALITIES.map(q => (
                <li key={q.id}><span className="q-label">{q.label}.</span> <span className="q-sub">{q.sub}</span></li>
              ))}
            </ul>
          </div>

          <div className="timer">
            <p>Time on this course</p>
            <p className="clock">{fmtTime(elapsed)}</p>
            <p>
              {remainingMs > 0
                ? `${fmtTime(remainingMs)} until the suggested 20:00`
                : `Past the 20-minute mark — wrap when you're ready.`}
            </p>
          </div>
        </aside>

        <main>
          <div className="course-tabs">
            <button
              className={cx("course-tab", state.activeTab === "reflection" && "on")}
              onClick={() => setState(s => ({ ...s, activeTab: "reflection" }))}
            >
              Reflection <span className="tab-meta">protocol</span>
            </button>
            <button
              className={cx("course-tab", state.activeTab === "tried" && "on")}
              onClick={() => setState(s => ({ ...s, activeTab: "tried" }))}
            >
              What I tried <span className="tab-meta">{(course.tried||[]).filter(t => t.term === state.term).length} this term</span>
            </button>
            <button
              className={cx("course-tab", state.activeTab === "artifacts" && "on")}
              onClick={() => setState(s => ({ ...s, activeTab: "artifacts" }))}
            >
              Artifact archive <span className="tab-meta">{(course.artifacts||[]).length} archived</span>
            </button>
            <button
              className={cx("course-tab", state.activeTab === "study" && "on")}
              onClick={() => setState(s => ({ ...s, activeTab: "study" }))}
            >
              Study <span className="tab-meta">{course.study?.enabled ? "active" : "scholarship layer"}</span>
            </button>
          </div>

          {state.activeTab === "reflection" && step === "data" && (
            <DataReview
              course={course}
              onChange={updateDataReview}
              onContinue={() => goToPrompt(0)}
            />
          )}
          {state.activeTab === "reflection" && step !== "data" && (
            <div className="prompt-with-rail">
              <div className="prompt-main">
                <PromptPage
                  course={course}
                  promptIdx={step}
                  setPromptIdx={(i) => goToPrompt(i)}
                  onAnswer={onAnswer}
                  onLenses={onLenses}
                  onEvidence={onEvidence}
                  onClose={onClose}
                />
              </div>
              <div className="prompt-rail">
                <DataReviewReference course={course} />
              </div>
            </div>
          )}
          {state.activeTab === "tried" && (
            <TriedLog
              course={course}
              term={state.term}
              onChange={tried => updateCourse({ tried })}
            />
          )}
          {state.activeTab === "artifacts" && (
            <ArtifactArchive
              course={course}
              onChange={artifacts => updateCourse({ artifacts })}
            />
          )}
          {state.activeTab === "study" && (
            <StudyPanel
              course={course}
              onChange={study => updateCourse({ study })}
            />
          )}
        </main>
      </div>
    </div>
  );
}

Object.assign(window, { Workspace, PromptPage, LensChips });
