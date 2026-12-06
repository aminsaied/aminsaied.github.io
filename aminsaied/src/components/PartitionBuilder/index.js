import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {keyOf} from '../PartitionQuest/lattice.mjs';
import {boards, initialBuilder, neighborsOf, parseEntry, randomMissing, restoreBuilder, startingPartitions, SAVE_KEY} from './model.mjs';
import {placeLabels} from './labels.mjs';
import styles from './styles.module.css';

function Board({degree, found, active}) {
  const board = boards[degree];
  const diagram = useRef(null);
  const [size, setSize] = useState({width: 820, height: 426});
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    const observer = new ResizeObserver(([measurement]) => {
      const {width, height} = measurement.contentRect;
      if (width > 0 && height > 0) setSize({width, height});
    });
    observer.observe(diagram.current);
    return () => observer.disconnect();
  }, []);
  // Keep a pinned clue visible while typing, until a placement or board change.
  useEffect(() => {
    setHovered(null);
    setSelected(null);
  }, [found, degree]);
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setHovered(null);
        setSelected(null);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const dense = degree === 5;
  const height = Math.max(dense ? 480 : degree * 112, 820 * size.height / size.width);
  const scale = Math.min(size.width / 820, size.height / height);
  const highlighted = hovered ?? selected ?? active;
  const clues = highlighted && !found.includes(highlighted) ? neighborsOf(degree, highlighted) : null;
  const neighbors = new Set(clues ? [...clues.above, ...clues.below] : []);
  function closeClues() {
    setHovered(null);
    setSelected(null);
  }
  const rowY = (groups) => (degree - groups + 0.5) * height / degree;
  const ranks = Array.from({length: degree}, (_, index) => {
    const groups = degree - index;
    const partitions = board.partitions.filter((p) => p.length === groups);
    const columns = Math.max(6, Math.min(13, Math.floor(size.width / 28)));
    const rows = dense ? Math.ceil(partitions.length / columns) : 1;
    return {groups, partitions, rows, columns: Math.ceil(partitions.length / rows)};
  });
  const rowHeight = (height - degree * 36) / ranks.reduce((sum, rank) => sum + rank.rows, 0);
  const positions = new Map();
  let bandTop = 0;
  for (const rank of ranks) {
    rank.labelY = dense ? bandTop + 24 : rowY(rank.groups) - 32;
    rank.guideY = dense ? bandTop + 36 : rowY(rank.groups);
    rank.partitions.forEach((partition, index) => {
      const line = Math.floor(index / rank.columns);
      const column = index % rank.columns;
      const count = Math.min(rank.columns, rank.partitions.length - line * rank.columns);
      const inset = dense ? 40 : degree === 3 ? 90 : 70;
      positions.set(keyOf(partition), {
        x: count === 1 ? 410 : inset + column * (820 - 2 * inset) / (count - 1),
        y: dense ? bandTop + 36 + (line + 0.5) * rowHeight : rowY(rank.groups),
      });
    });
    bandTop += 36 + rank.rows * rowHeight;
  }
  const labelKeys = dense ? (clues ? [...neighbors] : found.includes(highlighted) ? [highlighted] : []) : [];
  const labels = placeLabels(labelKeys.map((key) => ({
    ...positions.get(key), key, text: found.includes(key) ? key : '?',
    side: clues?.below.includes(key) ? 'below' : 'above',
  })), {width: 820, height, scale, avoid: clues ? positions.get(highlighted) : null});
  return (
    <figure className={styles.figure} data-showing-clues={Boolean(clues)}
      aria-label={`Partition lattice on ${degree} points. ${found.length} of ${board.keys.length} partitions placed.`}>
      <svg ref={diagram} viewBox={`0 0 820 ${height}`} className={styles.diagram} data-builder-diagram={degree}
        role="group" aria-labelledby="builder-diagram-title builder-diagram-description"
        onClick={(event) => {if (!event.target.closest('[role="button"]')) closeClues();}}>
        <title id="builder-diagram-title">Your growing partition lattice</title>
        <desc id="builder-diagram-description">Separate points are at the top. Joining groups moves downward.
          Placed partitions: {found.length ? found.join('; ') : 'none yet'}. Each line is a single whole-group merge.</desc>
        {ranks.map(({groups, labelY: y, guideY}) => (
          <g key={groups}>
            <text className={styles.rankLabel} x="14" y={y}>
              {groups} {groups === 1 ? 'group' : 'groups'}
            </text>
            <line className={styles.guide} x1="14" x2="806" y1={guideY} y2={guideY} />
          </g>
        ))}
        {board.edges.filter(([a, b]) => (found.includes(a) && found.includes(b))
          || (clues && (a === highlighted || b === highlighted))).map(([from, to]) => {
          const a = positions.get(from);
          const b = positions.get(to);
          return <line key={`${from}-${to}`} className={styles.edge} data-builder-edge={`${from}>${to}`}
            data-active={from === highlighted || to === highlighted}
            data-clue={!found.includes(from) || !found.includes(to)}
            x1={a.x} y1={a.y + (dense ? 8 : 21)} x2={b.x} y2={b.y - (dense ? 8 : 21)} />;
        })}
        {board.keys.map((key) => {
          const {x, y} = positions.get(key);
          const placed = found.includes(key);
          const interactive = dense || !placed;
          const width = degree === 3 ? 140 : key.length > 6 ? 112 : 98;
          return (
            <g key={key} transform={`translate(${x} ${y})`} className={styles.node}
              data-found={placed} data-active={key === highlighted} data-builder-node={placed ? key : undefined}
              data-neighbor={neighbors.has(key)} data-builder-gap={!placed ? 'true' : undefined}
              role={interactive ? 'button' : undefined} tabIndex={interactive ? 0 : undefined}
              aria-label={interactive ? (placed ? `Inspect ${key}` : `Inspect missing partition in the ${key.split('|').length}-group row`) : undefined}
              onPointerEnter={interactive ? (event) => {
                if (event.pointerType !== 'touch') setHovered(key);
              } : undefined}
              onPointerLeave={interactive ? () => setHovered(null) : undefined}
              onFocus={interactive ? () => setSelected(key) : undefined}
              onClick={interactive ? () => setSelected(key) : undefined}
              onKeyDown={interactive ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setSelected(key);
                }
              } : undefined}>
              <title>{placed ? key : 'An undiscovered partition'}</title>
              {dense ? <>
                <circle className={styles.hitArea} r={Math.min(12 / scale, rowHeight / 2 - 1)} />
                <circle className={styles.dot} r="8" />
              </> : <>
                <rect x={-width / 2} y="-21" width={width} height="42" rx="12" />
                <text y="6" aria-hidden="true">{placed ? key : '?'}</text>
              </>}
            </g>
          );
        })}
        <g className={styles.inspection} aria-hidden="true">
          {labels?.map((label) => <line key={`leader-${label.key}`} className={styles.labelLeader}
            x1={label.anchorX} y1={label.anchorY} x2={label.endX} y2={label.endY}
            strokeWidth={1 / scale} />)}
          {labels?.map((label) => <g key={label.key} data-builder-label={label.text}
            transform={`translate(${label.x} ${label.y})`}>
            <rect width={label.width} height={label.height} rx={4 / scale} strokeWidth={1 / scale} />
            <text x={label.width / 2} y={label.height / 2 + label.fontSize * 0.33}
              style={{fontSize: label.fontSize}}>{label.text}</text>
          </g>)}
        </g>
      </svg>
      <span className={styles.srOnly} aria-live="polite">{clues
        ? `Neighbors above: ${clues.above.map((key) => found.includes(key) ? key : 'not placed yet').join('; ')}.
          Neighbors below: ${clues.below.map((key) => found.includes(key) ? key : 'not placed yet').join('; ')}.` : ''}</span>
      <figcaption>{labels === null ? 'Make the window taller to show all neighboring labels.'
        : dense ? 'Hover or tap a dot for labels. Click the background to clear.'
        : 'Merge groups downward. Hover or tap a gap for clues.'}</figcaption>
    </figure>
  );
}

