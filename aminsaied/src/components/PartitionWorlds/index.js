import React, {useEffect, useMemo, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {useHistory, useLocation} from '@docusaurus/router';
import {getPartition, merge} from '../PartitionQuest/lattice.mjs';
import {
  initialLevel, initialWorlds, levels, moveAlong, placedTiles, placeTile,
  restoreWorlds, saveLevel, score, solved, splitGroup, undo, SAVE_KEY,
} from './model.mjs';
import LatticeBoard from './LatticeBoard';
import SymmetryPlay, {WorldGlyph} from './SymmetryPlay';
import MazePlay from './MazePlay';
import {mazeWorld} from './maze.mjs';
import {isExtra, worlds} from './symmetry.mjs';
import styles from './styles.module.css';

function WorldPicture({pieces = false}) {
  return <svg className={styles.worldPicture} viewBox="0 0 300 100" aria-hidden="true">
    <path d="M150 12L65 50L150 88L235 50L150 12L150 88" />
    {[[150, 12], [65, 50], [150, 50], [235, 50], [150, 88]].map(([x, y], index) =>
      pieces && index % 2 === 0
        ? <rect key={index} x={x - 14} y={y - 9} width="28" height="18" rx="5" />
        : <circle key={index} cx={x} cy={y} r="7" />)}
  </svg>;
}

function WorldMap({game, ready, open}) {
  const piecework = levels.filter((level) => level.world === 0);
  return <div className={styles.map} data-world-map="true">
    <header className={styles.mapHeader}>
      <p className={styles.eyebrow}>A playground of partitions</p>
      <h1>Partition worlds<span>.</span></h1>
      <p>Little puzzles. Different ways to see the same world.</p>
    </header>
    <div className={styles.worldGrid}>
      <section className={styles.worldCard}>
        <div className={styles.worldTitle}><span className={styles.worldNumber}>0</span><div>
          <p className={styles.eyebrow}>Build &amp; explore</p><h2>Piecework</h2>
        </div><span className={styles.count}>{piecework.filter((level) => game.completed.includes(level.id)).length} / 4 cleared</span></div>
        <WorldPicture pieces />
        <p>Snap pieces into place. Then find your own path through the lattice.</p>
        <div className={styles.levelGrid} aria-label="Piecework levels">
          {piecework.map((level, index) => <button key={level.id} type="button" disabled={!ready}
            onClick={() => open(level.id)} data-open-level={level.id}>
            <span className={styles.levelNumber}>0.{index + 1}</span>
            <span><strong>{level.name}</strong><small>{game.completed.includes(level.id) ? 'Cleared - play again'
              : level.kind === 'tiles' ? `${level.pieces.length} puzzle pieces` : level.kind === 'merge' ? 'Merge & collect stars' : 'Split & collect stars'}</small></span>
          </button>)}
        </div>
      </section>
      <section className={`${styles.worldCard} ${styles.garden}`}>
        <div className={styles.worldTitle}><span className={styles.worldNumber}>1</span><div>
          <p className={styles.eyebrow}>Look &amp; discover</p><h2>The missing lattice</h2>
        </div></div>
        <WorldPicture />
        <p>Your familiar puzzle. Find the missing partitions, follow the floating clues, or let the die lend a hand.</p>
        <div className={styles.boardChips}><span>3 points</span><span>4 points</span><span>5 points</span></div>
        <Link className={styles.enterWorld} to="/play/partition-builder">Enter World 1 <span aria-hidden="true">&rarr;</span></Link>
        <small>Your existing boards and progress are kept.</small>
      </section>
      {[...worlds, mazeWorld].map((world) => {
        const missions = levels.filter((level) => level.world === world.id);
        return <section className={styles.worldCard} key={world.id} data-world-theme={world.theme} data-world-card={world.id}>
          <div className={styles.worldTitle}><span className={styles.worldNumber}>{world.id}</span>
            <div><p className={styles.eyebrow}>{world.subtitle}</p><h2>{world.name}</h2></div>
            <span className={styles.count}>{missions.filter((level) => game.completed.includes(level.id)).length} / {missions.length} cleared</span>
          </div>
          <WorldGlyph world={world.id} /><p>{world.description}</p>
          <div className={styles.levelGrid} aria-label={`${world.name} levels`}>
            {missions.map((level, index) => <button type="button" key={level.id} disabled={!ready}
              data-open-level={level.id} onClick={() => open(level.id)}>
              <span className={styles.levelNumber}>{world.id}.{index + 1}</span>
              <span><strong>{level.name}</strong><small>{game.completed.includes(level.id) ? 'Cleared - play again' : 'Explore this level'}</small></span>
            </button>)}
          </div>
        </section>;
      })}
    </div>
    <p className={styles.mapNote}>{levels.length} levels, plus the three builder boards. No timers. Free undo. Nothing is locked.</p>
    <p className={styles.mapNote}>A different kind of adventure: <Link to="/play/fi-atlas">The FI Atlas</Link>, a visual and proof journey from finite sets to free FI-modules.</p>
  </div>;
}

function LevelPlay({level, state, update, open}) {
  const siblings = levels.filter((item) => item.world === level.world);
  const index = siblings.indexOf(level);
  const [selectedPiece, setSelectedPiece] = useState(null);
  const [mergeFirst, setMergeFirst] = useState(null);
  const [splitBlock, setSplitBlock] = useState(null);
  const [chosen, setChosen] = useState([]);
  const [message, setMessage] = useState(null);
  const [resetPending, setResetPending] = useState(false);
  const [ghost, setGhost] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const heading = useRef(null);
  const tileGame = level.kind === 'tiles';
  const placed = useMemo(() => tileGame ? placedTiles(level, state) : {}, [level, state]);
  const remaining = tileGame ? level.pieces.filter((key) => !Object.values(placed).includes(key)) : [];
  const current = tileGame ? null : state.path.at(-1);
  const blocks = current ? getPartition(current) : [];
  const activeBlock = splitBlock ?? blocks.findIndex((block) => block.length > 1);
  const points = blocks[activeBlock] ?? [];
  const done = solved(level, state);
  const ended = !tileGame && current === level.finish;
  const stars = score(level, state);
  const moves = tileGame ? state.moves.length : state.path.length - 1;

  function cancelDrag() {
    if (drag.current?.element.hasPointerCapture(drag.current.pointerId)) {
      drag.current.element.releasePointerCapture(drag.current.pointerId);
    }
    drag.current = null;
    setGhost(null);
    setDropTarget(null);
  }

  useEffect(() => {
    heading.current?.focus({preventScroll: true});
    function escape(event) {
      if (event.key === 'Escape') {cancelDrag(); setSelectedPiece(null); setMergeFirst(null); setChosen([]);}
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, []);

  function accept(result, successText) {
    if (result.error) {setMessage({error: true, text: result.error}); return false;}
    update(result.state);
    setMessage({text: successText});
    setResetPending(false);
    setMergeFirst(null);
    setSplitBlock(null);
    setChosen([]);
    return true;
  }

  function place(slot, key) {
    if (accept(placeTile(level, state, slot, key), `${key} fits. Its connections are in place.`)) setSelectedPiece(null);
  }

  function beginDrag(event, key) {
    if (event.button !== 0) return;
    suppressClick.current = false;
    drag.current = {key, pointerId: event.pointerId, element: event.currentTarget,
      x: event.clientX, y: event.clientY, moved: false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - active.x, event.clientY - active.y) > 6) active.moved = true;
    if (!active.moved) return;
    setGhost({key: active.key, x: event.clientX, y: event.clientY});
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-world-slot][data-gap="true"]');
    setDropTarget(slot?.getAttribute('data-world-slot') ?? null);
  }

  function endDrag(event) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-world-slot][data-gap="true"]');
    suppressClick.current = active.moved;
    cancelDrag();
    if (!active.moved) return;
    if (slot) place(slot.getAttribute('data-world-slot'), active.key);
    else setMessage({error: true, text: 'Drop onto an empty gap. Or select a piece, then tap a gap.'});
  }

  function join(index) {
    if (mergeFirst === index) {setMergeFirst(null); return;}
    if (mergeFirst === null) {setMergeFirst(index); setMessage({text: 'Now choose the other group to join.'}); return;}
    const next = merge(current, mergeFirst, index);
    accept(moveAlong(level, state, next), `Joined into ${next}.`);
  }

  function togglePoint(point) {
    setChosen((previous) => previous.includes(point) ? previous.filter((p) => p !== point) : [...previous, point]);
    setMessage(null);
    requestAnimationFrame(() => document.querySelector(`[data-split-point="${point}"]`)?.focus({preventScroll: true}));
  }

  function restart() {
    update(initialLevel(level));
    setSelectedPiece(null);
    setMergeFirst(null);
    setSplitBlock(null);
    setChosen([]);
    setMessage(null);
    setResetPending(false);
  }

  const feedback = done ? level.discovery : ended
    ? `You reached the end with ${stars} stars. Aim for ${level.exact ? 'exactly ' : 'at least '}${level.target}; undo to try another branch.`
    : level.kind === 'split' && chosen.length === points.length
      ? 'Leave one number unselected, so both groups have a point.'
    : message?.text ?? (tileGame ? 'Pieces stay in the tray until they fit. Mistakes cost nothing.'
      : level.kind === 'merge' ? 'Pick two group blobs to join them. Gold numbers mark star checkpoints.'
        : 'Select the numbers to break off. The unselected numbers stay together.');

  return <div className={styles.play} data-world-level={level.id}>
    <header className={styles.playHeader}>
      <button type="button" className={styles.back} onClick={() => open(null)}>&larr; Worlds</button>
      <span className={styles.eyebrow}>World 0 / Piecework</span>
      <nav aria-label="World 0 levels" className={styles.levelNav}>
        {siblings.map((item, i) => <button key={item.id} type="button" aria-label={`Level 0.${i + 1}: ${item.name}`}
          aria-current={level === item ? 'step' : undefined} onClick={() => open(item.id)}>{i + 1}</button>)}
      </nav>
    </header>
    <div className={styles.mission}>
      <div><h1 ref={heading} tabIndex="-1">{level.name}<span>.</span></h1><p>{level.mission}</p></div>
      <span className={styles.progress} data-world-score={stars}>{tileGame
        ? `${stars} / ${level.pieces.length} fit` : `${stars} / ${level.target} stars`}</span>
    </div>
    <LatticeBoard level={level} placed={placed} path={state.path} selectedPiece={selectedPiece}
      dropTarget={dropTarget} onPlace={place} />
    <div className={styles.controls}>
      <div className={styles.feedback} role="status" aria-atomic="true" data-error={!done && message?.error} data-done={done}>
        {done && <strong>Level cleared. </strong>}{feedback}
      </div>
      {tileGame && !done && <div className={styles.tray} role="group" aria-label="Puzzle pieces">
        {remaining.map((key) => <button key={key} type="button" className={styles.tile}
          data-world-piece={key} aria-label={`Pick up ${key}`} aria-pressed={selectedPiece === key}
          onPointerDown={(event) => beginDrag(event, key)} onPointerMove={moveDrag} onPointerUp={endDrag}
          onPointerCancel={cancelDrag}
          onClick={() => {
            if (suppressClick.current) {suppressClick.current = false; return;}
            setSelectedPiece(selectedPiece === key ? null : key);
            setMessage({text: `Selected ${key}. Tap a gap to place it; Escape cancels.`});
          }}>{key}</button>)}
      </div>}
      {!tileGame && !ended && <div className={styles.routeControls} data-kind={level.kind}>
        {(level.kind === 'merge' || blocks.filter((block) => block.length > 1).length > 1) &&
        <div className={styles.blobs} role="group" aria-label={level.kind === 'merge' ? 'Choose two groups to merge' : 'Choose a group to split'}>
          {blocks.map((block, i) => (level.kind === 'merge' || block.length > 1) && <button key={block.join('')} type="button" data-world-block={block.join('')}
            aria-label={`${level.kind === 'merge' ? 'Merge group' : 'Split group'} ${block.join(', ')}`}
            aria-pressed={level.kind === 'merge' ? mergeFirst === i : activeBlock === i}
            onClick={() => {
              if (level.kind === 'merge') join(i);
              else {setSplitBlock(i); setChosen([]); setMessage(null);}
            }}>{block.map((point) => <span key={point}>{point}</span>)}</button>)}
        </div>}
        {level.kind === 'split' && <div className={styles.splitControls}>
          <div className={styles.splitPicker} role="group" aria-label={`Points in group ${points.join(', ')}`}>
            <small>Break off</small>
            {points.map((point) => <button type="button" key={point} data-split-point={point} onClick={() => togglePoint(point)}
              aria-pressed={chosen.includes(point)} aria-label={`${chosen.includes(point) ? 'Keep' : 'Break off'} ${point}`}>{point}</button>)}
          </div>
          <button type="button" className={styles.primary} disabled={!chosen.length || chosen.length === points.length}
            onClick={() => {
              const next = splitGroup(current, chosen);
              accept(moveAlong(level, state, next), `Split into ${next}.`);
            }}>Split</button>
        </div>}
      </div>}
      <div className={styles.bottomRow}>
        {resetPending ? <div className={styles.confirm} role="group" aria-label="Confirm level restart">
          <span>Restart this level?</span>
          <button type="button" onClick={() => setResetPending(false)}>Keep playing</button>
          <button type="button" onClick={restart}>Restart</button>
        </div> : <>
          <div className={styles.actions}>
            <button type="button" disabled={!moves} onClick={() => {
              update(undo(level, state)); setSelectedPiece(null); setMergeFirst(null);
              setSplitBlock(null); setChosen([]); setMessage({text: 'Undone. Try another way.'});
            }}>Undo</button>
            <button type="button" onClick={() => setResetPending(true)}>Restart</button>
          </div>
          {done ? <button type="button" className={styles.primary}
            onClick={() => index < siblings.length - 1 ? open(siblings[index + 1].id) : open(null)}>
            {index < siblings.length - 1 ? 'Next level' : 'World map'} &rarr;
          </button> : <span className={styles.gentleNote}>{tileGame ? 'Drag or tap. No rush.' : `${moves} / ${level.degree - 1} steps`}</span>}
        </>}
      </div>
    </div>
    {ghost && <div className={styles.dragGhost} style={{left: ghost.x, top: ghost.y}} aria-hidden="true">{ghost.key}</div>}
  </div>;
}

