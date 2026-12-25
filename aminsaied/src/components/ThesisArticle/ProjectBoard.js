import React, {useEffect, useId, useRef, useState} from 'react';
import figureStyles from './styles.module.css';
import styles from './ProjectBoard.module.css';
import {
  boardColumns,
  exampleIssues,
  filterExampleIssues,
  getExampleIssue,
  issueLabels,
  projectViews,
  workflowStates,
} from './projectBoardData.mjs';

const allLabels = [...new Set(exampleIssues.flatMap(issueLabels))].sort();
const labelGroups = [
  ['agent', 'Next responsible role'],
  ['type', 'Deliverable'],
  ['topic', 'Mathematical topic'],
  ['area', 'Affected artifacts'],
  ['status', 'Workflow state'],
];

function ProjectIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="3" width="20" height="18" rx="3" />
      <path d="M9 3v18M16 3v18M5 7h1M12 7h1M19 7h1M5 11h1M12 11h1" />
    </svg>
  );
}

function IssueIcon({closed}) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      {closed ? <path d="m5 8 2 2 4-4" /> : <circle cx="8" cy="8" r="1" fill="currentColor" stroke="none" />}
    </svg>
  );
}

function IssueLabels({issue, selected = [], onToggle}) {
  return (
    <div className={styles.labels}>
      {issueLabels(issue).map((label) => onToggle ? (
        <button
          key={label}
          className={styles.label}
          data-kind={label.split(':')[0]}
          data-label={label}
          type="button"
          aria-label={`Filter by ${label}`}
          aria-pressed={selected.includes(label)}
          onClick={() => onToggle(label)}
        >
          {label}
        </button>
      ) : (
        <span key={label} className={styles.label} data-kind={label.split(':')[0]} data-label={label}>{label}</span>
      ))}
    </div>
  );
}

function WorkflowBadge({state}) {
  return <span className={styles.workflow} data-workflow={state}>{workflowStates[state].label}</span>;
}

