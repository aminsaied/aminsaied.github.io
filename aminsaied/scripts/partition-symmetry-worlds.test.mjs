import test from 'node:test';
import assert from 'node:assert/strict';
import {initialLevel, initialWorlds, levelById, levels, restoreWorlds, saveLevel, solved, undo} from '../src/components/PartitionWorlds/model.mjs';
import {
  ENDPOINTS, SIGNAL_VERTICES, extraMove, extraSnapshot, gateCargo, ghostSignal, moveFeedback, orbitOf, signalFeedback,
} from '../src/components/PartitionWorlds/symmetry.mjs';
import {boards} from '../src/components/PartitionBuilder/model.mjs';

function run(id, actions) {
  const level = levelById(id);
  let state = initialLevel(level);
  for (const action of actions) {
    const next = extraMove(level, state, action);
    assert.equal(next.error, undefined);
    state = next.state;
  }
  return {level, state};
}
const point = (first, second) => ({type: 'points', first, second});
const charge = (index, value) => ({type: 'charge', index, value});

test('orbits require a complete checked selection, not automatically accepted guesses', () => {
  for (const id of ['orbit-hunt', 'long-orbit']) {
    const level = levelById(id);
    const orbit = orbitOf(level.seed, level.gate);
    assert.equal(orbit.length, id === 'orbit-hunt' ? 3 : 4);
    const selected = orbit.map((key) => ({type: 'catch', key}));
    assert.equal(solved(level, run(id, selected).state), false);
    const caught = run(id, [...selected, {type: 'check-orbit'}]);
    assert.equal(solved(level, caught.state), true);
    assert.equal(solved(level, undo(level, caught.state)), false);
    const all = run(id, [...boards[4].keys.map((key) => ({type: 'catch', key})), {type: 'check-orbit'}]);
    assert.equal(solved(level, all.state), false);
    assert.equal(extraSnapshot(level, all.state).caught.length, 15);
    assert.ok(extraMove(level, initialLevel(level), {type: 'catch', key: '99'}).error);
    const revised = extraMove(level, caught.state, {type: 'catch', key: orbit[0]});
    assert.equal(solved(level, revised.state), false);
    const cycled = run(id, orbit.map(() => ({type: 'run'})));
    assert.deepEqual(extraSnapshot(level, cycled.state).permutation, [1, 2, 3, 4]);
  }
});

test('route stabilizer changes the intermediate chain while fixing the pair partition', () => {
  const {level, state} = run('route-transporter', [point(1, 3), point(2, 4)]);
  assert.equal(solved(level, state), true);
  assert.equal(solved(level, undo(level, state)), false);
});

test('dock motion preserves unordered support and combined delivery uses both controls', () => {
  const delivery = run('cargo-shuffle', [{type: 'docks', first: 1, second: 2}, {type: 'docks', first: 0, second: 1}]);
  assert.equal(solved(delivery.level, delivery.state), true);
  assert.ok(extraMove(delivery.level, initialLevel(delivery.level), point(1, 2)).error);
  const combined = run('double-delivery', [point(2, 3), {type: 'docks', first: 0, second: 1}]);
  assert.equal(solved(combined.level, combined.state), true);
  assert.deepEqual(gateCargo([[1, 2], [3, 4]], ['points', 'docks']),
    gateCargo([[1, 2], [3, 4]], ['docks', 'points']));
});

test('gate puzzle requires opposite orders, not merely two equal outputs', () => {
  const actions = (secondLane) => [
    ...['points', 'docks'].map((operation) => ({type: 'gate', lane: 0, operation})),
    ...secondLane.map((operation) => ({type: 'gate', lane: 1, operation})),
  ];
  const right = run('commuting-gates', actions(['docks', 'points']));
  const wrong = run('commuting-gates', actions(['points', 'docks']));
  assert.equal(solved(right.level, right.state), true);
  assert.equal(solved(wrong.level, wrong.state), false);
  assert.ok(extraMove(right.level, right.state, {type: 'gate', lane: 0, operation: 'points'}).error);
});

