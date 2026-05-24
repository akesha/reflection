// Top-level App + Tweaks integration
function App() {
  const [state, setState] = useStickyState(defaultState);
  const [showAddCourse, setShowAddCourse] = React.useState(false);
  const saveStatus = useSaveIndicator([state]);

  const tweakDefaults = /*EDITMODE-BEGIN*/{
    "showHedgeFlags": true,
    "showAiCheck": true,
    "showWordCount": true,
    "showTimer": true,
    "showExamples": true,
    "wordCountStrictness": "suggest"
  }/*EDITMODE-END*/;
  const [tweaks, setTweak] = useTweaks(tweakDefaults);

  // Apply tweaks via document attributes for CSS-driven hides
  React.useEffect(() => {
    const root = document.documentElement;
    root.dataset.hedge = tweaks.showHedgeFlags ? "on" : "off";
    root.dataset.aicheck = tweaks.showAiCheck ? "on" : "off";
    root.dataset.wordcount = tweaks.showWordCount ? "on" : "off";
    root.dataset.timer = tweaks.showTimer ? "on" : "off";
    root.dataset.examples = tweaks.showExamples ? "on" : "off";
  }, [tweaks]);

  const goCover = () => setState({ ...state, view: "cover", activeCourseId: null });
  const goShelf = () => setState({ ...state, view: "shelf", activeCourseId: null });
  const openCourse = (id) => setState({ ...state, view: "workspace", activeCourseId: id, activePromptIdx: 0, activeTab: "reflection" });
  const openArtifact = (id) => setState({ ...state, view: "artifact", activeCourseId: id });
  const openCompare = () => setState({ ...state, view: "compare", activeCourseId: null });
  const openMemo = () => setState({ ...state, view: "memo" });
  const openPhilosophy = () => setState({ ...state, view: "philosophy" });
  const openRetro = () => setState({ ...state, view: "retro" });
  const openTrajectory = () => setState({ ...state, view: "trajectory" });

  const addCourse = (data) => {
    const id = "c" + Math.random().toString(36).slice(2, 8);
    const course = {
      id,
      code: data.code,
      name: data.name,
      section: data.section || "—",
      enrollment: data.enrollment || 0,
      docName: `${data.code} — ${state.term} reflection`,
      answers: { worked: "", broke: "", surprised: "", question: "" },
      startedAt: null,
      completedAt: null,
      timeSpent: 0,
    };
    setState({ ...state, courses: [...state.courses, course] });
    setShowAddCourse(false);
  };

  const activeCourse = state.courses.find(c => c.id === state.activeCourseId);

  const onPrint = () => window.print();

  let view;
  if (state.view === "cover") {
    view = <Cover onBegin={goShelf} courseCount={state.courses.length} />;
  } else if (state.view === "shelf") {
    view = <Shelf
      state={state}
      setState={setState}
      onOpen={openCourse}
      onAddCourse={() => setShowAddCourse(true)}
      onArtifact={() => {
        const firstDone = state.courses.find(c => Object.values(c.answers).some(v => v.trim()));
        if (firstDone) openArtifact(firstDone.id);
      }}
      onCompare={openCompare}
      onMemo={openMemo}
      onPhilosophy={openPhilosophy}
      onRetro={openRetro}
      onTrajectory={openTrajectory}
    />;
  } else if (state.view === "workspace" && activeCourse) {
    view = <Workspace state={state} setState={setState} course={activeCourse} onClose={() => {
      // Open artifact if course is fully answered, otherwise back to shelf
      const filled = Object.values(activeCourse.answers).filter(v => v.trim()).length;
      if (filled === 4) openArtifact(activeCourse.id);
      else goShelf();
    }} />;
  } else if (state.view === "artifact" && activeCourse) {
    view = <Artifact state={state} courseId={activeCourse.id} onClose={goShelf} onPrint={onPrint} />;
  } else if (state.view === "compare") {
    view = <Compare state={state} onClose={goShelf} />;
  } else if (state.view === "memo") {
    const yr = academicYear(state.term);
    view = <FeedbackMemo
      year={yr}
      memo={state.feedbackMemos[yr]}
      onChange={(memo) => setState({ ...state, feedbackMemos: { ...state.feedbackMemos, [yr]: memo } })}
      onClose={goShelf}
    />;
  } else if (state.view === "philosophy") {
    const yr = academicYear(state.term);
    view = <PhilosophyAddendum
      year={yr}
      addendum={state.philosophyAddenda[yr]}
      allAddenda={state.philosophyAddenda}
      onChange={(addendum) => setState({ ...state, philosophyAddenda: { ...state.philosophyAddenda, [yr]: addendum } })}
      onClose={goShelf}
    />;
  } else if (state.view === "retro") {
    const tk = termKey(state.term);
    view = <Retrospective
      term={state.term}
      retro={state.retrospectives[tk]}
      allRetros={state.retrospectives}
      allCourses={state.courses}
      onChange={(retro) => setState({ ...state, retrospectives: { ...state.retrospectives, [tk]: retro } })}
      onClose={goShelf}
    />;
  } else if (state.view === "trajectory") {
    view = <Trajectory state={state} onClose={goShelf} />;
  } else {
    view = <Cover onBegin={goShelf} courseCount={state.courses.length} />;
  }

  return (
    <>
      <TopBar
        saveStatus={saveStatus}
        onHome={goCover}
        view={state.view}
        courseName={activeCourse ? `${activeCourse.code} — ${activeCourse.name}` : null}
      />
      {view}
      {showAddCourse && (
        <AddCourseModal
          term={state.term}
          onSave={addCourse}
          onClose={() => setShowAddCourse(false)}
        />
      )}
      <TweaksPanel title="Tweaks">
        <TweakSection title="Visible aids">
          <TweakToggle
            label="Concreteness check"
            description="Highlight hedge phrases as you type"
            value={tweaks.showHedgeFlags}
            onChange={v => setTweak("showHedgeFlags", v)}
          />
          <TweakToggle
            label="AI second read"
            description="Button to ask Claude: signal or mood?"
            value={tweaks.showAiCheck}
            onChange={v => setTweak("showAiCheck", v)}
          />
          <TweakToggle
            label="Word count"
            description="Show suggested floor / ceiling per prompt"
            value={tweaks.showWordCount}
            onChange={v => setTweak("showWordCount", v)}
          />
          <TweakToggle
            label="Twenty-minute timer"
            description="Soft target per course"
            value={tweaks.showTimer}
            onChange={v => setTweak("showTimer", v)}
          />
          <TweakToggle
            label="Useful vs. useless examples"
            description="The mood/signal contrast inline"
            value={tweaks.showExamples}
            onChange={v => setTweak("showExamples", v)}
          />
        </TweakSection>
        <TweakSection title="Reset">
          <TweakButton
            label="Wipe local data"
            description="Clears all courses & answers from this device"
            onClick={() => {
              if (confirm("Clear all reflections on this device? This cannot be undone.")) {
                localStorage.removeItem(STORAGE_KEY);
                location.reload();
              }
            }}
          />
          <TweakButton
            label="Load sample courses"
            description="Reset to the 3 example courses"
            onClick={() => {
              if (confirm("Replace courses with the 3 examples?")) {
                setState(defaultState());
              }
            }}
          />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
