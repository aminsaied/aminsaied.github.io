import React, {createContext, useContext, useReducer, useState} from 'react';
import {YoungDiagram} from '../CompositionFactors/shared';
import data from '../WhitneyLab/data.json';
import {
  actionMatrix, actOnMatching, matchings, multiplicity, notation, paddedPartition, trace,
} from '../WhitneyLab/model.mjs';
import coefficient from './coefficient.json';
import {
  blocksOfProfile, doubleSwap, identity, initialPairingPlay, intervalVertices,
  pairingPlayReducer, projectedCopies,
} from './model.mjs';
import {PairingBuilder as Builder, RelabelPairings as Relabeler} from './OpeningPlayground';
import styles from './styles.module.css';

const StoryContext = createContext(null);
const sourceUrl = `https://github.com/${data.source.repository}/tree/${data.source.commit}/data/whitney-degree14`;
const label = (blocks) => blocks.map((block) => block.join('')).join(' | ');
const number = new Intl.NumberFormat('en-US');

export function WhitneyStory({children}) {
  const [matching, setMatching] = useState(1);
  const [opening, dispatchOpening] = useReducer(pairingPlayReducer, undefined, initialPairingPlay);
  return (
    <StoryContext.Provider value={{matching, setMatching, opening, dispatchOpening}}>
      <div className={styles.story} data-whitney-story="true">
        <noscript>
          <p>JavaScript is off. The starting objects, explanations, sources, and expandable
            exact-value tables remain readable. Enable it to manipulate the figures.</p>
        </noscript>
        {children}
      </div>
    </StoryContext.Provider>
  );
}

function useStory() {
  const context = useContext(StoryContext);
  if (!context) throw new Error('Whitney story figures require WhitneyStory.');
  return context;
}

export function PairingBuilder() {
  const {opening, dispatchOpening, setMatching} = useStory();
  return <Builder play={opening} dispatch={dispatchOpening} onFollow={setMatching} />;
}

export function RelabelPairings() {
  const {opening} = useStory();
  return <Relabeler discovered={opening.discovered} />;
}

function Partition({blocks, compact = false, ordered = false}) {
  return (
    <div className={`${styles.partition} ${compact ? styles.compact : ''}`}
      role="img" aria-label={`${ordered ? 'Ordered blocks' : 'Partition'} ${label(blocks)}`}>
      {blocks.map((block, index) => (
        <span className={styles.block} key={index} data-singleton={block.length === 1}>
          {ordered && <small>{index === 0 ? 'A' : 'B'}</small>}
          {block.map((point) => <span className={styles.point} key={point}>{point}</span>)}
        </span>
      ))}
    </div>
  );
}

