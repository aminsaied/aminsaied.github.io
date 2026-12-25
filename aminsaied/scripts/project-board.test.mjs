import assert from 'node:assert/strict';
import test from 'node:test';
import {
  boardColumns,
  exampleIssues,
  filterExampleIssues,
  getExampleIssue,
  issueLabels,
  projectViews,
  workflowStates,
} from '../src/components/ThesisArticle/projectBoardData.mjs';

test('example IDs, workflow states, and dependency links are consistent', () => {
  assert.equal(new Set(exampleIssues.map((issue) => issue.id)).size, exampleIssues.length);
  for (const issue of exampleIssues) {
    assert.ok(boardColumns.some((column) => column.id === workflowStates[issue.workflow].column));
    assert.ok(issue.acceptance.length > 0);
    assert.ok(issue.history.length > 0);
    for (const dependency of issue.dependsOn) assert.ok(getExampleIssue(dependency));
    if (issue.workflow === 'done') assert.ok(issue.acceptance.every(([complete]) => complete));
    if (issue.workflow === 'ready') assert.ok(issue.dependsOn.every((id) => getExampleIssue(id).workflow === 'done'));
    if (issue.workflow === 'blocked') assert.ok(issue.dependsOn.some((id) => getExampleIssue(id).workflow !== 'done'));
  }
});

test('the dependency graph has no circular handoffs', () => {
  function visit(id, ancestors = []) {
    assert.ok(!ancestors.includes(id), `Circular dependency at example #${id}`);
    for (const dependency of getExampleIssue(id).dependsOn) visit(dependency, [...ancestors, id]);
  }
  exampleIssues.forEach((issue) => visit(issue.id));
});

test('saved views select the documented queues from one dataset', () => {
  const expected = {
    all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    active: [1, 8, 9, 10],
    review: [3, 6],
    blocked: [4, 5, 12],
    math: [3, 4, 9],
    editorial: [5, 6, 10],
    planning: [1, 8, 12],
    'fi-pd': [3, 4, 5, 6],
  };
  for (const view of projectViews) {
    assert.deepEqual(filterExampleIssues({view: view.id}).map((issue) => issue.id), expected[view.id]);
  }
});

test('review deliveries stay In Progress and blocked work stays Todo', () => {
  assert.equal(workflowStates.review.column, 'in-progress');
  assert.equal(workflowStates.blocked.column, 'todo');
  assert.equal(workflowStates.ready.column, 'todo');
});

test('closed issues retain classification labels without an active workflow label', () => {
  for (const issue of exampleIssues) {
    const labels = issueLabels(issue);
    for (const prefix of ['agent:', 'type:', 'area:']) {
      assert.equal(labels.filter((label) => label.startsWith(prefix)).length, 1);
    }
    assert.ok(labels.some((label) => label.startsWith('topic:')));
    assert.equal(labels.filter((label) => label.startsWith('status:')).length, issue.workflow === 'done' ? 0 : 1);
  }
});

test('label filters intersect with the saved view and each other', () => {
  assert.deepEqual(filterExampleIssues({labels: ['topic:fi', 'agent:phd']}).map((issue) => issue.id), [3, 4]);
  assert.deepEqual(filterExampleIssues({view: 'review', labels: ['topic:fi', 'agent:phd']}).map((issue) => issue.id), [3]);
  assert.deepEqual(filterExampleIssues({view: 'blocked', labels: ['status:ready']}), []);
});

test('search supports case-insensitive titles, example numbers, roles, and labels', () => {
  assert.deepEqual(filterExampleIssues({query: '  FI   CRITERION  '}).map((issue) => issue.id), [3]);
  assert.deepEqual(filterExampleIssues({query: '#12'}).map((issue) => issue.id), [12]);
  assert.deepEqual(filterExampleIssues({query: 'agent:phd topic:fi status:review'}).map((issue) => issue.id), [3]);
  assert.deepEqual(filterExampleIssues({query: 'no-such-example'}), []);
  assert.equal(filterExampleIssues({query: '   '}).length, exampleIssues.length);
});

test('invalid internal references fail explicitly', () => {
  assert.throws(() => getExampleIssue(999), /Unknown example issue/);
  assert.throws(() => filterExampleIssues({view: 'missing'}), /Unknown example project view/);
});
