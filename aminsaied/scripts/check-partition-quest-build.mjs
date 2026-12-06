import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {edges, partitions} from '../src/components/PartitionQuest/model.mjs';
import {advancedLevels, INTERIOR, INTERIOR_EDGES} from '../src/components/PartitionQuest/chapter.mjs';
import {boards} from '../src/components/PartitionBuilder/model.mjs';
import {levels as worldLevels} from '../src/components/PartitionWorlds/model.mjs';
import {edgeKey, gateDestination, mazeLevels, solveMaze} from '../src/components/PartitionWorlds/maze.mjs';

const root = new URL('../', import.meta.url);
const page = readFileSync(new URL('build/play/partition-quest.html', root), 'utf8');
const lab = readFileSync(new URL('build/explorations/whitney-homology.html', root), 'utf8');
const builder = readFileSync(new URL('build/play/partition-builder.html', root), 'utf8');
const worlds = readFileSync(new URL('build/play/partition-worlds.html', root), 'utf8');
assert.match(worlds, /data-partition-worlds="true"/);
assert.match(worlds, /data-world-map="true"/);
assert.match(worlds, /aria-label="Piecework levels"/);
assert.match(worlds, /href="\/play\/partition-builder"/);
assert.match(builder, /href="\/play\/partition-worlds"/);
assert.match(worlds, /<noscript>/);
assert.doesNotMatch(worlds, /<footer\b/);
for (const level of worldLevels) {
  assert.ok(worlds.includes(`data-open-level="${level.id}"`), `Missing world level: ${level.name}`);
}
assert.equal(worldLevels.length, 18);
assert.match(worlds, /Orbit garden/);
assert.match(worlds, /Two-sided machinery/);
assert.match(worlds, /Echo chambers/);
assert.match(worlds, /Shifting mazes/);
for (const level of mazeLevels) {
  assert.equal(solveMaze(level)?.length, level.minimum, `${level.id}: shortest escape`);
  assert.ok(!level.limit || level.minimum <= level.limit, `${level.id}: achievable move limit`);
  assert.equal(solveMaze(level, level.start, []), null, `${level.id}: walking alone cannot escape`);
  const connections = new Set(level.connections.map((edge) => edgeKey(...edge)));
  for (const gate of level.gates) {
    const image = (location) => gateDestination(level, location, gate);
    assert.deepEqual(new Set(level.locations.map(image)), new Set(level.locations), `${level.id}: gate bijection`);
    for (const edge of level.connections) assert.ok(connections.has(edgeKey(...edge.map(image))), `${level.id}: refinement preserved`);
    assert.equal(solveMaze(level, level.start, level.gates.filter((g) => g !== gate).map((g) => g.id)),
      null, `${level.id}: ${gate.id} is necessary`);
  }
}
assert.doesNotMatch(worlds, />Planned</);
assert.match(builder, /data-partition-builder="true"/);
assert.match(builder, /data-builder-diagram="3"/);
assert.match(builder, /aria-label="Place a partition"/);
assert.match(builder, /aria-label="Number of points"/);
assert.match(builder, /inputmode="numeric"/i);
assert.match(builder, /aria-label="Insert group separator"/);
assert.match(builder, /aria-label="Reveal a random partition"/);
assert.match(builder, />5(?:<!-- -->)? points<\/button>/);
assert.match(builder, /role="status"/);
assert.match(builder, /<noscript>/);
assert.doesNotMatch(builder, /<footer\b/);
assert.equal(boards[3].keys.length, 5);
assert.equal(boards[3].edges.length, 6);
assert.equal(boards[5].keys.length, 52);
assert.equal(boards[5].edges.length, 160);
assert.match(page, /<title\b[^>]*>Partition Quest/);
assert.match(page, /data-partition-quest="true"/);
assert.match(page, /aria-label="Game levels"/);
assert.match(page, /Make a match/);
assert.match(page, /Find another way/);
assert.match(page, /Collect a chain/);
assert.match(page, /8 playable levels/);
assert.match(page, /Start chapter two/);
for (const level of advancedLevels.slice(1)) assert.ok(page.includes(level.name), `Missing level: ${level.name}`);
assert.match(page, /Put 1 with 3, and 2 with 4/);
assert.equal((page.match(/data-block="/g) ?? []).length, 4);
assert.equal((page.match(/class="[^"]*\brankLabel_[^"]*"/g) ?? []).length, 4);
assert.match(page, /role="status"/);
assert.match(page, /aria-label="Current grouping\. Select two groups to merge\."/);
assert.match(page, /Each line joins two groupings/);
assert.match(page, /There is no homology calculation in these first three levels/);
assert.match(page, /<noscript>/);
assert.match(lab, /href="\/play\/partition-quest"/);
assert.equal(partitions.length, 15);
assert.equal(edges.length, 31);
assert.equal(INTERIOR.length, 8);
assert.equal(INTERIOR_EDGES.length, 9);
assert.deepEqual([4, 3, 2, 1].map((count) => partitions.filter((p) => p.length === count).length), [1, 6, 7, 1]);
console.log('Partition games: six-world map, 18 levels, five solvable permutation mazes, three builder boards and eight-level campaign checked.');
