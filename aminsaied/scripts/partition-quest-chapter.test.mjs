import assert from 'node:assert/strict';
import test from 'node:test';
import {
  actOnLift, challengeSolved, cycleImage, IDENTITY, initialChallenge, INTERIOR,
  INTERIOR_EDGES, INTERIOR_LINKS, orderedImage, PAIR, reduceChallenge, relabel,
  squarePaths, validChallenge,
} from '../src/components/PartitionQuest/chapter.mjs';
import {
  edges, fivePartitions, getPartition, isSingleMerge, keyOf, partitions,
} from '../src/components/PartitionQuest/lattice.mjs';
import {
  enterLevel, initialGame, isSolved, levelUnlocked, playChallenge, restoreGame,
} from '../src/components/PartitionQuest/model.mjs';
import {actOnMatching} from '../src/components/WhitneyLab/model.mjs';

const apply = (level, state, action) => reduceChallenge(level, state, action).state;
const swap = (level, state, first, second) => apply(level, state, {type: 'letters', first, second});
const permutationsOf = (points) => points.length === 0 ? [[]] : points.flatMap((point) =>
  permutationsOf(points.filter((other) => other !== point)).map((tail) => [point, ...tail]));

function collectInterval() {
  let state = initialChallenge(4);
  const routes = [
    [['1', '2'], ['12', '3']],
    [['1', '3'], ['4', '5']],
    [['2', '3'], ['4', '5']],
    [['4', '5'], ['1', '2']],
  ];
  for (const route of routes) {
    state = apply(4, state, {type: 'restart-route'});
    for (const [first, second] of route) {
      const groups = getPartition(state.path.at(-1)).map((block) => block.join(''));
      state = apply(4, state, {type: 'merge', first: groups.indexOf(first), second: groups.indexOf(second)});
    }
  }
  return state;
}

test('the five-letter interval has eight interior rooms and nine inner links', () => {
  assert.equal(fivePartitions.length, 52);
  assert.equal(INTERIOR.length, 8);
  assert.equal(INTERIOR_LINKS.length, 9);
  assert.deepEqual([4, 3].map((n) => INTERIOR.filter((key) => getPartition(key).length === n).length), [4, 4]);
  assert.equal(new Set(INTERIOR).size, 8);
  assert.equal(new Set(INTERIOR_LINKS).size, 9);
});

test('discovery and wiring require the actual rooms and cover edges', () => {
  let state = initialChallenge(4);
  state = apply(4, state, {type: 'merge', first: 0, second: 3});
  assert.deepEqual(state.rooms, []);
  state = apply(4, state, {type: 'undo'});
  assert.equal(state.path.length, 1);
  state = collectInterval();
  assert.equal(state.rooms.length, 8);
  assert.equal(challengeSolved(4, state), false);
  const invalid = reduceChallenge(4, state, {type: 'link', first: '12|3|4|5', second: '13|2|4|5'});
  assert.equal(invalid.state, state);
  assert.equal(invalid.feedback.kind, 'notice');
  for (const [first, second] of INTERIOR_EDGES) state = apply(4, state, {type: 'link', first, second});
  assert.ok(challengeSolved(4, state));
  assert.ok(validChallenge(4, state));
  state = apply(4, state, {type: 'open'});
  assert.ok(state.open);
  assert.equal(state.rooms.length, 8);
  assert.equal(state.links.length, 9);
});

test('every relabeling permutes all rooms and preserves every cover edge', () => {
  for (const permutation of permutationsOf(IDENTITY)) {
    assert.equal(new Set(partitions.map((p) => relabel(keyOf(p), permutation))).size, 15);
    for (const [from, to] of edges) {
      assert.ok(isSingleMerge(relabel(from, permutation), relabel(to, permutation)));
    }
  }
});

test('route transport and stabilizer tasks reject identity and require both goals', () => {
  let state = initialChallenge(5);
  assert.equal(apply(5, state, {type: 'check'}), state);
  for (const [a, b] of [[1, 2], [1, 4], [1, 3]]) state = swap(5, state, a, b);
  state = apply(5, state, {type: 'check'});
  assert.equal(state.stage, 1);
  assert.deepEqual(state.history[0].permutation, IDENTITY);
  assert.equal(apply(5, state, {type: 'check'}), state);
  state = swap(5, state, 1, 2);
  state = swap(5, state, 3, 4);
  state = apply(5, state, {type: 'check'});
  assert.ok(challengeSolved(5, state));
  assert.ok(validChallenge(5, state));
});

test('slot reordering does not change the letter action or underlying partition', () => {
  let state = swap(6, initialChallenge(6), 2, 3);
  assert.equal(apply(6, state, {type: 'check'}), state);
  const before = state.history.at(-1);
  state = apply(6, state, {type: 'slots'});
  const after = state.history.at(-1);
  assert.deepEqual(after.permutation, before.permutation);
  assert.equal(keyOf(orderedImage(before)), keyOf(orderedImage(after)));
  assert.deepEqual(orderedImage(after), [[3, 4], [1, 2]]);
  state = apply(6, state, {type: 'check'});
  assert.ok(challengeSolved(6, state));
  assert.ok(validChallenge(6, state));
});

