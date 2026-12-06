import test from 'node:test';
import assert from 'node:assert/strict';
import {initialMaze, mazeLevels, mazeMove, mazeSnapshot, gateDestination, mazeHint, solveMaze} from '../src/components/PartitionWorlds/maze.mjs';
import {initialWorlds, restoreWorlds, saveLevel, solved, undo} from '../src/components/PartitionWorlds/model.mjs';

function play(level, actions) {
  return actions.reduce((progress, action) => {
    const result = mazeMove(level, progress, action);
    assert.equal(result.error, undefined);
    return result.state;
  }, initialMaze());
}

test('all five mazes need their gates and have the advertised minimum route', () => {
  for (const level of mazeLevels) {
    const solution = solveMaze(level);
    assert.equal(solution.length, level.minimum);
    assert.equal(solveMaze(level, level.start, []), null);
    assert.equal(solved(level, play(level, solution)), true);
    for (const gate of level.gates) {
      assert.equal(solveMaze(level, level.start, level.gates.filter((g) => g !== gate).map((g) => g.id)), null);
    }
  }
});

test('walls, distant nodes and fixed-point switches reject moves without charging', () => {
  const level = mazeLevels[0], progress = initialMaze();
  assert.match(mazeMove(level, progress, {type: 'walk', to: '0:13|2'}).error, /wall/);
  assert.match(mazeMove(level, progress, {type: 'walk', to: level.finish}).error, /one edge/);
  assert.match(mazeMove(level, progress, {type: 'gate', id: 'swap-2-3'}).error, /fixes/);
  assert.match(mazeMove(level, progress, {type: 'gate', id: 'unknown'}).error, /not available/);
  assert.deepEqual(progress, initialMaze());
});

test('budget exhaustion is recoverable, and clears survive undo and replay', () => {
  const level = mazeLevels[4];
  const walk = {type: 'walk', to: '0:12|3|4'};
  const back = {type: 'walk', to: level.start};
  const spent = play(level, [walk, back, walk, back]);
  assert.match(mazeMove(level, spent, walk).error, /Out of moves/);
  assert.match(mazeHint(level, mazeSnapshot(level, spent)), /Undo/);
  assert.equal(mazeSnapshot(level, undo(level, spent)).moves, 3);
  const complete = play(level, solveMaze(level));
  assert.match(mazeMove(level, complete, back).error, /escaped/);
  let game = saveLevel(initialWorlds(), level, complete);
  game = saveLevel(game, level, initialMaze());
  assert.ok(game.completed.includes(level.id));
  assert.deepEqual(restoreWorlds(JSON.stringify(game)), game);
});

test('symbol and block actions commute in every ordered location', () => {
  const level = mazeLevels[4], [symbols, blocks] = level.gates;
  for (const location of level.locations) {
    assert.equal(gateDestination(level, gateDestination(level, location, symbols), blocks),
      gateDestination(level, gateDestination(level, location, blocks), symbols));
  }
  const start = play(level, [{type: 'walk', to: '0:12|3|4'}]);
  const first = mazeMove(level, start, {type: 'gate', id: symbols.id}).state;
  assert.equal(mazeSnapshot(level, first).position, '1:1|2|34');
  const second = mazeMove(level, first, {type: 'gate', id: blocks.id}).state;
  assert.equal(mazeSnapshot(level, second).position, '0:1|2|34');
});

test('schema-three migration preserves all older histories and earned clears', () => {
  const old = initialWorlds();
  old.version = 3;
  for (const level of mazeLevels) delete old.levels[level.id];
  old.levels['first-pieces'].moves = [{slot: '123', key: '123'}];
  old.levels['long-orbit'].actions = [{type: 'catch', key: '12|3|4'}];
  old.completed = ['first-pieces'];
  const next = restoreWorlds(JSON.stringify(old));
  assert.equal(next.version, 4);
  for (const [id, progress] of Object.entries(old.levels)) assert.deepEqual(next.levels[id], progress);
  assert.deepEqual(next.completed, old.completed);
  for (const level of mazeLevels) assert.deepEqual(next.levels[level.id], initialMaze());
  old.completed.push('first-breach');
  assert.throws(() => restoreWorlds(JSON.stringify(old)), /does not match/);
});

test('invalid or over-budget saved histories are rejected', () => {
  const saved = initialWorlds(), level = mazeLevels[0];
  saved.levels[level.id].actions.push({type: 'walk', to: '0:13|2'});
  assert.throws(() => restoreWorlds(JSON.stringify(saved)), /wall/);
  const limited = mazeLevels[4], walk = {type: 'walk', to: '0:12|3|4'}, back = {type: 'walk', to: limited.start};
  const fresh = initialWorlds();
  fresh.levels[limited.id].actions = [walk, back, walk, back, walk];
  assert.throws(() => restoreWorlds(JSON.stringify(fresh)), /Out of moves/);
});
