import {IDENTITY, POINT_SWAPS, intervalVertices, relabel, swapLetters} from '../PartitionQuest/chapter.mjs';
import {boards} from '../PartitionBuilder/model.mjs';

const book = 'https://aminsaied.github.io/thesis-lean/Extended-Whitney-homology/';
class GameInputError extends Error {}
export const worlds = [
  {id: 2, name: 'Orbit garden', theme: 'orbit', subtitle: 'Chase a moving world',
    description: 'Open permutation gates. Catch orbits and carry a whole route home.',
    story: 'Point permutations relabel every partition and every chain, preserving refinement. Orbits and stabilizers organize the interval contributions to Whitney homology.',
    source: `${book}The-partition-lattice/`, reference: 'Thesis Chapter 6, Section 6.1'},
  {id: 3, name: 'Two-sided machinery', theme: 'cargo', subtitle: 'Two switches. One machine.',
    description: 'Deliver ordered blocks to their docks. Make two different routes meet.',
    story: 'An ordered partition has numbered block slots. Point relabelings and block-slot permutations commute. Linearizing these ordered copies gives the two-group module; the thesis puts a copy of the interval complex at each ordering.',
    source: `${book}Ordered-partitions-and-bimodules/`, reference: 'Thesis Definition 6.2.6'},
  {id: 4, name: 'Echo chambers', theme: 'echo', subtitle: 'Catch the invisible minus',
    description: 'Open an interval, balance its signal, then discover what symmetry can reverse.',
    story: 'Below 12|34, removing the two global endpoints leaves two isolated partitions. Their difference is a nonzero reduced degree-zero homology class: there are no edges whose boundaries could erase it. Ordered copies carry separate copies of this signal.',
    source: `${book}The-partition-lattice/`, reference: 'Thesis Sections 6.1 and 6.2'},
];

export const extraLevels = [
  {id: 'orbit-hunt', world: 2, kind: 'orbit', degree: 4, name: 'Three-petal orbit',
    mission: 'Select the orbit of 12|34 under the 1-2-3 cycle. Then check your set.',
    seed: '12|34', gate: [2, 3, 1, 4], gateName: 'Cycle 1, 2, 3',
    clue: 'Relabeling changes the numbers, not the block sizes. Follow the gold seed until it returns.',
    hint: 'Follow the two pairs. The three pairings belong; a triple and a singleton do not.',
    discovery: 'Three pairings, one orbit. Every relabeling preserves the number and sizes of the blocks.'},
  {id: 'long-orbit', world: 2, kind: 'orbit', degree: 4, name: 'Four-step chase',
    mission: 'Select the orbit of 12|3|4 under the 1-2-3-4 cycle. Watch for impostors.',
    seed: '12|3|4', gate: [2, 3, 4, 1], gateName: 'Cycle 1, 2, 3, 4',
    clue: 'Having the right block sizes is not enough. What happens to both ends of the pair?',
    hint: 'Watch the pair travel: 12, then 23, then 34, then 14. The diagonals 13 and 24 stay out.',
    discovery: 'This gate has a four-node orbit. An orbit under one chosen permutation need not fill the whole block-size type.'},
  {id: 'route-transporter', world: 2, kind: 'transport', degree: 4, name: 'Home, another way',
    mission: 'Bring 12|34 back, but make 34 merge before 12.',
    route: ['1|2|3|4', '12|3|4', '12|34', '1234'],
    target: ['1|2|3|4', '1|2|34', '12|34', '1234'],
    clue: 'You need to exchange the roles of the two pairs, not just swap labels within one pair.',
    hint: 'Exchange the two pairs point by point: swap 1 with 3, then 2 with 4.',
    discovery: 'You fixed the partition but moved the chain below it. This is a stabilizer acting on an interval.'},
  {id: 'cargo-shuffle', world: 3, kind: 'cargo', degree: 4, name: 'Cargo shuffle',
    startBlocks: [[1, 2], [3], [4]], targetBlocks: [[4], [1, 2], [3]], slotsOnly: true,
    mission: 'Deliver the blocks to their target docks. Move whole blocks, not numbers.',
    clue: 'The singleton 4 needs to travel two docks left. Which neighbor can it pass first?',
    hint: 'Swap docks 2 and 3, then docks 1 and 2.',
    discovery: 'Three docks have six orderings, acted on by permutations of the three docks, not arbitrary permutations of six objects.'},
  {id: 'double-delivery', world: 3, kind: 'cargo', degree: 4, name: 'Double delivery',
    startBlocks: [[1, 2], [3, 4]], targetBlocks: [[2, 4], [1, 3]],
    mission: 'Match the cargo using both a point switch and a dock switch.',
    clue: 'First think about which numbers should share a block. Then think about which dock holds it.',
    hint: 'Swap points 2 and 3, then swap the two docks.',
    discovery: 'Point switches change the labels inside blocks. Dock switches move entire blocks. Both actions are visible now.'},
  {id: 'commuting-gates', world: 3, kind: 'gates', degree: 4, name: 'Meet in the middle',
    startBlocks: [[1, 2], [3, 4]],
    mission: 'Make the same delivery through two different programs.',
    clue: 'A dock switch cannot change which numbers share a block. Compare what each switch changes.',
    hint: 'Use Points then Docks in one lane, Docks then Points in the other.',
    discovery: 'Opposite orders, identical cargo. Relabeling points commutes with reordering block slots.'},
  {id: 'open-echo', world: 4, kind: 'balance', degree: 4, name: 'Wake the echo',
    mission: 'Remove both interval endpoints. Make a nonzero signal with total charge zero.',
    clue: 'Once the endpoints are gone, the two remaining contributions need to cancel, not disappear.',
    hint: 'Lift out the all-singletons and two-pairs endpoints. Put +1 on one middle node and -1 on the other.',
    discovery: 'A balanced, nonzero signal on two isolated vertices is a genuine reduced homology class, not a loop in a Hasse diagram.'},
  {id: 'ghost-switch', world: 4, kind: 'ghost', degree: 4, name: 'The ghost switch',
    mission: 'Return to chamber 12|34 with its + and - signals exchanged.',
    clue: 'Swaps inside a pair do not help. Can you exchange the roles of the two whole pairs?',
    hint: 'Swap 1 with 3, then 2 with 4. The pair partition returns, but its two interior vertices trade places.',
    discovery: 'The partition stayed fixed, but its homology class changed sign. Counting fixed partitions alone misses this minus.'},
  {id: 'twin-echoes', world: 4, kind: 'twins', degree: 4, name: 'Twin echoes',
    mission: 'Tune two ordered copies: first a fixed signal, then a sign-reversing signal.',
    clue: 'Imagine the two charge values trading places. Compare each new value with its starting value.',
    hint: 'Use equal nonzero coefficients for the fixed signal, opposite coefficients for the reversing signal. Then swap copies.',
    discovery: 'The sum of the two copies is block-symmetric; their difference is block-antisymmetric. These are two sectors of this homology bimodule.'},
];

