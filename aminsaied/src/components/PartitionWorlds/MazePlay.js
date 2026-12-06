import React, {useEffect, useMemo, useRef, useState} from 'react';
import {getPartition} from '../PartitionQuest/lattice.mjs';
import {MovingRoom} from '../PartitionQuest/PartitionDiagram';
import {placeLabels} from '../PartitionBuilder/labels.mjs';
import {initialLevel, levels, undo} from './model.mjs';
import {
  edgeKey, gateDestination, mazeHint, mazeImage, mazeMove, mazeSnapshot, readLocation, walkingNeighbors,
} from './maze.mjs';
import styles from './styles.module.css';
import maze from './maze.module.css';

function MovingPassage({a, b, ...props}) {
  const values = [a.x, a.y, b.x, b.y];
  const previous = useRef(values);
  const animations = useRef([]);
  useEffect(() => {
    if (values.some((value, i) => value !== previous.current[i])
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animations.current.forEach((animation) => animation.beginElement());
    }
    previous.current = values;
  }, [a.x, a.y, b.x, b.y]);
  return <line {...props} x1={a.x} y1={a.y} x2={b.x} y2={b.y}>
    {['x1', 'y1', 'x2', 'y2'].map((attribute, i) => <animate key={attribute}
      ref={(element) => {animations.current[i] = element;}} attributeName={attribute}
      from={previous.current[i]} to={values[i]} begin="indefinite" dur="0.45s" />)}
  </line>;
}

