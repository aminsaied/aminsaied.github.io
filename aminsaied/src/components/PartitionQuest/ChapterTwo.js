import React, {useEffect, useRef, useState} from 'react';
import {
  actionRoute, challengeSolved, currentLift, cycleImage, IDENTITY, INTERIOR,
  intervalVertices, orderedImage, ORDERED_START, PAIR, POINT_SWAPS, relabel,
  ROUTE_TARGET, squarePaths, START5, TARGET5,
} from './chapter.mjs';
import {coverEdges, getPartition, keyOf, letter, letterLabel} from './lattice.mjs';
import PartitionDiagram from './PartitionDiagram';
import styles from './styles.module.css';

function LetterGrouping({blocks, ordered = false}) {
  return (
    <span className={`${styles.grouping} ${ordered ? styles.orderedGrouping : ''}`} role="img"
      aria-label={blocks.map((block, index) =>
        `${ordered ? `slot ${index === 0 ? 'A' : 'B'}` : 'group'} ${block.map(letter).join(', ')}`).join('; ')}>
      {blocks.map((block, index) => (
        <span className={styles.slotGroup} key={index}>
          {ordered && <strong>{index === 0 ? 'A' : 'B'}</strong>}
          <span className={styles.miniGroup}>{block.map((point) => <span key={point}>{letter(point)}</span>)}</span>
        </span>
      ))}
    </span>
  );
}

