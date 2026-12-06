import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {chapters, chapterLevels, levels, levelById} from './content.mjs';
import {MAX_PROOF_LENGTH} from './mockServer.mjs';
import {checkAttempt, evaluateAttempt, sampleAttempt} from './attempts.mjs';
import {describeConstruction} from './visualPuzzles.mjs';
import {completeLevel, initialProgress, isUnlocked, nextLevel, restoreProgress, SAVE_KEY} from './progress.mjs';
import {facts, lessons, tacticGuide} from './lessons.mjs';
import LessonNotes from './LessonNotes';
import ProofDiagram from './ProofDiagram';
import WorldMap from './WorldMap';
import VisualChallenge from './VisualChallenge';
import styles from './styles.module.css';

function ChapterList({progress, stage, ready, open}) {
  const [expanded, setExpanded] = useState([levelById[progress.active].chapter]);
  return <nav className={styles.chapters} aria-label="FI learning trail">
    <p className={styles.eyebrow}>YOUR JOURNEY</p>
    {chapters.map((chapter) => <section key={chapter.id} data-chapter={chapter.id} data-expanded={expanded.includes(chapter.id)}>
      <h2><button type="button" className={styles.chapterToggle} data-chapter-toggle={chapter.id}
        aria-expanded={expanded.includes(chapter.id)} aria-controls={`fi-trail-${chapter.id}`}
        onClick={() => setExpanded((previous) => previous.includes(chapter.id) ? previous.filter((id) => id !== chapter.id) : [...previous, chapter.id])}>
        <span>{chapter.number}</span>{chapter.symbol}<small>{chapterLevels(chapter.id).filter((level) => Object.hasOwn(progress.completed, level.id)).length}/{chapterLevels(chapter.id).length}</small>
      </button></h2>
      <p>{chapter.topic}</p>
      <ol id={`fi-trail-${chapter.id}`} hidden={!expanded.includes(chapter.id)}>
        {chapterLevels(chapter.id).map((level, index) => {
          const done = Object.hasOwn(progress.completed, level.id);
          const unlocked = isUnlocked(progress, level.id);
          const current = progress.active === level.id;
          const lesson = lessons[level.id];
          const lockedTitle = !unlocked ? `Complete ${level.requires.filter((id) => !Object.hasOwn(progress.completed, id)).map((id) => levelById[id].short).join(' and ')} first` : '';
          return <React.Fragment key={level.id}>
          <li>
            <button type="button" data-lesson={level.id} disabled={!ready || !unlocked}
              aria-label={`Lesson: ${lesson.short}`} aria-current={current && stage === 'lesson' ? 'step' : undefined}
              onClick={() => open(level.id, 'lesson')} title={unlocked ? `Lesson: ${lesson.title}` : lockedTitle}>
              <span className={`${styles.levelMark} ${styles.lessonMark}`} aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="M12 5.5C9 3.5 5.5 3.5 3 4v15c2.5-.5 6-.5 9 1.5 3-2 6.5-2 9-1.5V4c-2.5-.5-6-.5-9 1.5ZM12 5.5v15" />
                </svg>
              </span>
              <span>{lesson.short}</span>
            </button>
          </li>
          <li>
            <button type="button" data-level={level.id} disabled={!ready || !unlocked}
              aria-label={`${level.kind === 'visual' ? 'Visual challenge' : 'Challenge'}: ${level.short}`} aria-current={current && stage === 'challenge' ? 'step' : undefined}
              onClick={() => open(level.id, 'challenge')} title={unlocked ? level.title : lockedTitle}>
              <span className={`${styles.levelMark} ${level.kind === 'visual' ? styles.visualMark : ''}`} aria-hidden="true">
                {done ? '✓' : level.kind === 'visual' ? <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M5 5L15 15M5 15L15 5" /><circle cx="5" cy="5" r="2" /><circle cx="15" cy="5" r="2" /><circle cx="5" cy="15" r="2" /><circle cx="15" cy="15" r="2" />
                </svg> : unlocked ? index + 1 : '·'}
              </span>
              <span>{level.short}<small>{done ? 'Explored' : !unlocked ? 'Locked' : current && stage === 'challenge' ? 'You are here' : level.kind === 'visual' ? 'Visual construction' : 'Proof challenge'}</small></span>
            </button>
          </li>
          </React.Fragment>;
        })}
      </ol>
    </section>)}
    <div className={styles.nextChapter}><span className={styles.eyebrow}>BEYOND THE HORIZON</span>
      <p>Induction &amp; presentations</p><p>PD-modules</p><p>Whitney homology</p>
      <small>Future chapters, not playable yet.</small>
    </div>
  </nav>;
}