export default function PartitionWorlds() {
  const [game, setGame] = useState(initialWorlds);
  const [ready, setReady] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [storageError, setStorageError] = useState('');
  const [resetPending, setResetPending] = useState(false);
  const location = useLocation();
  const history = useHistory();
  const requested = new URLSearchParams(location.search).get('level');
  const level = ready ? levels.find((item) => item.id === requested) : null;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (saved !== null) setGame(restoreWorlds(saved));
    } catch (error) {
      setBlocked(true);
      setStorageError(`Could not load world progress: ${error.message} The saved data has not been replaced.`);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || blocked) return;
    try {window.localStorage.setItem(SAVE_KEY, JSON.stringify(game));}
    catch (error) {
      setBlocked(true);
      setStorageError(`Could not save world progress: ${error.message} You can still play, but new progress may be lost on refresh.`);
    }
  }, [game, ready, blocked]);

  function open(id) {
    history.push({pathname: location.pathname, search: id ? `?level=${id}` : ''});
  }

  return <main className={styles.worlds} data-partition-worlds="true">
    {storageError && <div className={styles.storageError} role="alert">
      {storageError} {resetPending ? <>
        <span> Replace world progress? The World 1 builder stays untouched.</span>
        <button type="button" onClick={() => setResetPending(false)}>Cancel</button>
        <button type="button" onClick={() => {
          setGame(initialWorlds()); setBlocked(false); setStorageError(''); setResetPending(false);
        }}>Replace save</button>
      </> : <button type="button" onClick={() => setResetPending(true)}>Start fresh</button>}
    </div>}
    {ready && requested && !level && <p role="alert">That level does not exist. Choose a level from the world map.</p>}
    {level?.kind === 'maze' ? <MazePlay key={level.id} level={level} progress={game.levels[level.id]} open={open}
      update={(state) => setGame((previous) => saveLevel(previous, level, state))} />
      : level && isExtra(level) ? <SymmetryPlay key={level.id} level={level} progress={game.levels[level.id]} open={open}
      update={(state) => setGame((previous) => saveLevel(previous, level, state))} />
      : level ? <LevelPlay key={level.id} level={level} state={game.levels[level.id]} open={open}
      update={(state) => setGame((previous) => saveLevel(previous, level, state))} />
      : <WorldMap game={game} ready={ready} open={open} />}
    <noscript><p>These games need JavaScript. Each partition groups the numbers, and each lattice edge joins exactly two groups.</p></noscript>
  </main>;
}