function MazeBoard({level, state, preview, move, done, exhausted}) {
  const svg = useRef(null);
  const [size, setSize] = useState({width: 900, height: 400});
  const [inspected, setInspected] = useState(null);
  const ordered = level.rooms.length > 1;
  const compact = level.keys.length > 5 && size.width < 680;
  const neighbors = walkingNeighbors(level, state.position);
  const ranks = [...new Set(level.keys.map((key) => getPartition(key).length))].sort((a, b) => b - a);
  const positions = new Map();
  const roomWidth = size.width / level.rooms.length;
  const inset = ordered ? 32 : compact ? 28 : 48;
  level.rooms.forEach((_, room) => {
    ranks.forEach((rank, row) => {
      const keys = level.keys.filter((key) => getPartition(key).length === rank);
      keys.forEach((key, column) => positions.set(`${room}:${key}`, {
        x: room * roomWidth + (keys.length === 1 ? roomWidth / 2 : inset + column * (roomWidth - inset * 2) / (keys.length - 1)),
        y: (ordered ? 58 : 32) + row * (size.height - (ordered ? 84 : 58)) / (ranks.length - 1),
      }));
    });
  });
  const landing = preview ? gateDestination(level, state.position, preview) : null;
  const labelKeys = compact ? [...new Set([state.position, ...[inspected, landing].filter(Boolean)])] : [];
  const labels = placeLabels(labelKeys.map((location) => ({
    ...positions.get(location), key: location, text: readLocation(location).key, side: 'above',
  })), {width: size.width, height: size.height, scale: 1, avoid: positions.get(state.position)});
  const player = positions.get(state.position);
  const exit = positions.get(level.finish);
  const room = readLocation(state.position).room;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
        setSize({width: entry.contentRect.width, height: entry.contentRect.height});
      }
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {setInspected(null);}, [state.position]);

  function activate(location) {
    setInspected(location);
    if (location !== state.position) move(location);
  }

  return <figure className={maze.board}>
    <svg ref={svg} viewBox={`0 0 ${size.width} ${size.height}`} role="group"
      aria-label="Maze. Walk to a lit neighbor; red bars are walls." data-maze-board={level.id}>
      {ordered && level.rooms.map((blocks, i) => <g key={i} className={maze.room} data-active={room === i}>
        <rect x={i * roomWidth + 4} y="3" width={roomWidth - 8} height={size.height - 6} rx="10" />
        <text x={(i + 0.5) * roomWidth} y="19">Room {i === 0 ? 'A' : 'B'}: {blocks.map((block) => block.join('')).join(' then ')}</text>
      </g>)}
      {level.connections.map(([from, to]) => {
        const mapped = [from, to].map((location) => mazeImage(level, location, state.permutation, state.swapped));
        const blocked = level.walls.some((edge) => edgeKey(...edge) === edgeKey(...mapped));
        return <MovingPassage key={edgeKey(from, to)} a={positions.get(mapped[0])} b={positions.get(mapped[1])}
          className={maze.passage} data-blocked={blocked} data-near={mapped.includes(state.position)}
          data-maze-edge={edgeKey(...mapped)} />;
      })}
      {level.walls.map(([from, to], i) => {
        const a = positions.get(from), b = positions.get(to);
        const fraction = [0.38, 0.62, 0.5][i % 3];
        const x = a.x + (b.x - a.x) * fraction, y = a.y + (b.y - a.y) * fraction;
        const angle = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        return <g key={edgeKey(from, to)} transform={`translate(${x} ${y}) rotate(${angle})`}
          className={maze.wall} data-near={from === state.position || to === state.position} data-maze-wall={edgeKey(from, to)}>
          <path d="M0 -7V7" /><path d="M-3 -7H3M-3 7H3" />
        </g>;
      })}
      <g className={maze.exit} transform={`translate(${exit.x + (compact ? 12 : 24)} ${exit.y - 18})`}
        data-maze-exit={level.finish} aria-hidden="true">
        <path d="M0 27V0H15V11H0" /><text x="18" y="9">EXIT</text>
      </g>
      {level.locations.map((origin) => {
        const location = mazeImage(level, origin, state.permutation, state.swapped);
        const {x, y} = positions.get(location), {key} = readLocation(location);
        const fontSize = ordered ? 10 : size.width > 700 ? 14 : 12;
        const width = Math.max(38, key.length * fontSize * 0.62 + 12);
        const open = neighbors.includes(location);
        return <MovingRoom key={origin} x={x} y={y} className={maze.node} data-maze-node={location} data-origin={origin}
          data-open={open && !done && !exhausted} data-current={location === state.position} data-goal={location === level.finish}
          role="button" tabIndex="0" aria-disabled={done || exhausted}
          aria-label={`${key}${ordered ? `, room ${readLocation(location).room === 0 ? 'A' : 'B'}` : ''}${location === state.position ? ', you are here' : location === level.finish ? ', exit' : open ? ', open passage' : ''}`}
          onPointerEnter={() => setInspected(location)}
          onPointerLeave={(event) => {if (event.pointerType !== 'touch') setInspected(null);}}
          onFocus={() => setInspected(location)} onClick={() => activate(location)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); activate(location);}
          }}>
          <title>{key}</title>
          {compact ? <><circle className={maze.hit} r="16" /><circle className={maze.dot} r="7" /></>
            : <><rect x={-width / 2} y="-12" width={width} height="24" rx="7" />
              <text y={fontSize * 0.33} style={{fontSize}}>{key}</text></>}
        </MovingRoom>;
      })}
      {landing && landing !== state.position && <circle className={maze.landing}
        cx={positions.get(landing).x} cy={positions.get(landing).y} r="16" aria-hidden="true" />}
      <MovingRoom x={player.x} y={player.y - (compact ? 0 : 20)} className={maze.player}
        data-maze-current={state.position} aria-hidden="true">
        <circle r={compact ? 10 : 8} /><path d="M-3 -1h0M3 -1h0M-3 3Q0 6 3 3" />
      </MovingRoom>
      <g className={maze.labels} aria-hidden="true">
        {labels?.map((label) => <g key={label.key}>
          <line x1={label.anchorX} y1={label.anchorY} x2={label.endX} y2={label.endY} />
          <g transform={`translate(${label.x} ${label.y})`} data-maze-label={label.text}>
            <rect width={label.width} height={label.height} rx="4" />
            <text x={label.width / 2} y={label.height / 2 + label.fontSize * 0.33}
              style={{fontSize: label.fontSize}}>{label.text}</text>
          </g>
        </g>)}
      </g>
    </svg>
    <figcaption><span>{ordered ? `Room ${room === 0 ? 'A' : 'B'} / ` : 'At '}{readLocation(state.position).key}</span>
      <span>Lit paths: walk. Flag: exit.</span></figcaption>
  </figure>;
}

