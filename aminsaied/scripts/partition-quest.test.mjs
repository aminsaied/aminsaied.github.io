import assert from 'node:assert/strict';
import test from 'node:test';
import {
  chainChoices, chooseCheckpoint, edges, enterLevel, FINISH, getPartition, hintFor,
  initialGame, isSingleMerge, isSolved, keyOf, merge, missionFeedback, move,
  partitions, refines, restoreGame, START, TARGET, undo,
} from '../src/components/PartitionQuest/model.mjs';

function twoRoutes() {
  let game = move(initialGame(), 0, 2);
  game = move(game, 1, 2);
  game = enterLevel(game, 2);
  game = move(game, 1, 3);
  return move(game, 0, 2);
}

test('the exact four-point lattice has 15 groupings and 31 single-merge edges', () => {
  assert.equal(partitions.length, 15);
  assert.equal(new Set(partitions.map(keyOf)).size, 15);
  assert.deepEqual([4, 3, 2, 1].map((n) => partitions.filter((p) => p.length === n).length), [1, 6, 7, 1]);
  assert.equal(edges.length, 31);
  for (const [from, to] of edges) {
    assert.ok(isSingleMerge(from, to));
    assert.equal(getPartition(from).length - getPartition(to).length, 1);
  }
});

test('group order and point order do not change a partition', () => {
  assert.equal(keyOf([[4, 2], [3, 1]]), TARGET);
  assert.equal(keyOf([[4], [2], [1], [3]]), START);
  assert.throws(() => keyOf([[1, 1], [2], [3, 4]]), /exactly once/);
  assert.throws(() => keyOf([[1], [2], [3], []]), /exactly once/);
});

test('merges preserve whole groups and undo restores the exact earlier state', () => {
  const first = move(initialGame(), 0, 2);
  assert.equal(first.path.at(-1), '13|2|4');
  assert.deepEqual(undo(first).path, [START]);
  assert.ok(undo(first).discovered.includes('13|2|4'));
  assert.equal(merge('13|2|4', 1, 2), TARGET);
  assert.throws(() => merge(START, 0, 0), /different/);
  assert.throws(() => merge(START, 0, 7), /different/);
});

test('a wrong merge is reversible and does not award completion', () => {
  const wrong = move(initialGame(), 0, 1);
  assert.equal(wrong.completed, 0);
  assert.equal(isSolved(wrong), false);
  assert.equal(missionFeedback(wrong).kind, 'notice');
  assert.match(hintFor(wrong), /Undo/);
  assert.ok(refines(undo(wrong).path.at(-1), TARGET));
});

test('levels unlock only after the actual goal, not merely after reaching any two groups', () => {
  assert.throws(() => enterLevel(initialGame(), 2), /preceding/);
  let wrong = move(initialGame(), 0, 1);
  wrong = move(wrong, 1, 2);
  assert.equal(wrong.path.at(-1), '12|34');
  assert.equal(wrong.completed, 0);
  let win = move(initialGame(), 0, 2);
  win = move(win, 1, 2);
  assert.equal(win.completed, 1);
  assert.ok(isSolved(win));
  assert.deepEqual(win.firstRoute, [START, '13|2|4', TARGET]);
});

test('repeating the first route cannot finish level two', () => {
  let game = twoRoutes();
  game = {...game, completed: 1, secondRoute: null};
  game = enterLevel(game, 2);
  game = move(game, 0, 2);
  game = move(game, 1, 2);
  assert.equal(isSolved(game), false);
  assert.equal(game.completed, 1);
  assert.match(missionFeedback(game).title, /original route/);
});

test('two distinct routes meet at one canonical destination', () => {
  const game = twoRoutes();
  assert.equal(game.completed, 2);
  assert.ok(isSolved(game));
  assert.deepEqual(game.firstRoute, [START, '13|2|4', TARGET]);
  assert.deepEqual(game.secondRoute, [START, '1|24|3', TARGET]);
  assert.equal(game.discovered.filter((key) => key === TARGET).length, 1);
  assert.equal(game.revealMap, true);
});

test('the first route can start with either pair and the second mission adapts', () => {
  let game = move(initialGame(), 1, 3);
  game = move(game, 0, 2);
  assert.deepEqual(game.firstRoute, [START, '1|24|3', TARGET]);
  game = enterLevel(game, 2);
  assert.match(hintFor(game), /start with 1 and 3/);
  game = move(game, 0, 2);
  game = move(game, 1, 2);
  assert.equal(game.completed, 2);
  assert.deepEqual(game.secondRoute, [START, '13|2|4', TARGET]);
});

test('the chain puzzle distinguishes an incomparable checkpoint from a skipped one', () => {
  let game = enterLevel(twoRoutes(), 3);
  assert.equal(chainChoices(game).length, 5);
  const skip = chooseCheckpoint(game, TARGET);
  assert.equal(skip.game, game);
  assert.match(skip.feedback.title, /skips/);
  game = chooseCheckpoint(game, '13|2|4').game;
  const otherBranch = chooseCheckpoint(game, '1|24|3');
  assert.equal(otherBranch.game, game);
  assert.match(otherBranch.feedback.title, /different branches/);
  game = chooseCheckpoint(game, TARGET).game;
  game = chooseCheckpoint(game, FINISH).game;
  assert.deepEqual(game.chain, [START, '13|2|4', TARGET, FINISH]);
  assert.ok(isSolved(game));
  assert.equal(game.completed, 3);
  assert.equal(isSolved(undo(game)), false);
  assert.equal(undo(game).completed, 3);
});

test('either discovered branch works in the chain puzzle', () => {
  let game = enterLevel(twoRoutes(), 3);
  for (const key of ['1|24|3', TARGET, FINISH]) game = chooseCheckpoint(game, key).game;
  assert.ok(isSolved(game));
});

test('saved progress round-trips and rejects missing or inconsistent routes', () => {
  for (const game of [initialGame(), twoRoutes(), enterLevel(twoRoutes(), 3)]) {
    assert.deepEqual(restoreGame(JSON.stringify(game)), game);
  }
  assert.throws(() => restoreGame('not JSON'), SyntaxError);
  assert.throws(() => restoreGame('null'), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...initialGame(), level: 3})), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...twoRoutes(), secondRoute: [START, '13|2|4', TARGET]})), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...initialGame(), path: [START, FINISH]})), /Saved progress/);
  assert.throws(() => restoreGame(JSON.stringify({...twoRoutes(), discovered: [START]})), /Saved progress/);
});

test('replay and undo retain earned progress and the original pair of routes', () => {
  let game = enterLevel(twoRoutes(), 3);
  for (const key of ['13|2|4', TARGET, FINISH]) game = chooseCheckpoint(game, key).game;
  assert.deepEqual(restoreGame(JSON.stringify(game)), game);
  const replay = enterLevel(game, 1);
  assert.deepEqual(replay.path, [START]);
  assert.equal(replay.completed, 3);
  assert.deepEqual(replay.firstRoute, game.firstRoute);
  assert.deepEqual(replay.secondRoute, game.secondRoute);
  assert.deepEqual(restoreGame(JSON.stringify(replay)), replay);
  assert.deepEqual(undo(replay), replay);
});
