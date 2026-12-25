import assert from 'node:assert/strict';
import test from 'node:test';
import {
  boardColumns,
  projectIssues,
  projectSnapshot,
  filterProjectIssues,
  getProjectIssue,
  issueLabels,
  issueWorkflow,
  projectViews,
} from '../src/components/ThesisArticle/projectBoardData.mjs';

test('the dated selection contains real issue identities and recorded project statuses', () => {
  assert.equal(projectSnapshot.totalItems, 70);
  assert.equal(projectIssues.length, 24);
  assert.equal(new Set(projectIssues.map((issue) => issue.id)).size, projectIssues.length);
  for (const issue of projectIssues) {
    assert.equal(new URL(issue.url).pathname, `/${projectSnapshot.repository}/issues/${issue.id}`);
    assert.ok(boardColumns.some((column) => column.label === issue.projectStatus));
    assert.ok(Date.parse(issue.updatedAt) <= Date.parse(projectSnapshot.capturedAt));
    assert.ok(issue.criteria.every((criterion) => typeof criterion === 'string'));
    assert.ok(issue.history.length > 0);
    assert.ok(['OPEN', 'CLOSED'].includes(issue.state));
  }
});

test('thread connections resolve inside the curated selection without claiming a dependency DAG', () => {
  for (const issue of projectIssues) {
    assert.equal(new Set(issue.relatedTo).size, issue.relatedTo.length);
    for (const related of issue.relatedTo) {
      assert.notEqual(related, issue.id);
      assert.ok(getProjectIssue(related));
    }
  }
  assert.ok(getProjectIssue(52).relatedTo.includes(63));
  assert.ok(getProjectIssue(63).relatedTo.includes(52));
  assert.ok(getProjectIssue(56).relatedTo.includes(65));
  assert.ok(getProjectIssue(118).relatedTo.includes(122));
});

test('selected handoffs have dated original-comment provenance', () => {
  for (const issue of projectIssues) {
    let previous = 0;
    for (const entry of issue.history) {
      const date = Date.parse(entry.date);
      assert.ok(date >= previous && date <= Date.parse(issue.updatedAt));
      assert.ok(entry.source.startsWith(`${issue.url}#issuecomment-`));
      assert.ok(entry.heading && entry.text);
      previous = date;
    }
  }
});

test('saved views filter actual open states and label arrays', () => {
  const expected = {
    all: [21, 23, 24, 26, 28, 36, 38, 40, 52, 54, 56, 60, 63, 65, 69, 114, 115, 116, 117, 118, 122, 128, 130, 132],
    active: [21, 69, 114, 117],
    review: [23, 26, 36, 118, 122, 132],
    blocked: [28, 115, 116],
    math: [132],
    editorial: [26, 115, 116, 117, 118, 122],
    planning: [21, 23, 28, 36, 69, 114],
    'fi-pd': [26, 28, 115, 116, 117],
  };
  for (const view of projectViews) {
    assert.deepEqual(filterProjectIssues({view: view.id}).map((issue) => issue.id), expected[view.id]);
  }
});

test('project Status is preserved independently of workflow labels and completed subsections', () => {
  const issue = getProjectIssue(115);
  assert.equal(issueWorkflow(issue), 'blocked');
  assert.equal(issue.projectStatus, 'Todo');
  assert.equal(issue.state, 'OPEN');
  assert.equal(issueWorkflow({...issue, projectStatus: 'In Progress'}), 'blocked');
  assert.equal(getProjectIssue(122).projectStatus, 'In Progress');
  assert.equal(issueWorkflow(getProjectIssue(52)), 'done');
});

test('all captured labels survive, including multiple artifact areas', () => {
  assert.deepEqual(issueLabels(getProjectIssue(56)).filter((label) => label.startsWith('area:')), [
    'area:textbook', 'area:operations',
  ]);
  for (const issue of projectIssues) {
    const labels = issueLabels(issue);
    assert.deepEqual(labels, issue.labels);
    for (const prefix of ['agent:', 'type:', 'area:', 'topic:']) {
      assert.ok(labels.some((label) => label.startsWith(prefix)));
    }
    assert.equal(labels.filter((label) => label.startsWith('status:')).length, issue.state === 'CLOSED' ? 0 : 1);
  }
});

test('label filters intersect with views and preserve empty queues', () => {
  assert.deepEqual(filterProjectIssues({labels: ['topic:fi', 'agent:editor']}).map((issue) => issue.id), [115, 116, 117]);
  assert.deepEqual(filterProjectIssues({view: 'blocked', labels: ['topic:pd', 'agent:pm']}).map((issue) => issue.id), [28]);
  assert.deepEqual(filterProjectIssues({view: 'review', labels: ['topic:fi', 'agent:editor']}), []);
  assert.deepEqual(filterProjectIssues({labels: ['status:ready']}), []);
});

test('search supports case-insensitive titles, real issue numbers, roles, and labels', () => {
  assert.deepEqual(filterProjectIssues({query: '  WHITNEY   SHUFFLE  '}).map((issue) => issue.id), [132]);
  assert.deepEqual(filterProjectIssues({query: '#52'}).map((issue) => issue.id), [52]);
  assert.deepEqual(filterProjectIssues({query: 'agent:phd topic:whitney status:review'}).map((issue) => issue.id), [132]);
  assert.deepEqual(filterProjectIssues({query: 'no-such-issue'}), []);
  assert.equal(filterProjectIssues({query: '   '}).length, projectIssues.length);
});

test('invalid internal references and unsupported metadata fail explicitly', () => {
  assert.throws(() => getProjectIssue(999), /Unknown project issue/);
  assert.throws(() => filterProjectIssues({view: 'missing'}), /Unknown project view/);
  assert.throws(() => issueWorkflow({...getProjectIssue(21), labels: []}), /Unknown workflow/);
});
