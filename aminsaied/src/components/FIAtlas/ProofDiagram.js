import React, {useId, useState} from 'react';
import styles from './styles.module.css';

const colors = ['#efb45b', '#7bc9b1', '#bdadf0'];

function StructureDiagram({level}) {
  const marker = useId().replace(/:/g, '');
  const restriction = level.diagram === 'restriction';
  const free = level.diagram === 'free';
  const universal = level.diagram === 'universal';
  const top = universal ? ['module maps', 'chosen elements'] : restriction ? ['FB', 'FI', 'R-modules']
    : free ? ['identity label', 'injection f'] : ['m', 'n', 'p'];
  const bottom = universal ? ['φ', 'φ(generator)'] : restriction ? ['e', 'include e', 'V(include e)']
    : free ? ['generator', 'basis vector [f]'] : ['V(m)', 'V(n)', 'V(p)'];
  const positions = top.length === 2 ? [120, 420] : [70, 270, 470];
  return <figure className={styles.diagram}>
    <div className={styles.diagramTop}><span>THE STRUCTURE</span><span>Read the route</span></div>
    <svg viewBox="0 0 540 205" role="img" aria-label={level.caption}>
      <defs><marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill="#bcd2cb" />
      </marker></defs>
      {positions.map((x, index) => <g key={x}>
        <rect x={x - 57} y="32" width="114" height="40" rx="7" fill="#29464a" stroke="#688a87" />
        <text x={x} y="57" textAnchor="middle" className={styles.diagramLabel}>{top[index]}</text>
        <path d={`M${x} 82V128`} stroke="#688a87" strokeDasharray="3 5" markerEnd={`url(#${marker})`} />
        <text x={x} y="157" textAnchor="middle" className={styles.diagramLabel}>{bottom[index]}</text>
      </g>)}
      {positions.slice(1).map((x, index) => <g key={x} fill="none" strokeWidth="2" markerEnd={`url(#${marker})`}>
        <path d={`M${positions[index] + 62} 52H${x - 62}`} stroke="#efb45b" />
        <path d={`M${positions[index] + 62} 150H${x - 62}`} stroke="#7bc9b1" />
      </g>)}
      {universal && <path d="M356 80H183" stroke="#efb45b" strokeWidth="2" markerEnd={`url(#${marker})`} />}
      <text x="270" y="195" textAnchor="middle" className={styles.diagramLabel}>
        {universal ? 'evaluate ↔ extend' : restriction ? 'restriction follows both functors'
          : free ? 'transport the identity along f' : 'transport respects the whole journey'}
      </text>
    </svg>
    <figcaption>{level.caption}</figcaption>
  </figure>;
}

