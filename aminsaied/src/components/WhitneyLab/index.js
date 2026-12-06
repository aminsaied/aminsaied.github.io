import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import {YoungDiagram} from '../CompositionFactors/shared';
import data from './data.json';
import {
  actionMatrix, actOnMatching, matchings, multiplicity, notation,
  paddedPartition, permutations, readSelection, selectionSearch, trace,
} from './model.mjs';
import styles from './styles.module.css';

const experiments = [
  {id: 'sign', title: 'Find the hidden sign', hint: 'Same partition. Different action.'},
  {id: 'blocks', title: 'Give the blocks names', hint: 'One space. Two kinds of symmetry.'},
  {id: 'stability', title: 'Let the pattern settle', hint: 'More points. The same multiplicities.'},
];
const identity = [1, 2, 3, 4];
const format = new Intl.NumberFormat('en-US');
const sourceUrl = `https://github.com/${data.source.repository}/tree/${data.source.commit}/data/whitney-degree14`;
const matchingLabel = (blocks) => blocks.map((block) => block.join('')).join(' | ');

function PointPartition({blocks, label, ordered = false, compact = false}) {
  return (
    <div
      className={`${styles.pointPartition} ${compact ? styles.compactPartition : ''}`}
      role="img"
      aria-label={label || `Partition ${matchingLabel(blocks)}`}
    >
      {blocks.map((block, index) => (
        <div
          key={index}
          className={styles.block}
          data-singleton={block.length === 1}
          data-position={ordered ? index : undefined}
        >
          {ordered && <span className={styles.blockName}>{index === 0 ? 'A' : 'B'}</span>}
          {block.map((point) => <span className={styles.point} key={point}>{point}</span>)}
        </div>
      ))}
    </div>
  );
}

function IntervalCycle({matching, reversed = false, name}) {
  const [first, second] = matching;
  const vertices = [
    [first, ...second.map((point) => [point])],
    [second, ...first.map((point) => [point])],
  ];
  return (
    <div className={styles.cycle} aria-label={`${name}: ${reversed ? 'b minus a' : 'a minus b'}`}>
      <div>
        <span className={styles.vertexLabel}>{reversed ? 'b' : 'a'}</span>
        <PointPartition blocks={vertices[reversed ? 1 : 0]} compact />
      </div>
      <span className={styles.minus} aria-hidden="true">&minus;</span>
      <div>
        <span className={styles.vertexLabel}>{reversed ? 'a' : 'b'}</span>
        <PointPartition blocks={vertices[reversed ? 0 : 1]} compact />
      </div>
    </div>
  );
}

function Decomposition({rows}) {
  return (
    <div className={styles.decomposition} aria-label="Irreducible decomposition">
      {rows.map((row) => (
        <div className={styles.summand} key={row.partition.join(',')}>
          <strong>{row.multiplicity}<span aria-hidden="true"> &times;</span></strong>
          <YoungDiagram partition={row.partition} />
          <span>
            <span className={styles.shapeLabel}>{notation(row.partition)}</span>
            <small>dimension {row.dimension}</small>
          </span>
        </div>
      ))}
    </div>
  );
}

