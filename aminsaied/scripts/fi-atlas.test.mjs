import assert from 'node:assert/strict';
import {test} from 'node:test';
import {levels, proofLevels, legacyLevelIds, levelById, proofPaths, sampleProof} from '../src/components/FIAtlas/content.mjs';
import {facts, lessons, tacticGuide} from '../src/components/FIAtlas/lessons.mjs';
import {checkMockProof, evaluateMockProof} from '../src/components/FIAtlas/mockServer.mjs';
import {completeLevel, initialProgress, isUnlocked, nextLevel, restoreProgress} from '../src/components/FIAtlas/progress.mjs';
import {checkAttempt, evaluateAttempt, sampleAttempt} from '../src/components/FIAtlas/attempts.mjs';
import {evaluateConstruction, readConstruction, isInjection} from '../src/components/FIAtlas/visualPuzzles.mjs';

test('each scripted path advances through its intermediate goals', () => {
  for (const level of proofLevels) {
    for (const path of proofPaths(level)) {
      for (let length = 0; length <= path.length; length += 1) {
        const result = evaluateMockProof(level.id, path.slice(0, length).map((step) => step.command).join('\n'));
        assert.equal(result.matched, length);
        assert.equal(result.status, length === path.length ? 'complete' : 'incomplete');
        if (length && length < path.length) assert.equal(result.goal, path[length - 1].goal);
      }
    }
  }
});

test('every level teaches its notation and references only available facts and tactics', () => {
  assert.deepEqual(Object.keys(lessons).sort(), levels.map(({id}) => id).sort());
  for (const [index, level] of levels.entries()) {
    const lesson = lessons[level.id];
    assert.ok(lesson.short && lesson.paragraphs.length && lesson.reading.length && lesson.takeaway);
    if (level.kind === 'proof') assert.ok(level.tools.includes(lesson.focusTactic));
    else assert.equal(level.tools.length, 0);
    for (const required of level.requires) assert.ok(levels.slice(0, index).some(({id}) => id === required));
    for (const tool of level.tools) assert.ok(tacticGuide[tool]?.purpose && tacticGuide[tool]?.example);
    assert.equal(lesson.prediction.choices.filter(({correct}) => correct).length, 1);
    for (const choice of lesson.prediction.choices) assert.ok(choice.feedback);
    for (const id of lesson.factIds) {
      assert.ok(facts[id]?.statement && facts[id]?.meaning);
      if (facts[id].earnedIn) assert.ok(levels.slice(0, index).some(({id: earlier}) => earlier === facts[id].earnedIn));
    }
  }
});

test('stepwise rewrites expose intermediate goals without earning the result early', () => {
  const partial = evaluateMockProof('fb-compose', 'ext x\nrw [FB.comp_apply]');
  assert.equal(partial.status, 'incomplete');
  assert.equal(partial.goal, 'f (FB.id m x) = f x');
  assert.equal(evaluateMockProof('fb-compose', 'ext x\nrw [FB.comp_apply]\nrw [FB.id_apply]').status, 'complete');
  assert.equal(evaluateMockProof('fb-compose', 'ext x\nrw [FB.comp_apply]\nrfl').status, 'complete');
  const extra = evaluateMockProof('fb-compose', 'ext x\nrw [FB.comp_apply]\nrw [FB.id_apply]\nunknown');
  assert.equal(extra.status, 'unsupported');
  assert.equal(extra.goal, null);
});

test('unsupported proofs, placeholders and extra commands cannot earn rewards', () => {
  for (const level of proofLevels) {
    for (const proof of ['sorry', 'admit', 'exact arbitrary', `${sampleProof(level)}\nwrong_step`]) {
      assert.equal(evaluateMockProof(level.id, proof).status, 'unsupported');
    }
  }
  assert.equal(evaluateMockProof('fb-compose', 'extx\nrw [FB.comp_apply, FB.id_apply]').status, 'unsupported');
});

test('line comments, whitespace and sequential commands are tolerated', () => {
  assert.equal(evaluateMockProof('fb-identity', 'by\n  rfl -- done').status, 'complete');
  assert.equal(evaluateMockProof('fb-compose', 'ext x; rw [FB.comp_apply,FB.id_apply]').status, 'complete');
});