function Inventory({progress, level, insert, showFacts, setShowFacts, openProof}) {
  const earned = levels.filter((item) => Object.hasOwn(progress.completed, item.id));
  const [selectedTool, setSelectedTool] = useState(lessons[level.id].focusTactic);
  const tool = tacticGuide[selectedTool];
  return <aside className={styles.inventory} aria-label="Your mathematical toolkit">
    <header><span className={styles.bookIcon} aria-hidden="true">▤</span>
      <div><h2>Your toolkit</h2><p>No theorem-name guessing required.</p></div></header>
    <div className={styles.referenceSwitch} role="group" aria-label="Toolkit view">
      <button type="button" aria-pressed={showFacts} onClick={() => setShowFacts(true)}>For this level</button>
      <button type="button" aria-pressed={!showFacts} onClick={() => setShowFacts(false)}>Earned ({earned.length})</button>
    </div>
    <section hidden={!showFacts} aria-label="Available facts" id="fi-available-facts" tabIndex="-1">
      <p className={styles.referenceIntro}>Use these names with the inputs shown. Given facts are provided; earned facts come from earlier levels.</p>
      {lessons[level.id].factIds.map((id) => {
        const fact = facts[id];
        return <article className={styles.factCard} key={id} data-fact={id}>
          <div><code>{fact.name}</code><span>{fact.kind}</span></div>
          <p>{fact.meaning}</p>
          <pre className={styles.factContext}>{fact.context}</pre>
          <pre className={styles.factStatement}>
            {fact.application && <span className={styles.factApplication}>{fact.application}{' :\n'}</span>}
            {fact.statement}
          </pre>
          {fact.origin && <details><summary>Where does this come from?</summary><p>{fact.origin}</p></details>}
        </article>;
      })}
    </section>
    <section hidden={showFacts} aria-label="Earned discoveries">
    <div className={styles.inventoryLabel}><h3>Discoveries</h3><span>{earned.length} earned</span></div>
    {earned.length ? <div className={styles.theoremList}>
      {earned.map((item) => <details key={item.id} data-earned={item.reward}>
        <summary><span aria-hidden="true">◇</span><code>{item.reward}</code></summary>
        <p>{item.kind === 'visual' ? 'Visual construction. ' : ''}{item.rewardText}</p><pre>{item.target}</pre>
      </details>)}
    </div> : <div className={styles.emptyInventory}>
      <div aria-hidden="true"><span /><span /><span /></div>
      <p>Your first theorem<br />is just a proof away.</p>
      <small>Complete a challenge to add its result here.</small>
    </div>}
    </section>
    {tool && <><div className={styles.inventoryLabel}><h3>Tactic guide</h3><span>click to learn</span></div>
    <div className={styles.tactics}>{level.tools.map((tool) =>
      <button key={tool} type="button" aria-pressed={selectedTool === tool}
        onClick={() => setSelectedTool(tool)} title={`Learn how to use ${tool}`}>
        <code>{tool}</code>
      </button>)}</div>
    <div className={styles.tacticHelp} data-tactic-help={selectedTool}>
      <p>{tool.purpose}</p><pre>{tool.example}</pre><p>{tool.note}</p>
      <button type="button" onClick={() => insert(tool.template)}>Insert {selectedTool} template</button>
    </div></>}
    <button type="button" className={styles.inventoryReturn} onClick={openProof}>Return to {level.kind === 'visual' ? 'construction' : 'proof'} <span aria-hidden="true">&uarr;</span></button>
    <div className={styles.nextReward}><span className={styles.eyebrow}>{Object.hasOwn(progress.completed, level.id) ? 'DISCOVERY COLLECTED' : 'NEXT DISCOVERY'}</span>
      <code>{level.reward}</code><p>{level.rewardText}</p>
    </div>
  </aside>;
}