function Operator({matrix, label}) {
  return (
    <div className={styles.operator}>
      <table aria-label={label}>
        <caption>{label}</caption>
        <thead>
          <tr><th scope="col">to / from</th>{[1, 2, 3].map((n) => <th key={n} scope="col">v{n}</th>)}</tr>
        </thead>
        <tbody>
          {matrix.map((row, i) => (
            <tr key={i}>
              <th scope="row">v{i + 1}</th>
              {row.map((value, j) => (
                <td key={j} data-negative={value < 0} data-zero={value === 0}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>Columns are starting vectors; rows are their images. The trace adds the diagonal entries.</p>
    </div>
  );
}

function RelabelControls({selection, change}) {
  const selected = permutations.find((item) => item.id === selection.permutation);
  return (
    <div className={styles.relabelControls}>
      <label>
        <span>Relabel the elements</span>
        <select
          value={selection.permutation}
          onChange={(event) => change({permutation: event.target.value, applied: false})}
        >
          {permutations.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
        </select>
      </label>
      <button
        type="button"
        className={styles.primaryButton}
        onClick={() => change({applied: !selection.applied})}
      >
        {selection.applied ? 'Undo relabeling' : `Apply ${selected.cycle}`}
      </button>
    </div>
  );
}

function SignExperiment({selection, change}) {
  const selected = permutations.find((item) => item.id === selection.permutation);
  const permutation = selection.applied ? selected.image : identity;
  const actual = actionMatrix(permutation);
  const naive = actionMatrix(permutation, 'antisymmetric');
  const homologyTrace = trace(actual);
  const matchingTrace = trace(naive);
  return (
    <>
      <div className={styles.experimentHeading}>
        <div><p className="eyebrow">Experiment 01 / look beneath the partition</p>
          <h2>Nothing moved. Or did it?</h2>
          <p>Pair up four points. Now swap their labels. A partition can stay put while its homology changes sign.</p>
        </div>
        <span className={styles.mathTag}>4 points &middot; 2 blocks</span>
      </div>
      <div className={styles.workbench}>
        <div className={styles.stage}>
          <RelabelControls selection={selection} change={change} />
          <div className={styles.stageCaption}>
            <span>Three pairings &middot; one homology class each</span>
            <label className={styles.checkbox}>
              <input type="checkbox" checked={selection.intervals} onChange={(event) => change({intervals: event.target.checked})} />
              Show the intervals
            </label>
          </div>
          <div className={styles.matchingCards}>
            {matchings.map((matching, index) => {
              const {target, sign} = actOnMatching(index, permutation);
              return (
                <article className={styles.matchingCard} key={index} data-negative={sign < 0}>
                  <div className={styles.cardHeading}>
                    <span>v{index + 1}</span>
                    <span>{matchingLabel(matching)}</span>
                  </div>
                  <PointPartition blocks={matching} />
                  <div className={styles.mappingArrow}>
                    <span aria-hidden="true">&darr;</span>
                    <span>{selection.applied ? selected.cycle : 'Before relabeling'}</span>
                  </div>
                  <PointPartition blocks={matchings[target]} />
                  {selection.intervals && (
                    <div className={styles.interval}>
                      <p>Image of the cycle</p>
                      <IntervalCycle matching={matchings[target]} reversed={sign < 0} name={`Image of v${index + 1}`} />
                    </div>
                  )}
                  <p className={styles.vectorResult}>
                    v{index + 1} <span aria-hidden="true">&rarr;</span> {sign < 0 ? '\u2212' : '+'}v{target + 1}
                  </p>
                  <p className={styles.cardFoot}>
                    {target === index ? 'Same partition' : `Moves to pairing ${target + 1}`}
                    {' / '}{sign < 0 ? 'cycle reversed' : 'cycle preserved'}
                  </p>
                </article>
              );
            })}
          </div>
          <p className={styles.stageNote}>
            Each open interval has just two vertices: merge the first pair, or merge the second.
            Their difference <var>a &minus; b</var> is a reduced zero-cycle. There is no edge between them.
          </p>
        </div>
        <aside className={styles.observation}>
          <p className="eyebrow">What to notice</p>
          <div className={styles.traceComparison} aria-live="polite" aria-atomic="true">
            <div><span>Just count fixed pairings</span><strong>{matchingTrace}</strong><small>permutation trace</small></div>
            <div data-negative={homologyTrace < 0}><span>Keep the homology signs</span><strong>{homologyTrace}</strong><small>Whitney trace</small></div>
          </div>
          <h3>{!selection.applied ? 'Try the double swap.' : matchingTrace !== homologyTrace ? 'The signs carry information.' : 'These traces agree this time.'}</h3>
          <p>
            {!selection.applied
              ? 'It fixes all three pairings. Predict which interval cycles will reverse, then apply it.'
              : selection.permutation === 'double-swap'
                ? 'All three final partitions are fixed, but two cycles become their negatives. Counting sees 3. Homology sees 1 - 1 - 1 = -1.'
                : 'A cycle can move to another pairing, keep its sign, or reverse. Only a cycle sent back to its own line contributes to the trace.'}
          </p>
          <details>
            <summary>See the actual operator</summary>
            <Operator matrix={actual} label="Whitney homology action" />
          </details>
          <details>
            <summary>Same dimension, different representations</summary>
            <p>Both spaces have dimension three. The shapes label irreducible representations of the four-element symmetric group.</p>
            <p className={styles.smallLabel}>Whitney homology of type (2, 2)</p>
            <Decomposition rows={data.sectors.symmetric} />
            <p className={styles.smallLabel}>Just permuting the three pairings</p>
            <Decomposition rows={data.sectors.antisymmetric} />
          </details>
        </aside>
      </div>
      <details className={styles.contextDrawer}>
        <summary>Where are the other two-block partitions?</summary>
        <p>We isolated block sizes (2, 2). There are also four partitions of type (3, 1).
          Each of those open intervals has three isolated vertices and two independent reduced zero-cycles.
          Altogether: 3 &times; 1 + 4 &times; 2 = <strong>11 dimensions</strong>, not seven.</p>
        <Decomposition rows={data.rankTwo.find((row) => row.degree === 4).coefficients} />
      </details>
    </>
  );
}

function BlocksExperiment({selection, change}) {
  const matchingIndex = selection.matching;
  const selected = permutations.find((item) => item.id === selection.permutation);
  const permutation = selection.applied ? selected.image : identity;
  const matching = matchings[matchingIndex];
  const {target, sign, swapsBlocks} = actOnMatching(matchingIndex, permutation);
  const reversed = swapsBlocks !== selection.swapped;
  const targetMatching = matchings[target];
  const orderedTarget = reversed ? [...targetMatching].reverse() : targetMatching;
  const sectorSign = selection.sector === 'symmetric' ? sign : (selection.swapped ? -1 : 1);
  const matrix = actionMatrix(permutation, selection.sector, selection.swapped);
  return (
    <>
      <div className={styles.experimentHeading}>
        <div><p className="eyebrow">Experiment 02 / remember which block is which</p>
          <h2>What if the blocks had names?</h2>
          <p>Call the two positions A and B. Relabeling points and swapping block positions are now independent operations.</p>
        </div>
        <span className={styles.mathTag}>6 dimensions &middot; 2 sectors</span>
      </div>
      <div className={styles.workbench}>
        <div className={styles.stage}>
          <RelabelControls selection={selection} change={change} />
          <div className={styles.blockControls}>
            <label>Starting pairing
              <select value={matchingIndex} onChange={(event) => change({matching: Number(event.target.value)})}>
                {matchings.map((blocks, index) => <option key={index} value={index}>{matchingLabel(blocks)}</option>)}
              </select>
            </label>
            <button type="button" className={styles.secondaryButton} aria-pressed={selection.swapped}
              onClick={() => change({swapped: !selection.swapped})}>
              {selection.swapped ? 'Undo block swap' : 'Swap positions A and B'}
            </button>
          </div>
          <div className={styles.orderedStage}>
            <div><span className={styles.smallLabel}>Starting ordered lift</span>
              <PointPartition blocks={matching} ordered />
              <p>v{matchingIndex + 1}, with an order on its blocks</p>
            </div>
            <div className={styles.orderedArrow} aria-hidden="true">&rarr;</div>
            <div><span className={styles.smallLabel}>Image of the ordered lift</span>
              <PointPartition blocks={orderedTarget} ordered />
              <p><strong>{sign < 0 ? 'Minus' : 'Plus'}</strong> the canonical cycle of pairing {target + 1}</p>
            </div>
          </div>
          <p className={styles.stageNote}>The A and B labels stay in their positions.
            Swapping positions moves whole blocks; it does not relabel any element or change the underlying interval cycle.</p>
          <div className={styles.sectorChoices} aria-label="Block-swap eigenspace">
            {[
              ['symmetric', '+', 'Symmetric', 'Swap the blocks: unchanged'],
              ['antisymmetric', '\u2212', 'Antisymmetric', 'Swap the blocks: negated'],
            ].map(([id, symbol, label, hint]) => (
              <button type="button" key={id} aria-pressed={selection.sector === id}
                onClick={() => change({sector: id})}>
                <span className={styles.sectorSymbol}>{symbol}</span>
                <span><strong>{label}</strong><small>{hint}</small></span>
              </button>
            ))}
          </div>
          <div className={styles.projection} aria-live="polite" aria-atomic="true">
            <span className={styles.smallLabel}>Project an ordered lift v into this sector</span>
            <p className={styles.projectionFormula}>(v {selection.sector === 'symmetric' ? '+' : '\u2212'} &tau;v) / 2</p>
            <p>&tau; swaps the block positions. The division by two uses characteristic zero.</p>
            <strong>Sector vector {matchingIndex + 1} &rarr; {sectorSign < 0 ? '\u2212' : '+'} sector vector {target + 1}</strong>
          </div>
        </div>
        <aside className={styles.observation}>
          <p className="eyebrow">One space, two views</p>
          <div className={styles.singleStat} aria-live="polite" aria-atomic="true">
            <strong>{trace(matrix)}</strong>
            <span>trace in the {selection.sector} sector</span>
          </div>
          <h3>{selection.sector === 'symmetric' ? 'The ordinary part returns.' : 'The missing information returns.'}</h3>
          <p>{selection.sector === 'symmetric'
            ? 'Taking block-swap invariants recovers the ordinary Whitney representation from experiment 1. Its dimension is three.'
            : 'For these pair-pair intervals, the antisymmetric sector has the same element-relabeling representation as the three ordinary matchings. It also has dimension three, but different irreducible pieces.'}</p>
          <Decomposition rows={data.sectors[selection.sector]} />
          <details>
            <summary>See the sector operator</summary>
            <Operator matrix={matrix} label={`${selection.sector} sector action`} />
          </details>
          <details>
            <summary>Why does the minus sign cancel?</summary>
            <p>When an element permutation exchanges the two pairs, it reverses the canonical interval cycle
              and exchanges the two ordered lifts. In the antisymmetric combination, these two minus signs cancel.
              A separate block-position swap still acts by minus one.</p>
          </details>
        </aside>
      </div>
      <p className={styles.contextNote}>This experiment isolates type (2, 2).
        Including type (3, 1) gives dimension 11 ordinarily and 22 with ordered blocks.
        Multiplicities specify representations, not a canonical basis for their irreducible summands.</p>
    </>
  );
}

function CorePoints({core, degree}) {
  let next = 1;
  const blocks = core.map((length) => Array.from({length}, () => next++));
  while (next <= degree) blocks.push([next++]);
  return <PointPartition blocks={blocks} compact label={`One representative partition of type ${notation(blocks.map((block) => block.length))}`} />;
}

function StabilityExperiment({selection, change}) {
  const sample = data.rankTwo.find((row) => row.degree === selection.degree);
  const core = selection.core === 'all' ? null : selection.core === 'triple' ? [3] : [2, 2];
  const contribution = core ? sample.cores.find((item) => item.core.join(',') === core.join(',')) : sample;
  const rows = contribution?.coefficients;
  const selectedDimension = contribution?.dimension;
  return (
    <>
      <div className={styles.experimentHeading}>
        <div><p className="eyebrow">Experiment 03 / add points, keep rank two</p>
          <h2>Growing spaces. A settling pattern.</h2>
          <p>Add a singleton at a time. The dimensions grow, but the multiplicities eventually stop changing.</p>
        </div>
        <span className={styles.mathTag}>rank = points &minus; blocks = 2</span>
      </div>
      <div className={styles.workbench}>
        <div className={styles.stage}>
          <div className={styles.degreeControls}>
            <label>
              <span>Number of points <strong>{sample.degree}</strong></span>
              <input type="range" min="3" max="14" step="1" value={sample.degree} aria-label="Number of points"
                onChange={(event) => change({degree: Number(event.target.value)})} />
              <span className={styles.rangeLabels}><span>3 / smallest example</span><span>14 / data limit</span></span>
            </label>
            <button type="button" className={styles.secondaryButton} disabled={sample.degree === 14}
              onClick={() => change({degree: Math.min(14, sample.degree + 1)})}>Add a singleton <span aria-hidden="true">+</span></button>
          </div>
          <div className={styles.coreChoices} aria-label="Block-type contribution">
            {[
              ['all', 'Both cores', 'The full representation'],
              ['triple', 'One triple', '(3) + singletons'],
              ['pairs', 'Two pairs', '(2, 2) + singletons'],
            ].map(([id, title, caption]) => (
              <button type="button" key={id} aria-pressed={selection.core === id} onClick={() => change({core: id})}>
                <strong>{title}</strong><small>{caption}</small>
              </button>
            ))}
          </div>
          <div className={styles.coreDisplay}>
            {sample.cores.filter((item) => !core || item.core.join(',') === core.join(',')).map((item) => (
              <div key={item.core.join(',')}>
                <span className={styles.smallLabel}>{item.core[0] === 3 ? 'Triple core' : 'Pair-pair core'}</span>
                <CorePoints core={item.core} degree={sample.degree} />
                <small>All partitions of this type contribute {format.format(item.dimension)} dimensions.</small>
              </div>
            ))}
            {!contribution && <p className={styles.unavailable}>Two disjoint pairs need at least four points. This block type does not exist at n = 3.</p>}
          </div>
          <div className={styles.stageCaption}>
            <span>{selection.aligned ? 'Tail shapes and their multiplicities' : 'Irreducible shapes / growing first rows are muted'}</span>
            <label className={styles.checkbox}>
              <input type="checkbox" checked={selection.aligned} onChange={(event) => change({aligned: event.target.checked})} />
              Align by the rows below the first
            </label>
          </div>
          <div className={styles.tailCards} aria-live="polite" aria-atomic="false">
            {data.tails.map((tail) => {
              const partition = paddedPartition(tail, sample.degree);
              const value = rows ? multiplicity(rows, partition) : null;
              return (
                <div className={styles.tailCard} key={tail.join(',')} data-inactive={value === null || value === 0}>
                  <div className={styles.tailLabel}>{selection.aligned ? `Tail ${notation(tail)}` : partition ? notation(partition) : `Tail ${notation(tail)}`}</div>
                  <div className={styles.tailDiagram}>
                    {partition ? <YoungDiagram partition={selection.aligned ? tail : partition} originalFirstRow={selection.aligned ? tail[0] : 0} /> : <span>Not a partition yet</span>}
                  </div>
                  <div className={styles.multiplicity}>
                    <strong>{value === null ? '\u2014' : value}</strong>
                    <span>{!partition ? `Needs n \u2265 ${tail.reduce((sum, part) => sum + part, 0) + tail[0]}`
                      : !rows ? 'Type unavailable' : value === 0 ? 'Absent / multiplicity zero' : 'copies of this irreducible'}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className={styles.stageNote}>The full shape starts with a row of length n minus the size of its tail.
            If that row would be shorter than the next one, the label is not defined yet &mdash; that is not a zero coefficient.</p>
        </div>
        <aside className={styles.observation}>
          <p className="eyebrow">Size is not multiplicity</p>
          <div className={styles.growthStats} aria-live="polite" aria-atomic="true">
            <div><strong>{sample.degree}</strong><span>points n</span></div>
            <div><strong>{sample.blocks}</strong><span>blocks i</span></div>
            <div><strong>{selectedDimension === undefined ? '\u2014' : format.format(selectedDimension)}</strong><span>{core ? 'type dimensions' : 'total dimensions'}</span></div>
          </div>
          <h3>{sample.degree < 7 ? 'Keep adding singletons.' : 'Six tails. The same six numbers.'}</h3>
          <p>{sample.degree < 7
            ? 'Try n = 7, then hide the first rows. The last tail, (3, 1), only becomes a valid shape there: (3, 3, 1).'
            : 'From n = 7 through 14, the full multiplicity list is 2, 2, 2, 1, 2, 1. The representation still grows: its irreducible pieces have larger dimensions.'}</p>
          <div className={styles.theorem}>
            <span className={styles.smallLabel}>Known theorem / not a new inference</span>
            <strong>Sharp onset: n = 3r + 1</strong>
            <p>For ordinary Whitney homology at fixed positive rank r. Rank two starts at seven.</p>
            <a href="https://arxiv.org/abs/1505.04196">Hersh &amp; Reiner, Theorem 1.1 <span aria-hidden="true">&#8599;</span></a>
          </div>
          <p className={styles.evidenceNote}><strong>What this dataset shows:</strong> eight degree samples, n = 7 through 14,
            with seven successive equal-table comparisons. Finite computations illustrate the theorem; they do not prove it.</p>
          <details>
            <summary>Which core changes last?</summary>
            <p>The triple contribution settles by n = 5; the two-pair contribution settles by n = 7.
              The core buttons separate their multiplicities. At n = 14 the full space has dimension 3,731,
              up from 175 at n = 7.</p>
          </details>
        </aside>
      </div>
      <details className={styles.contextDrawer}>
        <summary>Read the exact values, degree by degree</summary>
        <div className={styles.tableScroll} role="region" aria-label="Exact rank-two multiplicities" tabIndex={0}>
          <table>
            <caption>Ordinary rank-two homology, {selection.core === 'all' ? 'all block types' : selection.core === 'triple' ? 'triple core' : 'pair-pair core'}. A dash means an invalid label or unavailable type, not zero.</caption>
            <thead><tr><th scope="col">n</th><th scope="col">i</th>
              {data.tails.map((tail) => <th key={tail.join(',')} scope="col">Tail {notation(tail)}</th>)}
              <th scope="col">Dimension</th></tr></thead>
            <tbody>{data.rankTwo.map((row) => {
              const entry = core ? row.cores.find((item) => item.core.join(',') === core.join(',')) : row;
              return <tr key={row.degree} data-selected={row.degree === sample.degree}>
                <th scope="row">{row.degree}</th><td>{row.blocks}</td>
                {data.tails.map((tail) => <td key={tail.join(',')}>{entry ? multiplicity(entry.coefficients, paddedPartition(tail, row.degree)) ?? '\u2014' : '\u2014'}</td>)}
                <td>{entry ? format.format(entry.dimension) : '\u2014'}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export default function WhitneyLab() {
  const [selection, setSelection] = useState(() => readSelection(''));
  const [ready, setReady] = useState(false);
  const [linkStatus, setLinkStatus] = useState('');
  const heading = useRef(null);
  const active = experiments.findIndex((item) => item.id === selection.experiment);

  useEffect(() => {
    const restore = () => setSelection(readSelection(window.location.search));
    restore();
    setReady(true);
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    url.search = selectionSearch(selection);
    window.history.replaceState(window.history.state, '', url);
    setLinkStatus('');
  }, [selection, ready]);

  function change(update) {
    setSelection((previous) => ({...previous, ...update}));
  }

  function goTo(experiment, focus = false) {
    change({experiment});
    if (focus) {
      heading.current.focus();
      heading.current.scrollIntoView({block: 'start'});
    }
  }

  async function copyLink() {
    const url = new URL(window.location.href);
    url.search = selectionSearch(selection);
    try {
      await navigator.clipboard.writeText(url.href);
      setLinkStatus('Link copied with your current settings.');
    } catch {
      setLinkStatus('The browser could not copy the link. Copy the URL from the address bar instead.');
    }
  }

  function downloadData() {
    const blob = new Blob([JSON.stringify({selection, ...data}, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'whitney-symmetry-lab.json';
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <main className={styles.lab} data-whitney-lab="true">
      <header className={styles.hero}>
        <div>
          <p className="eyebrow">Symmetry lab / a hands-on mathematical playground</p>
          <h1>More than meets the eye.</h1>
          <p>Move four points. Find a hidden minus sign.<br className={styles.heroBreak} />
            Then watch a pattern settle into place.</p>
          <Link className={styles.gameLink} to="/play/partition-quest">New to these objects? Start with Partition Quest &rarr;</Link>
        </div>
        <div className={styles.heroMark} aria-hidden="true">
          <span>1</span><span>2</span><span>3</span><span>4</span>
          <svg viewBox="0 0 160 160"><path d="M25 25L135 135M135 25L25 135" /></svg>
        </div>
      </header>
      <nav className={styles.experimentNav} aria-label="Experiments">
        {experiments.map((experiment, index) => (
          <button type="button" key={experiment.id} onClick={() => goTo(experiment.id)}
            aria-pressed={selection.experiment === experiment.id} aria-controls={`experiment-${experiment.id}`}>
            <span className={styles.experimentNumber}>0{index + 1}</span>
            <span><strong>{experiment.title}</strong><small>{experiment.hint}</small></span>
            <span className={styles.navArrow} aria-hidden="true">&rarr;</span>
          </button>
        ))}
      </nav>
      <div ref={heading} tabIndex={-1} className={styles.experimentBody}>
        <section id="experiment-sign" data-whitney-panel="sign" hidden={selection.experiment !== 'sign'} aria-label="Find the hidden sign">
          <SignExperiment selection={selection} change={change} />
        </section>
        <section id="experiment-blocks" data-whitney-panel="blocks" hidden={selection.experiment !== 'blocks'} aria-label="Give the blocks names">
          <BlocksExperiment selection={selection} change={change} />
        </section>
        <section id="experiment-stability" data-whitney-panel="stability" hidden={selection.experiment !== 'stability'} aria-label="Let the pattern settle">
          <StabilityExperiment selection={selection} change={change} />
        </section>
      </div>
      <noscript>
        <style>{'[data-whitney-panel][hidden]{display:block!important;margin-top:3rem}'}</style>
        <p>JavaScript is off. All three starting views are shown above; the expandable explanations and exact-value table remain available.
          For the double swap, the three interval cycles have signs +1, -1, -1: trace -1 rather than the matching trace 3.</p>
      </noscript>
      <div className={styles.journeyFooter}>
        <span>Experiment {active + 1} of 3</span>
        {active > 0 && <button type="button" className={styles.textButton} onClick={() => goTo(experiments[active - 1].id, true)}>&larr; Previous</button>}
        {active < 2
          ? <button type="button" className={styles.primaryButton} onClick={() => goTo(experiments[active + 1].id, true)}>Next: {experiments[active + 1].title} &rarr;</button>
          : <button type="button" className={styles.primaryButton} onClick={() => goTo('sign', true)}>Back to the four points &rarr;</button>}
      </div>
      <div className={styles.labTools}>
        <span>Keep exploring</span>
        <button type="button" onClick={copyLink}>Copy a link to this view</button>
        <button type="button" onClick={downloadData}>Download the exact data</button>
        <button type="button" onClick={() => setSelection(readSelection(''))}>Reset the lab</button>
      </div>
      <p role="status" className={styles.linkStatus}>{linkStatus}</p>
      <details className={styles.provenance}>
        <summary>What is this, and where do the numbers come from?</summary>
        <div className={styles.provenanceGrid}>
          <div>
            <h3>A computational companion, not a new theorem.</h3>
            <p>This is Whitney homology of the lattice of set partitions, and its extended version with ordered blocks.
              The small experiments build the action directly on reduced interval cycles.
              The stability experiment reads exact precomputed irreducible multiplicities; it does not run Sage in your browser.</p>
            <p>Ordinary Whitney homology and its stability are established mathematics.
              Extended Whitney homology is discussed in Chapter 6 of my thesis.
              Type-resolved data tells us which block sizes contribute, not whether an entry is new to the literature.</p>
            <p><Link to="/blog/composition-factors">The composition-factors story</Link> explores the related plethysm coefficients.
              The ordinary stability bound here must not be applied to an entire growing extended coefficient matrix.</p>
          </div>
          <div>
            <h3>Sources &amp; conventions</h3>
            <ul>
              <li><a href="https://hdl.handle.net/1813/64873">Saied, thesis, Chapter 6</a>: interval construction, Theorem 6.2.19, and block invariants.</li>
              <li><a href="https://arxiv.org/abs/1505.04196">Hersh &amp; Reiner, Theorem 1.1</a>: sharp representation stability.</li>
              <li><a href={sourceUrl}>Pinned computation and full dataset</a>: positive rank, characteristic zero, exact signed plethysm.</li>
            </ul>
            <p>n counts elements; i counts blocks; r = n - i. Shapes label symmetric-group irreducibles.
              A multiplicity counts copies, not dimensions. Omitted entries in these complete decompositions are zero;
              invalid padded labels and unavailable block types are shown separately.</p>
            <p>Data commit <code>{data.source.commit}</code><br />
              Source SHA-256 <code>{data.source.sha256}</code></p>
          </div>
        </div>
      </details>
    </main>
  );
}
