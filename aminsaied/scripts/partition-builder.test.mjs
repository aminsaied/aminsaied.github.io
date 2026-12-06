import assert from 'node:assert/strict';
import test from 'node:test';
import {boards, initialBuilder, neighborsOf, parseEntry, randomMissing, restoreBuilder, startingPartitions} from '../src/components/PartitionBuilder/model.mjs';
import {keyOf, threePartitions} from '../src/components/PartitionQuest/lattice.mjs';
import {placeLabels} from '../src/components/PartitionBuilder/labels.mjs';

test('the three-point board contains all five partitions and six covers', () => {
  assert.equal(boards[3].keys.length, 5);
  assert.equal(boards[3].edges.length, 6);
  assert.deepEqual(new Set(boards[3].keys), new Set(['1|2|3', '1|23', '12|3', '13|2', '123']));
  assert.deepEqual([3, 2, 1].map((n) => threePartitions.filter((p) => p.length === n).length), [1, 3, 1]);
  assert.equal(boards[4].keys.length, 15);
  assert.equal(boards[4].edges.length, 31);
  assert.equal(boards[5].keys.length, 52);
  assert.equal(boards[5].edges.length, 160);
  assert.deepEqual([5, 4, 3, 2, 1].map((n) => boards[5].partitions.filter((p) => p.length === n).length), [1, 10, 25, 15, 1]);
});

test('typing any partition on any board returns its canonical identity', () => {
  for (const degree of [3, 4, 5]) {
    for (const partition of boards[degree].partitions) {
      const backwards = [...partition].reverse().map((block) => [...block].reverse().join('')).join(' | ');
      assert.deepEqual(parseEntry(backwards, degree), {key: keyOf(partition)});
    }
  }
  assert.deepEqual(parseEntry(' 3 2 | 1 ', 3), {key: '1|23'});
  assert.deepEqual(parseEntry('43|21', 4), {key: '12|34'});
  assert.deepEqual(parseEntry('54|321', 5), {key: '123|45'});
});

test('invalid input gives actionable feedback without returning a partition', () => {
  for (const input of ['', ' ', '|123', '123|', '1||23', '11|23', '1|2', '1|234', '0|123', '1,2,3', '<123>', 'abc']) {
    const result = parseEntry(input, 3);
    assert.equal(typeof result.error, 'string', input);
    assert.equal(result.key, undefined, input);
  }
  assert.match(parseEntry('12', 3).error, /Missing 3/);
  assert.match(parseEntry('1123', 3).error, /1 appears more than once/);
  assert.match(parseEntry('12||3', 3).error, /extra/);
  assert.match(parseEntry('1234', 5).error, /Missing 5/);
  assert.match(parseEntry('123455', 5).error, /5 appears more than once/);
  assert.match(parseEntry('123456', 5).error, /numbers 1 to 5/);
  assert.throws(() => parseEntry('123456', 6), /five-point board/);
});

test('five-point gaps occupy different middle ranks and have only filled neighbors', () => {
  assert.deepEqual(startingPartitions(3), []);
  assert.deepEqual(startingPartitions(4), []);
  const first = startingPartitions(5, () => 0);
  const last = startingPartitions(5, () => 1 - Number.EPSILON);
  for (const selected of [first, last, ...[0.25, 0.5, 0.75].map((value) => startingPartitions(5, () => value))]) {
    assert.equal(selected.length, 49);
    assert.equal(new Set(selected).size, 49);
    assert.ok(selected.every((key) => boards[5].keys.includes(key)));
    const missing = boards[5].keys.filter((key) => !selected.includes(key));
    assert.equal(missing.length, 3);
    assert.deepEqual(missing.map((key) => key.split('|').length).sort(), [2, 3, 4]);
    for (const key of missing) {
      const {above, below} = neighborsOf(5, key);
      assert.ok(above.length && below.length);
      assert.ok([...above, ...below].every((neighbor) => selected.includes(neighbor)));
    }
  }
  assert.notDeepEqual(first, last);
});

