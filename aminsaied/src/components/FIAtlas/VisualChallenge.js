import React, {useId, useRef, useState} from 'react';
import {pointLabel, readConstruction} from './visualPuzzles.mjs';
import styles from './styles.module.css';

const colors = ['#efb45b', '#7bc9b1', '#bdadf0'];

function FiniteMap({images, size, label}) {
  const marker = useId().replace(/:/g, '');
  const height = Math.max(110, Math.max(images.length, size) * 30 + 30);
  const y = (i, count) => 20 + (i + .5) * (height - 30) / Math.max(1, count);
  const description = images.length ? images.map((target, source) => `${source} to ${target}`).join('; ') : 'the empty map';
  return <svg viewBox={`0 0 240 ${height}`} role="img" aria-label={`${label}: ${description}; ${size} target points`}>
    <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
      <path d="M0 0L10 5L0 10z" fill="#bcd2cb" />
    </marker></defs>
    {images.map((target, source) => <path key={source}
      d={`M45 ${y(source, images.length)}C105 ${y(source, images.length)},135 ${y(target, size)},194 ${y(target, size)}`}
      stroke={colors[source % colors.length]} fill="none" strokeWidth="2" markerEnd={`url(#${marker})`} />)}
    {[images.length, size].map((count, column) => <g key={column}>
      {Array.from({length: count}, (_, i) => <g key={i}>
        <circle cx={column ? 205 : 35} cy={y(i, count)} r="10" fill="#20383f" stroke="#abc7c4" />
        <text x={column ? 205 : 35} y={y(i, count) + 4} textAnchor="middle" className={styles.pointLabel}>{i}</text>
      </g>)}
      {!count && <text x={column ? 205 : 35} y={height / 2} textAnchor="middle" className={styles.diagramLabel}>empty</text>}
    </g>)}
  </svg>;
}