function LevelWorkspace({progress, ready, updateDraft, setStage, onComplete, open}) {
  const level = levelById[progress.active];
  const visual = level.kind === 'visual';
  const chapter = chapters.find((item) => item.id === level.chapter);
  const index = levels.indexOf(level);
  const chapterIndex = chapterLevels(level.chapter).indexOf(level);
  const proof = progress.drafts[level.id] ?? '';
  const lesson = lessons[level.id];
  const stage = progress.activeStage ?? (proof ? 'challenge' : 'lesson');
  const [showFacts, setShowFacts] = useState(true);
  const [result, setResult] = useState(() => proof && progress.completed[level.id] === proof
    ? evaluateAttempt(level.id, proof) : null);
  const [running, setRunning] = useState(false);
  const [hints, setHints] = useState(0);
  const [showSample, setShowSample] = useState(false);
  const [error, setError] = useState('');
  const editor = useRef(null);
  const request = useRef(null);
  const study = useRef(null);

  useEffect(() => () => request.current?.abort(), []);

  function edit(value) {
    request.current?.abort();
    setRunning(false);
    setResult(null);
    setError('');
    updateDraft(level.id, value);
  }

  function insert(text) {
    setStage('challenge');
    const field = editor.current;
    const start = field?.selectionStart ?? proof.length;
    const end = field?.selectionEnd ?? proof.length;
    const prefix = start > 0 && proof[start - 1] !== '\n' && !proof.slice(0, start).endsWith(' ') ? '\n' : '';
    const value = proof.slice(0, start) + prefix + text + proof.slice(end);
    if (value.length > MAX_PROOF_LENGTH) {setError('The proof is too long to insert another tactic.'); return;}
    edit(value);
    requestAnimationFrame(() => {
      editor.current?.focus();
      editor.current?.setSelectionRange(start + prefix.length + text.length, start + prefix.length + text.length);
    });
  }

  function changeStage(next) {
    setStage(next);
    requestAnimationFrame(() => {
      if (next === 'challenge') editor.current?.focus();
      else study.current?.focus();
    });
  }

  function inspectFacts() {
    setShowFacts(true);
    requestAnimationFrame(() => document.getElementById('fi-available-facts')?.focus());
  }

  async function run() {
    if (!ready || running) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setRunning(true);
    setError('');
    try {
      const response = await checkAttempt({levelId: level.id, source: proof, signal: controller.signal});
      if (controller.signal.aborted) return;
      setResult(response);
      if (response.status === 'complete') onComplete(level.id, proof);
    } catch (failure) {
      if (failure.name !== 'AbortError') setError(`${visual ? 'Construction' : 'Proof'} checking failed: ${failure.message}`);
    } finally {
      if (request.current === controller) setRunning(false);
    }
  }

  const complete = result?.status === 'complete';
  const matched = result?.matched ?? 0;
  const next = nextLevel(progress, level.id);
  const sample = sampleAttempt(level);
  const extraContext = matched && !complete && !visual
    ? level.id === 'fi-injective' ? '\nx y : Fin l\nh : g (f x) = g (f y)'
      : level.steps[0].command === 'ext x'
        ? `\nx : Fin ${{'fb-compose': 'm', 'fi-identity': 'm', 'fi-associativity': 'k', 'bridge-identity': 'n', 'bridge-composition': 'l'}[level.id]}`
        : ''
    : '';

  return <div className={styles.workspace}>
    <ChapterList progress={progress} stage={stage} ready={ready} open={open} />
    <section className={styles.lesson} aria-labelledby="fi-level-title" data-active-level={level.id} data-active-stage={stage}>
      <header className={styles.lessonHeader}>
        <p className={styles.eyebrow}>{chapter.number}.{String(chapterIndex + 1).padStart(2, '0')} <span>/</span>
          {stage === 'lesson' ? 'Lesson' : visual ? 'Visual construction' : 'Proof challenge'} <span>/</span> {level.concept}</p>
        <h2 id="fi-level-title" tabIndex="-1">{stage === 'lesson' ? lesson.short : level.title}<span>.</span></h2>
      </header>
      <div className={styles.lessonIntro}>
        <div className={styles.explanation}>
          <p>{level.introduction}</p>
          <details className={styles.definitions}><summary>Objects &amp; notation</summary>
            <pre>{level.definition}</pre>
            <small>The toolkit explains the available facts and how to use them.</small>
          </details>
          <div className={styles.mission}><span className={styles.eyebrow}>YOUR GOAL</span><p>{level.task}</p></div>
        </div>
        <ProofDiagram level={level} />
      </div>
      <div id="fi-study" hidden={stage !== 'lesson'} ref={study} tabIndex="-1">
        <LessonNotes lesson={lesson} visual={visual} hasDraft={Boolean(proof)} begin={() => changeStage('challenge')} />
      </div>
      <div id="fi-challenge" hidden={stage !== 'challenge'}>
      <div className={styles.challengeGuide}>
        <p>{visual ? 'Build a finite example. Look for the rule behind the picture.' : 'Make a plan first. Then try a step and inspect what changed.'}</p>
        <button type="button" onClick={inspectFacts}>Look up an available fact <span aria-hidden="true">&rarr;</span></button>
      </div>
      {visual ? <VisualChallenge level={level} source={proof} edit={edit} ready={ready} running={running}
        result={result} run={run} focusRef={editor} /> : <div className={styles.proofArea}>
        <div className={styles.editorShell}>
          <div className={styles.editorHeader}><span><span className={styles.fileDot} /> Proof.lean</span><span>Lean</span></div>
          <div className={styles.statement}><span className={styles.keyword}>theorem</span> <span className={styles.declaration}>{level.reward}</span>
            <pre>{`    ${level.binders} :\n    ${level.target} := by`}</pre>
          </div>
          <div className={styles.editorBody}>
            <div className={styles.lineNumbers} aria-hidden="true">{Array.from({length: Math.max(3, proof.split('\n').length)}, (_, i) => <span key={i}>{i + 1}</span>)}</div>
            <textarea ref={editor} aria-label="Lean proof" aria-describedby="fi-proof-explanation"
              value={proof} maxLength={MAX_PROOF_LENGTH} disabled={!ready} spellCheck={false} autoCapitalize="off" autoCorrect="off"
              placeholder={index === 0 ? '-- Start here. Try rfl.' : '-- Write your proof steps here.'}
              onChange={(event) => edit(event.target.value)}
              onKeyDown={(event) => {
                if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {event.preventDefault(); run();}
              }} />
          </div>
          <div className={styles.runBar}><span>Ctrl / Cmd + Enter</span>
            <button type="button" className={styles.primary} disabled={!ready || running} onClick={run} data-run-proof="true">
              <span aria-hidden="true">{running ? '···' : '▷'}</span> {running ? 'Checking...' : 'Run proof'}
            </button>
          </div>
        </div>
        <section className={styles.goalPanel} aria-label="Proof state" aria-busy={running} data-proof-status={result?.status ?? 'idle'}>
          <div className={styles.goalHeader}><span>PROOF STATE</span></div>
          <div role="status" aria-live="polite" aria-atomic="true">
            {complete ? <div className={styles.noGoals}><span aria-hidden="true">✓</span><strong>Level complete</strong>
              <p>No goals remaining.</p></div>
              : result?.status === 'unsupported' && result.goal === null
                ? <div className={styles.unsupportedEnd}><strong>Unsupported extra step</strong>
                  <p>The goal was closed, but more commands follow. This attempt has not earned a reward.</p></div> : <>
              <span className={styles.goalCount}>1 goal{matched > 0 ? ` · ${matched} step${matched > 1 ? 's' : ''}` : ''}</span>
              <pre className={styles.hypotheses}>{level.context + extraContext}</pre>
              <pre className={styles.target}><span aria-hidden="true">⊢ </span>{result?.goal ?? level.target}</pre>
            </>}
            <p className={styles.proofMessage} data-error={result?.status === 'unsupported'}>
              {result?.message ?? 'Run a step to see how the goal changes.'}
            </p>
          </div>
        </section>
      </div>}
      {error && <p className={styles.error} role="alert">{error}</p>}
      {complete ? <div className={styles.success} role="status">
        <span className={styles.rewardDiamond} aria-hidden="true">◇</span><div><strong>A new tool for the journey.</strong>
          <p><code>{level.reward}</code> added to your toolkit.</p></div>
        {next ? <button type="button" className={styles.primary} onClick={() => open(next.id, 'lesson')} data-continue="true">
          {next.chapter !== level.chapter ? 'Next chapter' : 'Continue'} <span aria-hidden="true">&rarr;</span>
        </button> : <span className={styles.finishBadge}>{Object.keys(progress.completed).length} / {levels.length} explored</span>}
      </div> : <div className={styles.helpBar}>
        <button type="button" disabled={hints >= level.hints.length} onClick={() => setHints((value) => value + 1)}>
          <span aria-hidden="true">✧</span> {hints ? 'A little more help' : 'A gentle hint'}
        </button>
        <button type="button" aria-expanded={showSample} onClick={() => setShowSample((value) => !value)}>
          {showSample ? 'Hide example' : visual ? 'One possible construction' : 'Sample proof'}
        </button>
        <span>No timer. No penalty for trying.</span>
      </div>}
      {hints > 0 && <div className={styles.hints} role="status">{level.hints.slice(0, hints).map((hint, i) =>
        <p key={hint}><span>{i + 1}</span>{hint}</p>)}</div>}
      {showSample && <div className={styles.sample}>
        <div><strong>{visual ? 'One construction that works' : 'One way to prove it'}</strong>
          <p>{visual ? 'Trace why these choices satisfy the rule. Loading the example does not earn a discovery; check it when ready.' : 'Try this proof one step at a time and watch how the goal changes.'}</p></div>
        <pre>{visual ? describeConstruction(level.puzzle, sample) : sample}</pre>
        <button type="button" onClick={() => {edit(sample); editor.current?.focus();}}>{visual ? 'Load this construction' : 'Use sample proof'}</button>
      </div>}
      {index === levels.length - 1 && Object.hasOwn(progress.completed, level.id) && <div className={styles.epilogue}>
        <span className={styles.eyebrow}>A TOOLKIT WORTH CARRYING</span><h3>One generator. Every degree.</h3>
        <p>You built injections, transported vectors, restricted to symmetries, and learned why one generator image determines a map from a principal free FI-module.</p>
        <small>These six chapters end here. Induction from general FB-modules, presentations, PD-modules and Whitney homology are still ahead.</small>
      </div>}
      </div>
    </section>
    <Inventory progress={progress} level={level} insert={insert} showFacts={showFacts} setShowFacts={setShowFacts}
      openProof={() => changeStage('challenge')} />
  </div>;
}

