import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const mode = process.argv[2];
assert.ok(['production', 'preview'].includes(mode), 'Pass production or preview');
const root = new URL('../', import.meta.url);
const build = fileURLToPath(new URL('build/', root));
const route = '/blog/when-counting-is-not-enough';
const pagePath = join(build, `${route.slice(1)}.html`);
const source = readFileSync(new URL('blog/2026-11-05-when-counting-is-not-enough.mdx', root), 'utf8');
const data = JSON.parse(readFileSync(new URL('src/components/WhitneyLab/data.json', root), 'utf8'));
const coefficient = JSON.parse(readFileSync(new URL('src/components/WhitneyStory/coefficient.json', root), 'utf8'));

assert.match(source, /^draft: true$/m);
assert.match(source, /^slug: when-counting-is-not-enough$/m);
assert.equal(coefficient.sourceSha256, data.source.sha256);
assert.equal(coefficient.sourceSha256, 'd5b6a3409f74618d8be20185a4dccfc88f109a0191bcc7c06565470021954ed9');
assert.equal(coefficient.formatVersion, 1);
assert.equal(coefficient.degree, 6);
assert.equal(coefficient.blocks, 3);
assert.deepEqual(coefficient.lambda, [5, 1]);
assert.deepEqual(coefficient.mu, [2, 1]);
assert.deepEqual(coefficient.contributions, [
  {profile: [4, 1, 1], multiplicity: 1},
  {profile: [3, 2, 1], multiplicity: 2},
  {profile: [2, 2, 2], multiplicity: 1},
]);
assert.equal(coefficient.multiplicity, coefficient.contributions.reduce((sum, item) => sum + item.multiplicity, 0));
assert.ok(JSON.stringify(coefficient).length + JSON.stringify(data).length < 20000);
assert.equal(existsSync(pagePath), mode === 'preview', 'The story must remain preview-only');

function filesIn(directory) {
  return readdirSync(directory, {withFileTypes: true}).flatMap((item) =>
    item.isDirectory() ? filesIn(join(directory, item.name)) : [join(directory, item.name)],
  );
}

if (mode === 'production') {
  for (const file of filesIn(build).filter((path) => /\.(html|js|json|xml)$/.test(path))) {
    const content = readFileSync(file, 'utf8');
    assert.ok(!content.includes(route), `The draft route leaked into ${file}`);
    assert.ok(!content.includes('data-story-scene'), `The story assets leaked into ${file}`);
    assert.ok(!content.includes('data-story-opening'), `The opening games leaked into ${file}`);
  }
} else {
  const page = readFileSync(pagePath, 'utf8');
  assert.match(page, /<title\b[^>]*>When counting is not enough/);
  assert.match(page, /name="robots"[^>]*content="[^"]*noindex/);
  assert.deepEqual(
    [...page.matchAll(/data-story-opening="([^"]+)"/g)].map(([, id]) => id),
    ['builder', 'relabel'],
  );
  assert.ok(page.indexOf('data-story-opening="builder"') < page.indexOf('data-story-scene="sign"'));
  assert.equal((page.match(/data-pairing-point="[1-4]"/g) ?? []).length, 4);
  assert.match(page, /Undo a connection/);
  assert.match(page, /Your collection/);
  assert.match(page, /Try a permutation/);
  assert.deepEqual(
    [...page.matchAll(/data-story-scene="([^"]+)"/g)].map(([, id]) => id),
    ['sign', 'blocks', 'coefficient', 'stability'],
  );
  assert.match(page, /<noscript>/);
  assert.match(page, /Keep the difference/);
  assert.match(page, /Swap name tags A and B/);
  assert.match(page, /Read the exact coefficient without collecting tiles/);
  assert.match(page, /Read every exact value, including the missing labels/);
  assert.match(page, /Not defined/);
  assert.match(page, /175/);
  assert.match(page, /3,731/);
  assert.match(page, /type="range"[^>]*min="3"[^>]*max="14"/);
  assert.ok(page.includes(data.source.sha256));
  assert.ok(page.includes(data.source.commit));
  assert.match(page, /https:\/\/arxiv.org\/abs\/1505.04196/);
  assert.match(page, /does not assert that all their Lean/);
  assert.match(page, /aria-live="polite"/);
  const blog = readFileSync(join(build, 'blog.html'), 'utf8');
  assert.ok(blog.includes(`href="${route}"`));
  assert.doesNotMatch(blog, /data-story-scene/, 'Excerpts must not render the interactive figures');
  assert.doesNotMatch(blog, /data-story-opening/, 'Excerpts must not render the opening games');
}

console.log(`Whitney story (${mode}): draft isolation, two opening games, four figures, exact fixtures, and source boundaries checked.`);
