import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chapters, levels, proofLevels} from '../src/components/FIAtlas/content.mjs';
import {lessons} from '../src/components/FIAtlas/lessons.mjs';

const page = readFileSync(new URL('../build/play/fi-atlas.html', import.meta.url), 'utf8');
assert.match(page, /data-fi-atlas="true"/);
assert.match(page, /The FI Atlas/);
assert.match(page, /About proof checking/);
assert.match(page, /not connected to a Lean server/);
assert.match(page, /aria-describedby="fi-proof-explanation"/);
assert.match(page, /id="fi-proof-explanation"/);
assert.match(page, /Run proof/);
assert.doesNotMatch(page, /\bmock\b/i);
assert.doesNotMatch(page, /DESIGN PROTOTYPE|prototype toolkit|Restart prototype/);
assert.match(page, /aria-label="Lean proof"/);
assert.match(page, /aria-label="Proof state"/);
assert.match(page, /aria-label="FI learning trail"/);
assert.match(page, /aria-label="Your mathematical toolkit"/);
assert.match(page, /aria-label="Level lesson"/);
assert.match(page, /aria-label="Reading the Lean"/);
assert.match(page, /aria-label="Available facts"/);
assert.match(page, /data-begin-challenge="true"/);
assert.match(page, /Pause &amp; predict/);
assert.match(page, /data-tactic-help="rfl"/);
assert.match(page, /data-run-proof="true"/);
assert.match(page, /data-active-level="fb-identity"/);
assert.match(page, /data-active-stage="lesson"/);
assert.doesNotMatch(page, /aria-label="Lesson or challenge"/);
assert.match(page, /name="robots" content="noindex, nofollow"/);
assert.match(page, /<noscript>/);
assert.match(page, /href="\/play\/partition-worlds"/);
for (const chapter of chapters) {
  assert.ok(page.includes(`data-portal="${chapter.id}"`));
  assert.ok(page.includes(`data-chapter-toggle="${chapter.id}"`));
}
for (const level of levels) {
  assert.ok(lessons[level.id].short);
  assert.ok(page.includes(`aria-label="Lesson: ${lessons[level.id].short}"`));
  assert.ok(page.includes(`data-lesson="${level.id}"`));
  assert.ok(page.includes(`data-level="${level.id}"`));
  assert.ok(page.indexOf(`data-lesson="${level.id}"`) < page.indexOf(`data-level="${level.id}"`));
}
assert.equal((page.match(/aria-current="step"/g) ?? []).length, 1);
assert.deepEqual(Object.keys(lessons).sort(), levels.map(({id}) => id).sort());
assert.equal(chapters.length, 6);
assert.equal(levels.length, 25);
assert.equal(proofLevels.length, 17);
assert.equal(levels.filter((level) => level.kind === 'visual').length, 8);
assert.match(page, /Visual constructions are checked directly/);
console.log('FI Atlas: 25 lesson/challenge pairs across six chapters (17 proofs, eight constructions), six portals and the checker disclosure are present in the built page.');