test('clues are exactly the adjacent refinements and coarsenings, not the answer', () => {
  assert.deepEqual(neighborsOf(3, '12|3'), {above: ['1|2|3'], below: ['123']});
  const {above, below} = neighborsOf(5, '1234|5');
  assert.deepEqual(new Set(above), new Set([
    '123|4|5', '124|3|5', '12|34|5', '134|2|5', '13|24|5', '14|23|5', '1|234|5',
  ]));
  assert.deepEqual(below, ['12345']);
  assert.ok(![...above, ...below].includes('1234|5'));
  assert.throws(() => neighborsOf(3, '1234'), /Unknown partition/);
});

test('floating neighbor labels fit without overlap, including crowded phone layouts', () => {
  const anchors = [
    ...Array.from({length: 7}, (_, index) => ({
      key: `neighbor-${index}`, text: '123|4|5', x: 40 + index * 100, y: 210, side: 'above',
    })),
    {key: 'bottom', text: '12345', x: 410, y: 440, side: 'below'},
  ];
  for (const scale of [0.28, 0.45, 1]) {
    const labels = placeLabels(anchors, {width: 820, height: 480, scale, avoid: {x: 410, y: 360}});
    assert.ok(labels);
    assert.equal(labels.length, anchors.length);
    assert.deepEqual(new Set(labels.map((label) => label.key)), new Set(anchors.map((anchor) => anchor.key)));
    for (const label of labels) {
      assert.ok(label.x >= 0 && label.y >= 0);
      assert.ok(label.x + label.width <= 820 && label.y + label.height <= 480);
      assert.ok(label.fontSize * scale >= 11);
      assert.ok(!(label.x < 410 && label.x + label.width > 410 && label.y < 360 && label.y + label.height > 360));
    }
    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        const a = labels[i], b = labels[j];
        assert.ok(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y);
      }
    }
  }
  assert.deepEqual(placeLabels([], {width: 820, height: 480, scale: 1}), []);
  assert.equal(placeLabels(anchors, {width: 10, height: 10, scale: 1}), null);
});

test('the die picks only missing partitions and terminates on every completed board', () => {
  for (const degree of [3, 4, 5]) {
    const found = startingPartitions(degree, () => 0);
    while (found.length < boards[degree].keys.length) {
      const before = [...found];
      const next = randomMissing(degree, found, () => 0.6);
      assert.deepEqual(found, before);
      assert.ok(boards[degree].keys.includes(next));
      assert.ok(!found.includes(next));
      found.push(next);
    }
    assert.equal(new Set(found).size, boards[degree].keys.length);
    assert.equal(randomMissing(degree, found), null);
  }
});

test('legacy saves migrate without changing either existing board', () => {
  const legacy = {version: 1, degree: 4, found: {3: ['123'], 4: ['12|34']}};
  assert.deepEqual(restoreBuilder(JSON.stringify(legacy)), {
    version: 2, degree: 4, found: {...legacy.found, 5: null},
  });
  assert.deepEqual(initialBuilder().found, {3: [], 4: [], 5: null});
});

test('progress keeps all three boards and rejects invalid or duplicate discoveries', () => {
  const state = {...initialBuilder(), degree: 5, found: {3: [...boards[3].keys], 4: ['12|34'], 5: startingPartitions(5, () => 0)}};
  assert.deepEqual(restoreBuilder(JSON.stringify(state)), state);
  assert.deepEqual(restoreBuilder(JSON.stringify(initialBuilder())), initialBuilder());
  for (const invalid of [
    null,
    {...state, version: 3},
    {...state, degree: 6},
    {...state, found: {...state.found, 3: ['1234']}},
    {...state, found: {...state.found, 3: ['123', '123']}},
    {...state, found: {...state.found, 3: null}},
    {...state, found: {...state.found, 5: null}},
    {...state, found: {3: [], 4: []}},
    {...state, found: {...state.found, 5: ['12|34']}},
    {...state, found: {...state.found, 5: ['12345', '12345']}},
  ]) {
    assert.throws(() => restoreBuilder(JSON.stringify(invalid)), /Saved progress/);
  }
  assert.throws(() => restoreBuilder('not JSON'), SyntaxError);
});