export const SIGNAL_PAIR = '12|34';
export const SIGNAL_VERTICES = intervalVertices(SIGNAL_PAIR);
export const ENDPOINTS = ['1|2|3|4', SIGNAL_PAIR];
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const initialExtra = () => ({actions: []});
export const isExtra = (level) => level.world >= 2;

export function orbitOf(seed, gate) {
  const orbit = [seed];
  let next = relabel(seed, gate);
  while (next !== seed) {
    if (orbit.includes(next)) throw new Error('A permutation orbit must return to its starting point.');
    orbit.push(next);
    next = relabel(next, gate);
  }
  return orbit;
}

export function swapDocks(blocks, first, second) {
  if (![first, second].every((i) => Number.isInteger(i) && i >= 0 && i < blocks.length) || first === second) {
    throw new Error('Choose two different docks.');
  }
  const next = blocks.map((block) => [...block]);
  [next[first], next[second]] = [next[second], next[first]];
  return next;
}

const pointBlocks = (blocks, first, second) => {
  const permutation = swapLetters(IDENTITY, first, second);
  return blocks.map((block) => block.map((point) => permutation[point - 1]).sort((a, b) => a - b));
};
export const gateCargo = (start, operations) => operations.reduce((blocks, operation) =>
  operation === 'points' ? pointBlocks(blocks, 2, 3) : swapDocks(blocks, 0, 1), start);

function seedState(level) {
  return {permutation: [...IDENTITY], caught: [], blocks: level.startBlocks?.map((block) => [...block]),
    pointUsed: false, dockUsed: false, lanes: [[], []], removed: [], charges: [0, 0],
    phase: 0, seals: [], before: null, after: null, checked: null};
}

export function orbitMatches(level, state) {
  const orbit = orbitOf(level.seed, level.gate);
  return state.caught.length === orbit.length && orbit.every((key) => state.caught.includes(key));
}