test('player-facing feedback does not expose backend implementation labels', () => {
  for (const level of proofLevels) {
    for (const source of ['', 'unknown_step', 'sorry', sampleProof(level)]) {
      assert.doesNotMatch(evaluateMockProof(level.id, source).message, /\b(mock|prototype|scripted)\b/i);
    }
  }
});

test('progress is earned in order and revalidated when restored', () => {
  let progress = initialProgress();
  assert.equal(isUnlocked(progress, levels[1].id), false);
  assert.throws(() => completeLevel(progress, levels[1].id, sampleAttempt(levels[1])));
  for (const level of levels) {
    assert.equal(isUnlocked(progress, level.id), true);
    progress = completeLevel(progress, level.id, sampleAttempt(level));
    progress.active = level.id;
    progress.drafts[level.id] = sampleAttempt(level);
  }
  assert.deepEqual(restoreProgress(JSON.stringify(progress)), progress);
  progress.drafts[levels[0].id] = 'a new unfinished attempt';
  assert.equal(Object.keys(restoreProgress(JSON.stringify(progress)).completed).length, levels.length);
});

test('alternative proofs survive save restoration alongside original sample proofs', () => {
  let progress = initialProgress();
  for (const level of levels) {
    const proof = level.kind === 'visual' ? sampleAttempt(level) : proofPaths(level).at(-1).map(({command}) => command).join('\n');
    progress = completeLevel(progress, level.id, proof);
    progress.drafts[level.id] = proof;
    progress.active = level.id;
  }
  assert.deepEqual(restoreProgress(JSON.stringify(progress)), progress);
});

test('the selected lesson or challenge survives reload without changing proofs', () => {
  const proof = sampleProof(levels[0]);
  const progress = {...completeLevel(initialProgress(), levels[0].id, proof),
    drafts: {[levels[0].id]: proof}};
  for (const activeStage of ['lesson', 'challenge']) {
    const saved = {...progress, activeStage};
    assert.deepEqual(restoreProgress(JSON.stringify(saved)), saved);
  }
  assert.equal(restoreProgress(JSON.stringify({...initialProgress(), activeStage: 'challenge'})).activeStage, 'challenge');
});

test('older saves infer their stop while retaining all progress and drafts', () => {
  const legacy = {version: 1, active: levels[0].id, drafts: {}, completed: {}};
  assert.deepEqual(restoreProgress(JSON.stringify(legacy)), {...legacy, activeStage: 'lesson'});
  const proof = sampleProof(levels[0]);
  legacy.drafts[levels[0].id] = proof;
  legacy.completed[levels[0].id] = proof;
  assert.deepEqual(restoreProgress(JSON.stringify(legacy)), {...legacy, activeStage: 'challenge'});
});

test('invalid saves and unearned claims are rejected rather than reset silently', () => {
  for (const saved of [
    null, [], {version: 2}, {...initialProgress(), completed: {'fb-identity': 'sorry'}},
    {...initialProgress(), active: 'fi-injective'},
    {...initialProgress(), drafts: {'fi-injective': ''}},
    {...initialProgress(), completed: {'fb-inverse': sampleProof(levelById['fb-inverse'])}},
    {...initialProgress(), completed: {unknown: 'rfl'}},
    {...initialProgress(), activeStage: 'unknown'},
    {...initialProgress(), activeStage: null},
  ]) assert.throws(() => restoreProgress(JSON.stringify(saved)));
  assert.throws(() => restoreProgress('{bad json'));
});

test('cancelled mock requests do not complete', async () => {
  const controller = new AbortController();
  const request = checkMockProof({levelId: 'fb-identity', source: 'rfl', signal: controller.signal});
  controller.abort();
  await assert.rejects(request, {name: 'AbortError'});
  await assert.rejects(checkMockProof({levelId: 'fb-identity', source: 'rfl', signal: controller.signal}), {name: 'AbortError'});
});

test('every historical proof prefix restores without inventing visual completions', () => {
  for (let length = 0; length <= legacyLevelIds.length; length += 1) {
    const completed = Object.fromEntries(legacyLevelIds.slice(0, length).map((id) => [id, sampleProof(levelById[id])]));
    const active = legacyLevelIds[Math.min(length, legacyLevelIds.length - 1)];
    const saved = {version: 1, active, drafts: {[active]: '-- unfinished draft'}, completed};
    const restored = restoreProgress(JSON.stringify(saved));
    assert.deepEqual(restored.completed, completed);
    assert.deepEqual(restored.drafts, saved.drafts);
    assert.equal(restored.active, active);
    assert.equal(isUnlocked(restored, 'module-identity'), false);
    if (length === legacyLevelIds.length) assert.equal(nextLevel(restored, active).id, 'fb-wire');
  }
});