export default function ProjectBoardFigure({children, id: anchorId}) {
  const id = useId();
  const [view, setView] = useState('all');
  const [layout, setLayout] = useState('board');
  const [query, setQuery] = useState('');
  const [labels, setLabels] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const dialogRef = useRef(null);
  const issueTitleRef = useRef(null);
  const openerRef = useRef(null);
  const searchRef = useRef(null);
  const viewsRef = useRef(null);
  const resultsRef = useRef(null);
  const selectedView = projectViews.find((item) => item.id === view);
  const visibleIssues = filterExampleIssues({view, query, labels});
  const completedCount = exampleIssues.filter((issue) => issue.workflow === 'done').length;

  useEffect(() => {
    if (selectedIssue) {
      if (!dialogRef.current.open) dialogRef.current.showModal();
      dialogRef.current.scrollTop = 0;
      issueTitleRef.current.focus();
    }
  }, [selectedIssue]);

  useEffect(() => {
    resultsRef.current?.scrollTo({top: 0, left: 0});
  }, [view, layout, query, labels]);

  function openIssue(issue, event) {
    if (event) openerRef.current = event.currentTarget;
    setSelectedIssue(issue);
  }

  function closeIssue() {
    setSelectedIssue(null);
    const target = openerRef.current?.isConnected ? openerRef.current : searchRef.current;
    target?.focus({preventScroll: true});
  }

  function keepDialogFocus(event) {
    if (event.key !== 'Tab') return;
    const controls = [...event.currentTarget.querySelectorAll('button, [href], input, select, textarea, [tabindex]')]
      .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0);
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === issueTitleRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function toggleLabel(label) {
    setLabels((current) => current.includes(label)
      ? current.filter((item) => item !== label)
      : [...current, label]);
  }

  function clearFilters() {
    setQuery('');
    setLabels([]);
  }

  function selectView(nextView) {
    setView(nextView);
    clearFilters();
  }

  function resetBoard() {
    selectView('all');
    setLayout('board');
    viewsRef.current.scrollTo({left: 0});
  }

  function renderIssueTitle(issue) {
    return (
      <button
        className={styles.issueTitle}
        type="button"
        onClick={(event) => openIssue(issue, event)}
        aria-haspopup="dialog"
        aria-label={`Open example issue ${issue.id}: ${issue.title}`}
      >
        <IssueIcon closed={issue.workflow === 'done'} />
        <span>{issue.title}</span>
      </button>
    );
  }

  function renderDependency(issue) {
    return (
      <button
        key={issue.id}
        className={styles.dependency}
        data-dependency-id={issue.id}
        type="button"
        onClick={() => openIssue(issue)}
      >
        <span><span className={styles.issueNumber}>#{issue.id}</span> {issue.title}</span>
        <WorkflowBadge state={issue.workflow} />
      </button>
    );
  }

  return (
    <figure
      id={anchorId}
      className={`${figureStyles.figure} ${styles.projectFigure}`}
      data-thesis-figure="project-board"
      data-project-view={view}
      data-project-layout={layout}
      aria-labelledby={`${id}-project-title`}
    >
      <div className={styles.projectHeader}>
        <div className={styles.projectIdentity}>
          <ProjectIcon />
          <div>
            <p className={styles.kicker}>Interactive mock project</p>
            <h4 id={`${id}-project-title`}>Thesis formalization</h4>
          </div>
        </div>
        <button className={styles.plainButton} type="button" onClick={resetBoard}>Reset demo</button>
      </div>
      <p className={styles.projectSummary}>
        {exampleIssues.length} fictional issues <span aria-hidden="true">/</span> {completedCount} closed.
        {' '}Explore views, click labels, and open an issue to follow its handoffs.
      </p>

      <div ref={viewsRef} className={styles.viewTabs} role="group" aria-label="Saved project views">
        {projectViews.map((item) => (
          <button
            key={item.id}
            type="button"
            data-project-tab={item.id}
            aria-pressed={view === item.id}
            aria-controls={`${id}-results`}
            onClick={() => selectView(item.id)}
          >
            {item.label}
            <span className={styles.count}>{exampleIssues.filter(item.matches).length}</span>
          </button>
        ))}
      </div>

      <div className={styles.filters}>
        <label className={styles.search}>
          <span className={figureStyles.srOnly}>Search example issues</span>
          <input
            ref={searchRef}
            type="search"
            placeholder="Search titles, roles or labels..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <label className={styles.labelSelect}>
          <span className={figureStyles.srOnly}>Add a label filter</span>
          <select value="" onChange={(event) => toggleLabel(event.target.value)}>
            <option value="" disabled>Filter by label</option>
            {labelGroups.map(([prefix, title]) => (
              <optgroup key={prefix} label={title}>
                {allLabels.filter((label) => label.startsWith(`${prefix}:`)).map((label) => (
                  <option key={label} value={label} disabled={labels.includes(label)}>{label}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className={styles.layoutControls} role="group" aria-label="Project layout">
          {['board', 'table'].map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={layout === item}
              aria-controls={`${id}-results`}
              onClick={() => setLayout(item)}
            >
              {item === 'board' ? 'Board' : 'Table'}
            </button>
          ))}
        </div>
      </div>

      {labels.length > 0 && (
        <div className={styles.activeFilters} aria-label="Selected label filters">
          <span>Match all:</span>
          {labels.map((label) => (
            <button key={label} type="button" onClick={() => toggleLabel(label)} aria-label={`Remove filter ${label}`}>
              {label} <span aria-hidden="true">&times;</span>
            </button>
          ))}
        </div>
      )}
      <p className={styles.viewDescription}>{selectedView.description}</p>
      <div className={styles.resultHeader}>
        <span role="status" aria-live="polite" aria-atomic="true" data-project-result-count={visibleIssues.length}>
          Showing {visibleIssues.length} of {exampleIssues.length} example issues
        </span>
        {(query || labels.length > 0) && (
          <button className={styles.plainButton} type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      <div id={`${id}-results`}>
        {visibleIssues.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No example issues match these filters.</p>
            <button className={styles.plainButton} type="button" onClick={clearFilters}>Show this view without filters</button>
          </div>
        ) : layout === 'board' ? (
          <>
            <p className={styles.scrollHint}>Scroll sideways to explore all three columns.</p>
            <div ref={resultsRef} className={styles.board} tabIndex="0" role="region" aria-label="Example project board, scroll to explore">
              {boardColumns.map((column) => {
                const issues = visibleIssues.filter((issue) => workflowStates[issue.workflow].column === column.id);
                return (
                  <section key={column.id} className={styles.column} data-project-column={column.id} aria-labelledby={`${id}-${column.id}`}>
                    <div className={styles.columnHeader}>
                      <h5 id={`${id}-${column.id}`}><span className={styles.columnDot} />{column.label}<span className={styles.count}>{issues.length}</span></h5>
                      <p>{column.description}</p>
                    </div>
                    {issues.map((issue) => (
                      <div key={issue.id} className={styles.card} data-example-issue={issue.id}>
                        <div className={styles.cardMeta}>
                          <span className={styles.issueNumber}>Example #{issue.id}</span>
                          <WorkflowBadge state={issue.workflow} />
                        </div>
                        {renderIssueTitle(issue)}
                        <IssueLabels issue={issue} selected={labels} onToggle={toggleLabel} />
                        <p className={styles.cardHandoff}>Next: {issue.next}</p>
                        <p className={styles.cardEvidence}>
                          {issue.acceptance.filter(([complete]) => complete).length}/{issue.acceptance.length} acceptance checks recorded
                          {issue.dependsOn.length > 0 && ` / ${issue.dependsOn.length} ${issue.dependsOn.length === 1 ? 'dependency' : 'dependencies'}`}
                        </p>
                      </div>
                    ))}
                    {issues.length === 0 && <p className={styles.emptyColumn}>No matching issues in this column.</p>}
                  </section>
                );
              })}
            </div>
          </>
        ) : (
          <div ref={resultsRef} className={styles.tableScroll} tabIndex="0" role="region" aria-label="Example project table, scroll to explore">
            <table className={styles.table}>
              <caption className={figureStyles.srOnly}>Example issues in {selectedView.label}</caption>
              <thead><tr><th scope="col">Issue</th><th scope="col">Status</th><th scope="col">Labels</th><th scope="col">Next handoff</th></tr></thead>
              <tbody>
                {visibleIssues.map((issue) => (
                  <tr key={issue.id} data-example-issue={issue.id}>
                    <td><span className={styles.issueNumber}>Example #{issue.id}</span>{renderIssueTitle(issue)}</td>
                    <td><WorkflowBadge state={issue.workflow} /><span className={styles.tableColumn}>{boardColumns.find((column) => column.id === workflowStates[issue.workflow].column).label}</span></td>
                    <td><IssueLabels issue={issue} selected={labels} onToggle={toggleLabel} /></td>
                    <td>{issue.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className={styles.boardNote}>Fictional tasks and progress. This read-only example runs locally in your browser, with no GitHub connection.</p>
      <figcaption className={figureStyles.caption}>{children}</figcaption>
      <noscript>The initial example board is shown. Enable JavaScript to filter it and open issue details.</noscript>

      <dialog
        ref={dialogRef}
        className={styles.issueDialog}
        aria-labelledby={`${id}-issue-title`}
        onClose={closeIssue}
        onKeyDown={keepDialogFocus}
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) {
            event.currentTarget.close();
          }
        }}
      >
        <div className={styles.dialogHeader}>
          <div>
            <p className={styles.kicker}>Fictional issue {selectedIssue && `#${selectedIssue.id}`}</p>
            <h2 id={`${id}-issue-title`} ref={issueTitleRef} tabIndex="-1">{selectedIssue?.title ?? 'Example issue'}</h2>
          </div>
          <button className={styles.closeButton} type="button" aria-label="Close issue details" onClick={() => dialogRef.current.close()}>&times;</button>
        </div>
        {selectedIssue && (
          <div className={styles.dialogBody} data-selected-example-issue={selectedIssue.id}>
            <WorkflowBadge state={selectedIssue.workflow} />
            <p className={styles.issueSummary}>{selectedIssue.summary}</p>
            <IssueLabels issue={selectedIssue} />
            <dl className={styles.issueFacts}>
              <div><dt>Ownership</dt><dd>{selectedIssue.owner}</dd></div>
              <div><dt>Next handoff</dt><dd>{selectedIssue.next}</dd></div>
              <div><dt>Owned scope</dt><dd>{selectedIssue.scope}</dd></div>
              <div><dt>Evidence version</dt><dd>{selectedIssue.version}</dd></div>
            </dl>

            <h3>Acceptance criteria</h3>
            <ul className={styles.acceptance}>
              {selectedIssue.acceptance.map(([complete, text]) => (
                <li key={text}>
                  <span className={styles.check} data-complete={complete} aria-hidden="true">{complete ? '\u2713' : '\u2013'}</span>
                  <span><span className={figureStyles.srOnly}>{complete ? 'Recorded: ' : 'Pending: '}</span>{text}</span>
                </li>
              ))}
            </ul>

            {selectedIssue.dependsOn.length > 0 && (
              <section className={styles.relationships} aria-label="Dependencies">
                <h3>Depends on</h3>
                {selectedIssue.dependsOn.map((dependency) => renderDependency(getExampleIssue(dependency)))}
              </section>
            )}
            {exampleIssues.some((issue) => issue.dependsOn.includes(selectedIssue.id)) && (
              <section className={styles.relationships} aria-label="Downstream issues">
                <h3>Needed by</h3>
                {exampleIssues.filter((issue) => issue.dependsOn.includes(selectedIssue.id)).map(renderDependency)}
              </section>
            )}

            <h3>Discussion and handoffs</h3>
            <ol className={styles.timeline}>
              {selectedIssue.history.map((entry, index) => (
                <li key={`${selectedIssue.id}-${index}`}>
                  <span className={styles.timelineNumber} aria-hidden="true">{index + 1}</span>
                  <div><strong>{entry.role}</strong><p>{entry.text}</p></div>
                </li>
              ))}
            </ol>
            <p className={styles.boardNote}>All names, revisions, checks, and messages in this panel are illustrative.</p>
          </div>
        )}
      </dialog>
    </figure>
  );
}
