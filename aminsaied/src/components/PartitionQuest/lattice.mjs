export function canonical(partition) {
  const points = partition.flat().sort((a, b) => a - b);
  if (![3, 4, 5].includes(points.length) || partition.some((block) => !block.length)
      || points.some((point, index) => point !== index + 1)) {
    throw new Error('A grouping must contain each point exactly once (three, four or five points).');
  }
  return partition.map((block) => [...block].sort((a, b) => a - b))
    .sort((a, b) => a[0] - b[0]);
}

export const keyOf = (partition) => canonical(partition).map((block) => block.join('')).join('|');

export function enumeratePartitions(degree) {
  if (![3, 4, 5].includes(degree)) throw new Error('This game uses three, four or five points.');
  let result = [[]];
  for (let point = 1; point <= degree; point += 1) {
    result = result.flatMap((partition) => [
      [...partition, [point]],
      ...partition.map((_, index) =>
        partition.map((block, i) => i === index ? [...block, point] : block)),
    ]);
  }
  return result.map(canonical).sort((a, b) => {
    if (a.length !== b.length) return b.length - a.length;
    return keyOf(a) < keyOf(b) ? -1 : keyOf(a) > keyOf(b) ? 1 : 0;
  });
}

export const partitions = enumeratePartitions(4);
export const threePartitions = enumeratePartitions(3);
export const fivePartitions = enumeratePartitions(5);
const byKey = new Map([...threePartitions, ...partitions, ...fivePartitions].map((p) => [keyOf(p), p]));

export function getPartition(key) {
  const partition = byKey.get(key);
  if (!partition) throw new Error(`Unknown grouping: ${key}`);
  return partition;
}

export const labelOf = (key) => getPartition(key).map((block) => block.join('')).join(' | ');
export const spokenLabel = (key) => getPartition(key)
  .map((block) => `group ${block.join(', ')}`).join('; ');
export const letter = (point) => 'abcde'[point - 1];
export const letterLabel = (key) => getPartition(key)
  .map((block) => block.map(letter).join('')).join(' | ');

export function refines(fine, coarse) {
  const from = getPartition(fine);
  const to = getPartition(coarse);
  return from.flat().length === to.flat().length && from.every((block) =>
    to.some((target) => block.every((point) => target.includes(point))));
}

export function isSingleMerge(from, to) {
  return getPartition(from).length === getPartition(to).length + 1 && refines(from, to);
}

export const coverEdges = (inventory) => inventory.flatMap((fine) => inventory
  .filter((coarse) => isSingleMerge(keyOf(fine), keyOf(coarse)))
  .map((coarse) => [keyOf(fine), keyOf(coarse)]));
export const edges = coverEdges(partitions);

export function merge(key, first, second) {
  const partition = getPartition(key);
  if (!Number.isInteger(first) || !Number.isInteger(second)
      || first === second || !partition[first] || !partition[second]) {
    throw new Error('Choose two different whole groups to merge.');
  }
  return keyOf([
    ...partition.filter((_, index) => index !== first && index !== second),
    [...partition[first], ...partition[second]],
  ]);
}
