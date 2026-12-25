export const workflowStates = {
  ready: {label: 'Ready', column: 'todo'},
  blocked: {label: 'Blocked', column: 'todo'},
  'in-progress': {label: 'In progress', column: 'in-progress'},
  review: {label: 'In review', column: 'in-progress'},
  done: {label: 'Completed', column: 'done'},
};

export const boardColumns = [
  {id: 'todo', label: 'Todo', description: 'Ready to claim, or waiting on a prerequisite'},
  {id: 'in-progress', label: 'In Progress', description: 'Active work, review, and integration handoffs'},
  {id: 'done', label: 'Done', description: 'Accepted and closed within the issue scope'},
];

// Fictional examples, deliberately independent of the private project's live state.
export const exampleIssues = [
  {
    id: 1,
    title: 'Plan the next proof and exposition handoffs',
    agent: 'pm', type: 'planning', topics: ['project'], area: 'operations',
    workflow: 'in-progress', owner: 'Coordinator', next: 'Assign the next ready task',
    summary: 'Connect the proof queue, textbook queue, and review findings into a bounded plan.',
    scope: 'Example planning notes; existing proof and textbook files are read-only.',
    version: 'Example planning snapshot 03',
    dependsOn: [],
    acceptance: [[true, 'Identify the next deliverables and their dependencies.'], [false, 'Confirm ownership and resumption conditions with each worker.']],
    history: [
      {role: 'Coordinator', text: 'Claimed the planning pass and recorded the evidence cutoff.'},
      {role: 'Coordinator', text: 'The FI integration task is waiting for review. The milestone report and Whitney example can be assigned independently.'},
    ],
  },
  {
    id: 2,
    title: 'Establish the fixed-rank contraction comparison',
    agent: 'phd', type: 'formalization', topics: ['pd'], area: 'formalization',
    workflow: 'done', owner: 'Ownership released', next: 'Available to the textbook author',
    summary: 'Construct a comparison with explicit coefficient and action conventions.',
    scope: 'Example/PD/Contraction.lean',
    version: 'Example contraction revision 02',
    dependsOn: [],
    acceptance: [[true, 'State the coefficient hypotheses and prove the comparison.'], [true, 'Complete independent review and the scoped integration checks.']],
    history: [
      {role: 'Math developer', text: 'Delivered the comparison and its build evidence, then released the proof file.'},
      {role: 'Independent reviewer', text: 'Accepted the stated hypotheses and action conventions at the named revision.'},
      {role: 'Integrator', text: 'Made the accepted result available through the library entry point and closed this example task.'},
    ],
  },
  {
    id: 3,
    title: 'Prove an FI finite-generation criterion',
    agent: 'phd', type: 'formalization', topics: ['fi'], area: 'formalization',
    workflow: 'review', owner: 'Author released ownership', next: 'Independent mathematical reviewer',
    summary: 'Deliver a criterion with the finiteness assumptions visible in the statement.',
    scope: 'Example/FI/Generation.lean; shared imports remain unchanged.',
    version: 'Example FI generation revision 03',
    dependsOn: [],
    acceptance: [[true, 'Record the full statement and successful targeted compilation.'], [false, 'Obtain independent acceptance of the statement and proof.']],
    history: [
      {role: 'Math developer', text: 'Claimed the example proof file and recorded its starting version.'},
      {role: 'Math developer', text: 'Delivered revision 03 with the statement, compilation evidence, and remaining review questions. Released ownership.'},
      {role: 'Coordinator', text: 'Routed the delivery to independent review. Its board column stays In Progress while the integration task remains blocked.'},
    ],
  },
  {
    id: 4,
    title: 'Integrate the reviewed FI generation API',
    agent: 'phd', type: 'integration', topics: ['fi'], area: 'formalization',
    workflow: 'blocked', owner: 'Unclaimed', next: 'Integrator, after example #3 is accepted',
    summary: 'Expose the accepted generation result through the shared library entry point.',
    scope: 'Example/Library.lean only; the reviewed proof must remain unchanged.',
    version: 'Awaiting the accepted FI revision',
    dependsOn: [3],
    acceptance: [[false, 'Receive independent acceptance of example #3.'], [false, 'Confirm root-import reachability and the required integration checks.']],
    history: [
      {role: 'Coordinator', text: 'Created a separate integration task so ownership of the shared entry point is explicit.'},
      {role: 'Integrator', text: 'Waiting for the source-review handoff from example #3. A successful proof build alone does not clear that gate.'},
    ],
  },
  {
    id: 5,
    title: 'Write the FI finite-generation reading unit',
    agent: 'editor', type: 'editorial', topics: ['fi'], area: 'textbook',
    workflow: 'blocked', owner: 'Unclaimed', next: 'Expositor, after example #4 is integrated',
    summary: 'Explain the accepted criterion with a worked example and checked Lean references.',
    scope: 'Example/Book/FIGeneration.lean',
    version: 'Awaiting an integrated API',
    dependsOn: [4],
    acceptance: [[false, 'Link to the integrated declarations.'], [false, 'Pass source-fidelity and rendered-reading review.']],
    history: [
      {role: 'Expositor', text: 'Recorded the proposed reading unit and the thesis passage it should explain.'},
      {role: 'Coordinator', text: 'Kept the task blocked until example #4 makes the reviewed API available. Follow the dependency to see what is holding it up.'},
    ],
  },
  {
    id: 6,
    title: 'Explain fixed-rank reduction in the textbook',
    agent: 'editor', type: 'editorial', topics: ['pd'], area: 'textbook',
    workflow: 'review', owner: 'Author released ownership', next: 'Independent editorial reviewer',
    summary: 'Connect the contraction comparison to the thesis argument in a self-contained reading unit.',
    scope: 'Example/Book/FixedRank.lean',
    version: 'Example fixed-rank chapter revision 02',
    dependsOn: [2],
    acceptance: [[true, 'Write the explanation and checked example using the accepted comparison.'], [false, 'Confirm source fidelity, links, and narrow-screen readability.']],
    history: [
      {role: 'Expositor', text: 'Used the accepted result from example #2 and delivered the chapter with a rendered preview.'},
      {role: 'Coordinator', text: 'Requested a separate editorial review. Publication preparation remains blocked on that acceptance.'},
    ],
  },
  {
    id: 7,
    title: 'Repair the matching in a puzzle figure',
    agent: 'editor', type: 'bug', topics: ['schur'], area: 'textbook',
    workflow: 'done', owner: 'Ownership released', next: 'Correction available to the release',
    summary: 'Restore the source diagram while preserving the accepted prose and proofs.',
    scope: 'Example/Book/puzzle.svg and its source note.',
    version: 'Example puzzle revision 02',
    dependsOn: [],
    acceptance: [[true, 'Check the matching against the source and the total degree.'], [true, 'Inspect the rendered figure and integrate the bounded correction.']],
    history: [
      {role: 'Editor', text: 'Recorded the mismatched connections as a small correction with two owned assets.'},
      {role: 'Integrator', text: 'Included the corrected assets without changing the accepted text or library. Closed this example task after its acceptance gates were met.'},
    ],
  },
  {
    id: 8,
    title: 'Draft the next evidence-based milestone report',
    agent: 'pm', type: 'reporting', topics: ['project'], area: 'operations',
    workflow: 'ready', owner: 'Unclaimed', next: 'Project manager',
    summary: 'Summarize accepted deliverables and distinguish them from work still in review.',
    scope: 'Example milestone report; proof and chapter sources are read-only.',
    version: 'Ready to choose a reporting cutoff',
    dependsOn: [2, 7],
    acceptance: [[false, 'Record the exact accepted inputs and evidence cutoff.'], [false, 'Separate integrated results, review deliveries, and outstanding blockers.']],
    history: [
      {role: 'Coordinator', text: 'The comparison and figure correction are accepted inputs. This report can be claimed without waiting for the remaining FI work.'},
    ],
  },
  {
    id: 9,
    title: 'Review a Whitney shuffle comparison',
    agent: 'phd', type: 'review', topics: ['whitney'], area: 'formalization',
    workflow: 'in-progress', owner: 'Mathematical reviewer', next: 'Return findings to the coordinator',
    summary: 'Read the comparison against the intended degree shifts and group actions.',
    scope: 'Read-only review of Example/Whitney/Shuffle.lean.',
    version: 'Example shuffle revision 04',
    dependsOn: [],
    acceptance: [[true, 'Pin the exact source and intended statement.'], [false, 'Record findings and a disposition for each required correction.']],
    history: [
      {role: 'Mathematical reviewer', text: 'Claimed a read-only review of revision 04. The author is not reviewing their own delivery.'},
      {role: 'Mathematical reviewer', text: 'Checking the action conventions and the endpoint-removal comparison before returning a disposition.'},
    ],
  },
  {
    id: 10,
    title: 'Add a worked partition-interval example',
    agent: 'editor', type: 'editorial', topics: ['whitney'], area: 'textbook',
    workflow: 'ready', owner: 'Unclaimed', next: 'Expositor',
    summary: 'Give the reader a small diagram they can use before approaching the general construction.',
    scope: 'Example/Book/PartitionIntervals.lean and its local figure.',
    version: 'Example outline 01',
    dependsOn: [],
    acceptance: [[false, 'Explain the elements and relations in the example.'], [false, 'Check the diagram, caption, and accessible description together.']],
    history: [
      {role: 'Coordinator', text: 'Prepared a bounded example using existing definitions. Its scope is independent of the active shuffle review.'},
    ],
  },
  {
    id: 11,
    title: 'Restore the chapter navigation links',
    agent: 'editor', type: 'bug', topics: ['project'], area: 'textbook',
    workflow: 'done', owner: 'Ownership released', next: 'Navigation ready for the release',
    summary: 'Make the reading sequence and its declaration links usable in the rendered book.',
    scope: 'Example/Book/Navigation.lean',
    version: 'Example navigation revision 02',
    dependsOn: [],
    acceptance: [[true, 'Repair the scoped links without rewriting the chapters.'], [true, 'Verify the rendered destinations and integrate the correction.']],
    history: [
      {role: 'Book editor', text: 'Delivered a focused navigation correction with the affected destinations listed.'},
      {role: 'Reviewer', text: 'Checked the rendered reading sequence and accepted the correction. Ownership was released after integration.'},
    ],
  },
  {
    id: 12,
    title: 'Prepare the next textbook publication candidate',
    agent: 'pm', type: 'integration', topics: ['project'], area: 'operations',
    workflow: 'blocked', owner: 'Unclaimed', next: 'Release coordinator, after the remaining gates',
    summary: 'Assemble the accepted library and textbook changes into a reviewable release candidate.',
    scope: 'Example release manifest and private build output.',
    version: 'Candidate not yet assembled',
    dependsOn: [4, 6],
    acceptance: [[false, 'Receive the FI integration and editorial acceptance handoffs.'], [false, 'Build and review the combined candidate.'], [false, 'Obtain publication permission and verify the deployed content.']],
    history: [
      {role: 'Release coordinator', text: 'Recorded the candidate inputs and the two outstanding dependencies.'},
      {role: 'Coordinator', text: 'Keep preparation, acceptance, and publication as separate steps. The board cannot clear those gates by itself.'},
    ],
  },
];