export default function VisualChallenge({level, source, edit, ready, running, result, run, focusRef}) {
  const puzzle = level.puzzle;
  const state = readConstruction(puzzle, source);
  const [selected, setSelected] = useState(null);
  const [notice, setNotice] = useState('');
  const [pointer, setPointer] = useState(null);
  const board = useRef(null);
  const drag = useRef(null);
  const skipClick = useRef(false);
  const marker = useId().replace(/:/g, '');
  const wire = puzzle.kind === 'wire';
  const height = wire ? Math.max(puzzle.sources.length, puzzle.targets.length) * 48 + 50 : 0;
  const y = (index, count) => 30 + (index + .5) * (height - 50) / count;

  function update(choices) {
    edit(JSON.stringify({version: 1, choices}));
  }

  function connect(index, target) {
    if (index === null) {setNotice('Choose a source first, then its destination.'); return;}
    update(state.choices.map((choice, i) => i === index ? target : choice));
    setSelected(null);
    setNotice(`${pointLabel(puzzle.sources[index])} is now connected to ${pointLabel(puzzle.targets[target])}.`);
  }

  function pointerDown(event, index) {
    if (event.button !== 0 || !event.isPrimary) return;
    skipClick.current = false;
    event.currentTarget.focus({preventScroll: true});
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {index, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
  }

  function pointerMove(event) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) < 5 && !current.moved) return;
    current.moved = true;
    setSelected(current.index);
    const rect = board.current.getBoundingClientRect();
    setPointer({x: (event.clientX - rect.left) / rect.width * 480, y: (event.clientY - rect.top) / rect.height * height});
  }

  function pointerUp(event) {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-wire-target]');
    if (current.moved) {
      skipClick.current = true;
      if (target && board.current.contains(target)) connect(current.index, Number(target.dataset.wireTarget));
      else setNotice('No destination selected. Choose a target to finish this wire, or press Escape to cancel.');
    }
    drag.current = null;
    setPointer(null);
  }

  const vector = puzzle.coefficients && puzzle.targets.map((_, target) =>
    state.choices.reduce((sum, destination, index) => sum + (destination === target ? puzzle.coefficients[index] : 0), 0));

  return <section className={styles.construction} aria-label="Visual construction" tabIndex="-1" ref={focusRef}
    data-puzzle={level.id} onKeyDown={(event) => {
      if (event.key === 'Escape') {setSelected(null); setPointer(null); drag.current = null; setNotice('Wire selection cancelled. Existing connections are unchanged.');}
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {event.preventDefault(); run();}
    }}>
    <header><span className={styles.eyebrow}>{wire ? 'WIRE IT UP' : 'CHOOSE THE DIAGRAMS'}</span>
      <span>{wire ? `${state.choices.filter((choice) => choice !== null).length} / ${state.choices.length} connected`
        : `${state.choices.filter(Boolean).length} selected`}</span></header>
    {puzzle.maps && <div className={styles.givenMaps}>{puzzle.maps.map((map) => <figure key={map.label}>
      <figcaption>{map.label}</figcaption><FiniteMap {...map} />
      <p>{map.images.map((image, index) => `${index} → ${image}`).join(' · ')}</p>
    </figure>)}</div>}
    <p className={styles.constructionInstructions}>{wire
      ? 'Drag from a source to a target, or select each endpoint with click, tap, or Tab and Enter. Reconnect a source to change its wire.'
      : 'Select every diagram that satisfies the rule. Each card can be toggled with click, tap, or the keyboard.'}</p>
    {wire ? <>
      <div className={styles.wireBoard} ref={board} style={{height}}>
        <span className={styles.sourceTitle}>{puzzle.sourceTitle}</span><span className={styles.targetTitle}>{puzzle.targetTitle}</span>
        <svg viewBox={`0 0 480 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#bcd2cb" />
          </marker></defs>
          {state.choices.map((target, index) => target === null ? null : <path key={index}
            d={`M60 ${y(index, puzzle.sources.length)}C210 ${y(index, puzzle.sources.length)},270 ${y(target, puzzle.targets.length)},414 ${y(target, puzzle.targets.length)}`}
            stroke={colors[index % colors.length]} fill="none" strokeWidth={selected === index ? 3 : 2} markerEnd={`url(#${marker})`} />)}
          {pointer && selected !== null && <path
            d={`M60 ${y(selected, puzzle.sources.length)}L${pointer.x} ${pointer.y}`}
            stroke="#f3d59c" fill="none" strokeWidth="2" strokeDasharray="5 4" />}
        </svg>
        {puzzle.sources.map((point, index) => <button key={index} type="button" className={`${styles.wireNode} ${styles.wireSource}`}
          data-wire-source={index} style={{left: '12.5%', top: y(index, puzzle.sources.length)}}
          aria-label={`Source ${pointLabel(point)}${state.choices[index] === null ? ', not connected' : `, connected to ${pointLabel(puzzle.targets[state.choices[index]])}`}`}
          aria-pressed={selected === index} disabled={!ready}
          onClick={() => {
            if (skipClick.current) {skipClick.current = false; return;}
            setSelected(selected === index ? null : index);
            setNotice(`Source ${pointLabel(point)} ${selected === index ? 'deselected.' : 'selected. Choose its destination.'}`);
          }}
          onPointerDown={(event) => pointerDown(event, index)} onPointerMove={pointerMove} onPointerUp={pointerUp}
          onPointerCancel={() => {drag.current = null; setPointer(null); setSelected(null); setNotice('Drag cancelled. Existing connections are unchanged.');}}>
          {pointLabel(point)}
        </button>)}
        {puzzle.targets.map((point, index) => <button key={index} type="button" className={styles.wireNode}
          data-wire-target={index} style={{left: '87.5%', top: y(index, puzzle.targets.length)}}
          aria-label={`Target ${pointLabel(point)}`} disabled={!ready} onClick={() => connect(selected, index)}>
          {pointLabel(point)}
        </button>)}
      </div>
      {vector && <div className={styles.vectorPreview}><span>Input: ({puzzle.coefficients.join(', ')})</span>
        <strong>{state.choices.includes(null) ? 'Partial image' : 'Your image'}: ({vector.join(', ')})</strong>
        {state.choices.includes(null) && <small>Unconnected terms are not included yet.</small>}</div>}
      <p className={styles.wireNotice} role="status" aria-live="polite">{notice || 'Start with any source. Crossing wires are allowed.'}</p>
    </> : <div className={styles.diagramChoices}>{puzzle.cards.map((card, index) => <label key={card.label} data-selected={state.choices[index]}>
      <span><input type="checkbox" checked={state.choices[index]} disabled={!ready} data-diagram-choice={index}
        aria-label={`Select ${card.label}`} onChange={() => update(state.choices.map((chosen, i) => i === index ? !chosen : chosen))} />
        <strong>{card.label}</strong></span>
      <FiniteMap {...card} />
      <small>{card.images.length} source / {card.size} target points</small>
    </label>)}</div>}
    <div className={styles.constructionActions}>
      <button type="button" disabled={!ready} onClick={() => {
        edit(''); setSelected(null); setPointer(null); drag.current = null; setNotice('Construction cleared. Your earned discovery, if any, is unchanged.');
      }}>Clear construction</button>
      {wire && <button type="button" disabled={!ready || selected === null || state.choices[selected] === null} onClick={() => {
        update(state.choices.map((choice, index) => index === selected ? null : choice));
        setNotice(`Removed the wire from ${pointLabel(puzzle.sources[selected])}.`); setSelected(null);
      }}>Remove selected wire</button>}
      <button type="button" className={styles.primary} disabled={!ready || running} onClick={run} data-check-construction="true">
        {running ? 'Checking...' : 'Check construction'}
      </button>
    </div>
    <div className={styles.constructionFeedback} role="status" aria-live="polite" data-construction-status={result?.status ?? 'idle'}>
      <strong>{result?.status === 'complete' ? 'Construction complete' : result ? 'Keep exploring' : 'Build first. Then check your idea.'}</strong>
      <p>{result?.message ?? 'The check examines the displayed finite construction. Nothing is awarded just for placing a wire or choosing a diagram.'}</p>
    </div>
  </section>;
}
