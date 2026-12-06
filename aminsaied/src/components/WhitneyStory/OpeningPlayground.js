import React, {useRef, useState} from 'react';
import {actOnMatching, matchings, permutations} from '../WhitneyLab/model.mjs';
import {identifyPairing, identity} from './model.mjs';
import shared from './styles.module.css';
import styles from './opening.module.css';

const points = [
  {point: 1, x: 60, y: 50}, {point: 2, x: 240, y: 50},
  {point: 3, x: 60, y: 210}, {point: 4, x: 240, y: 210},
];
const label = (pairs) => pairs.map((pair) => pair.join('')).join(' | ');
const position = (point) => points[point - 1];

function Connections({pairs}) {
  return pairs.map(([from, to], index) => {
    const start = position(from);
    const end = position(to);
    const length = Math.hypot(end.x - start.x, end.y - start.y);
    const angle = Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI;
    return (
      <line key={index} x1="0" y1="0" x2="1" y2="0" vectorEffect="non-scaling-stroke"
        style={{transform: `translate(${start.x}px, ${start.y}px) rotate(${angle}deg) scaleX(${length})`}}
        className={styles.connection} data-pair={index} />
    );
  });
}

function MatchingSketch({pairs, miniature = false}) {
  return (
    <svg viewBox="0 0 300 260" className={styles.sketch} role="img"
      aria-label={`Pairing ${label(pairs)}`}>
      <Connections pairs={pairs} />
      {points.map(({point, x, y}) => (
        <g key={point}>
          <circle className={styles.sketchPoint} cx={x} cy={y} r={miniature ? 20 : 23} />
          <text x={x} y={y} className={styles.pointLabel}>{point}</text>
        </g>
      ))}
    </svg>
  );
}