function applyAction(level, state, action) {
  if (!action || typeof action !== 'object') throw new GameInputError('Choose an available action.');
  const {type} = action;
  if (level.kind === 'orbit' && type === 'catch') {
    if (!boards[level.degree].keys.includes(action.key)) throw new GameInputError('Choose a partition on this board.');
    return {...state, checked: null,
      caught: state.caught.includes(action.key) ? state.caught.filter((key) => key !== action.key) : [...state.caught, action.key]};
  }
  if (level.kind === 'orbit' && type === 'check-orbit') {
    return {...state, checked: orbitMatches(level, state)};
  }
  if (level.kind === 'orbit' && type === 'run') {
    return {...state, permutation: state.permutation.map((point) => level.gate[point - 1])};
  }
  if (['transport', 'ghost', 'cargo'].includes(level.kind) && type === 'points' && !level.slotsOnly) {
    if (!POINT_SWAPS.some(([a, b]) => (a === action.first && b === action.second) || (a === action.second && b === action.first))) {
      throw new GameInputError('Choose two different points from 1 to 4.');
    }
    const permutation = swapLetters(state.permutation, action.first, action.second);
    return {...state, permutation, pointUsed: true,
      blocks: state.blocks ? pointBlocks(state.blocks, action.first, action.second) : undefined};
  }
  if (level.kind === 'cargo' && type === 'docks') {
    if (![action.first, action.second].every((i) => Number.isInteger(i) && i >= 0 && i < state.blocks.length) || action.first === action.second) {
      throw new GameInputError('Choose two different docks.');
    }
    return {...state, blocks: swapDocks(state.blocks, action.first, action.second), dockUsed: true};
  }
  if (level.kind === 'gates' && type === 'gate') {
    if (![0, 1].includes(action.lane) || !['points', 'docks'].includes(action.operation)) throw new GameInputError('Choose a lane and a switch.');
    if (state.lanes[action.lane].length === 2) throw new GameInputError('That lane is full. Undo a switch or use the other lane.');
    return {...state, lanes: state.lanes.map((lane, index) => index === action.lane ? [...lane, action.operation] : lane)};
  }
  if (level.kind === 'balance' && type === 'remove') {
    if (!ENDPOINTS.includes(action.key)) throw new GameInputError('Keep the interior vertices; remove only the interval endpoints.');
    return {...state, removed: state.removed.includes(action.key)
      ? state.removed.filter((key) => key !== action.key) : [...state.removed, action.key]};
  }
  if (['balance', 'twins'].includes(level.kind) && type === 'charge') {
    if (![0, 1].includes(action.index) || ![-1, 0, 1].includes(action.value)) throw new GameInputError('Use -1, 0, or +1 on either signal.');
    if (level.kind === 'balance' && state.removed.length !== 2) throw new GameInputError('Remove both endpoints before tuning the open interval.');
    if (level.kind === 'twins' && state.seals.length > state.phase) throw new GameInputError('Start the next signal before tuning again.');
    return {...state, charges: state.charges.map((charge, index) => index === action.index ? action.value : charge),
      before: null, after: null};
  }
  if (level.kind === 'twins' && type === 'swap-copies') {
    const before = [...state.charges], after = [...before].reverse();
    const matched = before.some((charge) => charge !== 0)
      && same(after, state.phase === 0 ? before : before.map((charge) => -charge));
    return {...state, charges: after, before, after, seals: matched ? [...new Set([...state.seals, state.phase])] : state.seals};
  }
  if (level.kind === 'twins' && type === 'next-signal' && state.phase === 0 && state.seals.includes(0)) {
    return {...state, phase: 1, charges: [0, 0], before: null, after: null};
  }
  throw new GameInputError('That action is not available in this level.');
}

export function extraSnapshot(level, progress) {
  if (!progress || !Array.isArray(progress.actions)) throw new Error(`Invalid saved actions in ${level.name}.`);
  return progress.actions.reduce((state, action) => applyAction(level, state, action), seedState(level));
}

export function extraMove(level, progress, action) {
  const snapshot = extraSnapshot(level, progress);
  try {
    applyAction(level, snapshot, action);
    return {state: {actions: [...progress.actions, action]}};
  } catch (error) {
    if (!(error instanceof GameInputError)) throw error;
    return {error: error.message};
  }
}

export function ghostSignal(permutation) {
  const pair = relabel(SIGNAL_PAIR, permutation);
  const vertices = intervalVertices(pair);
  const transported = SIGNAL_VERTICES.map((key) => relabel(key, permutation));
  return {pair, vertices, charges: transported[0] === vertices[0] ? [1, -1] : [-1, 1]};
}

export function extraSolved(level, progress) {
  const state = extraSnapshot(level, progress);
  if (level.kind === 'orbit') return state.checked === true;
  if (level.kind === 'transport') return same(level.route.map((key) => relabel(key, state.permutation)), level.target);
  if (level.kind === 'cargo') return same(state.blocks, level.targetBlocks) && (level.slotsOnly || (state.pointUsed && state.dockUsed));
  if (level.kind === 'gates') return state.lanes.every((lane) => lane.length === 2 && new Set(lane).size === 2)
    && state.lanes[0][0] !== state.lanes[1][0]
    && same(...state.lanes.map((lane) => gateCargo(level.startBlocks, lane)));
  if (level.kind === 'balance') return state.removed.length === 2 && state.charges[0] !== 0 && state.charges[0] + state.charges[1] === 0;
  if (level.kind === 'ghost') {
    const signal = ghostSignal(state.permutation);
    return signal.pair === SIGNAL_PAIR && signal.charges[0] === -1;
  }
  if (level.kind === 'twins') return state.seals.length === 2;
  throw new Error('Unknown symmetry level.');
}

