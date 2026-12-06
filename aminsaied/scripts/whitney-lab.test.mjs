import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {
  actionMatrix, actOnMatching, matchings, multiplicity, paddedPartition,
  readSelection, selectionSearch, trace,
} from '../src/components/WhitneyLab/model.mjs';

const data = JSON.parse(readFileSync(new URL('../src/components/WhitneyLab/data.json', import.meta.url), 'utf8'));

test('all four-point actions agree with independently checked source characters', () => {
  for (const {permutation, ordinaryTrace, matchingTrace} of data.actions) {
    assert.equal(trace(actionMatrix(permutation)), ordinaryTrace);
    assert.equal(trace(actionMatrix(permutation, 'antisymmetric')), matchingTrace);
    assert.equal(trace(actionMatrix(permutation, 'symmetric', true)), ordinaryTrace);
    assert.equal(trace(actionMatrix(permutation, 'antisymmetric', true)), -matchingTrace);
  }
});

test('the double swap fixes three matchings and reverses exactly two cycles', () => {
  assert.deepEqual(matchings.map((_, i) => actOnMatching(i, [2, 1, 4, 3])), [
    {target: 0, sign: 1, swapsBlocks: false},
    {target: 1, sign: -1, swapsBlocks: true},
    {target: 2, sign: -1, swapsBlocks: true},
  ]);
});

test('the signed action respects permutation composition', () => {
  for (const {permutation: g} of data.actions) {
    for (const {permutation: h} of data.actions) {
      for (let source = 0; source < 3; source += 1) {
        const first = actOnMatching(source, h);
        const second = actOnMatching(first.target, g);
        const combined = actOnMatching(source, h.map((point) => g[point - 1]));
        assert.equal(combined.target, second.target);
        assert.equal(combined.sign, first.sign * second.sign);
      }
    }
  }
});

test('invalid actions fail explicitly', () => {
  assert.throws(() => actOnMatching(3, [1, 2, 3, 4]), /Unknown/);
  assert.throws(() => actOnMatching(0, [1, 1, 3, 4]), /must permute/);
  assert.throws(() => actionMatrix([1, 2, 3, 4], 'unknown'), /Unknown/);
});

test('undefined padded labels are distinct from multiplicity zero', () => {
  const sample = data.rankTwo.find((row) => row.degree === 5);
  assert.equal(paddedPartition([3, 1], 6), null);
  assert.deepEqual(paddedPartition([3, 1], 7), [3, 3, 1]);
  assert.equal(multiplicity(sample.coefficients, null), null);
  assert.equal(multiplicity(sample.coefficients, [5]), 0);
  assert.equal(multiplicity(sample.coefficients, [4, 1]), 2);
});

test('rank-two type contributions sum exactly and the padded tables stabilize', () => {
  for (const sample of data.rankTwo) {
    assert.equal(sample.cores.reduce((sum, core) => sum + core.dimension, 0), sample.dimension);
    for (const tail of data.tails) {
      const partition = paddedPartition(tail, sample.degree);
      if (!partition) continue;
      assert.equal(
        sample.cores.reduce((sum, core) => sum + multiplicity(core.coefficients, partition), 0),
        multiplicity(sample.coefficients, partition),
      );
    }
    if (sample.degree >= 7) {
      assert.deepEqual(
        data.tails.map((tail) => multiplicity(sample.coefficients, paddedPartition(tail, sample.degree))),
        [2, 2, 2, 1, 2, 1],
      );
    }
  }
  assert.equal(data.rankTwo.find((row) => row.degree === 7).dimension, 175);
  assert.equal(data.rankTwo.at(-1).dimension, 3731);
});

test('every shareable control round-trips and malformed URL values are bounded', () => {
  const state = {
    ...readSelection(''), experiment: 'blocks', permutation: 'four-cycle', applied: true,
    swapped: true, sector: 'antisymmetric', degree: 14, core: 'pairs', aligned: true,
    matching: 2, intervals: false,
  };
  assert.deepEqual(readSelection(selectionSearch(state)), state);
  assert.deepEqual(
    readSelection('?experiment=bad&n=99&permutation=bad&matching=-1&core=bad&sector=bad'),
    readSelection(''),
  );
  assert.equal(readSelection('?n=3.5').degree, 4);
});