test('point and slot actions commute, while the two chosen point swaps do not', () => {
  const mixed = squarePaths(0);
  assert.deepEqual(mixed[0], mixed[1]);
  const pointOnly = squarePaths(1);
  assert.notDeepEqual(orderedImage(pointOnly[0]), orderedImage(pointOnly[1]));
  for (const permutation of permutationsOf(IDENTITY)) {
    const lift = {permutation, swapped: false};
    assert.deepEqual(actOnLift(actOnLift(lift, [1, 2]), 'slots'),
      actOnLift(actOnLift(lift, 'slots'), [1, 2]));
  }
  let state = initialChallenge(7);
  for (const prediction of ['same', 'different']) {
    state = apply(7, state, {type: 'predict', value: prediction});
    state = apply(7, state, {type: 'step'});
    state = apply(7, state, {type: 'step'});
    state = apply(7, state, {type: 'check'});
  }
  assert.ok(challengeSolved(7, state));
  assert.ok(validChallenge(7, state));
});

test('cycle transport agrees with the existing signed matching action for all 24 permutations', () => {
  for (const permutation of permutationsOf(IDENTITY)) {
    const expected = actOnMatching(1, permutation);
    const image = cycleImage({permutation, swapped: false});
    assert.equal(image.sign, expected.sign);
    assert.equal(image.symmetric, expected.sign);
    assert.equal(image.antisymmetric, 1);
    const swapped = cycleImage({permutation, swapped: true});
    assert.deepEqual(swapped.transported, image.transported);
    assert.equal(swapped.symmetric, image.symmetric);
    assert.equal(swapped.antisymmetric, -image.antisymmetric);
  }
});

test('homology puzzles distinguish zero signal, hidden flip, and block-sector signs', () => {
  let state = initialChallenge(8);
  assert.equal(apply(8, state, {type: 'check'}), state);
  state = apply(8, state, {type: 'weight', index: 0, value: -1});
  state = apply(8, state, {type: 'weight', index: 1, value: 1});
  state = apply(8, state, {type: 'check'});
  assert.equal(state.task, 1);
  state = swap(8, state, 1, 2);
  state = swap(8, state, 3, 4);
  assert.equal(cycleImage(state.history.at(-1)).pair, PAIR);
  assert.equal(cycleImage(state.history.at(-1)).sign, -1);
  state = apply(8, state, {type: 'check'});
  assert.equal(state.task, 2);
  for (const [index, value] of [[0, 1], [1, -1]]) state = apply(8, state, {type: 'sector-predict', index, value});
  assert.equal(apply(8, state, {type: 'check'}), state);
  state = apply(8, state, {type: 'slots'});
  state = apply(8, state, {type: 'check'});
  assert.ok(challengeSolved(8, state));
  assert.ok(validChallenge(8, state));
});

test('chapter entry preserves tutorial progress and completed levels survive replay', () => {
  let game = enterLevel(initialGame(), 4);
  assert.equal(game.completed, 0);
  assert.equal(levelUnlocked(game, 5), false);
  game = {...game, challenge: collectInterval()};
  for (const [first, second] of INTERIOR_EDGES) game = playChallenge(game, {type: 'link', first, second}).game;
  assert.ok(isSolved(game));
  assert.deepEqual(game.advancedDone, [4]);
  assert.equal(game.completed, 0);
  assert.equal(levelUnlocked(game, 5), true);
  assert.deepEqual(restoreGame(JSON.stringify(game)), game);
  const replay = enterLevel(game, 4);
  assert.deepEqual(replay.advancedDone, [4]);
  assert.equal(isSolved(replay), false);
  assert.deepEqual(restoreGame(JSON.stringify(replay)), replay);
});

test('original saves migrate without losing routes, and malformed new saves are rejected', () => {
  const {advancedDone, challenge, ...legacy} = initialGame();
  assert.deepEqual(restoreGame(JSON.stringify({...legacy, version: 1})), initialGame());
  const game = enterLevel(initialGame(), 4);
  assert.throws(() => restoreGame(JSON.stringify({...game, advancedDone: [5]})), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...game, challenge: {...challenge, links: ['bad']}})), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...legacy, version: 1, level: 4})), /Saved progress/);
  assert.equal(validChallenge(5, {stage: 2, history: [{permutation: IDENTITY, swapped: false}]}), false);
  assert.equal(validChallenge(6, {stage: 1, history: [{permutation: IDENTITY, swapped: false}]}), false);
  assert.equal(validChallenge(8, {...initialChallenge(8), task: 3}), false);
});
