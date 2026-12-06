import assert from 'node:assert/strict';
import {test} from 'node:test';
import {
  blocksOfProfile, doubleSwap, identifyPairing, identity, initialPairingPlay,
  intervalVertices, pairingPlayReducer, projectedCopies,
} from '../src/components/WhitneyStory/model.mjs';
import {actOnMatching, matchings} from '../src/components/WhitneyLab/model.mjs';

test('pairing discovery ignores block order and the direction a thread is drawn', () => {
  assert.equal(identifyPairing([[4, 3], [2, 1]]), 0);
  assert.equal(identifyPairing([[3, 1], [4, 2]]), 1);
  assert.equal(identifyPairing([[4, 1], [3, 2]]), 2);
  assert.equal(identifyPairing([[1, 2]]), null);
  assert.throws(() => identifyPairing([[1, 2], [2, 4]]), /at most once/);
});

test('a fresh board, undo, repeated discoveries, and recall retain the distinct collection', () => {
  let state = initialPairingPlay();
  for (const pairs of [...matchings, [[4, 2], [3, 1]]]) {
    state = pairingPlayReducer(state, {type: 'new'});
    for (const [from, to] of pairs) state = pairingPlayReducer(state, {type: 'connect', from, to});
  }
  assert.deepEqual(state.discovered, [0, 1, 2]);
  assert.match(state.notice, /already found/);
  state = pairingPlayReducer(state, {type: 'undo'});
  assert.equal(state.pairs.length, 1);
  assert.deepEqual(state.discovered, [0, 1, 2]);
  state = pairingPlayReducer(state, {type: 'new'});
  assert.deepEqual(state.pairs, []);
  assert.deepEqual(state.discovered, [0, 1, 2]);
  state = pairingPlayReducer(state, {type: 'recall', index: 2});
  assert.equal(identifyPairing(state.pairs), 2);
});

test('tap input and rejected connections give explicit feedback without creating discoveries', () => {
  let state = pairingPlayReducer(initialPairingPlay(), {type: 'pick', point: 1});
  assert.equal(state.selected, 1);
  state = pairingPlayReducer(state, {type: 'pick', point: 2});
  assert.deepEqual(state.pairs, [[1, 2]]);
  state = pairingPlayReducer(state, {type: 'connect', from: 1, to: 3});
  assert.match(state.notice, /already has a partner/);
  assert.deepEqual(state.pairs, [[1, 2]]);
  state = pairingPlayReducer(state, {type: 'connect', from: 3, to: 3});
  assert.match(state.notice, /two different/);
  state = pairingPlayReducer(state, {type: 'pick', point: 3});
  state = pairingPlayReducer(state, {type: 'cancel'});
  assert.equal(state.selected, null);
  assert.deepEqual(state.discovered, []);
  assert.throws(() => pairingPlayReducer(state, {type: 'recall', index: 0}), /not been discovered/);
});

test('the double swap fixes all pairings, unlike a single swap or three-cycle', () => {
  assert.deepEqual(matchings.map((_, i) => actOnMatching(i, doubleSwap).target), [0, 1, 2]);
  assert.deepEqual(matchings.map((_, i) => actOnMatching(i, [2, 1, 3, 4]).target), [0, 2, 1]);
  assert.ok(matchings.every((_, i) => actOnMatching(i, [2, 3, 1, 4]).target !== i));
});

test('the interval vertices merge one pair at a time, not the endpoint', () => {
  assert.deepEqual(intervalVertices(1), [
    [[1, 3], [2], [4]],
    [[1], [3], [2, 4]],
  ]);
  assert.throws(() => intervalVertices(3), /Unknown/);
});

test('point relabeling and block-slot swapping act differently on the projections', () => {
  assert.deepEqual(projectedCopies(1, identity, false, 'symmetric').numerators, [1, 1]);
  assert.deepEqual(projectedCopies(1, doubleSwap, false, 'symmetric').numerators, [-1, -1]);
  assert.deepEqual(projectedCopies(1, doubleSwap, false, 'antisymmetric').numerators, [1, -1]);
  assert.deepEqual(projectedCopies(1, identity, true, 'symmetric').numerators, [1, 1]);
  assert.deepEqual(projectedCopies(1, identity, true, 'antisymmetric').numerators, [-1, 1]);
  assert.deepEqual(projectedCopies(1, doubleSwap, true, 'antisymmetric').numerators, [-1, 1]);
  assert.equal(projectedCopies(0, doubleSwap, false, 'symmetric').denominator, 2);
  assert.deepEqual(projectedCopies(0, doubleSwap, false, 'symmetric').numerators, [1, 1]);
  assert.throws(() => projectedCopies(1, identity, false, 'unknown'), /Unknown/);
});

test('block-type tiles contain each underlying point exactly once', () => {
  assert.deepEqual(blocksOfProfile([3, 2, 1]), [[1, 2, 3], [4, 5], [6]]);
  assert.deepEqual(blocksOfProfile([2, 2, 1, 1, 1]).flat(), [1, 2, 3, 4, 5, 6, 7]);
  assert.throws(() => blocksOfProfile([2, 0]), /positive/);
});
