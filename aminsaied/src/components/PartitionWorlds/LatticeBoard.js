import React, {useEffect, useRef, useState} from 'react';
import {boards, neighborsOf} from '../PartitionBuilder/model.mjs';
import {placeLabels} from '../PartitionBuilder/labels.mjs';
import {getPartition} from '../PartitionQuest/lattice.mjs';
import {relabel} from '../PartitionQuest/chapter.mjs';
import {MovingRoom} from '../PartitionQuest/PartitionDiagram';
import styles from './styles.module.css';

export default function LatticeBoard({level, placed, path = [], selectedPiece, dropTarget, onPlace,
  permutation, marked = [], reference = [], onPick, focusKey, beacon}) {
  const svg = useRef(null);
  const [size, setSize] = useState({width: 820, height: 400});
  const [hovered, setHovered] = useState(null);
  const [pinned, setPinned] = useState(null);
  const permutationKey = permutation?.join(',');
  const board = boards[level.degree];
  const tileGame = level.kind === 'tiles';
  const compact = size.width < 620 && level.degree === 4;
  const height = Math.max(level.degree * 86, 820 * size.height / size.width);
  const scale = Math.min(size.width / 820, size.height / height);
  const current = path.at(-1);
  const focus = dropTarget ?? hovered ?? pinned ?? focusKey ?? current;
  const neighbors = focus ? neighborsOf(level.degree, focus) : {above: [], below: []};
  const related = [...neighbors.above, ...neighbors.below];
  const positions = new Map();
  for (let groups = level.degree; groups >= 1; groups -= 1) {
    const row = board.keys.filter((key) => getPartition(key).length === groups);
    row.forEach((key, index) => positions.set(key, {
      x: row.length === 1 ? 410 : 62 + index * 696 / (row.length - 1),
      y: (level.degree - groups + 0.5) * height / level.degree + 8 / scale,
    }));
  }
  const labelKeys = compact && focus
    ? (tileGame && !placed[focus] ? related.filter((key) => placed[key]) : [focus])
    : [];
  const labels = placeLabels(labelKeys.map((key) => ({
    ...positions.get(key), key, text: tileGame ? placed[key] : key,
    side: neighbors.below.includes(key) ? 'below' : 'above',
  })), {width: 820, height, scale, avoid: focus ? positions.get(focus) : null});

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
        setSize({width: entry.contentRect.width, height: entry.contentRect.height});
      }
    });
    observer.observe(svg.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    setPinned(null);
    setHovered(null);
  }, [placed, current, permutationKey]);
  useEffect(() => {
    const clear = (event) => {
      if (event.key === 'Escape') {setPinned(null); setHovered(null);}
    };
    window.addEventListener('keydown', clear);
    return () => window.removeEventListener('keydown', clear);
  }, []);

  function activate(key) {
    setPinned(key);
    if (tileGame && selectedPiece && !placed[key]) onPlace(key, selectedPiece);
    if (onPick) onPick(key);
  }

  return <figure className={styles.figure}>
    <svg ref={svg} className={styles.diagram} viewBox={`0 0 820 ${height}`}
      role="group" aria-label={`${level.degree}-point partition lattice`} data-world-diagram={level.degree}
      onClick={(event) => {
        if (!event.target.closest('[data-world-slot]')) {setPinned(null); setHovered(null);}
      }}>
      <title>{tileGame ? 'Fit the pieces to the connections'
        : level.world === 2 ? onPick ? 'Catch the orbit under the gate' : 'Transport the route by relabeling points'
          : 'Plan your route through the stars'}</title>
      {Array.from({length: level.degree}, (_, index) => <g key={index}>
        <text className={styles.rank} x="12" y={index * height / level.degree + 10 / scale}
          style={{fontSize: 10 / scale}}>{level.degree - index} {level.degree - index === 1 ? 'group' : 'groups'}</text>
        <line className={styles.guide} x1="12" x2="808"
          y1={index * height / level.degree + 14 / scale} y2={index * height / level.degree + 14 / scale} />
      </g>)}
      {board.edges.map(([from, to]) => {
        const a = positions.get(from);
        const b = positions.get(to);
        const visited = path.some((key, i) => (key === from && path[i + 1] === to)
          || (key === to && path[i + 1] === from));
        return <line key={`${from}>${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          className={styles.edge} data-visited={visited}
          data-related={focus === from || focus === to}
          data-reference={reference.some((key, i) => key === from && reference[i + 1] === to)}
          data-world-edge={`${from}>${to}`} />;
      })}
      {board.keys.map((origin) => {
        const key = permutation ? relabel(origin, permutation) : origin;
        const value = tileGame ? placed[key] : key;
        const missing = !value;
        const gap = missing ? String.fromCharCode(65 + level.pieces.indexOf(key)) : '';
        const {x, y} = positions.get(key);
        const stars = level.stars?.[key];
        const groups = getPartition(key).length;
        const spoken = missing ? `Gap ${gap}, ${groups} ${groups === 1 ? 'group' : 'groups'}` : `Inspect ${value}`;
        const width = level.degree === 3 ? 170 : 98;
        return <MovingRoom key={origin} x={x} y={y} role="button" tabIndex="0"
          className={styles.node} data-world-slot={key} data-value={value} data-gap={missing}
          data-origin={origin} data-marked={marked.includes(key)} data-beacon={origin === beacon}
          data-target={reference.includes(key)}
          data-active={focus === key} data-drop={dropTarget === key} data-current={current === key}
          data-visited={path.includes(key)} aria-label={`${spoken}${stars ? `, ${stars} stars` : ''}`}
          aria-pressed={onPick ? marked.includes(key) : undefined}
          onPointerEnter={(event) => {if (event.pointerType !== 'touch') setHovered(key);}}
          onPointerLeave={() => setHovered(null)} onFocus={() => setPinned(key)}
          onClick={() => activate(key)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {event.preventDefault(); activate(key);}
          }}>
          <title>{spoken}</title>
          {compact ? <>
            <circle className={styles.hit} r={17 / scale} />
            <circle className={styles.dot} r={missing ? 12 / scale : 7 / scale} />
            {missing && <text y={4 / scale} style={{fontSize: 12 / scale}}>{gap}</text>}
          </> : <>
            <rect x={-width / 2} y="-22" width={width} height="44" rx="12" />
            <text y="6" style={{fontSize: level.degree === 3 ? Math.max(23, 12 / scale) : 18}}>{value ?? gap}</text>
          </>}
          {stars && <g transform={`translate(${compact ? 14 / scale : 34} ${compact ? -10 / scale : -25})`}
            className={styles.starBadge} data-collected={path.includes(key)}>
            <circle r={10 / scale} />
            <text y={3.5 / scale} style={{fontSize: 10 / scale}}>{stars}</text>
          </g>}
        </MovingRoom>;
      })}
      <g className={styles.labels} aria-hidden="true">
        {labels?.map((label) => <line key={`line-${label.key}`} x1={label.anchorX} y1={label.anchorY}
          x2={label.endX} y2={label.endY} strokeWidth={1 / scale} />)}
        {labels?.map((label) => <g key={label.key} data-world-label={label.text} transform={`translate(${label.x} ${label.y})`}>
          <rect width={label.width} height={label.height} rx={4 / scale} strokeWidth={1 / scale} />
          <text x={label.width / 2} y={label.height / 2 + label.fontSize * 0.33}
            style={{fontSize: label.fontSize}}>{label.text}</text>
        </g>)}
      </g>
    </svg>
    <figcaption>{labels === null ? 'Make the window taller to show the labels.'
      : tileGame ? 'Drag a piece, or select it and tap a gap. Hover a gap for clues.'
        : level.world === 2 ? onPick ? 'Tap to select or deselect. Check your whole orbit when ready.'
          : 'Solid: your route. Dashed: target route. Hover or tap nodes for labels.'
          : 'Gold numbers are stars. Inspect a node to read its partition.'}</figcaption>
    <span className={styles.srOnly} aria-live="polite">{tileGame && focus && !placed[focus]
      ? `Connected pieces: ${related.map((key) => placed[key] ?? 'another gap').join('; ')}.` : ''}</span>
  </figure>;
}
