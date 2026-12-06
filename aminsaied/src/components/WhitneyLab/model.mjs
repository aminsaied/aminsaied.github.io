export const matchings = [
  [[1, 2], [3, 4]],
  [[1, 3], [2, 4]],
  [[1, 4], [2, 3]],
];

export const permutations = [
  {id: 'double-swap', label: 'Swap 1 with 2, and 3 with 4', cycle: '(12)(34)', image: [2, 1, 4, 3]},
  {id: 'swap', label: 'Swap 1 with 2', cycle: '(12)', image: [2, 1, 3, 4]},
  {id: 'three-cycle', label: 'Cycle 1, 2, 3', cycle: '(123)', image: [2, 3, 1, 4]},
  {id: 'four-cycle', label: 'Cycle 1, 2, 3, 4', cycle: '(1234)', image: [2, 3, 4, 1]},
  {id: 'identity', label: 'Leave every point in place', cycle: 'identity', image: [1, 2, 3, 4]},
];

const key = (blocks) => blocks.map((block) => block.join(',')).join('|');
export const size = (partition) => partition.reduce((sum, part) => sum + part, 0);
export const notation = (partition) => `(${partition.join(', ')})`;

export function actOnMatching(index, permutation) {
  if (!Number.isInteger(index) || !matchings[index]) {
    throw new Error('Unknown four-point matching.');
  }
  if (permutation.length !== 4
      || [...permutation].sort().join(',') !== '1,2,3,4') {
    throw new Error('An element relabeling must permute the four points.');
  }
  const image = matchings[index].map((block) =>
    block.map((point) => permutation[point - 1]).sort((a, b) => a - b),
  );
  const canonical = [...image].sort((a, b) => a[0] - b[0]);
  const target = matchings.findIndex((matching) => key(matching) === key(canonical));
  if (target < 0) throw new Error('The image is not a two-pair matching.');
  const sign = image[0][0] === canonical[0][0] ? 1 : -1;
  return {target, sign, swapsBlocks: sign === -1};
}

export function actionMatrix(permutation, sector = 'symmetric', swapBlocks = false) {
  if (!['symmetric', 'antisymmetric'].includes(sector)) {
    throw new Error('Unknown block-action sector.');
  }
  const matrix = Array.from({length: 3}, () => [0, 0, 0]);
  matchings.forEach((_, source) => {
    const {target, sign} = actOnMatching(source, permutation);
    matrix[target][source] = sector === 'symmetric' ? sign : (swapBlocks ? -1 : 1);
  });
  return matrix;
}

export const trace = (matrix) => matrix.reduce((sum, row, i) => sum + row[i], 0);

export function paddedPartition(tail, degree) {
  const first = degree - size(tail);
  return first >= (tail[0] ?? 1) ? [first, ...tail] : null;
}

export function multiplicity(rows, partition) {
  if (!partition) return null;
  return rows.find((row) => row.partition.join(',') === partition.join(','))?.multiplicity ?? 0;
}

export function readSelection(search) {
  const query = new URLSearchParams(search);
  const experiment = query.get('experiment');
  const permutation = query.get('permutation');
  const degree = Number(query.get('n'));
  const sector = query.get('sector');
  const core = query.get('core');
  const matching = query.has('matching') ? Number(query.get('matching')) : 1;
  return {
    experiment: ['sign', 'blocks', 'stability'].includes(experiment) ? experiment : 'sign',
    permutation: permutations.some((item) => item.id === permutation) ? permutation : 'double-swap',
    applied: query.get('applied') === '1',
    swapped: query.get('swapped') === '1',
    sector: sector === 'antisymmetric' ? sector : 'symmetric',
    degree: Number.isInteger(degree) && degree >= 3 && degree <= 14 ? degree : 4,
    core: ['triple', 'pairs'].includes(core) ? core : 'all',
    aligned: query.get('aligned') === '1',
    matching: Number.isInteger(matching) && matching >= 0 && matching < 3 ? matching : 1,
    intervals: query.get('intervals') !== '0',
  };
}

export function selectionSearch(selection) {
  return new URLSearchParams({
    experiment: selection.experiment,
    permutation: selection.permutation,
    applied: selection.applied ? '1' : '0',
    swapped: selection.swapped ? '1' : '0',
    sector: selection.sector,
    n: String(selection.degree),
    core: selection.core,
    aligned: selection.aligned ? '1' : '0',
    matching: String(selection.matching),
    intervals: selection.intervals ? '1' : '0',
  }).toString();
}
