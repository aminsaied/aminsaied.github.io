import React, {useEffect, useRef} from 'react';
import {edges, keyOf, labelOf, letterLabel, partitions} from './lattice.mjs';
import {relabel} from './chapter.mjs';
import styles from './styles.module.css';

export function MovingRoom({x, y, children, ...props}) {
  const previous = useRef({x, y});
  const animation = useRef(null);
  useEffect(() => {
    if ((previous.current.x !== x || previous.current.y !== y)
        && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      animation.current.beginElement();
    }
    previous.current = {x, y};
  }, [x, y]);
  return (
    <g {...props} transform={`translate(${x} ${y})`}>
      <animateTransform ref={animation} attributeName="transform" type="translate"
        from={`${previous.current.x} ${previous.current.y}`} to={`${x} ${y}`}
        begin="indefinite" dur="0.45s" />
      {children}
    </g>
  );
}

export default function PartitionDiagram({
  inventory = partitions, connections = edges, visible, route = [], reference = [],
  current, goal, permutation, letters = false, description,
}) {
  const rows = [...new Set(inventory.map((p) => p.length))].sort((a, b) => a - b);
  const positions = new Map();
  rows.forEach((groups, rowIndex) => {
    const row = inventory.filter((p) => p.length === groups);
    row.forEach((p, index) => positions.set(keyOf(p), {
      x: row.length === 1 ? 410 : 130 + index * 560 / (row.length - 1),
      y: 42 + rowIndex * 100,
    }));
  });
  const known = (key) => !visible || visible.includes(key);
  const onRoute = (path, a, b) => path.some((key, index) => key === a && path[index + 1] === b);
  const label = letters ? letterLabel : labelOf;
  return (
    <div className={styles.mapViewport} tabIndex={0} role="region" aria-label="Partition map; scroll sideways on small screens">
      <svg className={styles.lattice} viewBox={`0 0 820 ${rows.length * 100 - 10}`} role="img" aria-label={description}>
        {rows.map((groups, index) => (
          <g key={groups}>
            <line className={styles.rankGuide} x1="95" x2="770" y1={42 + index * 100} y2={42 + index * 100} />
            <text className={styles.rankLabel} x="10" y={47 + index * 100}>{groups} {groups === 1 ? 'group' : 'groups'}</text>
          </g>
        ))}
        {connections.filter(([a, b]) => known(a) && known(b)).map(([from, to]) => {
          const a = positions.get(from);
          const b = positions.get(to);
          const active = onRoute(route, from, to);
          return <line key={`${from}-${to}`} x1={a.x} y1={a.y - 19} x2={b.x} y2={b.y + 19}
            className={styles.mapEdge} data-current={active} data-original={!active && onRoute(reference, from, to)} />;
        })}
        {inventory.map((partition) => {
          const origin = keyOf(partition);
          const key = permutation ? relabel(origin, permutation) : origin;
          const {x, y} = positions.get(key);
          if (!known(key)) return <circle key={origin} cx={x} cy={y} r="4" className={styles.undiscovered} />;
          const width = Math.max(86, label(key).length * 7.3 + 16);
          return (
            <MovingRoom key={origin} className={styles.mapNode} x={x} y={y}
              data-origin={origin} data-map-node={key} data-current={key === current}
              data-goal={key === goal} data-visited={route.includes(key)}>
              <title>{permutation ? `${label(origin)} moves to ${label(key)}` : label(key)}</title>
              <rect x={-width / 2} y="-19" width={width} height="38" rx="10" />
              <text x="0" y="4">{label(key)}</text>
              {(key === current || key === goal) && <text className={styles.mapMarker} x="0" y="34">
                {key === current ? 'YOU ARE HERE' : 'TARGET'}
              </text>}
            </MovingRoom>
          );
        })}
      </svg>
    </div>
  );
}