export function extraProgress(level, progress) {
  const state = extraSnapshot(level, progress);
  if (level.kind === 'orbit') return `${state.caught.length} selected`;
  if (level.kind === 'twins') return `${state.seals.length} / 2 signals`;
  return `${progress.actions.length} moves`;
}

export function signalFeedback(state) {
  if (!state.after) return null;
  if (state.seals.includes(state.phase)) return state.seals.length === 2 ? 'Both signals captured.'
    : 'First signal captured. Next, find one that changes sign.';
  if (state.before.every((value) => value === 0)) return 'Both charges are zero. Swapping silence cannot reveal a nonzero signal.';
  return state.phase === 0 ? 'The charges changed places, so this signal did not stay fixed. Retune and compare again.'
    : 'The result is not the negative of your starting signal. Retune and compare again.';
}

export function moveFeedback(level, before, after, action) {
  if (level.kind === 'orbit') {
    if (action.type === 'check-orbit') return after.checked ? 'Orbit caught.'
      : 'That set is not exactly the orbit. Revise your choices, or follow the gold seed.';
    if (action.type === 'run') return `Gold seed: ${relabel(level.seed, before.permutation)} to ${relabel(level.seed, after.permutation)}. Where will it go next?`;
    return `${after.caught.includes(action.key) ? 'Selected' : 'Removed'} ${action.key}. Check the whole set when you are ready.`;
  }
  if (level.kind === 'transport') {
    const route = level.route.map((key) => relabel(key, after.permutation));
    if (same(route, level.route.map((key) => relabel(key, before.permutation)))) {
      return 'The route stayed put: those labels are together at every stop. Try moving between blocks.';
    }
    const matched = route.slice(1, -1).filter((key, i) => key === level.target[i + 1]).length;
    return `${matched} of 2 middle checkpoints match. Compare the solid route with the dashed target.`;
  }
  if (level.kind === 'cargo') {
    if (same(after.blocks, level.targetBlocks) && !level.slotsOnly && (!after.pointUsed || !after.dockUsed)) {
      return `The cargo matches, but this mission also needs a ${after.pointUsed ? 'dock' : 'point'} switch. Try another delivery route.`;
    }
    if (same(before.blocks, after.blocks)) return 'Those labels are already in the same block, so the cargo stayed put.';
    const matched = after.blocks.filter((block, i) => same(block, level.targetBlocks[i])).length;
    return `${matched} of ${after.blocks.length} docks match. ${action.type === 'docks' ? 'Whole blocks moved; their contents stayed together.' : 'Point labels changed; dock positions stayed fixed.'}`;
  }
  if (level.kind === 'gates') {
    if (after.lanes.some((lane) => lane.length === 2 && new Set(lane).size !== 2)) {
      return 'Each lane needs both switch types. Undo the repeated switch.';
    }
    if (after.lanes.every((lane) => lane.length === 2) && same(...after.lanes)) {
      return 'Both lanes use the same program. Keep one; change the other.';
    }
    return `Lane ${action.lane + 1} updated. Compare its cargo with the other lane.`;
  }
  if (level.kind === 'balance') {
    if (after.removed.length !== 2) return 'Remove both endpoints to open the interval. Keep the two interior vertices.';
    if (action.type === 'remove') return 'Two isolated vertices remain. Can their charges cancel without both being zero?';
    const total = after.charges[0] + after.charges[1];
    return total ? `Total charge: ${total > 0 ? '+' : ''}${total}. The contributions have not cancelled yet.`
      : after.charges[0] === 0 ? 'Both charges are zero. Find a balanced signal that is not silent.'
        : 'The charges cancel, but the signal is not zero.';
  }
  if (level.kind === 'ghost') {
    const old = ghostSignal(before.permutation), next = ghostSignal(after.permutation);
    if (same(old, next)) return 'The chamber and signal stayed put. Try swapping labels across the two blocks.';
    if (next.pair === SIGNAL_PAIR && next.charges[0] === -1) return 'Home again, with the signs reversed.';
    return next.charges[0] === -1 ? 'The signs reversed, but this is a different chamber. Bring the signal home.'
      : 'New chamber. Track which vertex carries +1 as you head home.';
  }
  if (level.kind === 'twins') return signalFeedback(after);
  throw new Error('Unknown symmetry level.');
}

export {POINT_SWAPS, relabel};
