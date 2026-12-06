import React, {useEffect, useMemo, useRef, useState} from 'react';
import LatticeBoard from './LatticeBoard';
import {initialLevel, levels, solved, undo} from './model.mjs';
import {
  ENDPOINTS, POINT_SWAPS, SIGNAL_PAIR, SIGNAL_VERTICES, extraMove, extraProgress,
  extraSnapshot, gateCargo, ghostSignal, moveFeedback, relabel, signalFeedback, worlds,
} from './symmetry.mjs';
import styles from './styles.module.css';
import extra from './symmetry.module.css';

const empty = {};
const chargeLabel = (value) => value > 0 ? `+${value}` : String(value);

export function WorldGlyph({world}) {
  return <svg className={styles.worldPicture} viewBox="0 0 300 100" aria-hidden="true">
    {world === 2 ? <>
      <path d="M150 15Q260 10 225 75Q150 125 75 75Q40 10 150 15" />
      {[[150, 15], [225, 75], [75, 75]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="10" />)}
    </> : world === 3 ? <>
      <path d="M60 25H240M60 75H240M110 25L190 75M190 25L110 75" />
      {[50, 125, 200].map((x) => <rect key={x} x={x} y="35" width="50" height="30" rx="7" />)}
    </> : world === 5 ? <>
      <path d="M150 12L70 50L150 88L230 50L150 12M110 22L120 42M183 66L197 81M225 50V20H247V34H225" />
      <path d="M83 46Q150 8 218 46M205 38L218 46L205 49" />
      <circle cx="70" cy="50" r="10" /><circle cx="150" cy="88" r="7" />
    </> : <>
      <path d="M20 50H50Q70 0 90 50T130 50H170Q190 0 210 50T250 50H280" />
      <circle cx="90" cy="50" r="15" /><circle cx="210" cy="50" r="15" />
      <text x="90" y="55" textAnchor="middle" fill="currentColor">+</text>
      <text x="210" y="55" textAnchor="middle" fill="currentColor">-</text>
    </>}
  </svg>;
}

function Rack({blocks, target = false, label}) {
  return <div className={extra.rack} aria-label={label} data-target-rack={target}>
    {blocks.map((block, index) => <div key={index} className={extra.dock} data-dock={index + 1}>
      <small>Dock {index + 1}</small>
      <div className={extra.cargo} data-cargo={block.join('')}>
        {block.map((point) => <span key={point}>{point}</span>)}
      </div>
    </div>)}
  </div>;
}

function ChargePair({labels, charges, change, disabled = false, copy = false}) {
  return <div className={extra.chargePair}>
    {labels.map((label, index) => <div className={extra.signal} key={label}>
      {copy && <small>Ordered copy</small>}
      <code>{label}</code>
      {change ? <button type="button" className={extra.charge} data-charge-index={index}
        data-sign={charges[index]} disabled={disabled}
        aria-label={`Change charge on ${label}, currently ${chargeLabel(charges[index])}`}
        onClick={() => change(index, [0, 1, -1][([0, 1, -1].indexOf(charges[index]) + 1) % 3])}>
        {chargeLabel(charges[index])}
      </button> : <span className={extra.charge} data-sign={charges[index]}>{chargeLabel(charges[index])}</span>}
    </div>)}
  </div>;
}