export function issueLabels(issue) {
  return [
    `agent:${issue.agent}`,
    `type:${issue.type}`,
    ...issue.topics.map((topic) => `topic:${topic}`),
    `area:${issue.area}`,
    ...(issue.workflow === 'done' ? [] : [`status:${issue.workflow}`]),
  ];
}

const open = (issue) => issue.workflow !== 'done';

export const projectViews = [
  {id: 'all', label: 'All items', description: 'The complete example project, including accepted work.', matches: () => true},
  {id: 'active', label: 'Active Work', description: 'Ready tasks and active claims. Review and blocked work have their own queues.', matches: (issue) => ['ready', 'in-progress'].includes(issue.workflow)},
  {id: 'review', label: 'Review Queue', description: 'Delivered work awaiting independent review or integration.', matches: (issue) => issue.workflow === 'review'},
  {id: 'blocked', label: 'Blocked', description: 'Tasks waiting on named prerequisites. Open an issue to follow its dependencies.', matches: (issue) => issue.workflow === 'blocked'},
  {id: 'math', label: 'Math Development', description: 'Open mathematical work, including active, blocked, and review tasks.', matches: (issue) => open(issue) && issue.agent === 'phd'},
  {id: 'editorial', label: 'Editorial', description: 'Open textbook work across topics and workflow states.', matches: (issue) => open(issue) && issue.agent === 'editor'},
  {id: 'planning', label: 'Planning & PM', description: 'Open planning, reporting, and release-coordination tasks.', matches: (issue) => open(issue) && issue.agent === 'pm'},
  {id: 'fi-pd', label: 'FI & PD', description: 'Open issues about FI or PD, across mathematical and editorial roles.', matches: (issue) => open(issue) && issue.topics.some((topic) => ['fi', 'pd'].includes(topic))},
];

export function filterExampleIssues({view = 'all', query = '', labels = []} = {}) {
  const selectedView = projectViews.find((item) => item.id === view);
  if (!selectedView) throw new Error(`Unknown example project view: ${view}`);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return exampleIssues.filter((issue) => {
    const tags = issueLabels(issue);
    const text = [
      `#${issue.id}`, issue.title, issue.summary, issue.owner, issue.next,
      workflowStates[issue.workflow].label, ...tags,
    ].join(' ').toLowerCase();
    return selectedView.matches(issue)
      && labels.every((label) => tags.includes(label))
      && terms.every((term) => text.includes(term));
  });
}

export function getExampleIssue(id) {
  const issue = exampleIssues.find((item) => item.id === id);
  if (!issue) throw new Error(`Unknown example issue: ${id}`);
  return issue;
}