export default function MazePlay({level, progress, update, open}) {
  const siblings = levels.filter((item) => item.kind === 'maze');
  const state = useMemo(() => mazeSnapshot(level, progress), [level, progress]);
  const done = state.position === level.finish;
  const exhausted = Boolean(level.limit && state.moves >= level.limit && !done);
  const [message, setMessage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [hinted, setHinted] = useState(false);
  const [resetPending, setResetPending] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const heading = useRef(null), dialog = useRef(null), rulesButton = useRef(null);
  useEffect(() => {heading.current?.focus({preventScroll: true});}, []);
  useEffect(() => {
    if (rulesOpen) dialog.current.showModal();
    else if (dialog.current.open) dialog.current.close();
  }, [rulesOpen]);

  function act(action) {
    const result = mazeMove(level, progress, action);
    setPreview(null);
    if (result.error) {setMessage({error: true, text: result.error}); return;}
    update(result.state);
    setResetPending(false);
    const next = mazeSnapshot(level, result.state), {room, key} = readLocation(next.position);
    setMessage({text: action.type === 'walk' ? `Walked to ${key}. Which passage or switch comes next?`
      : `Shifted to ${key}${level.rooms.length > 1 ? ` in room ${room === 0 ? 'A' : 'B'}` : ''}. The walls and exit stayed fixed.`});
  }
  const nextLevel = siblings[siblings.indexOf(level) + 1];
  const feedback = done ? level.discovery : exhausted ? message?.hint ? message.text : 'Out of moves. Undo a step or restart; there is no penalty for trying again.'
    : message?.text ?? 'The gold face is you. Tap a lit neighbor to walk. Permutation switches carry you with the lattice.';

  return <div className={`${styles.play} ${maze.experience}`} data-world-level={level.id} data-world-theme="maze">
    <header className={styles.playHeader}>
      <button type="button" className={styles.back} onClick={() => open(null)}>&larr; Worlds</button>
      <span className={styles.eyebrow}>World 5 / Shifting mazes</span>
      <nav className={styles.levelNav} aria-label="Maze levels">
        {siblings.map((item, i) => <button key={item.id} type="button" aria-current={item === level ? 'step' : undefined}
          aria-label={`Level 5.${i + 1}: ${item.name}`} onClick={() => open(item.id)}>{i + 1}</button>)}
      </nav>
    </header>
    <div className={styles.mission}>
      <div><h1 ref={heading} tabIndex="-1">{level.name}<span>.</span></h1><p>{level.mission}</p></div>
      <span className={styles.progress}>{state.moves}{level.limit ? ` / ${level.limit}` : ''}<small className={maze.moveLabel}>moves</small></span>
    </div>
    <MazeBoard level={level} state={state} preview={preview} move={(to) => act({type: 'walk', to})} done={done} exhausted={exhausted} />
    <div className={styles.controls}>
      <div className={`${styles.feedback} ${maze.status}`} role="status" aria-atomic="true"
        data-error={!done && (message?.error || exhausted)} data-done={done}>
        {done && <strong>Escaped! </strong>}{feedback}
      </div>
      <div className={maze.gates} role="group" aria-label="Permutation switches">
        {level.gates.map((gate) => <button key={gate.id} type="button" data-maze-gate={gate.id} data-kind={gate.kind}
          disabled={done || exhausted} onClick={() => act({type: 'gate', id: gate.id})}
          onPointerEnter={() => setPreview(gate)} onPointerLeave={() => setPreview(null)}
          onFocus={() => setPreview(gate)} onBlur={() => setPreview(null)}>
          <small>{gate.kind === 'blocks' ? 'Blocks' : 'Symbols'}</small>{gate.label}
        </button>)}
      </div>
      <div className={styles.bottomRow}>
        {resetPending ? <div className={styles.confirm} role="group" aria-label="Confirm maze restart">
          <span>Restart?</span><button type="button" onClick={() => setResetPending(false)}>Keep playing</button>
          <button type="button" onClick={() => {
            update(initialLevel(level)); setResetPending(false); setMessage(null); setHinted(false); setPreview(null);
          }}>Restart</button>
        </div> : <>
          <div className={`${styles.actions} ${maze.footerActions}`}>
            <button type="button" disabled={!state.moves} onClick={() => {
              update(undo(level, progress)); setMessage({text: 'Undone. Try another way.'}); setPreview(null);
            }}>Undo</button>
            <button type="button" onClick={() => setResetPending(true)}>{done ? 'Replay' : 'Restart'}</button>
            {!done && <button type="button" onClick={() => {
              setMessage({text: hinted ? mazeHint(level, state) : level.clue, hint: true}); setHinted(true);
            }}>Hint</button>}
            <button type="button" ref={rulesButton} onClick={() => setRulesOpen(true)}>Rules</button>
          </div>
          {done && <button type="button" className={styles.primary} onClick={() => open(nextLevel?.id ?? null)}>
            {nextLevel ? 'Next' : 'World map'} &rarr;
          </button>}
        </>}
      </div>
    </div>
    <dialog ref={dialog} className={maze.rules} aria-labelledby="maze-rules-title"
      onCancel={() => setRulesOpen(false)} onClose={() => {setRulesOpen(false); rulesButton.current?.focus();}}>
      <h2 id="maze-rules-title">Move the world, not the walls</h2>
      <p>Walk along one open edge, in either direction. A permutation carries every node and you to a new position.
        The red walls and exit flag stay fixed. Each successful walk or shift costs one move. Undo is free.</p>
      <p>Symbol permutations preserve refinement and block sizes. In the ordered levels, each ordering of 12 and 34
        has its own copy of the interval below 12|34. Block switches exchange copies without relabeling points;
        the symbol switch relabels both the partition and its ordered endpoint.</p>
      <p>These two actions commute. The strategy comes from interleaving them with walking around fixed walls.
        The walls are game obstacles, not new homology relations.</p>
      <a href="https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/Ordered-partitions-and-bimodules/"
        target="_blank" rel="noreferrer">Read the thesis companion chapter</a>
      <button type="button" onClick={() => setRulesOpen(false)}>Back to the maze</button>
    </dialog>
  </div>;
}