export function PairingBuilder({play, dispatch, onFollow}) {
  const board = useRef(null);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const [ghost, setGhost] = useState(null);
  const complete = identifyPairing(play.pairs);
  const used = play.pairs.flat();

  function connect(from, to) {
    const nextPairs = [...play.pairs, [from, to]];
    if (from !== to && !used.includes(from) && !used.includes(to)) {
      const next = identifyPairing(nextPairs);
      if (next !== null) onFollow(next);
    }
    dispatch({type: 'connect', from, to});
  }

  function pick(event, point) {
    if (suppressClick.current) {
      suppressClick.current = false;
      if (event.detail !== 0) return;
    }
    if (play.selected !== null && play.selected !== point) connect(play.selected, point);
    else dispatch({type: 'pick', point});
  }

  function clearDrag() {
    const active = drag.current;
    drag.current = null;
    if (active?.element.hasPointerCapture(active.pointerId)) {
      active.element.releasePointerCapture(active.pointerId);
    }
    setGhost(null);
  }

  function beginDrag(event, point) {
    if (event.button !== 0 || !event.isPrimary) return;
    suppressClick.current = false;
    if (used.includes(point)) return;
    drag.current = {point, pointerId: event.pointerId, element: event.currentTarget,
      x: event.clientX, y: event.clientY, moved: false};
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    const active = drag.current;
    if (!active || event.pointerId !== active.pointerId) return;
    if (Math.hypot(event.clientX - active.x, event.clientY - active.y) > 6) active.moved = true;
    if (!active.moved) return;
    const bounds = board.current.getBoundingClientRect();
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pairing-point]');
    setGhost({
      from: active.point,
      x: (event.clientX - bounds.left) / bounds.width * 300,
      y: (event.clientY - bounds.top) / bounds.height * 260,
      target: target && board.current.contains(target) ? Number(target.dataset.pairingPoint) : null,
    });
  }

  function endDrag(event) {
    const active = drag.current;
    if (!active || event.pointerId !== active.pointerId) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-pairing-point]');
    suppressClick.current = active.moved;
    clearDrag();
    if (!active.moved) return;
    if (target && board.current.contains(target)) connect(active.point, Number(target.dataset.pairingPoint));
    else dispatch({type: 'cancel'});
  }

  function cancelDrag() {
    if (!drag.current) return;
    suppressClick.current = true;
    clearDrag();
    dispatch({type: 'cancel'});
  }

  function newBoard() {
    clearDrag();
    dispatch({type: 'new'});
    board.current.querySelector('[data-pairing-point="1"]').focus({preventScroll: true});
  }

  return (
    <figure className={`${shared.figure} ${styles.playground}`} data-story-opening="builder"
      aria-labelledby="pairing-builder-title">
      <header className={styles.openingHeader}>
        <div><p className={shared.eyebrow}>Your move</p><h3 id="pairing-builder-title">Can you find all three?</h3></div>
        <span className={styles.collectionCount} aria-label={`${play.discovered.length} of 3 distinct pairings discovered`}>
          <strong>{play.discovered.length}</strong> / 3
        </span>
      </header>
      <p className={shared.note} id="pairing-instructions">
        Drag a thread between two points, or tap one and then its partner. Each point belongs to just one pair.
      </p>
      <div className={styles.discoveryBench}>
        <div>
          <div className={styles.board} ref={board} role="group" aria-label="Connect the four points"
            aria-describedby="pairing-instructions" onKeyDown={(event) => {
              if (event.key === 'Escape') {
                if (drag.current) cancelDrag();
                else dispatch({type: 'cancel'});
              }
            }}>
            <svg viewBox="0 0 300 260" className={styles.threads} aria-hidden="true">
              <Connections pairs={play.pairs} />
              {ghost && <line x1={position(ghost.from).x} y1={position(ghost.from).y}
                x2={ghost.x} y2={ghost.y} className={styles.looseThread} />}
            </svg>
            {points.map(({point, x, y}) => (
              <button type="button" key={point} className={styles.peg}
                style={{left: `${x / 3}%`, top: `${y / 2.6}%`}}
                data-pairing-point={point} data-connected={used.includes(point)}
                data-drop-target={ghost?.target === point && !used.includes(point)}
                aria-label={`Point ${point}${used.includes(point) ? ', already connected' : ''}`}
                aria-pressed={play.selected === point}
                onPointerDown={(event) => beginDrag(event, point)}
                onPointerMove={moveDrag} onPointerUp={endDrag}
                onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}
                onClick={(event) => pick(event, point)}>
                {point}
              </button>
            ))}
            <span className={styles.boardStamp} aria-hidden="true">
              {complete === null ? `${play.pairs.length} of 2 threads` : 'A complete pairing'}
            </span>
          </div>
          <div className={shared.controls}>
            <button type="button" disabled={play.pairs.length === 0} onClick={() => dispatch({type: 'undo'})}>
              Undo a connection
            </button>
            <button type="button" className={shared.primary} onClick={newBoard}>
              {complete === null ? 'Clear the board' : 'Try another way'}
            </button>
          </div>
        </div>
        <div className={styles.collection} aria-label="Your discovered pairings">
          <p className={shared.eyebrow}>Your collection</p>
          <div className={styles.collectionShelf}>
            {play.discovered.map((index, order) => (
              <button type="button" key={index} className={styles.foundCard}
                data-active={complete === index} aria-label={`Revisit way ${order + 1}: ${label(matchings[index])}`}
                onClick={() => {dispatch({type: 'recall', index}); onFollow(index);}}>
                <MatchingSketch pairs={matchings[index]} miniature />
                <span><strong>Way {order + 1}</strong><small>{label(matchings[index])}</small></span>
              </button>
            ))}
            {Array.from({length: 3 - play.discovered.length}, (_, index) => (
              <div className={styles.undiscovered} key={index}>
                <span aria-hidden="true">?</span><small>Waiting to be found</small>
              </div>
            ))}
          </div>
          <p className={shared.note}>A fresh board keeps your discoveries. Finding the same pairs in a different order does not add a new way.</p>
        </div>
      </div>
      <p className={styles.discoveryNotice} role="status" aria-atomic="true">{play.notice}</p>
      <figcaption>Each thread groups two points. Crossed threads do not create another point at the crossing.
        Your collection is kept as you explore this page.</figcaption>
    </figure>
  );
}