function LetterRoute({route, title}) {
  return (
    <div className={styles.letterRoute}>
      <span className={styles.smallLabel}>{title}</span>
      <ol className={styles.route}>
        {route.map((key, index) => (
          <li key={index}>
            <span className={styles.checkpointLabel}>{index === 0 ? 'Start' : `Step ${index}`}</span>
            <span className={styles.routeNotation}>{letterLabel(key)}</span>
            {index < route.length - 1 && <span className={styles.routeArrow} aria-hidden="true">&rarr;</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}

function LetterControls({lift, send, disabled, slots = false, points = true}) {
  return (
    <div className={styles.actionControls}>
      <fieldset disabled={disabled}>
        <legend>Letter controls <span>/ left S4 action</span></legend>
        <div className={styles.permutationReadout} aria-label="Current letter mapping">
          {IDENTITY.map((point, index) => <span key={point}>{letter(point)} &rarr; <strong>{letter(lift.permutation[index])}</strong></span>)}
        </div>
        {points && <div className={styles.swapButtons}>
          {POINT_SWAPS.map(([first, second]) => (
            <button type="button" className={styles.secondaryButton} key={`${first}${second}`}
              data-swap={`${first}${second}`} aria-label={`Swap letters ${letter(first)} and ${letter(second)}`}
              onClick={() => send({type: 'letters', first, second})}>
              {letter(first)} &harr; {letter(second)}
            </button>
          ))}
        </div>}
      </fieldset>
      {slots && <fieldset disabled={disabled} className={styles.slotControls}>
        <legend>Block-slot control <span>/ right S2 action</span></legend>
        <button type="button" className={styles.secondaryButton} aria-pressed={lift.swapped}
          data-slot-swap="true" onClick={() => send({type: 'slots'})}>Exchange slots A &harr; B</button>
        <p>Moves whole blocks between slots. Does not change the letter mapping.</p>
      </fieldset>}
    </div>
  );
}

function OrderedCopies({lift}) {
  const image = orderedImage(lift);
  const canonical = getPartition(keyOf(image));
  const copies = [canonical, [...canonical].reverse()];
  return (
    <div className={styles.liftCopies}>
      {copies.map((blocks, index) => {
        const active = JSON.stringify(blocks) === JSON.stringify(image);
        return <div key={index} data-active={active}>
          <span className={styles.smallLabel}>{active ? 'Current ordered copy' : 'The other ordered copy'}</span>
          <LetterGrouping blocks={blocks} ordered />
        </div>;
      })}
      <p>Two ordered copies over the same room: <strong>{letterLabel(keyOf(image))}</strong>.</p>
    </div>
  );
}

function IntervalBoard({state, send, disabled}) {
  const [selected, setSelected] = useState(null);
  const [room, setRoom] = useState(null);
  const board = useRef(null);
  const discoveries = useRef(null);
  const focusAfterMerge = useRef(false);
  const groups = getPartition(state.path.at(-1));
  const completeRooms = state.rooms.length === INTERIOR.length;
  useEffect(() => {
    if (focusAfterMerge.current) {
      (completeRooms ? discoveries : board).current?.focus({preventScroll: true});
      focusAfterMerge.current = false;
    }
  }, [state.path, completeRooms]);
  function chooseGroup(key) {
    if (selected === null || selected === key) setSelected(selected === key ? null : key);
    else {
      focusAfterMerge.current = true;
      send({type: 'merge', first: groups.findIndex((b) => b.join('') === selected),
        second: groups.findIndex((b) => b.join('') === key)});
      setSelected(null);
    }
  }
  function chooseRoom(key) {
    if (room === null || room === key) setRoom(room === key ? null : key);
    else {
      send({type: 'link', first: room, second: key});
      setRoom(null);
    }
  }
  return (
    <>
      <div className={styles.targetRow}>
        <div><span className={styles.smallLabel}>Start</span><LetterGrouping blocks={getPartition(START5)} /></div>
        <span aria-hidden="true">&rarr;</span>
        <div><span className={styles.smallLabel}>Destination</span><LetterGrouping blocks={getPartition(TARGET5)} /></div>
      </div>
      <p className={styles.puzzleProgress}><strong>{state.rooms.length} / 8</strong> rooms collected <span>&middot;</span> <strong>{state.links.length} / 9</strong> inner links connected</p>
      {!completeRooms && <>
        <p className={styles.smallLabel}>Click two groups to merge. Letters replace numbers; the rule is unchanged.</p>
        <div className={styles.mergeBoard} role="group" ref={board} tabIndex={-1} aria-label="Five-letter merge board"
          onKeyDown={(event) => {if (event.key === 'Escape') setSelected(null);}}>
          {groups.map((block) => <button type="button" className={styles.bubble}
            key={block.join('')} data-letter-group={block.join('')}
            aria-label={`Group ${block.map(letter).join(', ')}`} aria-pressed={selected === block.join('')}
            disabled={disabled || groups.length < 2}
            onClick={() => chooseGroup(block.join(''))}>
            {block.map((point) => <span className={styles.token} key={point}>{letter(point)}</span>)}
          </button>)}
        </div>
        <p className={styles.boardInstruction} aria-live="polite">{selected
          ? `Group ${selected.split('').map((point) => letter(Number(point))).join(', ')} selected. Choose another.`
          : 'Explore different routes. Only new groupings strictly between the endpoints count.'}</p>
        <LetterRoute route={state.path} title="This route" />
        <div className={styles.boardControls}>
          <button type="button" className={styles.secondaryButton} disabled={disabled || state.path.length === 1}
            onClick={() => {setSelected(null); send({type: 'undo'});}}>&larr; Undo merge</button>
          <button type="button" className={styles.secondaryButton} disabled={disabled}
            onClick={() => {setSelected(null); send({type: 'restart-route'});}}>Start another route</button>
        </div>
      </>}
      <h3 className={styles.puzzleSubheading} ref={discoveries} tabIndex={-1}>Connect your discoveries</h3>
      <p className={styles.smallLabel}>Select two rooms to add a single-merge link. Endpoint links are drawn for you.</p>
      {state.rooms.length === 0 && <p>No rooms collected yet. Start by merging two letters.</p>}
      {[4, 3].map((count) => (
        <div key={count} className={styles.roomRow} role="group" aria-label={`${count}-group discoveries`}
          onKeyDown={(event) => {if (event.key === 'Escape') setRoom(null);}}>
          {state.rooms.filter((key) => getPartition(key).length === count).map((key) => (
            <button type="button" className={styles.roomButton} key={key} data-room={key}
              aria-pressed={room === key} disabled={disabled} onClick={() => chooseRoom(key)}>
              <span>{letterLabel(key)}</span><small>{count} groups</small>
            </button>
          ))}
        </div>
      ))}
      <p className={styles.selectionNote} aria-live="polite">{room ? `${letterLabel(room)} selected. Choose a room to connect.` : 'No room selected.'}</p>
      {state.links.length > 0 && <details>
        <summary>{state.links.length} recorded links</summary>
        <ul className={styles.linkInventory}>{state.links.map((link) =>
          <li key={link}>{link.split('>').map(letterLabel).join(' → ')}</li>)}</ul>
      </details>}
      <button type="button" className={styles.quietButton} disabled={disabled || state.links.length === 0}
        onClick={() => send({type: 'undo-link'})}>Undo last link</button>
    </>
  );
}

function SquareBoard({state, send, disabled}) {
  const round = Math.min(state.round, 1);
  const first = round === 0 ? ['Swap letters a / b', 'Exchange slots A / B'] : ['Swap letters a / b', 'Swap letters b / c'];
  return (
    <>
      <p className={styles.puzzleProgress}>Experiment {round + 1} / 2 &middot; {round === 0 ? 'Letters and slots' : 'Two letter swaps'}</p>
      <fieldset disabled={disabled} className={styles.prediction}>
        <legend>Will the final ordered partitions match?</legend>
        {['same', 'different'].map((value) => <button type="button" key={value}
          className={styles.secondaryButton} aria-pressed={state.prediction === value}
          data-prediction={value} onClick={() => send({type: 'predict', value})}>
          {value === 'same' ? 'Same result' : 'Different results'}
        </button>)}
      </fieldset>
      <div className={styles.squareLanes}>
        {[0, 1].map((lane) => (
          <div className={styles.squareLane} key={lane}>
            <span className={styles.smallLabel}>{lane === 0 ? 'Path one' : 'Path two'}</span>
            <LetterGrouping blocks={ORDERED_START} ordered />
            {[1, 2].map((step) => <React.Fragment key={step}>
              <p>&darr; {first[lane === 0 ? step - 1 : 2 - step]}</p>
              {state.step >= step
                ? <><LetterGrouping blocks={orderedImage(squarePaths(round, step)[lane])} ordered />
                  <p className={styles.laneMapping}>{squarePaths(round, step)[lane].permutation
                    .map((image, index) => `${letter(index + 1)} → ${letter(image)}`).join(', ')}</p></>
                : <div className={styles.unplayedStep}>Run step {step} to reveal</div>}
            </React.Fragment>)}
          </div>
        ))}
      </div>
      <div className={styles.boardControls}>
        <button type="button" className={styles.primaryButton} disabled={disabled || !state.prediction || state.step === 2}
          data-square-step="true" onClick={() => send({type: 'step'})}>Run step {Math.min(2, state.step + 1)} on both paths</button>
        <button type="button" className={styles.secondaryButton} disabled={disabled || state.step !== 2}
          data-check-answer="true" onClick={() => send({type: 'check'})}>
          {round === 0 ? 'Check and try two letter swaps' : 'Check prediction'}
        </button>
      </div>
    </>
  );
}

function CycleBoard({state, send, disabled}) {
  const task = Math.min(state.task, 2);
  const lift = currentLift(state);
  const image = cycleImage(lift);
  const vertices = task === 0 ? intervalVertices(PAIR) : image.vertices;
  return (
    <>
      <p className={styles.puzzleProgress}>Discovery {task + 1} / 3 &middot; {['Balance a signal', 'Find the hidden flip', 'Separate the block sectors'][task]}</p>
      <div className={styles.targetRow}>
        <div><span className={styles.smallLabel}>Underlying partition</span><LetterGrouping blocks={getPartition(image.pair)} /></div>
        <p>Open interval below this partition.<br />No endpoints. No edges.</p>
      </div>
      <div className={styles.cycleVertices}>
        {vertices.map((key, index) => (
          <div key={key}>
            <span className={styles.smallLabel}>Isolated checkpoint</span>
            <span className={styles.routeNotation}>{letterLabel(key)}</span>
            {task === 0 ? <label>Weight
              <select aria-label={`Weight at ${letterLabel(key)}`} data-weight={index} disabled={disabled}
                value={state.coefficients[index]} onChange={(event) => send({type: 'weight', index, value: Number(event.target.value)})}>
                <option value={-1}>-1</option><option value={0}>0</option><option value={1}>+1</option>
              </select>
            </label> : <strong className={styles.cycleWeight}>{image.sign * (index === 0 ? 1 : -1) > 0 ? '+1' : '-1'}</strong>}
          </div>
        ))}
      </div>
      {task === 0 ? <p className={styles.signalReadout}>Total weight: <strong>{state.coefficients[0] + state.coefficients[1]}</strong>. Aim for zero with a nonzero signal.</p>
        : <p className={styles.signalReadout} aria-live="polite">Transported cycle: <strong>{image.sign > 0 ? '+z' : '-z'}</strong> at {letterLabel(image.pair)}.
          <small>Here z means +1 at the first displayed checkpoint and -1 at the second, before the sign is applied.</small></p>}
      {task === 1 && <LetterControls lift={lift} send={send} disabled={disabled} />}
      {task === 2 && <>
        <p className={styles.conceptCopy}>Attach the same reference cycle z to each ordering of the two blocks. Call these vectors vAB and vBA.
          Reordering the blocks exchanges the copies, not the two interval vertices.</p>
        <OrderedCopies lift={lift} />
        <div className={styles.sectorPredictions}>
          {['Block-symmetric sum: vAB + vBA', 'Block-antisymmetric difference: vAB - vBA'].map((name, index) => (
            <fieldset key={name} disabled={disabled}>
              <legend>{name}</legend>
              <label>After a slot swap, the signal is
                <select data-sector-prediction={index} value={state.predictions[index] ?? ''} onChange={(event) =>
                  send({type: 'sector-predict', index, value: Number(event.target.value)})}>
                  <option value="" disabled>Choose a sign</option><option value={1}>Unchanged (+1)</option><option value={-1}>Reversed (-1)</option>
                </select>
              </label>
              {lift.swapped && <p>Observed: <strong>{(index === 0 ? image.symmetric : image.antisymmetric) > 0 ? '+1, unchanged' : '-1, reversed'}</strong></p>}
            </fieldset>
          ))}
        </div>
        <LetterControls lift={lift} send={send} disabled={disabled} slots points={false} />
      </>}
      <button type="button" className={styles.primaryButton} data-check-answer="true" disabled={disabled}
        onClick={() => send({type: 'check'})}>{['Check balanced signal', 'Check hidden flip', 'Check both sector predictions'][task]}</button>
      <details className={styles.conceptNote}>
        <summary>Why is this homology, not just colored dots?</summary>
        <p>The order complex of this open interval is two isolated vertices. Reduced zero-cycles are formal combinations whose coefficients sum to zero.
          There are no edges, so there are no nonzero boundaries to quotient out. The difference of the two vertices spans a one-dimensional reduced homology space.</p>
        <p>Each of the three two-pair partitions has such a space. Remembering the two possible block orders gives six dimensions in total,
          with commuting left S4 and right S2 actions. We are showing just type (2,2), not all of extended Whitney homology.</p>
      </details>
    </>
  );
}

export function ChallengeBoard({level, state, send, ready}) {
  const disabled = !ready || challengeSolved(level, state);
  if (level === 4) return <IntervalBoard state={state} send={send} disabled={disabled} />;
  if (level === 7) return <SquareBoard state={state} send={send} disabled={disabled} />;
  if (level === 8) return <CycleBoard state={state} send={send} disabled={disabled} />;
  const lift = currentLift(state);
  const source = actionRoute(level, state);
  const route = source.map((key) => relabel(key, lift.permutation));
  return (
    <>
      {level === 5 ? <>
        <p className={styles.puzzleProgress}>Puzzle {Math.min(state.stage + 1, 2)} / 2 &middot; {state.stage === 0 ? 'Transport a whole route' : 'Fix the destination, move the route'}</p>
        <LetterRoute route={state.stage === 0 ? ROUTE_TARGET : source} title={state.stage === 0 ? 'Target route / match every checkpoint' : 'Original route / keep the endpoint, change the middle'} />
        <LetterRoute route={route} title="Your current route" />
      </> : <>
        <div className={styles.targetRow}>
          <div><span className={styles.smallLabel}>Target ordered blocks</span><LetterGrouping blocks={[[3, 4], [1, 2]]} ordered /></div>
          <p>Target mapping:<br />a &rarr; a, b &rarr; c, c &rarr; b, d &rarr; d</p>
        </div>
        <OrderedCopies lift={lift} />
      </>}
      <LetterControls lift={lift} send={send} disabled={disabled} slots={level === 6} />
      <button type="button" className={styles.primaryButton} disabled={disabled}
        data-check-answer="true" onClick={() => send({type: 'check'})}>
        {level === 6 ? 'Check both targets' : state.stage === 0 ? 'Check route and open the next puzzle' : 'Check fixed-room action'}
      </button>
    </>
  );
}

export function ChallengeMap({level, state, send}) {
  if (level === 4) {
    const keys = state.open ? INTERIOR : [START5, ...INTERIOR, TARGET5];
    const inventory = keys.map(getPartition);
    const connections = [
      ...state.links.map((link) => link.split('>')),
      ...(!state.open ? coverEdges(inventory).filter(([a, b]) => a === START5 || b === TARGET5) : []),
    ];
    return (
      <section className={styles.mapSection} aria-labelledby="quest-interval-heading">
        <div className={styles.mapHeading}>
          <div><p className={styles.eyebrow}>Your reconstructed interval</p><h2 id="quest-interval-heading">{state.open ? 'Only what is between.' : 'Make every branch visible.'}</h2></div>
          <button type="button" className={styles.secondaryButton} aria-pressed={state.open}
            onClick={() => send({type: 'open'})}>{state.open ? 'Restore endpoints' : 'Remove endpoints'}</button>
        </div>
        <p className={styles.mapIntro}>This is the interval from a | b | c | d | e to abc | de, not the entire five-letter lattice.
          Dots are undiscovered rooms. Only the inner links you found are drawn.</p>
        <PartitionDiagram inventory={inventory} connections={connections}
          visible={[...state.rooms, ...(state.open ? [] : [START5, TARGET5])]}
          route={state.path} current={state.path.at(-1)} goal={state.open ? undefined : TARGET5} letters
          description="Reconstructed interval, with discovered rooms and recorded single-merge links." />
        <p className={styles.mapIntro}>Rooms: {state.rooms.map(letterLabel).join('; ') || 'none collected yet'}.</p>
        {state.open && <p className={styles.conceptCopy}>Removing both endpoints makes this an <strong>open interval</strong>.
          Its groupings and chains are the raw material for an order complex. A line crossing in this drawing is not a vertex.</p>}
      </section>
    );
  }
  if (level === 7) return <p className={styles.conceptCopy}>Both experiments use the same two-block layer.
    S4 permutes four letters; S2 permutes two block positions. Other block-count layers have their own slot groups.</p>;
  if (level === 8 && state.task === 0) return null;
  const lift = currentLift(state);
  const source = actionRoute(level, state);
  const route = source.map((key) => relabel(key, lift.permutation));
  const reference = level === 5 && state.stage === 0 ? ROUTE_TARGET : source;
  return (
    <section className={styles.mapSection} aria-labelledby="quest-action-map-heading">
      <p className={styles.eyebrow}>The whole four-letter lattice / 15 rooms, 31 links</p>
      <h2 id="quest-action-map-heading">Move the labels. Keep the connections.</h2>
      <p className={styles.mapIntro}>Every letter swap moves all the rooms at once. Green follows your route; dashed rose marks {level === 5 && state.stage === 0 ? 'the target route' : 'the original route'}.
        A block-slot exchange changes the ordered copy, not this underlying map.</p>
      <div className={styles.mapControlDock}>
        <LetterControls lift={lift} send={send} disabled={challengeSolved(level, state)}
          slots={level === 6 || level === 8 && state.task >= 2}
          points={level !== 8 || state.task === 1} />
        {(level === 6 || level === 8 && state.task >= 2) && <p className={styles.mapSlotReadout} aria-live="polite">
          Current ordered copy: <strong>A = {orderedImage(lift)[0].map(letter).join('')}</strong>, <strong>B = {orderedImage(lift)[1].map(letter).join('')}</strong>.
        </p>}
      </div>
      <PartitionDiagram route={route} reference={reference} current={route.at(-1)} goal={reference.at(-1)}
        permutation={lift.permutation} letters description={`Full partition lattice after relabeling. Current route: ${route.map(letterLabel).join(' then ')}.`} />
      <details className={styles.mapDetails}>
        <summary>Read the relabeling without the animation</summary>
        <p>Letter mapping: {lift.permutation.map((image, index) => `${letter(index + 1)} becomes ${letter(image)}`).join('; ')}.</p>
        <p>Current route: {route.map(letterLabel).join(' → ')}.</p>
        <p>Every single-merge edge is carried to another single-merge edge. This map branches and rejoins; it is a lattice, not a tree.</p>
      </details>
    </section>
  );
}