export default function ProofDiagram({level}) {
  const [alternate, setAlternate] = useState(false);
  const marker = useId().replace(/:/g, '');
  if (['modules', 'restriction', 'free', 'universal'].includes(level.diagram)) return <StructureDiagram level={level} />;
  const square = level.diagram === 'square';
  const associative = level.diagram === 'associativity';
  const identity = level.diagram === 'identity';
  const injection = level.diagram === 'injection';
  const trip = ['composition', 'associativity', 'inverse'].includes(level.diagram);
  const inverse = level.diagram === 'inverse';
  const count = injection ? 5 : 3;
  const mapping = identity ? [0, 1, 2]
    : alternate && !['forget', 'associativity'].includes(level.diagram) ? [2, 0, 1] : [1, 2, 0];
  const columns = trip ? [80, 270, 460] : [140, 400];
  const sourceY = (i) => 60 + i * 42;
  const targetY = (i) => injection ? 36 + i * 30 : sourceY(i);
  const injectionImages = alternate ? [1, 2, 3] : [0, 2, 4];
  const destination = (i) => injection ? injectionImages[i] : mapping[i];
  const toggleText = level.diagram === 'forget'
    ? alternate ? 'Show the inverse' : 'Forget the inverse'
    : associative ? alternate ? 'Group the first two' : 'Group the last two'
    : square ? 'Follow the other route'
    : alternate ? 'Original example' : 'Try another example';

  return <figure className={styles.diagram}>
    <div className={styles.diagramTop}><span>THE PICTURE</span><span>A finite example, not the proof</span></div>
    <svg viewBox="0 0 540 205" role="img" aria-label={level.caption}>
      <defs><marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill="#bcd2cb" />
      </marker></defs>
      {square ? <>
        {[[110, 52, 'FB'], [430, 52, 'FB'], [110, 162, 'FI'], [430, 162, 'FI']].map(([x, y, text], i) =>
          <g key={i}><rect x={x - 35} y={y - 23} width="70" height="46" rx="8" fill="#263e43" stroke="#688a87" />
            <text x={x} y={y + 6} textAnchor="middle" className={styles.diagramSymbol}>{text}</text></g>)}
        <g strokeWidth="2" fill="none" markerEnd={`url(#${marker})`}>
          <path d="M155 52H382" stroke={alternate ? '#688a87' : '#efb45b'} />
          <path d="M155 162H382" stroke={alternate ? '#7bc9b1' : '#688a87'} />
          <path d="M110 82V130" stroke={alternate ? '#7bc9b1' : '#688a87'} />
          <path d="M430 82V130" stroke={alternate ? '#688a87' : '#efb45b'} />
        </g>
        <g className={styles.diagramLabel} textAnchor="middle">
          <text x="270" y="40">compose in FB</text><text x="270" y="190">compose in FI</text>
          <text x="55" y="110">forget</text><text x="484" y="110">forget</text><text x="270" y="111">f (e x)</text>
        </g>
      </> : associative ? <>
        {[55, 198, 341, 484].map((x, col) => <g key={x}>
          <text x={x} y="20" textAnchor="middle" className={styles.diagramLabel}>{['start', 'after f', 'after g', 'after h'][col]}</text>
          {[0, 1, 2].map((i) => <g key={i}>
            <circle cx={x} cy={sourceY(i)} r="9" fill="#20383f" stroke="#abc7c4" />
            <text x={x} y={sourceY(i) + 4} textAnchor="middle" className={styles.pointLabel}>{i}</text>
          </g>)}
        </g>)}
        {[0, 1, 2].map((i) => <g key={i} fill="none" stroke={colors[i]} strokeWidth="2" markerEnd={`url(#${marker})`}>
          {[55, 198, 341].map((x, col) => {
            const start = col === 0 ? i : col === 1 ? mapping[i] : mapping[mapping[i]];
            const end = mapping[start];
            return <path key={x} d={`M${x + 11} ${sourceY(start)} C${x + 58} ${sourceY(start)},${x + 85} ${sourceY(end)},${x + 130} ${sourceY(end)}`} />;
          })}
        </g>)}
        <path d={alternate ? 'M190 169V175H493V169' : 'M46 169V175H350V169'} fill="none" stroke="#efb45b" />
        <text x="270" y="197" textAnchor="middle" className={styles.diagramLabel}>
          {alternate ? 'f then (g then h)' : '(f then g) then h'}
        </text>
      </> : <>
        {columns.map((x, col) => <g key={x}>
          <text x={x} y="20" textAnchor="middle" className={styles.diagramLabel}>
            {inverse ? ['start', 'across', 'back home'][col] : trip ? ['source', 'via', 'target'][col] : col ? 'target' : 'source'}
          </text>
          {Array.from({length: col === columns.length - 1 ? count : 3}, (_, i) => {
            const used = !injection || col === 0 || injectionImages.includes(i);
            return <g key={i}>
              <circle cx={x} cy={col === columns.length - 1 ? targetY(i) : sourceY(i)} r="11"
                fill={used ? '#20383f' : 'none'} stroke={used ? '#abc7c4' : '#5d747b'} strokeWidth="1.5" strokeDasharray={used ? undefined : '3 3'} />
              <text x={x} y={(col === columns.length - 1 ? targetY(i) : sourceY(i)) + 4} textAnchor="middle" className={styles.pointLabel}>{i}</text>
            </g>;
          })}
        </g>)}
        {[0, 1, 2].map((i) => {
          const middle = level.diagram === 'composition' ? i : mapping[i];
          return <g key={i} fill="none" stroke={colors[i]} strokeWidth="2" markerEnd={`url(#${marker})`}>
            {trip ? <>
              <path d={`M92 ${sourceY(i)} C160 ${sourceY(i)},190 ${sourceY(middle)},256 ${sourceY(middle)}`} />
              <path d={`M282 ${sourceY(middle)} C348 ${sourceY(middle)},375 ${sourceY(inverse ? i : mapping[middle])},446 ${sourceY(inverse ? i : mapping[middle])}`} />
            </> : <path d={`M152 ${sourceY(i)} C240 ${sourceY(i)},300 ${targetY(destination(i))},386 ${targetY(destination(i))}`} />}
          </g>;
        })}
        {level.diagram === 'forget' && !alternate && [0, 1, 2].map((i) =>
          <path key={i} d={`M386 ${sourceY(mapping[i]) + 8} Q270 205,154 ${sourceY(i) + 8}`}
            stroke={colors[i]} opacity=".45" strokeDasharray="4 5" fill="none" markerEnd={`url(#${marker})`} />)}
        <text x="270" y="192" textAnchor="middle" className={styles.diagramLabel}>
          {identity ? 'x goes to x' : inverse ? 'e, then its inverse' : injection ? 'distinct points stay distinct'
            : level.diagram === 'associativity' ? '(f then g) then h = f then (g then h)' : level.diagram === 'forget' ? alternate ? 'only the forward arrows remain' : 'forward arrows + a way back' : 'follow each colored thread'}
        </text>
      </>}
    </svg>
    <figcaption>{level.caption}</figcaption>
    {!identity && <button type="button" className={styles.diagramButton} aria-pressed={alternate}
      onClick={() => setAlternate((value) => !value)}>{toggleText} <span aria-hidden="true">&harr;</span></button>}
  </figure>;
}