function Figure({id, number: index, title, kind, children, caption}) {
  return (
    <figure className={styles.figure} data-story-scene={id} aria-labelledby={`story-${id}-title`}>
      <header className={styles.figureHeader}>
        <span className={styles.figureNumber}>{index}</span>
        <div><p className={styles.eyebrow}>{kind}</p><h3 id={`story-${id}-title`}>{title}</h3></div>
      </header>
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Decomposition({rows}) {
  return (
    <div className={styles.decomposition} aria-label="Irreducible decomposition">
      {rows.map((row) => (
        <span className={styles.summand} key={row.partition.join(',')}>
          <strong>{row.multiplicity} &times;</strong>
          <YoungDiagram partition={row.partition} />
          <span><span>{notation(row.partition)}</span><small>{row.dimension} dimensions per copy</small></span>
        </span>
      ))}
    </div>
  );
}

export function HiddenSign() {
  const {matching, setMatching} = useStory();
  const [inside, setInside] = useState(false);
  const [applied, setApplied] = useState(false);
  const permutation = applied ? doubleSwap : identity;
  const signs = matchings.map((_, index) => actOnMatching(index, permutation).sign);
  return (
    <Figure id="sign" number="01" kind="An exact construction" title="Turn over the cards."
      caption="The three pairings are fixed by (12)(34). Looking inside reveals what happens to their interval cycles. Select a pairing to carry it into the next figure.">
      <div className={styles.controls}>
        <button type="button" aria-pressed={inside} onClick={() => setInside(!inside)}>
          {inside ? 'Hide the intervals' : 'Look inside the pairings'}
        </button>
        <button type="button" className={styles.primary} aria-pressed={applied}
          onClick={() => {setInside(true); setApplied(!applied);}}>
          {applied ? 'Undo the relabeling' : 'Relabel 1 \u2194 2 and 3 \u2194 4'}
        </button>
      </div>
      <div className={styles.pairingCards}>
        {matchings.map((blocks, index) => {
          const vertices = intervalVertices(index);
          const sign = signs[index];
          return (
            <div className={styles.pairingCard} key={index} data-selected={matching === index}>
              <button className={styles.cardSelect} type="button" aria-pressed={matching === index}
                aria-label={`Follow pairing ${label(blocks)}`} onClick={() => setMatching(index)}>
                <span className={styles.eyebrow}>Pairing {index + 1}</span>
                <Partition blocks={blocks} />
                <span className={styles.cardNote}>{applied ? 'Final partition: unchanged' : label(blocks)}</span>
              </button>
              {inside ? (
                <div className={styles.interval}>
                  <span className={styles.eyebrow}>Inside: two isolated vertices</span>
                  <div className={styles.vertex}>
                    <span className={styles.charge} data-negative={sign < 0}>{sign > 0 ? '+' : '\u2212'}</span>
                    <Partition blocks={vertices[0]} compact />
                  </div>
                  <div className={styles.vertex}>
                    <span className={styles.charge} data-negative={sign > 0}>{sign > 0 ? '\u2212' : '+'}</span>
                    <Partition blocks={vertices[1]} compact />
                  </div>
                  <p className={styles.cycleResult} data-negative={sign < 0}>
                    {applied ? (sign < 0 ? 'Cycle reversed' : 'Cycle preserved') : 'A balanced difference'}
                  </p>
                </div>
              ) : <p className={styles.closedCard}>Same endpoint.<br />What lies beneath it?</p>}
            </div>
          );
        })}
      </div>
      <div className={styles.comparison} aria-live="polite" aria-atomic="true">
        <div><span>Count fixed pairings</span><strong>3</strong><small>All three stay put.</small></div>
        <span className={styles.comparisonSign} aria-hidden="true">{applied ? '\u2260' : '='}</span>
        <div><span>Trace on homology</span><strong>{trace(actionMatrix(permutation))}</strong>
          <small>{applied ? '+1 \u2212 1 \u2212 1' : '+1 + 1 + 1'}</small></div>
      </div>
      {inside && <p className={styles.note}>The charges add to zero. There is no edge between these
        vertices, so their nonzero difference cannot be a boundary.</p>}
    </Figure>
  );
}

export function NamedBlocks() {
  const {matching, setMatching} = useStory();
  const [sector, setSector] = useState('symmetric');
  const [relabeled, setRelabeled] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const result = projectedCopies(matching, relabeled ? doubleSwap : identity, swapped, sector);
  const blocks = matchings[result.target];
  return (
    <Figure id="blocks" number="02" kind="Two commuting actions" title="Give the blocks two name tags."
      caption="These are two ordered copies of the same interval cycle, not two new interval vertices. All coefficients are rational; the halves are the actual symmetric and antisymmetric projections.">
      <div className={styles.controls}>
        <label>Follow pairing
          <select value={matching} onChange={(event) => setMatching(Number(event.target.value))}>
            {matchings.map((item, index) => <option key={index} value={index}>{label(item)}</option>)}
          </select>
        </label>
        <div className={styles.segmented} role="group" aria-label="Block-swap sector">
          <button type="button" aria-pressed={sector === 'symmetric'} onClick={() => setSector('symmetric')}>Keep the sum</button>
          <button type="button" aria-pressed={sector === 'antisymmetric'} onClick={() => setSector('antisymmetric')}>Keep the difference</button>
        </div>
      </div>
      <p className={styles.projection}>
        {sector === 'symmetric' ? '(v + \u03c4v) / 2' : '(v \u2212 \u03c4v) / 2'}
        <span>{sector === 'symmetric' ? 'The symmetric sector' : 'The antisymmetric sector'}</span>
      </p>
      <div className={styles.orderedCopies} aria-live="polite" aria-atomic="true">
        {result.numerators.map((value, index) => (
          <div className={styles.orderedCopy} key={index}>
            <span className={styles.weight} data-negative={value < 0}>{value < 0 ? '\u2212' : '+'} 1/2</span>
            <Partition blocks={index === 0 ? blocks : [...blocks].reverse()} ordered />
            <small>times the canonical cycle of {label(blocks)}</small>
          </div>
        ))}
      </div>
      <div className={styles.controls}>
        <button type="button" aria-pressed={swapped} onClick={() => setSwapped(!swapped)}>
          {swapped ? 'Undo name-tag swap' : 'Swap name tags A and B'}
        </button>
        <button type="button" aria-pressed={relabeled} onClick={() => setRelabeled(!relabeled)}>
          {relabeled ? 'Undo point relabeling' : 'Relabel the four points'}
        </button>
      </div>
      <p className={styles.note}>Swapping name tags exchanges copies without changing their internal
        cycle. Relabeling points can also reverse that cycle. Try the two buttons in either order.</p>
      <div className={styles.resultStrip}>
        <p><strong>{sector === 'symmetric' ? 'Ordinary Whitney homology' : 'The symmetry we would otherwise discard'}</strong>
          <span>Across all three pairings: 3 dimensions in this sector.</span></p>
        <Decomposition rows={data.sectors[sector]} />
      </div>
    </Figure>
  );
}

export function CoefficientPieces() {
  const [included, setIncluded] = useState([]);
  const collected = coefficient.contributions.filter((_, index) => included.includes(index));
  const count = collected.reduce((sum, item) => sum + item.multiplicity, 0);
  function toggle(index) {
    setIncluded((previous) => previous.includes(index)
      ? previous.filter((item) => item !== index) : [...previous, index]);
  }
  return (
    <Figure id="coefficient" number="03" kind="An exact computed coefficient" title="A four with a story inside it."
      caption="Each tile represents a whole block-size contribution, not just the pictured partition. The counters count irreducible copies; they do not specify basis vectors or a canonical splitting.">
      <div className={styles.coefficientHeading}>
        <span><small>Point label</small><YoungDiagram partition={coefficient.lambda} /><span>{notation(coefficient.lambda)}</span></span>
        <span><small>Block label</small><YoungDiagram partition={coefficient.mu} /><span>{notation(coefficient.mu)}</span></span>
        <span className={styles.totalCoefficient}><small>Multiplicity</small><strong>{coefficient.multiplicity}</strong></span>
      </div>
      <p>Six points, three blocks. Add the block-type tiles to see where the four copies come from.</p>
      <div className={styles.typeTiles}>
        {coefficient.contributions.map((item, index) => (
          <button type="button" className={styles.typeTile} key={index}
            data-profile={index} aria-pressed={included.includes(index)}
            aria-label={`${included.includes(index) ? 'Remove' : 'Add'} type ${notation(item.profile)}: ${item.multiplicity} ${item.multiplicity === 1 ? 'copy' : 'copies'}`}
            onClick={() => toggle(index)}>
            <span className={styles.eyebrow}>Block sizes {notation(item.profile)}</span>
            <Partition blocks={blocksOfProfile(item.profile)} compact />
            <span className={styles.tileCount}>{item.multiplicity}<small>{item.multiplicity === 1 ? 'copy' : 'copies'}</small></span>
            <span className={styles.cardNote}>{included.includes(index) ? 'In the sum \u00b7 click to remove' : 'Click to add this contribution'}</span>
          </button>
        ))}
      </div>
      <div className={styles.ledger} aria-live="polite" aria-atomic="true">
        <div className={styles.tokens} aria-label={`${count} of 4 copies accounted for`}>
          {coefficient.contributions.flatMap((item, index) => included.includes(index)
            ? Array.from({length: item.multiplicity}, (_, copy) => (
              <span className={styles.token} data-profile={index} key={`${index}-${copy}`}>
                <strong>1</strong><small>{notation(item.profile)}</small>
              </span>
            )) : [])}
          {Array.from({length: coefficient.multiplicity - count}, (_, index) => (
            <span className={styles.emptyToken} key={`empty-${index}`} aria-hidden="true">?</span>
          ))}
        </div>
        <p>{count === coefficient.multiplicity
          ? <><strong>4 = 1 + 2 + 1.</strong> All four copies are accounted for.</>
          : <><strong>{count} of 4 copies accounted for.</strong> The other contributions are still on the shelf.</>}</p>
      </div>
      <details className={styles.drawer}>
        <summary>Read the exact coefficient without collecting tiles</summary>
        <table>
          <caption>Multiplicity of the point label (5, 1) with block label (2, 1)</caption>
          <thead><tr><th scope="col">Block sizes</th><th scope="col">Multiplicity</th></tr></thead>
          <tbody>{coefficient.contributions.map((item) => (
            <tr key={item.profile.join(',')}><th scope="row">{notation(item.profile)}</th><td>{item.multiplicity}</td></tr>
          ))}<tr><th scope="row">All types</th><td>{coefficient.multiplicity}</td></tr></tbody>
        </table>
      </details>
    </Figure>
  );
}

function GrowingDiagram({partition, aligned}) {
  const visible = aligned ? partition.slice(1) : partition;
  return (
    <svg width={visible[0] * 12 + 2} height={visible.length * 12 + 2}
      viewBox={`0 0 ${visible[0] * 12 + 2} ${visible.length * 12 + 2}`} role="img"
      aria-label={aligned ? `Rows below the first row: ${notation(visible)}` : `Full Young diagram ${notation(partition)}`}>
      {visible.flatMap((width, row) => Array.from({length: width}, (_, column) => (
        <rect key={`${row}-${column}`} x={column * 12 + 1} y={row * 12 + 1}
          width="10" height="10" rx="1" className={!aligned && row === 0 ? styles.firstRow : styles.tailBox} />
      )))}
    </svg>
  );
}

export function GrowingShapes() {
  const [degree, setDegree] = useState(4);
  const [aligned, setAligned] = useState(false);
  const [core, setCore] = useState('all');
  const sample = data.rankTwo.find((item) => item.degree === degree);
  const selected = core === 'all' ? sample
    : sample.cores.find((item) => item.core.length === (core === 'triple' ? 1 : 2));
  const rows = selected?.coefficients;
  return (
    <Figure id="stability" number="04" kind="Computed through n = 14 / theorem beyond" title="Let the first row grow."
      caption="Rank stays fixed at two: n points, i = n - 2 blocks. The full shapes change; their rows below the first row give consistent labels for comparing multiplicities.">
      <div className={styles.degreeHeader}>
        <span><strong>{degree}</strong> points</span><span><strong>{degree - 2}</strong> blocks</span>
        <span><strong>2</strong> rank</span>
      </div>
      <div className={styles.controls}>
        <button type="button" disabled={degree === 3} onClick={() => setDegree(degree - 1)} aria-label="Remove a singleton">Remove a point</button>
        <label className={styles.slider}>Number of points: {degree}
          <input type="range" min="3" max="14" value={degree}
            onChange={(event) => setDegree(Number(event.target.value))} />
        </label>
        <button type="button" className={styles.primary} disabled={degree === 14}
          onClick={() => setDegree(degree + 1)}>Add a singleton</button>
      </div>
      <div className={styles.coreShelf}>
        {[[3], [2, 2]].map((shape, index) => (
          <div key={index} data-muted={core !== 'all' && core !== (index === 0 ? 'triple' : 'pairs')}>
            <span className={styles.eyebrow}>{index === 0 ? 'One triple' : 'Two pairs'}</span>
            {degree >= shape.reduce((sum, part) => sum + part, 0)
              ? <Partition blocks={blocksOfProfile([...shape, ...Array(degree - shape.reduce((sum, part) => sum + part, 0)).fill(1)])} compact />
              : <p className={styles.note}>This core needs at least four points.</p>}
          </div>
        ))}
      </div>
      <div className={styles.controls}>
        <label>Count contributions from
          <select value={core} onChange={(event) => setCore(event.target.value)}>
            <option value="all">Both cores</option><option value="triple">Only the triple</option><option value="pairs">Only the two pairs</option>
          </select>
        </label>
        <label className={styles.checkbox}>
          <input type="checkbox" checked={aligned} onChange={(event) => setAligned(event.target.checked)} />
          Set the first row aside
        </label>
      </div>
      <div className={styles.shapeTable} aria-live="polite" aria-atomic="true">
        <div className={styles.shapeTableHeading}><span>{aligned ? 'Tail label' : 'Full shape'}</span><span>Multiplicity</span></div>
        {!selected && <p className={styles.note}>Two pairs require at least four points.
          This block type is unavailable at n = 3; no coefficients are being displayed.</p>}
        {selected && data.tails.map((tail) => {
          const partition = paddedPartition(tail, degree);
          const value = rows ? multiplicity(rows, partition) : null;
          return (
            <div className={styles.shapeRow} key={tail.join(',')} data-unavailable={value === null}>
              <div className={styles.shapeIdentity}>
                {partition ? <GrowingDiagram partition={partition} aligned={aligned} />
                  : <span className={styles.notDefined}>Needs n &ge; {tail.reduce((sum, part) => sum + part, tail[0])}</span>}
                <small>{partition ? notation(aligned ? tail : partition) : `Tail ${notation(tail)}`}</small>
              </div>
              <strong aria-label={value === null ? 'Not defined' : `${value} copies`}>
                {value === null ? <abbr title="Not defined">n/d</abbr> : value}
              </strong>
            </div>
          );
        })}
        <div className={styles.dimension}><span>Dimension {core === 'all' ? 'of the whole space' : 'of this contribution'}</span>
          <strong>{selected ? number.format(selected.dimension) : 'Not available'}</strong></div>
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => {setDegree(7); setAligned(true);}}>Go to the threshold: 7</button>
        <button type="button" onClick={() => {setDegree(14); setAligned(true);}}>Go to the last computation: 14</button>
      </div>
      <p className={styles.theorem} data-stable={degree >= 7}>
        <strong>{degree >= 7 ? 'Inside the proved stable range.' : 'Before the full stable range.'}</strong>
        {' '}For ordinary rank-two Whitney homology the sharp onset is n = 7.
        The finite data agrees from 7 through 14; the theorem covers every later n.
      </p>
      <details className={styles.drawer}>
        <summary>Read every exact value, including the missing labels</summary>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Rank-two exact-value table">
          <table>
            <caption>Ordinary rank two, both cores. n/d means the padded partition is not defined, not zero.</caption>
            <thead><tr><th scope="col">n</th>{data.tails.map((tail) => <th key={tail.join(',')} scope="col">{notation(tail)}</th>)}<th scope="col">Dimension</th></tr></thead>
            <tbody>{data.rankTwo.map((item) => (
              <tr key={item.degree}><th scope="row">{item.degree}</th>
                {data.tails.map((tail) => <td key={tail.join(',')}>{multiplicity(item.coefficients, paddedPartition(tail, item.degree)) ?? 'n/d'}</td>)}
                <td>{number.format(item.dimension)}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </details>
    </Figure>
  );
}

export function StorySources() {
  const [downloadStatus, setDownloadStatus] = useState('');
  function download() {
    try {
      const blob = new Blob([JSON.stringify({whitney: data, explainedCoefficient: coefficient}, null, 2)],
        {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'when-counting-is-not-enough.json';
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadStatus('The exact-data download has been requested.');
    } catch (error) {
      setDownloadStatus(`The download could not start: ${error.message}. Use the pinned source link below.`);
    }
  }
  return (
    <aside className={styles.sources} aria-label="Data and proof provenance">
      <p className={styles.eyebrow}>An open notebook</p>
      <h3>Small objects. Exact numbers. Named theorems.</h3>
      <p>The interval signs are computed directly from relabeling four points. The irreducible
        multiplicities come from the published, type-resolved calculation, not from a drawing
        or a dimension estimate.</p>
      <div className={styles.controls}>
        <button type="button" onClick={download}>Download the exact story data</button>
        <a href={sourceUrl}>Pinned source and full dataset &rarr;</a>
      </div>
      <p role="status" className={styles.note}>{downloadStatus}</p>
      <details className={styles.drawer}>
        <summary>Inspect the calculation conventions and source identity</summary>
        <dl>
          <dt>Source commit</dt><dd><code>{data.source.commit}</code></dd>
          <dt>Full payload SHA-256</dt><dd><code>{data.source.sha256}</code></dd>
          <dt>Conventions</dt><dd>Characteristic zero; positive rank; exact signed plethysm.
            Complete decompositions were checked before zero coefficients were omitted.</dd>
          <dt>What is loaded</dt><dd>A compact fixture for 12 rank-two degrees, two block sectors,
            24 four-point action traces, and one type-resolved coefficient. No Sage service or full
            degree-14 payload is downloaded by these figures.</dd>
          <dt>What is not claimed</dt><dd>A new stability theorem, a general positive rule for
            plethysm, or a completed Lean formalization of the results cited in this essay.</dd>
        </dl>
      </details>
    </aside>
  );
}