export default function SymmetryPlay({level, progress, update, open}) {
  const world = worlds.find((item) => item.id === level.world);
  const siblings = levels.filter((item) => item.world === level.world);
  const index = siblings.indexOf(level);
  const state = useMemo(() => extraSnapshot(level, progress), [level, progress]);
  const done = solved(level, progress);
  const [message, setMessage] = useState(null);
  const [resetPending, setResetPending] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [hintStep, setHintStep] = useState(0);
  const heading = useRef(null);
  const dialog = useRef(null);
  const storyButton = useRef(null);
  const route = useMemo(() => level.route?.map((key) => relabel(key, state.permutation)) ?? [], [level, state.permutation]);
  const signal = level.kind === 'ghost' ? ghostSignal(state.permutation) : null;
  const charges = signal?.charges ?? state.charges;

  useEffect(() => {heading.current?.focus({preventScroll: true});}, []);
  useEffect(() => {
    if (storyOpen) dialog.current.showModal();
    else if (dialog.current.open) dialog.current.close();
  }, [storyOpen]);

  function act(action) {
    const result = extraMove(level, progress, action);
    if (result.error) {setMessage({error: true, text: result.error}); return;}
    update(result.state);
    const text = moveFeedback(level, state, extraSnapshot(level, result.state), action);
    setMessage(text ? {text} : null);
    setResetPending(false);
  }

  const initialInstruction = {
    orbit: 'Select your whole orbit, then check it. Tap again to remove a choice. Run the gate for a moving clue.',
    transport: 'Point switches move every node. Match the dashed route, not just its destination.',
    cargo: level.slotsOnly ? 'The top row is the delivery order. Dock switches reorder your cargo below.'
      : 'Point switches relabel the contents. Dock switches move the entire cargo.',
    gates: 'Two switch slots per lane. Use one Points and one Docks switch in each lane.',
    balance: state.removed.length < 2 ? 'Lift out the entry and exit. The middle nodes must stay.'
      : 'Tap a charge to cycle 0, +1, -1. Zero total is not enough: the signal must be nonzero.',
    ghost: 'Gold is +1; violet is -1. Bring the chamber home with the colors exchanged.',
    twins: state.phase === 0 ? 'Tune a nonzero signal unchanged by swapping copies.'
      : 'Now tune a nonzero signal that becomes its negative when the copies swap.',
  }[level.kind];
  const gateMismatch = level.kind === 'gates' && state.lanes.every((lane) => lane.length === 2) && !done;
  const echoMismatch = level.kind === 'twins' && state.after && !state.seals.includes(state.phase);
  const feedback = done ? level.discovery : message?.text ?? (gateMismatch
    ? 'Each lane needs both switch types, and the two programs must differ. Undo to revise.'
    : level.kind === 'orbit' && state.checked === false ? 'That set is not exactly the orbit. Revise the highlighted nodes and check again.'
      : echoMismatch ? signalFeedback(state)
      : initialInstruction);

  return <div className={`${styles.play} ${extra.experience}`} data-world-level={level.id} data-world-theme={world.theme}>
    <header className={styles.playHeader}>
      <button type="button" className={styles.back} onClick={() => open(null)}>&larr; Worlds</button>
      <span className={styles.eyebrow}>World {world.id} / {world.name}</span>
      <nav aria-label={`World ${world.id} levels`} className={styles.levelNav}>
        {siblings.map((item, i) => <button key={item.id} type="button" aria-label={`Level ${world.id}.${i + 1}: ${item.name}`}
          aria-current={item === level ? 'step' : undefined} onClick={() => open(item.id)}>{i + 1}</button>)}
      </nav>
    </header>
    <div className={styles.mission}>
      <div><h1 ref={heading} tabIndex="-1">{level.name}<span>.</span></h1><p>{level.mission}</p></div>
      <div className={styles.progress}>{extraProgress(level, progress)}
        {done && <button type="button" className={extra.replay} onClick={() => setResetPending(true)}>Replay</button>}
      </div>
    </div>

    {world.id === 2 ? <>
      <div className={extra.mapping} aria-label={level.kind === 'orbit' ? 'Gate relabeling' : 'Cumulative point relabeling'}>
        <span>{level.kind === 'orbit' ? 'Gate map' : 'Labels so far'}</span>
        {(level.gate ?? state.permutation).map((point, i) => <code key={i}>{i + 1}&rarr;{point}</code>)}
      </div>
      <LatticeBoard level={level} placed={empty} path={route} permutation={state.permutation}
        marked={state.caught} reference={level.target} beacon={level.seed}
        focusKey={level.seed ? relabel(level.seed, state.permutation) : undefined}
        onPick={level.kind === 'orbit' ? (key) => act({type: 'catch', key}) : undefined} />
    </> : <div className={extra.stage} data-symmetry-stage={level.kind}>
      {level.kind === 'cargo' && <div className={extra.delivery} data-combined={!level.slotsOnly}>
        <div>
          <p className={extra.caption}>Target docks</p>
          <Rack blocks={level.targetBlocks} target label="Target cargo" />
        </div>
        <div className={extra.transfer} aria-hidden="true">&darr;</div>
        <div>
          <p className={extra.caption}>Your cargo</p>
          <Rack blocks={state.blocks} label="Current cargo" />
        </div>
        {!level.slotsOnly && <p className={extra.badges}>
          <span data-used={state.pointUsed}>Point switch {state.pointUsed ? 'used' : 'needed'}</span>
          <span data-used={state.dockUsed}>Dock switch {state.dockUsed ? 'used' : 'needed'}</span>
        </p>}
      </div>}
      {level.kind === 'gates' && <div className={extra.lanes}>
        {state.lanes.map((lane, i) => <section key={i} className={extra.lane} data-lane={i}>
          <div className={extra.program}><strong>Lane {i + 1}</strong>
            {[0, 1].map((step) => <span key={step} data-installed={Boolean(lane[step])}>{lane[step] ?? `Switch ${step + 1}`}</span>)}
          </div>
          <Rack blocks={gateCargo(level.startBlocks, lane)} label={`Lane ${i + 1} cargo`} />
          <div className={extra.laneControls}>
            {['points', 'docks'].map((operation) => <button key={operation} type="button" disabled={lane.length === 2}
              data-gate={operation} onClick={() => act({type: 'gate', lane: i, operation})}>
              {operation === 'points' ? 'Points 2' : 'Docks 1'} &harr; {operation === 'points' ? '3' : '2'}
            </button>)}
          </div>
        </section>)}
      </div>}
      {level.kind === 'balance' && <div className={extra.interval}>
        <svg className={extra.intervalLines} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {!state.removed.includes(ENDPOINTS[0]) && <path d="M50 10L25 50M50 10L75 50" />}
          {!state.removed.includes(ENDPOINTS[1]) && <path d="M50 90L25 50M50 90L75 50" />}
        </svg>
        <button type="button" className={extra.endpoint} data-remove={ENDPOINTS[0]}
          aria-pressed={state.removed.includes(ENDPOINTS[0])} onClick={() => act({type: 'remove', key: ENDPOINTS[0]})}>
          {state.removed.includes(ENDPOINTS[0]) ? 'Entry removed - restore?' : 'Lift out entry: 1|2|3|4'}
        </button>
        <ChargePair labels={SIGNAL_VERTICES} charges={charges} change={(i, value) => act({type: 'charge', index: i, value})}
          disabled={state.removed.length !== 2} />
        <button type="button" className={extra.endpoint} data-remove={ENDPOINTS[1]}
          aria-pressed={state.removed.includes(ENDPOINTS[1])} onClick={() => act({type: 'remove', key: ENDPOINTS[1]})}>
          {state.removed.includes(ENDPOINTS[1]) ? 'Exit removed - restore?' : 'Lift out exit: 12|34'}
        </button>
        <p className={extra.total}>Total charge: <strong>{charges[0] + charges[1]}</strong></p>
      </div>}
      {level.kind === 'ghost' && <div className={extra.ghost}>
        <p className={extra.chamber}>Chamber <code>{signal.pair}</code>
          <span data-home={signal.pair === SIGNAL_PAIR}>{signal.pair === SIGNAL_PAIR ? 'Home' : 'Away from 12|34'}</span>
        </p>
        <ChargePair labels={signal.vertices} charges={charges} />
        <p className={extra.caption}>Target at home: -1 on {SIGNAL_VERTICES[0]}, +1 on {SIGNAL_VERTICES[1]}</p>
        <p className={extra.caption}>The endpoints are absent. There is no edge between these vertices.</p>
      </div>}
      {level.kind === 'twins' && <div className={extra.twins}>
        <p className={extra.caption}>Signal {state.phase + 1}: {state.phase === 0 ? 'unchanged' : 'sign-reversed'} by a copy swap</p>
        <ChargePair labels={['12 then 34', '34 then 12']} copy charges={charges}
          change={(i, value) => act({type: 'charge', index: i, value})} disabled={state.seals.includes(state.phase)} />
        <div className={extra.swapResult} role="status">
          {state.after ? <>Before: {state.before.map(chargeLabel).join(', ')} &rarr; After: <strong>{state.after.map(chargeLabel).join(', ')}</strong>
            <span>{state.seals.includes(state.phase) ? 'Signal captured' : 'Retune and try again'}</span></>
            : 'Each ordered copy holds its own interval cycle. Tap the coefficients to tune their combination.'}
        </div>
        {!done && <button type="button" className={styles.primary} onClick={() =>
          act({type: state.seals.includes(0) && state.phase === 0 ? 'next-signal' : 'swap-copies'})}>
          {state.seals.includes(0) && state.phase === 0 ? 'Tune the second signal' : 'Swap copies'}
        </button>}
      </div>}
    </div>}

    <div className={styles.controls}>
      <div className={styles.feedback} role="status" aria-atomic="true"
        data-error={message?.error || gateMismatch || echoMismatch || (level.kind === 'orbit' && state.checked === false)} data-done={done}>
        {done && <strong>Level cleared. </strong>}{feedback}
      </div>
      {level.kind === 'orbit' && <div className={extra.orbitControls}>
        <button type="button" onClick={() => act({type: 'run'})} aria-label={`Run gate: ${level.gateName}`}>Run gate &rarr;</button>
        {!done && <button type="button" className={styles.primary} onClick={() => act({type: 'check-orbit'})}>Check orbit</button>}
      </div>}
      {(['transport', 'ghost'].includes(level.kind) || (level.kind === 'cargo' && !level.slotsOnly)) &&
        <div className={extra.switches} role="group" aria-label="Point switches">
          <span>Points</span>{POINT_SWAPS.map(([first, second]) => <button type="button" key={`${first}-${second}`}
            data-point-switch={`${first}-${second}`} aria-label={`Swap points ${first} and ${second}`}
            onClick={() => act({type: 'points', first, second})}>{first}&harr;{second}</button>)}
        </div>}
      {level.kind === 'cargo' && <div className={extra.switches} role="group" aria-label="Dock switches">
        <span>Docks</span>{state.blocks.slice(1).map((_, first) => <button key={first} type="button"
          data-dock-switch={`${first}-${first + 1}`} onClick={() => act({type: 'docks', first, second: first + 1})}>
          {first + 1}&harr;{first + 2}</button>)}
      </div>}
      <div className={styles.bottomRow}>
        {resetPending ? <div className={styles.confirm} role="group" aria-label="Confirm level restart">
          <span>{done ? 'Play again?' : 'Restart?'}</span><button type="button" onClick={() => setResetPending(false)}>Keep playing</button>
          <button type="button" onClick={() => {update(initialLevel(level)); setResetPending(false); setMessage(null); setHintStep(0);}}>Restart</button>
        </div> : <>
          <div className={styles.actions}>
            <button type="button" disabled={!progress.actions.length} onClick={() => {update(undo(level, progress)); setMessage(null);}}>Undo</button>
            {!done && <><button type="button" onClick={() => setResetPending(true)}>Restart</button>
              <button type="button" onClick={() => {
                setMessage({text: hintStep === 0 ? `Clue: ${level.clue}` : `One solution: ${level.hint}`});
                setHintStep(1);
              }}>Hint</button></>}
            <button type="button" ref={storyButton} onClick={() => setStoryOpen(true)}>Thesis thread</button>
          </div>
          {done && <button type="button" className={styles.primary}
            onClick={() => open(siblings[index + 1]?.id ?? null)}>{siblings[index + 1] ? 'Next level' : 'World map'} &rarr;</button>}
        </>}
      </div>
    </div>
    <dialog className={extra.story} ref={dialog} onCancel={() => setStoryOpen(false)}
      onClose={() => {setStoryOpen(false); storyButton.current?.focus();}} aria-labelledby="thesis-thread-title">
      <h2 id="thesis-thread-title">{world.name}: the thesis thread</h2>
      <p>{world.story}</p><p>{level.discovery}</p>
      <a href={world.source} target="_blank" rel="noreferrer">{world.reference} - read the companion chapter</a>
      <button type="button" onClick={() => setStoryOpen(false)}>Back to the game</button>
    </dialog>
  </div>;
}
