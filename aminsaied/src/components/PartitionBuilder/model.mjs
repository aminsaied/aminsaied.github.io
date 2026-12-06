import {coverEdges, fivePartitions, keyOf, partitions, threePartitions} from '../PartitionQuest/lattice.mjs';

export const SAVE_KEY = 'partition-builder-v1';
export const boards = Object.fromEntries([[3, threePartitions], [4, partitions], [5, fivePartitions]].map(([degree, inventory]) =>
  [degree, {partitions: inventory, keys: inventory.map(keyOf), edges: coverEdges(inventory)}]));

export function initialBuilder() {
  return {version: 2, degree: 3, found: {3: [], 4: [], 5: null}};
}

export function randomMissing(degree, found, random = Math.random) {
  if (![3, 4, 5].includes(degree)) throw new Error('Choose a three-point, four-point or five-point board.');
  const missing = boards[degree].keys.filter((key) => !found.includes(key));
  return missing.length ? missing[Math.floor(random() * missing.length)] : null;
}

export function startingPartitions(degree, random = Math.random) {
  if (![3, 4, 5].includes(degree)) throw new Error('Choose a three-point, four-point or five-point board.');
  if (degree !== 5) return [];
  const missing = [];
  for (const groups of [4, 3, 2]) {
    const candidates = boards[degree].partitions.filter((partition) => partition.length === groups)
      .map(keyOf).filter((key) => {
        const {above, below} = neighborsOf(degree, key);
        return [...above, ...below].every((neighbor) => !missing.includes(neighbor));
      });
    missing.push(candidates[Math.floor(random() * candidates.length)]);
  }
  return boards[degree].keys.filter((key) => !missing.includes(key));
}

export function neighborsOf(degree, key) {
  if (!boards[degree]?.keys.includes(key)) throw new Error('Unknown partition on this board.');
  return {
    above: boards[degree].edges.filter(([, to]) => to === key).map(([from]) => from),
    below: boards[degree].edges.filter(([from]) => from === key).map(([, to]) => to),
  };
}

export function parseEntry(entry, degree) {
  if (![3, 4, 5].includes(degree)) throw new Error('Choose a three-point, four-point or five-point board.');
  const compact = entry.replace(/\s+/g, '');
  if (!compact) return {error: 'Type a partition first. Use | to separate groups.'};
  if (!/^[1-5|]+$/.test(compact)) return {error: `Use only the numbers 1 to ${degree} and the | separator.`};
  const blocks = compact.split('|').map((block) => [...block].map(Number));
  if (blocks.some((block) => block.length === 0)) return {error: 'Every group needs a number. Check for an extra |.'};
  const points = blocks.flat();
  if (points.some((point) => point > degree)) return {error: `This board uses only 1 to ${degree}.`};
  const repeated = points.find((point, index) => points.indexOf(point) !== index);
  if (repeated) return {error: `${repeated} appears more than once. Each number belongs to exactly one group.`};
  const missing = Array.from({length: degree}, (_, i) => i + 1).filter((point) => !points.includes(point));
  if (missing.length) return {error: `Missing ${missing.join(' and ')}. Include every number once.`};
  return {key: keyOf(blocks)};
}

export function restoreBuilder(serialized) {
  const state = JSON.parse(serialized);
  const validKeys = (keys, degree) => Array.isArray(keys) && new Set(keys).size === keys.length
    && keys.every((key) => boards[degree].keys.includes(key));
  if (!state || ![1, 2].includes(state.version)
      || !(state.version === 1 ? [3, 4] : [3, 4, 5]).includes(state.degree) || !state.found
      || ![3, 4].every((degree) => validKeys(state.found[degree], degree))
      || (state.version === 2 && !(state.found[5] === null && state.degree !== 5) && !validKeys(state.found[5], 5))) {
    throw new Error('Saved progress does not match these boards.');
  }
  return {version: 2, degree: state.degree, found: {
    3: state.found[3], 4: state.found[4], 5: state.version === 1 ? null : state.found[5],
  }};
}