export default function PartitionBuilder() {
  const [game, setGame] = useState(initialBuilder);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [entry, setEntry] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [resetPending, setResetPending] = useState(false);
  const input = useRef(null);
  const found = game.found[game.degree];
  const total = boards[game.degree].keys.length;
  const complete = found.length === total;
  const completionText = `All ${total} partitions placed.${game.degree < 5 ? ` Try ${game.degree + 1} points next.` : ' You built the whole lattice!'}`;
  const active = feedback?.key ?? found.at(-1);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (saved !== null) setGame(restoreBuilder(saved));
    } catch (error) {
      setBlocked(true);
      setStorageError(`Could not load progress: ${error.message} Your old save has not been replaced.`);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || blocked) return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));
    } catch (error) {
      setBlocked(true);
      setStorageError(`Could not save progress: ${error.message} You can still play, but refreshing may lose new entries.`);
    }
  }, [game, ready, blocked]);

  function changeBoard(degree) {
    const seeded = game.found[degree] === null ? startingPartitions(degree) : null;
    setGame((previous) => ({...previous, degree,
      found: seeded ? {...previous.found, [degree]: seeded} : previous.found}));
    setEntry('');
    setFeedback(seeded ? {kind: 'success', text: 'Three gaps, in three different rows. Hover or tap a gap for clues.'} : null);
    setResetPending(false);
  }

  function submit(event) {
    event.preventDefault();
    const parsed = parseEntry(entry, game.degree);
    if (parsed.error) {
      setFeedback({kind: 'error', text: parsed.error});
      input.current.focus();
      return;
    }
    if (found.includes(parsed.key)) {
      setFeedback({kind: 'duplicate', key: parsed.key,
        text: `${parsed.key} is already here. Reordering numbers or groups makes the same partition.`});
      input.current.select();
      return;
    }
    place(parsed.key, false);
    setEntry('');
    input.current.focus();
  }

  function place(key, rolled) {
    const nextFound = [...found, key];
    setGame({...game, found: {...game.found, [game.degree]: nextFound}});
    setResetPending(false);
    setFeedback({kind: 'success', key,
      text: nextFound.length === total ? completionText
        : `${rolled ? 'The die placed' : 'Placed'} ${key}. ${total - nextFound.length} ${total - nextFound.length === 1 ? 'partition' : 'partitions'} to find.`});
  }

  function roll() {
    const key = randomMissing(game.degree, found);
    if (key !== null) place(key, true);
  }

  function insertPipe() {
    const start = input.current.selectionStart ?? entry.length;
    const end = input.current.selectionEnd ?? start;
    setEntry(`${entry.slice(0, start)}|${entry.slice(end)}`);
    setFeedback(null);
    input.current.focus();
    requestAnimationFrame(() => input.current?.setSelectionRange(start + 1, start + 1));
  }

  function reset() {
    const seeded = blocked ? null : startingPartitions(game.degree);
    setGame(blocked ? initialBuilder() : {...game, found: {...game.found, [game.degree]: seeded}});
    setBlocked(false);
    setStorageError('');
    setResetPending(false);
    setFeedback(seeded?.length ? {kind: 'success', text: 'Three gaps, in three different rows. Hover or tap a gap for clues.'} : null);
    setEntry('');
    input.current?.focus();
  }

  return (
    <main className={styles.builder} data-partition-builder="true">
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>World 1 &middot; <Link to="/play/partition-worlds">World map</Link></p>
          <h1>Build the lattice<span>.</span></h1>
        </div>
        <div className={styles.modes} role="group" aria-label="Number of points">
          {[3, 4, 5].map((degree) => <button type="button" key={degree} disabled={!ready}
            aria-pressed={game.degree === degree} onClick={() => changeBoard(degree)}>{degree} points</button>)}
        </div>
      </header>

      <div className={styles.mission}>
        <p>Find every grouping of <strong>{Array.from({length: game.degree}, (_, index) => index + 1).join(', ')}</strong>.</p>
        <span className={styles.progress} aria-label={`${found.length} of ${total} partitions placed`}><strong>{found.length}</strong> / {total} placed</span>
      </div>

      <Board degree={game.degree} found={found} active={active} />

      <div className={styles.entryArea}>
        {resetPending ? <div className={styles.resetPrompt} role="group" aria-label="Confirm board reset">
          <span>{blocked ? 'Replace the saved progress and start fresh?' : game.degree === 5
            ? 'Restart with 3 gaps in different rows?' : `Clear your ${game.degree}-point board?`}</span>
          <button type="button" onClick={() => setResetPending(false)}>Keep playing</button>
          <button type="button" onClick={reset}>{!blocked && game.degree === 5 ? 'Restart' : 'Clear'}</button>
        </div> : <div className={styles.feedback} role="status" aria-atomic="true" data-kind={feedback?.kind}>
          {feedback?.text ?? (complete ? completionText
            : 'Each number appears once. Use | to separate groups.')}
        </div>}
        <form className={styles.form} onSubmit={submit} aria-label="Place a partition">
          <label className={styles.inputLabel}>
            <span className={styles.srOnly}>Your partition</span>
            <input ref={input} type="text" inputMode="numeric" value={entry} disabled={!ready}
              placeholder={{3: '1|23', 4: '12|34', 5: '12|345'}[game.degree]} maxLength={40}
              autoComplete="off" autoCapitalize="off" spellCheck={false} enterKeyHint="go"
              aria-invalid={feedback?.kind === 'error'} aria-describedby="builder-input-help"
              onChange={(event) => {setEntry(event.target.value); setFeedback(null);}} />
          </label>
          <button type="button" className={styles.pipeButton} onClick={insertPipe} disabled={!ready} aria-label="Insert group separator">|</button>
          <button type="button" className={styles.dieButton} onClick={roll} disabled={!ready || complete}
            aria-label="Reveal a random partition" title={complete ? 'Every partition is already placed' : 'Roll to fill one missing partition'}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="1.5" />
              {[[8, 8], [16, 8], [12, 12], [8, 16], [16, 16]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.4" fill="currentColor" />)}
            </svg>
          </button>
          <button type="submit" className={styles.placeButton} disabled={!ready}>Place <span aria-hidden="true">&rarr;</span></button>
        </form>
        <div className={styles.bottomRow}>
          <span id="builder-input-help">{ready ? 'Type a grouping, then press Enter.' : 'Loading your board...'}</span>
          <button type="button" disabled={!ready} onClick={() => setResetPending(!resetPending)}>{blocked ? 'Start fresh' : 'Restart board'}</button>
        </div>
        {storageError && <p className={styles.storageError} role="alert">{storageError}</p>}
      </div>
      <noscript><p>This puzzle needs JavaScript. For three points, 1|23 means one group containing 1 and another containing 2 and 3.</p></noscript>
    </main>
  );
}