test('the open interval has two isolated vertices and its zero signal does not win', () => {
  assert.deepEqual(SIGNAL_VERTICES, ['12|3|4', '1|2|34']);
  const actions = ENDPOINTS.map((key) => ({type: 'remove', key}));
  const open = run('open-echo', actions);
  assert.equal(solved(open.level, open.state), false);
  const balanced = run('open-echo', [...actions, charge(0, 1), charge(1, -1)]);
  assert.equal(solved(balanced.level, balanced.state), true);
  assert.ok(extraMove(open.level, initialLevel(open.level), charge(0, 1)).error);
  assert.ok(extraMove(open.level, open.state, {type: 'remove', key: SIGNAL_VERTICES[0]}).error);
  assert.deepEqual(ghostSignal([3, 4, 1, 2]), {pair: '12|34', vertices: SIGNAL_VERTICES, charges: [-1, 1]});
  const ghost = run('ghost-switch', [point(1, 3), point(2, 4)]);
  assert.equal(solved(ghost.level, ghost.state), true);
});

test('copy swap fixes sums and negates differences but never accepts the zero vector', () => {
  const empty = run('twin-echoes', [{type: 'swap-copies'}]);
  assert.deepEqual(extraSnapshot(empty.level, empty.state).seals, []);
  const result = run('twin-echoes', [charge(0, 1), charge(1, 1), {type: 'swap-copies'},
    {type: 'next-signal'}, charge(0, 1), charge(1, -1), {type: 'swap-copies'}]);
  assert.equal(solved(result.level, result.state), true);
  assert.deepEqual(extraSnapshot(result.level, result.state).after, [-1, 1]);
  assert.deepEqual(extraSnapshot(result.level, result.state).charges, [-1, 1]);
  assert.deepEqual(extraSnapshot(result.level, undo(result.level, result.state)).charges, [1, -1]);
});

test('version-one saves migrate without changing Piecework histories or earned clears', () => {
  const old = {version: 1, completed: ['first-pieces'],
    levels: Object.fromEntries(levels.filter((level) => level.world === 0).map((level) => [level.id, initialLevel(level)]))};
  old.levels['first-pieces'].moves.push({slot: '123', key: '123'});
  const next = restoreWorlds(JSON.stringify(old));
  assert.equal(next.version, 4);
  for (const [key, state] of Object.entries(old.levels)) assert.deepEqual(next.levels[key], state);
  assert.deepEqual(next.completed, old.completed);
  assert.equal(Object.keys(next.levels).length, 18);
  const result = run('ghost-switch', [point(1, 3), point(2, 4)]);
  const game = saveLevel(initialWorlds(), result.level, result.state);
  assert.deepEqual(restoreWorlds(JSON.stringify(game)), game);
  game.levels['ghost-switch'].actions.push(point(1, 5));
  assert.throws(() => restoreWorlds(JSON.stringify(game)), /different points/);
});

test('version-two completed orbits keep their solved state and partial selections stay partial', () => {
  const old = {...initialWorlds(), version: 2, completed: ['orbit-hunt']};
  const first = levelById('orbit-hunt');
  old.levels[first.id] = run(first.id, orbitOf(first.seed, first.gate).map((key) => ({type: 'catch', key}))).state;
  old.levels['long-orbit'] = {actions: [{type: 'catch', key: '12|3|4'}]};
  const next = restoreWorlds(JSON.stringify(old));
  assert.equal(next.version, 4);
  assert.equal(solved(first, next.levels[first.id]), true);
  assert.deepEqual(next.levels[first.id].actions.slice(0, -1), old.levels[first.id].actions);
  assert.deepEqual(next.levels['long-orbit'], old.levels['long-orbit']);
  assert.deepEqual(next.completed, old.completed);
  assert.deepEqual(restoreWorlds(JSON.stringify(next)), next);
});

test('feedback explains unchanged moves and failed signals without giving away coefficients', () => {
  const level = levelById('ghost-switch');
  const start = initialLevel(level);
  const next = extraMove(level, start, point(1, 2)).state;
  assert.match(moveFeedback(level, extraSnapshot(level, start), extraSnapshot(level, next), point(1, 2)), /stayed put/);
  const twin = run('twin-echoes', [charge(0, 1), {type: 'swap-copies'}]);
  const feedback = signalFeedback(extraSnapshot(twin.level, twin.state));
  assert.match(feedback, /did not stay fixed/);
  assert.doesNotMatch(feedback, /equal|opposite/);
});
