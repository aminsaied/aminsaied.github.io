import React, {useId, useState} from 'react';
import {FigureWidthToggle, useFigureExpansion} from './FigureExpansion';
import data from './metricsData.json';
import shared from './styles.module.css';
import styles from './ProjectMetrics.module.css';

const number = (value) => value.toLocaleString('en-US');
const date = (value) => new Date(value).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC',
});
const series = [
  {key: 'commits', label: 'Commits on main'},
  {key: 'pulls', label: 'PRs opened'},
  {key: 'issues', label: 'Issues opened'},
];
const states = [
  {key: 'definition', label: 'Definitions marked formalized'},
  {key: 'proof', label: 'Result proofs marked formalized'},
  {key: 'statement', label: 'Result statements only'},
  {key: 'mathlib', label: 'Imported Mathlib definitions'},
  {key: 'unmarked', label: 'No formalization marker'},
];
const groupNames = {
  agent: 'Agent personas',
  type: 'Kinds of work',
  topic: 'Mathematical topics',
  area: 'Project areas',
  status: 'Workflow states',
  role: 'Earlier role labels',
};

function ActivityChart({id}) {
  const {weeks} = data;
  const last = weeks.length - 1;
  const [selected, setSelected] = useState(last);
  const week = weeks[selected];
  const ceiling = Math.ceil(Math.max(...series.map(({key}) => weeks[last][key])) / 50) * 50;
  const x = (index) => 12 + index / Math.max(1, last) * 976;
  const y = (value) => 200 - value / ceiling * 188;
  const ticks = Array.from({length: 5}, (_, index) => ceiling * index / 4);
  const dateTicks = [...new Set([0, Math.round(last / 4), Math.round(last / 2), Math.round(last * 3 / 4), last])];
  const coordinates = (key) => weeks.map((item, index) => `${x(index)},${y(item[key])}`).join(' ');

  return (
    <section className={`${styles.panel} ${styles.activity}`} aria-labelledby={`${id}-activity-title`}>
      <div className={styles.panelHeading}>
        <div>
          <p className={styles.kicker}>01 / The paper trail</p>
          <h3 id={`${id}-activity-title`}>A project taking shape</h3>
        </div>
        <span className={styles.badge}>Cumulative counts / 2026</span>
      </div>
      <div className={styles.legend}>
        {series.map(({key, label}) => (
          <span key={key}><i className={styles[key]} aria-hidden="true" />{label}</span>
        ))}
      </div>
      <div className={styles.plot}>
        <div className={styles.yAxis} aria-hidden="true">
          {ticks.map((tick) => <span key={tick} style={{bottom: `${tick / ceiling * 94}%`}}>{tick}</span>)}
        </div>
        <svg
          viewBox="0 0 1000 212"
          preserveAspectRatio="none"
          role="img"
          aria-labelledby={`${id}-timeline-title ${id}-timeline-description`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const position = ((event.clientX - bounds.left) / bounds.width * 1000 - 12) / 976;
            setSelected(Math.max(0, Math.min(last, Math.round(position * last))));
          }}
        >
          <title id={`${id}-timeline-title`}>Cumulative GitHub activity, May to November 2026</title>
          <desc id={`${id}-timeline-description`}>
            Weekly observations ending at {data.totals.commits} commits, {data.totals.pulls} pull requests
            and {data.totals.issues} issues. Use the week slider or exact data table below.
          </desc>
          {ticks.map((tick) => <line key={tick} x1="12" x2="988" y1={y(tick)} y2={y(tick)} className={styles.gridLine} />)}
          <polygon points={`12,200 ${coordinates('commits')} 988,200`} className={styles.areaFill} />
          {series.map(({key}) => (
            <polyline key={key} points={coordinates(key)} className={`${styles.seriesLine} ${styles[key]}`} data-metrics-series={key} />
          ))}
          <line x1={x(selected)} x2={x(selected)} y1="12" y2="200" className={styles.cursor} />
          {series.map(({key}) => (
            <circle key={key} cx={x(selected)} cy={y(week[key])} r="4" className={`${styles.point} ${styles[key]}`} />
          ))}
        </svg>
        <div className={styles.xAxis} aria-hidden="true">
          {dateTicks.map((index) => <span key={index} style={{left: `${x(index) / 10}%`}}>{date(weeks[index].through)}</span>)}
        </div>
      </div>
      <label className={styles.sliderLabel} htmlFor={`${id}-week`}>Explore the timeline</label>
      <input
        id={`${id}-week`}
        className={styles.slider}
        type="range"
        min="0"
        max={last}
        step="1"
        value={selected}
        aria-valuetext={`Through ${date(week.through)}: ${week.commits} commits, ${week.pulls} PRs, ${week.issues} issues`}
        onChange={(event) => setSelected(Number(event.target.value))}
      />
      <div className={styles.readout} aria-live="polite" aria-atomic="true" data-metrics-week={week.start}>
        <span>Through <strong>{date(week.through)}</strong></span>
        {series.map(({key, label}) => <span key={key}><strong>{number(week[key])}</strong> {label.toLowerCase()}</span>)}
      </div>
      <p className={styles.note}>
        UTC weeks, beginning Monday; the last week is partial. Commit counts include merges and retained
        ancestry, dated by the commit record. PRs and issues use creation dates.
        Conversations on existing issues continue between these events.
      </p>
      <details className={styles.details}>
        <summary>Exact weekly counts</summary>
        <div className={styles.tableViewport} tabIndex={0} role="region" aria-label="Weekly counts table">
          <table>
            <caption>Cumulative counts through each displayed date (UTC)</caption>
            <thead><tr><th scope="col">Through</th>{series.map(({key, label}) => <th key={key} scope="col">{label}</th>)}</tr></thead>
            <tbody>{weeks.map((item) => (
              <tr key={item.start}><th scope="row">{item.through}</th>{series.map(({key}) => <td key={key}>{item[key]}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function BlueprintMap({id}) {
  const {blueprint} = data;
  return (
    <section className={styles.panel} aria-labelledby={`${id}-blueprint-title`}>
      <p className={styles.kicker}>02 / The mathematical map</p>
      <h3 id={`${id}-blueprint-title`}>Every node has a role</h3>
      <p className={styles.bigNumber}>{number(blueprint.nodes.length)} <span>blueprint nodes</span></p>
      <p className={styles.note}>
        {blueprint.kinds.definition} definitions (squares), {blueprint.kinds.result} theorem or lemma
        nodes (circles), and {number(blueprint.edges)} dependency links.
      </p>
      <div className={styles.nodeMap} role="img" aria-label={`${blueprint.nodes.length} blueprint nodes, grouped by their recorded formalization markers. Exact counts follow.`}>
        {states.flatMap(({key, label}) => blueprint.nodes
          .filter((node) => node.state === key)
          .map((node) => (
            <span
              key={node.id}
              className={`${styles.node} ${styles[key]}`}
              data-blueprint-kind={node.kind}
              data-blueprint-marker={key}
              title={`${node.id}: ${label.toLowerCase()}`}
            />
          )))}
      </div>
      <dl className={styles.markerLegend}>
        {states.map(({key, label}) => (
          <div key={key}>
            <dt><i className={`${styles.node} ${styles[key]}`} aria-hidden="true" />{label}</dt>
            <dd>{blueprint.counts[key]}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.note}>
        A snapshot of the <a href={blueprint.url} target="_blank" rel="noopener noreferrer">published graph</a>'s
        own annotations. Markers can lag the Lean library; the map mixes foundations, supporting
        results, and thesis targets. Each node has equal visual weight.
      </p>
    </section>
  );
}

function SourceChart({id}) {
  const {source} = data;
  const largest = Math.max(...source.areas.map((area) => area.lines));
  return (
    <section className={styles.panel} aria-labelledby={`${id}-source-title`}>
      <p className={styles.kicker}>03 / Under the hood</p>
      <h3 id={`${id}-source-title`}>Where the source went</h3>
      <p className={styles.bigNumber}>{number(source.libraryLines)} <span>mathematical source lines</span></p>
      <p className={styles.note}>{source.libraryFiles} Lean files in the mathematical library.</p>
      <dl className={styles.sourceBars}>
        {source.areas.map((area) => (
          <div key={area.name}>
            <dt>{area.name}</dt>
            <dd>
              <strong>{number(area.lines)}</strong>
              <span className={styles.barTrack} aria-hidden="true"><span style={{width: `${area.lines / largest * 100}%`}} /></span>
            </dd>
          </div>
        ))}
      </dl>
      <p className={styles.sourceTotal}>
        <strong>{number(source.lines)}</strong> lines across <strong>{source.files}</strong> files
        including the book, root modules, and Lean build configuration.
      </p>
      <p className={styles.note}>
        {date(source.date)}, 2026 (UTC) / {source.workingTree ? 'working source; base commit ' : 'revision '}
        <code>{source.revision.slice(0, 7)}</code>.
        {source.workingTree && ' Includes uncommitted work. Acceptance and publication are tracked separately.'}{' '}
        Physical lines include comments and blank lines; dependencies and generated output are excluded.
      </p>
    </section>
  );
}

function LabelVocabulary({id}) {
  return (
    <section className={`${styles.panel} ${styles.vocabulary}`} aria-labelledby={`${id}-labels-title`}>
      <div className={styles.panelHeading}>
        <div>
          <p className={styles.kicker}>04 / A shared vocabulary</p>
          <h3 id={`${id}-labels-title`}>{data.totals.customLabels} custom labels to organize the work</h3>
        </div>
        <span className={styles.badge}>{data.labelGroups.length} namespaces</span>
      </div>
      <div className={styles.labelGroups}>
        {data.labelGroups.map(({namespace, labels}) => (
          <div key={namespace} className={styles.labelGroup}>
            <strong>{labels.length}</strong><span>{groupNames[namespace]}</span><code>{namespace}:</code>
          </div>
        ))}
      </div>
      <p className={styles.note}>
        The current vocabulary, excluding GitHub's {data.totals.labels - data.totals.customLabels} default
        labels. Namespaces describe different aspects of the same task.
        Label creation dates are unavailable in this inventory.
      </p>
      <details className={styles.details}>
        <summary>Explore the labels and their issue counts</summary>
        <p className={styles.note}>Counts cover all {data.totals.issues} issues, open and closed. Each issue can carry several labels.</p>
        <div className={styles.labelList}>
          {data.labelGroups.map(({namespace, labels}) => (
            <div key={namespace}>
              <h4>{groupNames[namespace]}</h4>
              <div>{labels.map(({name, issues}) => (
                <span key={name} className={styles.labelChip}>{name}<strong aria-label={`${issues} issues`}>{issues}</strong></span>
              ))}</div>
            </div>
          ))}
        </div>
      </details>
    </section>
  );
}

export default function ProjectMetricsFigure({children}) {
  const id = useId();
  const {figureRef, expanded, toggleExpanded} = useFigureExpansion();
  const {totals} = data;
  const cards = [
    {key: 'commits', value: totals.commits, label: 'Commits', detail: 'Reachable from main'},
    {key: 'issues', value: totals.issues, label: 'Issues', detail: `${totals.openIssues} open at capture`},
    {key: 'pulls', value: totals.pulls, label: 'Pull requests', detail: `${totals.mergedPulls} merged / ${totals.openPulls} open`},
    {key: 'comments', value: totals.issueComments, label: 'Issue comments', detail: `Across ${totals.issues} issue threads`},
    {key: 'labels', value: totals.customLabels, label: 'Custom labels', detail: `${data.labelGroups.length} shared namespaces`},
  ];
  return (
    <figure
      ref={figureRef}
      className={`${shared.figure} ${styles.metrics}`}
      data-thesis-figure="metrics"
      data-figure-expanded={expanded}
      data-metrics-snapshot={data.capturedAt}
      aria-label="Thesis project metrics"
    >
      <div className={shared.figureHeader}>
        <p className={shared.eyebrow}>Project notebook / {date(data.capturedAt)}, 2026 snapshot (UTC)</p>
        <FigureWidthToggle expanded={expanded} onToggle={toggleExpanded} controls={`${id}-metrics`} label="metrics" />
      </div>
      <div id={`${id}-metrics`}>
        <dl className={styles.statGrid}>
          {cards.map(({key, value, label, detail}) => (
            <div key={key} data-metric={key} data-metric-value={value}>
              <dt>{label}</dt><dd><strong>{number(value)}</strong><span>{detail}</span></dd>
            </div>
          ))}
        </dl>
        <div className={styles.panels}>
          <ActivityChart id={id} />
          <BlueprintMap id={id} />
          <SourceChart id={id} />
          <LabelVocabulary id={id} />
        </div>
      </div>
      <figcaption className={shared.caption}>{children}</figcaption>
    </figure>
  );
}
