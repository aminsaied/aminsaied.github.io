import React, {useEffect, useId, useRef, useState} from 'react';
import {FigureWidthToggle, useFigureExpansion} from './FigureExpansion';
import FigureIcon from './FigureIcon';
import figureStyles from './styles.module.css';
import styles from './ProjectBoard.module.css';
import {
  boardColumns,
  projectIssues,
  projectSnapshot,
  filterProjectIssues,
  getProjectIssue,
  issueLabels,
  issueWorkflow,
  projectViews,
  workflowStates,
} from './projectBoardData.mjs';

const allLabels = [...new Set(projectIssues.flatMap(issueLabels))].sort();
const labelGroups = [
  ['agent', 'Role label'],
  ['type', 'Deliverable'],
  ['topic', 'Mathematical topic'],
  ['area', 'Affected artifacts'],
  ['status', 'Workflow state'],
];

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

function WorkflowBadge({issue}) {
  const state = issueWorkflow(issue);
  return <span className={styles.workflow} data-workflow={state}>{workflowStates[state].label}</span>;
}

export default function ProjectBoardFigure({children, id: anchorId}) {
  const id = useId();
  const {figureRef, expanded, toggleExpanded} = useFigureExpansion();
  const [view, setView] = useState('all');
  const [layout, setLayout] = useState('board');
  const [labels, setLabels] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const dialogRef = useRef(null);
  const issueTitleRef = useRef(null);
  const openerRef = useRef(null);
  const resetRef = useRef(null);
  const viewsRef = useRef(null);
  const resultsRef = useRef(null);
  const selectedView = projectViews.find((item) => item.id === view);
  const visibleIssues = filterProjectIssues({view, labels});

  useEffect(() => {
    if (selectedIssue) {
      if (!dialogRef.current.open) dialogRef.current.showModal();
      dialogRef.current.scrollTop = 0;
      issueTitleRef.current.focus();
    }
  }, [selectedIssue]);

  useEffect(() => {
    resultsRef.current?.scrollTo({top: 0, left: 0});
  }, [view, layout, labels]);

  function openIssue(issue, event) {
    if (event) openerRef.current = event.currentTarget;
    setSelectedIssue(issue);
  }

  function closeIssue() {
    setSelectedIssue(null);
    const target = openerRef.current?.isConnected ? openerRef.current : resetRef.current;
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
        aria-label={`Open issue ${issue.id}: ${issue.title}`}
      >
        <IssueIcon closed={issue.state === 'CLOSED'} />
        <span>{issue.title}</span>
      </button>
    );
  }

  function renderRelatedIssue(issueId) {
    const issue = getProjectIssue(issueId);
    return (
      <button
        key={issue.id}
        className={styles.relatedIssue}
        data-related-issue-id={issue.id}
        type="button"
        onClick={() => openIssue(issue)}
      >
        <span><span className={styles.issueNumber}>#{issue.id}</span> {issue.title}</span>
        <WorkflowBadge issue={issue} />
      </button>
    );
  }

  return (
    <figure
      ref={figureRef}
      id={anchorId}
      className={`${figureStyles.figure} ${styles.projectFigure}`}
      data-thesis-figure="project-board"
      data-figure-expanded={expanded}
      data-project-view={view}
      data-project-layout={layout}
      data-project-snapshot={projectSnapshot.capturedAt}
      aria-labelledby={`${id}-project-title`}
    >
      <div className={styles.projectHeader}>
        <div className={styles.projectIdentity}>
          <FigureIcon name="board" size={24} />
          <div>
            <p className={styles.kicker}>Curated real project</p>
            <h4 id={`${id}-project-title`}>thesis-lean</h4>
          </div>
        </div>
        <div className={figureStyles.figureActions}>
          <FigureWidthToggle expanded={expanded} onToggle={toggleExpanded} controls={`${id}-results`} label="board" diagonal />
          <button ref={resetRef} className={figureStyles.iconControl} type="button" aria-label="Reset view" title="Reset view" onClick={resetBoard}>
            <FigureIcon name="reset" />
          </button>
        </div>
      </div>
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
            <span className={styles.count}>{projectIssues.filter(item.matches).length}</span>
          </button>
        ))}
      </div>

      <div className={styles.filters}>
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
              className={figureStyles.iconControl}
              aria-label={item === 'board' ? 'Board' : 'Table'}
              title={item === 'board' ? 'Board' : 'Table'}
              aria-pressed={layout === item}
              aria-controls={`${id}-results`}
              onClick={() => setLayout(item)}
            >
              <FigureIcon name={item} />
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
          Showing {visibleIssues.length} of {projectIssues.length} selected issues
        </span>
        {labels.length > 0 && (
          <button className={styles.plainButton} type="button" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      <div id={`${id}-results`}>
        {visibleIssues.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No selected issues match these filters.</p>
            <button className={styles.plainButton} type="button" onClick={clearFilters}>Show this view without filters</button>
          </div>
        ) : layout === 'board' ? (
          <>
            <p className={styles.scrollHint}>Scroll sideways to explore all three columns.</p>
            <div ref={resultsRef} className={styles.board} tabIndex="0" role="region" aria-label="Project snapshot board, scroll to explore">
              {boardColumns.map((column) => {
                const issues = visibleIssues.filter((issue) => issue.projectStatus === column.label);
                return (
                  <section key={column.id} className={styles.column} data-project-column={column.id} aria-labelledby={`${id}-${column.id}`}>
                    <div className={styles.columnHeader}>
                      <h5 id={`${id}-${column.id}`}><span className={styles.columnDot} />{column.label}<span className={styles.count}>{issues.length}</span></h5>
                      <p>{column.description}</p>
                    </div>
                    {issues.map((issue) => (
                      <div key={issue.id} className={styles.card} data-project-issue={issue.id}>
                        <div className={styles.cardMeta}>
                          <span className={styles.issueNumber}>#{issue.id}</span>
                          <WorkflowBadge issue={issue} />
                        </div>
                        {renderIssueTitle(issue)}
                        <IssueLabels issue={issue} selected={labels} onToggle={toggleLabel} />
                        <p className={styles.cardHandoff}>{issue.handoff}</p>
                        <p className={styles.cardEvidence}>
                          {issue.history.length} selected handoffs
                          {issue.relatedTo.length > 0 && ` / ${issue.relatedTo.length} connected ${issue.relatedTo.length === 1 ? 'issue' : 'issues'}`}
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
          <div ref={resultsRef} className={styles.tableScroll} tabIndex="0" role="region" aria-label="Project snapshot table, scroll to explore">
            <table className={styles.table}>
              <caption className={figureStyles.srOnly}>Selected real issues in {selectedView.label}</caption>
              <thead><tr><th scope="col">Issue</th><th scope="col">Workflow / project Status</th><th scope="col">Labels</th><th scope="col">Recorded handoff</th></tr></thead>
              <tbody>
                {visibleIssues.map((issue) => (
                  <tr key={issue.id} data-project-issue={issue.id}>
                    <td><span className={styles.issueNumber}>#{issue.id}</span>{renderIssueTitle(issue)}</td>
                    <td><WorkflowBadge issue={issue} /><span className={styles.tableColumn}>{issue.projectStatus}</span></td>
                    <td><IssueLabels issue={issue} selected={labels} onToggle={toggleLabel} /></td>
                    <td>{issue.handoff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className={styles.boardNote}>
        Read-only snapshot. Titles, labels, issue states, and project Status are copied as recorded.
        Dated notes summarize selected handoffs; metadata can lag later work. Filtering runs in your browser.
      </p>
      <figcaption className={figureStyles.caption}>{children}</figcaption>
      <noscript>The initial project snapshot is shown. Enable JavaScript to expand it, filter it, and open issue details.</noscript>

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
            <p className={styles.kicker}>{projectSnapshot.repository}{selectedIssue && ` #${selectedIssue.id}`}</p>
            <h2 id={`${id}-issue-title`} ref={issueTitleRef} tabIndex="-1">{selectedIssue?.title ?? 'Project issue'}</h2>
          </div>
          <button className={styles.closeButton} type="button" aria-label="Close issue details" onClick={() => dialogRef.current.close()}>&times;</button>
        </div>
        {selectedIssue && (
          <div className={styles.dialogBody} data-selected-project-issue={selectedIssue.id}>
            <WorkflowBadge issue={selectedIssue} />
            <p className={styles.issueSummary}>{selectedIssue.summary}</p>
            <IssueLabels issue={selectedIssue} />
            <dl className={styles.issueFacts}>
              <div><dt>GitHub issue state</dt><dd>{selectedIssue.state === 'CLOSED' ? 'Closed (completed)' : 'Open'}</dd></div>
              <div><dt>Project Status</dt><dd>{selectedIssue.projectStatus}</dd></div>
              <div><dt>Recorded scope</dt><dd>{selectedIssue.scope}</dd></div>
              <div><dt>Latest selected handoff</dt><dd>{selectedIssue.handoff}</dd></div>
              <div><dt>Last issue update</dt><dd><time dateTime={selectedIssue.updatedAt}>{selectedIssue.updatedAt.slice(0, 10)}</time></dd></div>
              <div><dt>Original thread</dt><dd><a href={selectedIssue.url} target="_blank" rel="noopener noreferrer">GitHub issue (private)</a></dd></div>
            </dl>

            <h3>Scope and acceptance criteria</h3>
            <ul className={styles.acceptance}>
              {selectedIssue.criteria.map((text) => <li key={text}>{text}</li>)}
            </ul>

            {selectedIssue.relatedTo.length > 0 && (
              <section aria-label="Connected work">
                <h3>Connected work</h3>
                <p className={styles.boardNote}>Connections follow references in the issue threads. This selection has no native GitHub dependency links recorded.</p>
                {selectedIssue.relatedTo.map(renderRelatedIssue)}
              </section>
            )}

            <h3>Selected discussion and handoffs</h3>
            <ol className={styles.timeline}>
              {selectedIssue.history.map((entry, index) => (
                <li key={`${selectedIssue.id}-${index}`}>
                  <span className={styles.timelineNumber} aria-hidden="true">{index + 1}</span>
                  <div>
                    <strong>{entry.heading}</strong>
                    <div className={styles.eventMeta}>
                      <time dateTime={entry.date}>{entry.date.slice(0, 10)}</time>
                      <a href={entry.source} target="_blank" rel="noopener noreferrer" aria-label={`Original ${entry.heading} note (private repository)`}>Source (private)</a>
                    </div>
                    <p>{entry.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className={styles.boardNote}>Edited summaries of real issue threads. Source links require access to the private repository. Internal runtime details have been omitted.</p>
          </div>
        )}
      </dialog>
    </figure>
  );
}
