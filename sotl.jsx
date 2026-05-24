// SoTL panel — Scholarship of Teaching & Learning extension to the protocol.
//
// When course.study.enabled, the workspace gains a fourth tab ("Study") that
// turns the term's reflection into a defensible scholarship plan + claim.
// Mirrors the reflection's discipline: pre-term plan → mid-term checkpoint →
// end-of-term claim with evidence and falsifier. Designed to look like the
// rest of the instrument, not a separate tool.

function StudyPanel({ course, onChange }) {
  const study = course.study || {};
  const set = (patch) => onChange({ ...study, ...patch });

  const enabled = !!study.enabled;

  return (
    <div className="study-panel fade-in">
      <header className="study-head">
        <div>
          <p className="eyebrow">Scholarship of teaching & learning</p>
          <h2>Turn this term's reflection into a defensible claim.</h2>
          <p className="lede">
            Reflection ends in a decision. Scholarship ends in a <em>claim</em> —
            a sentence about student learning that survives a colleague reading
            your evidence with a skeptical eye. This panel adds the minimum
            structure to do that: a pre-term plan, a mid-term checkpoint, and an
            end-of-term claim with falsifier.
          </p>
        </div>

        <label className="study-toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => set({ enabled: e.target.checked })}
          />
          <span className="study-toggle-track" />
          <span className="study-toggle-label">
            {enabled ? "Studying this course" : "Not studying this course"}
          </span>
        </label>
      </header>

      {!enabled && (
        <div className="study-empty">
          <p>
            <em>Most terms, most courses, this stays off.</em> Turn it on for the
            one or two courses each year where you're running an intervention
            you'd want to defend in a paper, a teaching workshop, or a peer
            review. The reflection still works the same; this layer just adds
            the methodological scaffolding around it.
          </p>
          <ul className="study-checklist">
            <li><span className="num">i.</span> A guiding question, named in advance</li>
            <li><span className="num">ii.</span> A study design and IRB posture</li>
            <li><span className="num">iii.</span> A mid-term checkpoint to disconfirm yourself</li>
            <li><span className="num">iv.</span> A claim with evidence and a falsifier</li>
            <li><span className="num">v.</span> A target output — workshop, brief, paper, panel</li>
          </ul>
        </div>
      )}

      {enabled && (
        <div className="study-fields">

          <div className="study-section">
            <p className="eyebrow">Pre-term plan</p>

            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">01</span>
                <label>Guiding question</label>
              </div>
              <p className="memo-hint">
                One sentence, written before week one. Not "did the new rubric
                work" — too leading. Try "what does the new rubric reveal about
                student reasoning that the old one obscured?"
              </p>
              <textarea
                value={study.question || ""}
                onChange={(e) => set({ question: e.target.value })}
                placeholder="e.g. Does an oral-defense rubric in CS 187 surface debugging fluency that autograder scores miss — and for which students?"
              />
            </div>

            <div className="memo-field-row">
              <div className="memo-field">
                <div className="memo-field-head">
                  <span className="memo-num">02</span>
                  <label>Study design</label>
                </div>
                <select
                  className="study-select"
                  value={study.design || ""}
                  onChange={(e) => set({ design: e.target.value })}
                >
                  <option value="">— choose a design —</option>
                  {STUDY_DESIGN_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
                {study.design && (
                  <p className="memo-hint study-hint-active">
                    {STUDY_DESIGN_TYPES.find(t => t.id === study.design)?.hint}
                  </p>
                )}
              </div>

              <div className="memo-field">
                <div className="memo-field-head">
                  <span className="memo-num">03</span>
                  <label>IRB status</label>
                </div>
                <select
                  className="study-select"
                  value={study.irb || ""}
                  onChange={(e) => set({ irb: e.target.value })}
                >
                  <option value="">— select status —</option>
                  {IRB_STATUSES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
                {study.irb && (
                  <p className="memo-hint study-hint-active">
                    {IRB_STATUSES.find(t => t.id === study.irb)?.hint}
                  </p>
                )}
              </div>
            </div>

            <div className="memo-field-row">
              <div className="memo-field">
                <div className="memo-field-head">
                  <span className="memo-num">04</span>
                  <label>Consent approach</label>
                </div>
                <select
                  className="study-select"
                  value={study.consent || ""}
                  onChange={(e) => set({ consent: e.target.value })}
                >
                  <option value="">— select approach —</option>
                  {CONSENT_APPROACHES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
                {study.consent && (
                  <p className="memo-hint study-hint-active">
                    {CONSENT_APPROACHES.find(t => t.id === study.consent)?.hint}
                  </p>
                )}
              </div>

              <div className="memo-field">
                <div className="memo-field-head">
                  <span className="memo-num">05</span>
                  <label>Target output</label>
                </div>
                <p className="memo-hint">
                  Where this travels — workshop talk, conference paper,
                  department brief, ASEE/SIGCSE/JCDL panel, ACRL session,
                  internal teaching review. Naming the venue early shapes the
                  evidence you collect.
                </p>
                <input
                  className="study-input"
                  type="text"
                  value={study.outputVenue || ""}
                  onChange={(e) => set({ outputVenue: e.target.value })}
                  placeholder="e.g. SIGCSE TS 2027 experience report · campus teaching forum · ITiCSE working group"
                />
              </div>
            </div>
          </div>

          <div className="study-section">
            <p className="eyebrow">Mid-term checkpoint</p>
            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">06</span>
                <label>What would disconfirm your hypothesis by week 8?</label>
              </div>
              <p className="memo-hint">
                The most rigorous SoTL move. Name, in advance, the artifact or
                pattern that would tell you the intervention isn't doing what you
                hoped. If you can't name it, the study can't be falsified — and a
                claim that can't be falsified isn't a claim.
              </p>
              <textarea
                value={study.midtermCheckin || ""}
                onChange={(e) => set({ midtermCheckin: e.target.value })}
                placeholder="e.g. If the week-8 oral defenses show no difference in debugging articulation between consenting students who got the new rubric and those who didn't, the intervention is decorative — abandon and revert."
              />
            </div>
          </div>

          <div className="study-section">
            <p className="eyebrow">End-of-term claim</p>

            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">07</span>
                <label>{CLAIM_PROMPT.title}</label>
              </div>
              <p className="memo-hint">{CLAIM_PROMPT.instruction}</p>
              <textarea
                value={study.claim || ""}
                onChange={(e) => set({ claim: e.target.value })}
                placeholder="One paragraph. The claim, scoped to this course and this term, with the evidence types it rests on."
              />
              {study.claim && wordCount(study.claim) >= 30 && (
                <ClaimHedgeReadout text={study.claim} />
              )}
            </div>

            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">08</span>
                <label>Evidence the claim rests on</label>
              </div>
              <p className="memo-hint">
                Specific artifacts a colleague could request. Submission logs,
                anonymized rubric scores, search-strategy transcripts, design-crit
                videos, paired think-alouds. Be concrete — vague evidence
                produces vague critiques.
              </p>
              <textarea
                value={study.claimEvidence || ""}
                onChange={(e) => set({ claimEvidence: e.target.value })}
                placeholder={"e.g. (a) Pre/post oral-defense transcripts, n=64, coded for debugging-step articulation. (b) Anonymized autograder pass rates by week. (c) End-of-term survey items 4–7 (likert + free response)."}
              />
            </div>

            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">09</span>
                <label>Where the claim does <em>not</em> travel</label>
              </div>
              <p className="memo-hint">
                Generalizability is a virtue when it's named. State the
                boundaries: cohort, prereqs, course size, institutional context,
                LLM policy, term. Anything that would change the result if
                varied.
              </p>
              <textarea
                value={study.generalizability || ""}
                onChange={(e) => set({ generalizability: e.target.value })}
                placeholder="e.g. This claim is scoped to a 96-person second-year CS course at this institution under our current LLM-disclosure policy. It does not extend to first-year or to course sizes below 30."
              />
            </div>

            <div className="memo-field">
              <div className="memo-field-head">
                <span className="memo-num">10</span>
                <label>Falsifier</label>
              </div>
              <p className="memo-hint">
                What evidence, if it appeared next term, would make you retract
                the claim? Write it now, before next term's confirmation bias
                gets the chance to absorb it.
              </p>
              <textarea
                value={study.falsifier || ""}
                onChange={(e) => set({ falsifier: e.target.value })}
                placeholder="e.g. If next term's cohort, with the same rubric, shows the same gap between autograder scores and oral-defense articulation, the rubric isn't producing the articulation — the cohort already had it."
              />
            </div>
          </div>

          <StudyQualityReadout study={study} />
        </div>
      )}
    </div>
  );
}

function ClaimHedgeReadout({ text }) {
  const hits = React.useMemo(() => {
    if (!text) return [];
    const out = [];
    for (const p of CLAIM_HEDGES) {
      const m = text.match(p.re);
      if (m) out.push({ phrase: m[0], why: p.why });
    }
    const seen = new Set();
    return out.filter(h => seen.has(h.why) ? false : (seen.add(h.why), true));
  }, [text]);

  if (!hits.length) return null;

  return (
    <div className="claim-hedges">
      <p className="eyebrow">Claim — hedges to inspect</p>
      <ul>
        {hits.slice(0, 3).map((h, i) => (
          <li key={i}>
            <span className="hedge">{h.phrase}</span> — <em>{h.why}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StudyQualityReadout({ study }) {
  const scores = {
    rigor:           !!study.design && (study.claim || "").trim().length > 60 && (study.claimEvidence || "").trim().length > 30,
    ethical:         !!study.irb && !!study.consent,
    disseminable:    (study.outputVenue || "").trim().length > 0 && (study.claim || "").trim().length > 60,
    generalizability:(study.generalizability || "").trim().length > 30 && (study.falsifier || "").trim().length > 20,
  };

  return (
    <div className="study-qualities">
      <p className="eyebrow">Scholarship qualities</p>
      <div className="study-quality-grid">
        {SOTL_QUALITIES.map(q => (
          <div key={q.id} className={cx("study-quality", scores[q.id] && "met")}>
            <div className="study-quality-pip" />
            <div>
              <p className="study-quality-label">{q.label}</p>
              <p className="study-quality-sub">{q.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { StudyPanel });
