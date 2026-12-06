import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const page = readFileSync(new URL('build/explorations/whitney-homology.html', root), 'utf8');
const data = JSON.parse(readFileSync(new URL('src/components/WhitneyLab/data.json', root), 'utf8'));
const blog = readFileSync(new URL('build/blog.html', root), 'utf8');
const source = readFileSync(new URL('src/components/WhitneyLab/index.js', root), 'utf8');

assert.match(page, /<title\b[^>]*>Symmetry lab/);
assert.match(page, /data-whitney-lab="true"/);
assert.deepEqual(
  [...page.matchAll(/data-whitney-panel="([^"]+)"/g)].map(([, panel]) => panel),
  ['sign', 'blocks', 'stability'],
);
assert.match(page, /aria-label="Experiments"/);
assert.match(page, /Show the intervals/);
assert.match(page, /Swap positions A and B/);
assert.match(page, /Add a singleton/);
assert.match(page, /Read the exact values, degree by degree/);
assert.match(page, /<noscript>/);
assert.match(page, /aria-live="polite"/);
assert.match(page, /type="range"[^>]*min="3"[^>]*max="14"/);
assert.match(page, /https:\/\/arxiv.org\/abs\/1505.04196/);
assert.ok(page.includes(data.source.sha256));
assert.ok(page.includes(data.source.commit));
assert.doesNotMatch(blog, /More than meets the eye/, 'The playground is not a blog post');
assert.doesNotMatch(source, /CompositionFactors\/(?:Figures|coefficients)/, 'Do not load the old full matrix');

assert.equal(data.formatVersion, 1);
assert.equal(data.source.sha256, 'd5b6a3409f74618d8be20185a4dccfc88f109a0191bcc7c06565470021954ed9');
assert.equal(data.source.characteristic, 0);
assert.equal(data.source.convention, 'positive_rank');
assert.deepEqual(data.rankTwo.map((row) => row.degree), Array.from({length: 12}, (_, i) => i + 3));
assert.deepEqual(data.tails, [[1], [2], [1, 1], [3], [2, 1], [3, 1]]);
assert.ok(JSON.stringify(data).length < 20000, 'Keep the playground fixture small');
assert.equal(data.actions.length, 24);
assert.equal(data.rankTwo.find((row) => row.degree === 7).dimension, 175);
assert.equal(data.rankTwo.at(-1).dimension, 3731);
for (const sample of data.rankTwo) {
  assert.equal(sample.blocks, sample.degree - 2);
  assert.equal(sample.dimension, sample.coefficients.reduce((sum, row) => sum + row.multiplicity * row.dimension, 0));
  assert.equal(sample.dimension, sample.cores.reduce((sum, core) => sum + core.dimension, 0));
  for (const row of sample.coefficients) {
    assert.ok(Number.isSafeInteger(row.multiplicity) && row.multiplicity > 0);
    assert.ok(Number.isSafeInteger(row.dimension) && row.dimension > 0);
  }
}
console.log('Whitney playground: three server-rendered experiments, exact compact data, and provenance checked.');
