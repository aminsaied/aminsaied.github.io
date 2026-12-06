import assert from 'node:assert/strict';
import test from 'node:test';
import {isSingleMerge} from '../src/components/PartitionQuest/lattice.mjs';
import {
  initialLevel, initialWorlds, levelById, levels, moveAlong, placedTiles, placeTile,
  restoreWorlds, saveLevel, score, solved, splitGroup, tileFits, undo,
} from '../src/components/PartitionWorlds/model.mjs';

test('the four levels start independently, with five loose pieces per tile puzzle', () => {
  const game = initialWorlds();
  assert.equal(levels.filter((level) => level.world === 0).length, 4);
  assert.deepEqual(game.completed, []);
  assert.equal(Object.keys(placedTiles(levels[0], game.levels[levels[0].id])).length, 0);
  assert.equal(Object.keys(placedTiles(levels[1], game.levels[levels[1].id])).length, 10);
  assert.deepEqual(restoreWorlds(JSON.stringify(game)), game);
});

test('three-point middle nodes are interchangeable, not arbitrarily graded by horizontal position', () => {
  const level = levels[0];
  let state = initialLevel(level);
  const placements = [['1|23', '13|2'], ['13|2', '12|3'], ['12|3', '1|23'],
    ['123', '123'], ['1|2|3', '1|2|3']];
  for (const [slot, key] of placements) {
    const result = placeTile(level, state, slot, key);
    assert.equal(result.error, undefined);
    state = result.state;
  }
  assert.equal(solved(level, state), true);
  assert.equal(solved(level, undo(level, state)), false);
  assert.ok(placeTile(level, state, '1|23', '13|2').error);
});

test('four-point repairs respect all fixed connections and reject wrong or duplicate pieces', () => {
  const level = levels[1];
  let state = initialLevel(level);
  for (const slot of level.pieces) {
    assert.deepEqual(level.pieces.filter((key) => tileFits(level, state, slot, key)), [slot]);
    state = placeTile(level, state, slot, slot).state;
  }
  assert.equal(solved(level, state), true);
  assert.ok(placeTile(level, initialLevel(level), '12|34', '123|4').error);
  assert.ok(placeTile(level, initialLevel(level), '1|2|3|4', '12|34').error);
  assert.ok(placeTile(level, initialLevel(level), undefined, undefined).error);
});

test('merging routes only take covers, score actual checkpoints, and cannot farm undo', () => {
  const level = levelById('star-trail');
  let state = initialLevel(level);
  assert.ok(moveAlong(level, state, '1234').error);
  assert.ok(moveAlong(level, state, 'unknown').error);
  for (const next of ['12|3|4', '12|34', '1234']) state = moveAlong(level, state, next).state;
  assert.equal(score(level, state), 3);
  assert.equal(solved(level, state), true);
  const previous = undo(level, undo(level, state));
  assert.equal(score(level, previous), 1);
  assert.equal(score(level, moveAlong(level, previous, '12|34').state), 3);
  assert.ok(moveAlong(level, state, '1|2|3|4').error);
});

test('splits support arbitrary subsets, not just contiguous breaks in the printed string', () => {
  assert.equal(splitGroup('1234', [1, 3]), '13|24');
  assert.equal(splitGroup('13|24', [2]), '13|2|4');
  assert.equal(isSingleMerge(splitGroup('1234', [1, 3]), '1234'), true);
  for (const points of [[], [1, 2, 3, 4], [1, 1], [5], [1, 2]]) {
    assert.throws(() => splitGroup('13|24', points));
  }
  const level = levelById('break-trail');
  let state = initialLevel(level);
  for (const next of ['13|24', '13|2|4', '1|2|3|4']) state = moveAlong(level, state, next).state;
  assert.equal(score(level, state), 3);
  assert.equal(solved(level, state), true);
  let wrongScore = initialLevel(level);
  for (const next of ['13|24', '1|24|3', '1|2|3|4']) wrongScore = moveAlong(level, wrongScore, next).state;
  assert.equal(score(level, wrongScore), 4);
  assert.equal(solved(level, wrongScore), false);
});

test('earned clears survive replay while invalid saved histories are rejected', () => {
  const level = levels[1];
  let state = initialLevel(level);
  for (const key of level.pieces) state = placeTile(level, state, key, key).state;
  let game = saveLevel(initialWorlds(), level, state);
  game = saveLevel(game, level, initialLevel(level));
  assert.deepEqual(restoreWorlds(JSON.stringify(game)), game);
  assert.deepEqual(game.completed, [level.id]);
  game.levels['star-trail'].path = ['1|2|3|4', '1234'];
  assert.throws(() => restoreWorlds(JSON.stringify(game)), /Invalid saved move/);
  assert.throws(() => restoreWorlds('null'), /does not match/);
  assert.throws(() => restoreWorlds('{"version":2}'), /does not match/);
  const repeated = initialWorlds();
  repeated.levels['first-pieces'].moves = [{slot: '123', key: '123'}, {slot: '123', key: '123'}];
  assert.throws(() => restoreWorlds(JSON.stringify(repeated)), /Invalid saved move/);
});