export default function FIAtlas() {
  const [progress, setProgress] = useState(initialProgress);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [resetPending, setResetPending] = useState(false);
  const [mapOpen, setMapOpen] = useState(true);
  const [restartEpoch, setRestartEpoch] = useState(0);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (saved !== null) setProgress(restoreProgress(saved));
    } catch (error) {
      setBlocked(true);
      setStorageError(`Could not load FI Atlas progress: ${error.message} The existing save has not been replaced. You can still explore in memory.`);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || blocked) return;
    try {window.localStorage.setItem(SAVE_KEY, JSON.stringify(progress));}
    catch (error) {
      setBlocked(true);
      setStorageError(`Could not save FI Atlas progress: ${error.message} Your current work remains here, but may be lost on refresh.`);
    }
  }, [progress, ready, blocked]);

  function open(id, stage) {
    if (!ready || !isUnlocked(progress, id)) return;
    setProgress((previous) => ({...previous, active: id, activeStage: stage ?? (previous.drafts[id] ? 'challenge' : 'lesson')}));
    setMapOpen(false);
    requestAnimationFrame(() => {
      document.getElementById('fi-level-title')?.focus({preventScroll: true});
      window.scrollTo({top: 0, behavior: 'auto'});
    });
  }

  function reset() {
    const fresh = initialProgress();
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(fresh));
      setBlocked(false); setStorageError('');
    } catch (error) {
      setBlocked(true);
      setStorageError(`Could not replace the saved journey: ${error.message} The new journey is in memory only.`);
    }
    setProgress(fresh); setResetPending(false); setMapOpen(true);
    setRestartEpoch((value) => value + 1);
    window.scrollTo({top: 0, behavior: 'auto'});
  }

  const earned = Object.keys(progress.completed).length;
  return <main className={styles.atlas} data-fi-atlas="true">
    <header className={styles.header}>
      <div className={styles.brand}><span className={styles.brandMark} aria-hidden="true">f</span>
        <div><p className={styles.eyebrow}>A PROOF ADVENTURE</p><h1>The FI Atlas<span>.</span></h1></div></div>
      <div className={styles.headerActions}><span className={styles.journeyCount}><strong>{earned}</strong> / {levels.length} discoveries</span>
        <button type="button" aria-expanded={mapOpen} aria-controls="fi-overworld" onClick={() => setMapOpen((value) => !value)}>
          {mapOpen ? 'Hide map' : 'World map'} <span aria-hidden="true">⌑</span>
        </button></div>
    </header>
    <div id="fi-overworld" hidden={!mapOpen}>{mapOpen && <WorldMap key={`${restartEpoch}:${levelById[progress.active].chapter}`} progress={progress} ready={ready} open={open} />}</div>
    {storageError && <p role="alert" className={styles.error}>{storageError}
      <button type="button" onClick={() => setResetPending(true)}>Replace this journey&apos;s save</button>
    </p>}
    <LevelWorkspace key={`${ready}:${restartEpoch}:${progress.active}`} progress={progress} ready={ready} open={open}
      updateDraft={(id, proof) => setProgress((previous) => ({...previous, drafts: {...previous.drafts, [id]: proof}}))}
      setStage={(activeStage) => setProgress((previous) => ({...previous, activeStage}))}
      onComplete={(id, proof) => setProgress((previous) => completeLevel(previous, id, proof))} />
    <footer className={styles.footer}>
      <span>{!ready ? 'Loading local progress...' : blocked ? 'Playing in memory · saving unavailable' : 'Progress saved in this browser'}</span>
      <div><Link to="/play/partition-worlds">Partition worlds</Link><button type="button" disabled={!ready} onClick={() => setResetPending(true)}>Restart journey</button></div>
      <details className={styles.checkerNote}>
        <summary>About proof checking</summary>
        <p id="fi-proof-explanation">This preview recognizes a limited set of proof paths. It is not connected to a Lean server:
          proof states and completion are simulated, not independently verified. Other valid Lean proofs may be unsupported.</p>
        <p>Visual constructions are checked directly against their finite mapping rules. A completed construction is not a proof of a general theorem.</p>
      </details>
    </footer>
    {resetPending && <div className={styles.resetConfirm} role="alert">
      <p>Replace this journey&apos;s saved proofs, constructions and discoveries? Your other games are not affected.</p>
      <button type="button" onClick={() => setResetPending(false)}>Keep my journey</button>
      <button type="button" onClick={reset}>Start a new journey</button>
    </div>}
    <noscript><p>This game needs JavaScript for its editor, proof feedback and local progress. No Lean proof checking is performed.</p></noscript>
  </main>;
}