export function RelabelPairings({discovered}) {
  const [chosen, setChosen] = useState('double-swap');
  const [applied, setApplied] = useState(false);
  const selected = permutations.find((permutation) => permutation.id === chosen);
  const permutation = applied ? selected.image : identity;
  const fixed = discovered.filter((index) => actOnMatching(index, permutation).target === index).length;
  return (
    <figure className={`${shared.figure} ${styles.playground}`} data-story-opening="relabel"
      aria-labelledby="pairing-relabel-title">
      <header className={styles.openingHeader}>
        <div><p className={shared.eyebrow}>Now change the labels</p><h3 id="pairing-relabel-title">Will your pairings move?</h3></div>
      </header>
      <p className={shared.note}>Each button applies one relabeling to your original collection.
        Try the double swap first, then a single swap or a cycle.</p>
      <div className={`${shared.controls} ${styles.permutations}`} role="group" aria-label="Try a permutation">
        {permutations.filter((item) => item.id !== 'identity').map((item) => (
          <button type="button" key={item.id} disabled={discovered.length === 0}
            aria-pressed={applied && chosen === item.id} onClick={() => {setChosen(item.id); setApplied(true);}}>
            <strong>{item.cycle}</strong><span>{item.label}</span>
          </button>
        ))}
      </div>
      {discovered.length === 0 ? (
        <p className={styles.emptyCollection}>Your pairings will appear here. Connect the four points above to find your first one.</p>
      ) : (
        <>
          <div className={styles.relabelKey} aria-label="Point label mapping">
            {permutation.map((image, index) => <span key={index}>{index + 1} <span aria-hidden="true">&rarr;</span> {image}</span>)}
          </div>
          <div className={styles.relabelCards}>
            {discovered.map((index, order) => {
              const target = actOnMatching(index, permutation).target;
              const destination = discovered.indexOf(target);
              return (
                <div className={styles.relabelCard} key={index} data-moved={target !== index}>
                  <p className={shared.eyebrow}>Your way {order + 1}</p>
                  <div className={styles.beforeAfter}>
                    <div><small>Before</small><MatchingSketch pairs={matchings[index]} /></div>
                    <span className={styles.relabelArrow} aria-hidden="true">&rarr;</span>
                    <div><small>{applied ? 'After' : 'Not relabeled yet'}</small><MatchingSketch pairs={matchings[target]} /></div>
                  </div>
                  <p className={styles.pairingMap}>{label(matchings[index])} <span aria-hidden="true">&rarr;</span> {label(matchings[target])}</p>
                  <strong className={styles.movement}>
                    {!applied ? 'Ready to relabel' : target === index ? 'Stays the same'
                      : destination < 0 ? 'Moves to a pairing not yet collected' : `Moves to your way ${destination + 1}`}
                  </strong>
                </div>
              );
            })}
          </div>
          <p className={styles.discoveryNotice} role="status" aria-atomic="true">
            {!applied ? 'Choose a relabeling and watch the threads.'
              : fixed === 3 && discovered.length === 3
                ? 'All three pairings stayed fixed. Nothing moved!'
                : `${fixed} of ${discovered.length} collected pairings stayed fixed; ${discovered.length - fixed} moved.`}
            {applied && chosen === 'double-swap' && discovered.length < 3
              ? ' Find the remaining pairings to see the full picture.' : ''}
          </p>
          <div className={shared.controls}>
            <button type="button" disabled={!applied} onClick={() => setApplied(false)}>Undo relabeling</button>
          </div>
        </>
      )}
      <figcaption>Point positions are fixed; the threads show the relabeled pairs. Only the final pairings
        matter here, not the order of their two blocks. Relabeling never changes your discovery collection.</figcaption>
    </figure>
  );
}