test('visual checks accept mathematical alternatives, not just the sample construction', () => {
  const submit = (id, choices) => evaluateAttempt(id, JSON.stringify({version: 1, choices})).status;
  for (const permutation of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    assert.equal(submit('fb-wire', permutation), 'complete');
  }
  assert.equal(submit('fb-wire', [0, 0, 2]), 'incomplete');
  assert.equal(submit('fb-wire', [0, null, 2]), 'incomplete');
  assert.equal(submit('fi-wire', [4, 0, 2]), 'complete');
  assert.equal(submit('fb-inverse-wire', [1, 2, 0]), 'complete');
  assert.equal(submit('fb-inverse-wire', [2, 0, 1]), 'incomplete');
  assert.equal(submit('fi-compose-wire', [0, 1]), 'complete');
  assert.equal(submit('fi-compose-wire', [1, 0]), 'incomplete');
  assert.equal(submit('module-transport', [2, 0]), 'complete');
  assert.equal(submit('module-transport', [0, 2]), 'incomplete');
  assert.equal(submit('restriction-arrows', [true, false, true, false, true, true]), 'complete');
  assert.equal(submit('restriction-arrows', [true, false, true, false, false, true]), 'incomplete');
  assert.equal(submit('free-basis', [false, true, true, true, false, true, true, true, false]), 'complete');
  assert.equal(submit('free-basis', Array(9).fill(true)), 'incomplete');
  assert.equal(submit('free-transport', [6, 1, 9]), 'complete');
  assert.equal(submit('free-transport', [1, 6, 9]), 'incomplete');
  assert.equal(isInjection([], 0), true);
  assert.equal(isInjection([0, 0], 2), false);
});

test('visual samples, partial drafts, completion and replay remain separate', () => {
  let progress = initialProgress();
  for (const level of levels) {
    const source = sampleAttempt(level);
    assert.equal(evaluateAttempt(level.id, source).status, 'complete');
    assert.equal(evaluateAttempt(level.id, '').status, 'incomplete');
    progress = completeLevel(progress, level.id, source);
    progress.drafts[level.id] = source;
  }
  const completed = {...progress.completed};
  progress.active = 'fb-inverse-wire';
  progress.activeStage = 'challenge';
  progress.drafts[progress.active] = JSON.stringify({version: 1, choices: [1, null, null]});
  const restored = restoreProgress(JSON.stringify(progress));
  assert.deepEqual(restored.completed, completed);
  assert.equal(restored.drafts[progress.active], progress.drafts[progress.active]);
  assert.equal(evaluateAttempt(progress.active, restored.drafts[progress.active]).status, 'incomplete');
});

test('malformed construction saves and fabricated completions are rejected explicitly', () => {
  const puzzle = levelById['fb-wire'].puzzle;
  for (const source of ['null', '{}', '{"version":1,"choices":[0,1]}', '{"version":1,"choices":[0,1,5]}',
    '{"version":1,"choices":[0,1,true]}', '{"version":1,"choices":[0,1,2],"extra":true}']) {
    assert.throws(() => readConstruction(puzzle, source));
  }
  const progress = completeLevel(initialProgress(), 'fb-identity', 'rfl');
  assert.throws(() => restoreProgress(JSON.stringify({...progress, drafts: {'fb-wire': 'rfl'}})));
  assert.throws(() => restoreProgress(JSON.stringify({...progress, completed: {...progress.completed,
    'fb-wire': '{"version":1,"choices":[0,0,2]}'}})));
  assert.throws(() => evaluateMockProof('fb-wire', 'rfl'));
  assert.equal(evaluateConstruction(puzzle, '').status, 'incomplete');
});

test('visual checks honor cancellation too', async () => {
  const controller = new AbortController();
  const request = checkAttempt({levelId: 'fb-wire', source: sampleAttempt(levelById['fb-wire']), signal: controller.signal});
  controller.abort();
  await assert.rejects(request, {name: 'AbortError'});
});
