import {
  coverEdges, fivePartitions, getPartition, isSingleMerge, keyOf, letterLabel,
  merge, refines,
} from './lattice.mjs';

export const advancedLevels = [
  {name: "What's between?", title: 'Reconstruct the missing world.',
    mission: 'Five letters. A triple and a pair. Find every grouping strictly between the endpoints, then connect every single-merge step between your discoveries.',
    word: 'Open interval'},
  {name: 'Relabel the world', title: 'Move a route. Then keep its destination.',
    mission: 'Swap letters to carry the green route onto the target route. Every swap acts on all 15 rooms, not just the highlighted ones.',
    word: 'Group action and stabilizer'},
  {name: 'Name the blocks', title: 'Two controls. Two kinds of motion.',
    mission: 'Make exactly the letter swap b with c, and finish with slot A holding cd and slot B holding ab. Match both the letter mapping and the ordered blocks.',
    word: 'Ordered partition'},
  {name: 'Does order matter?', title: 'Two paths around a square.',
    mission: 'Predict whether the two orders give the same result. Run both paths, first with a letter swap and a slot swap, then with two letter swaps.',
    word: 'Commuting left and right actions'},
  {name: 'Catch the minus', title: 'The room stayed put. What flipped?',
    mission: 'Build a balanced signal on two isolated checkpoints, find a relabeling that reverses it, then separate the block-symmetric and block-antisymmetric signals.',
    word: 'A homology bimodule'},
];

export const IDENTITY = [1, 2, 3, 4];
export const POINT_SWAPS = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
export const START5 = '1|2|3|4|5';
export const TARGET5 = '123|45';
export const PAIR = '13|24';
export const ROUTE = ['1|2|3|4', '12|3|4', '12|34'];
export const ROUTE_TARGET = ['1|2|3|4', '1|24|3', PAIR];
export const FIXED_ROUTE = ['1|2|3|4', '13|2|4', PAIR];
export const ORDERED_START = [[1, 3], [2, 4]];
export const INTERIOR = fivePartitions.filter((p) => {
  const key = keyOf(p);
  return key !== START5 && key !== TARGET5 && refines(key, TARGET5);
}).map(keyOf);
export const INTERIOR_EDGES = coverEdges(INTERIOR.map(getPartition));
const edgeId = (from, to) => `${from}>${to}`;
export const INTERIOR_LINKS = INTERIOR_EDGES.map(([from, to]) => edgeId(from, to));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const info = (title, text, kind = 'info') => ({title, text, kind});
const identityLift = () => ({permutation: [...IDENTITY], swapped: false});

export function validPermutation(permutation) {
  return Array.isArray(permutation) && permutation.length === 4
    && [...permutation].sort().join(',') === '1,2,3,4'
    && permutation.every(Number.isInteger);
}

export function swapLetters(permutation, first, second) {
  if (!validPermutation(permutation) || !POINT_SWAPS.some(([a, b]) =>
    (a === first && b === second) || (a === second && b === first))) {
    throw new Error('Choose two different letters from a, b, c, d.');
  }
  return permutation.map((point) => point === first ? second : point === second ? first : point);
}

export function relabel(key, permutation) {
  if (!validPermutation(permutation) || getPartition(key).flat().length !== 4) {
    throw new Error('A letter action needs a permutation of four points.');
  }
  return keyOf(getPartition(key).map((block) => block.map((point) => permutation[point - 1])));
}

export function orderedImage(lift) {
  const blocks = ORDERED_START.map((block) =>
    block.map((point) => lift.permutation[point - 1]).sort((a, b) => a - b));
  return lift.swapped ? blocks.reverse() : blocks;
}

export function actOnLift(lift, operation) {
  if (operation === 'slots') return {...lift, swapped: !lift.swapped};
  return {...lift, permutation: swapLetters(lift.permutation, ...operation)};
}

export function intervalVertices(pair) {
  const blocks = getPartition(pair);
  if (blocks.length !== 2 || blocks.some((block) => block.length !== 2)) {
    throw new Error('This cycle uses a partition into two pairs.');
  }
  return blocks.map((block, index) => keyOf([block, ...blocks[1 - index].map((p) => [p])]));
}

export function cycleImage(lift) {
  const pair = relabel(PAIR, lift.permutation);
  const original = intervalVertices(PAIR);
  const vertices = intervalVertices(pair);
  const transported = original.map((key) => relabel(key, lift.permutation));
  const sign = transported[0] === vertices[0] ? 1 : -1;
  const reversed = !same(orderedImage(lift), getPartition(pair));
  return {pair, vertices, transported, sign, symmetric: sign, antisymmetric: sign * (reversed ? -1 : 1)};
}

export function squarePaths(round, step = 2) {
  const operations = round === 0 ? [[1, 2], 'slots'] : [[1, 2], [2, 3]];
  const run = (ops) => ops.slice(0, step).reduce(actOnLift, identityLift());
  return [run(operations), run([...operations].reverse())];
}

export function initialChallenge(level) {
  if (level === 4) return {path: [START5], rooms: [], links: [], open: false};
  if (level === 5 || level === 6) return {stage: 0, history: [identityLift()]};
  if (level === 7) return {round: 0, step: 0, prediction: null};
  if (level === 8) return {task: 0, coefficients: [0, 0], history: [identityLift()], predictions: [null, null]};
  throw new Error('Unknown chapter-two level.');
}

export function challengeSolved(level, state) {
  if (level === 4) return state.rooms.length === INTERIOR.length && state.links.length === INTERIOR_LINKS.length;
  if (level === 5) return state.stage === 2;
  if (level === 6) return state.stage === 1;
  if (level === 7) return state.round === 2;
  return state.task === 3;
}

export const currentLift = (state) => state.history.at(-1);
export const actionRoute = (level, state) => level === 5 && state.stage === 0 ? ROUTE : FIXED_ROUTE;

export function challengeFeedback(level, state) {
  if (challengeSolved(level, state)) {
    return [
      info('You found the whole interval.', 'Eight intermediate rooms and nine links. Removing the two endpoints leaves the open interval. These are all the possibilities, not just one route.', 'success'),
      info('A fixed destination can hide a moving route.', 'Relabelings preserve every merge connection. Those fixing a chosen partition form its stabilizer, but can still move the checkpoints below it.', 'success'),
      info('Same underlying room. Different ordered copy.', 'Letter permutations act on the points. Slot permutations act on the positions of whole blocks. Here we use two-block partitions, so the slot group is S2.', 'success'),
      info('The two kinds of action commute.', 'A letter relabeling and a block-slot swap agree in either order. Two letter swaps need not. Linearizing the ordered copies gives commuting left S4 and right S2 actions.', 'success'),
      info('Two symmetries, now acting on homology.', 'Letter relabelings transport the interval cycle, sometimes with a minus sign. Slot swaps exchange its ordered copies. Their sum and difference give the symmetric and antisymmetric sectors of this type-(2,2) homology bimodule.', 'success'),
    ][level - 4];
  }
  if (level === 4) {
    if (!refines(state.path.at(-1), TARGET5)) return info('This route crossed a final block.', 'A letter from abc was joined to a letter from de. You cannot separate them by merging. Undo or start another route; your discoveries stay.', 'notice');
    return state.rooms.length === INTERIOR.length
      ? info('Now connect the rooms.', 'Select two collected rooms that differ by one merge. Find every such link. A comparable jump is not a single-merge edge.')
      : info('One route is not enough.', 'Click two groups to merge them. Valid intermediate groupings are collected automatically. Start another route to find the branches you missed.');
  }
  if (level === 5) return state.stage === 0
    ? info('Move the whole route, not just its endpoint.', 'The table shows where each original letter now goes. Swaps accumulate. Green is your current route; the dashed route is the target.')
    : info('Fix the room. Move the checkpoint.', 'Now find a relabeling that leaves ac | bd unchanged but changes ac | b | d. The identity will not solve this puzzle.');
  if (level === 6) return info('Slots are not letters.', 'The A/B control reorders whole blocks without relabeling a, b, c, or d. Watch the two ordered copies above the same lattice node.');
  if (level === 7) return info(state.round === 0 ? 'One operation of each kind.' : 'Now try two letter swaps.',
    'Choose a prediction, then run each step. Compare both the letters inside the blocks and the A/B positions. Check your prediction after both steps.');
  return [
    info('First, make a balanced signal.', 'The endpoints are gone. Only two isolated vertices remain. Put a nonzero weight on each so their total is zero. This is a reduced zero-cycle, not a loop.'),
    info('Keep the partition. Reverse its signal.', 'The reference cycle z puts +1 at ac | b | d and -1 at a | bd | c. Find a letter permutation that fixes ac | bd but sends z to -z.'),
    info('Now swap only the block slots.', 'Use the same reference cycle in both ordered copies: vAB and vBA. Predict the signs on their sum and difference, then swap A/B and check.'),
  ][state.task];
}

export function challengeHint(level, state) {
  if (level === 4) {
    const missing = INTERIOR.find((key) => !state.rooms.includes(key));
    if (missing) return `Try reaching ${letterLabel(missing)} from the start. Only join letters that belong to the same final block.`;
    const link = INTERIOR_EDGES.find(([a, b]) => !state.links.includes(edgeId(a, b)));
    return link ? `Connect ${letterLabel(link[0])} to ${letterLabel(link[1])}.` : 'All rooms and links are present.';
  }
  if (level === 5) return state.stage === 0
    ? 'Send the first merged pair ab to bd, and the other pair cd to ac. Undo or restart to untangle a trial.'
    : 'Exchange the two final pairs: try swapping a with b and c with d.';
  if (level === 6) return 'From the original state, swap b with c, then exchange slots A and B. The letter mapping must still be exactly b with c.';
  if (level === 7) return 'Track original a through both paths. A slot swap changes where a block sits, never which letter a becomes.';
  return ['Use +1 and -1, not two zeroes.', 'Try swapping a with b, then c with d. Watch where the positive checkpoint goes.', 'Exchanging vAB and vBA preserves their sum and reverses their difference.'][state.task] ?? 'All three discoveries are complete.';
}

export function reduceChallenge(level, state, action) {
  const result = (next, feedback = null) => ({state: next, feedback});
  const notice = (title, text) => result(state, info(title, text, 'notice'));
  if (action.type === 'open' && level === 4) return result({...state, open: !state.open});
  if (challengeSolved(level, state)) return notice('This mission is complete.', 'Replay this level to explore another solution.');
  if (level === 4) {
    if (action.type === 'merge') {
      const next = merge(state.path.at(-1), action.first, action.second);
      return result({...state, path: [...state.path, next],
        rooms: INTERIOR.includes(next) ? [...new Set([...state.rooms, next])] : state.rooms});
    }
    if (action.type === 'restart-route') return result({...state, path: [START5]});
    if (action.type === 'undo') return result({...state, path: state.path.slice(0, Math.max(1, state.path.length - 1))});
    if (action.type === 'undo-link') return result({...state, links: state.links.slice(0, -1)});
    if (action.type === 'link') {
      if (![action.first, action.second].every((key) => state.rooms.includes(key))) {
        return notice('Choose two collected rooms.', 'Discover a grouping on the merge board before connecting it.');
      }
      const [from, to] = getPartition(action.first).length > getPartition(action.second).length
        ? [action.first, action.second] : [action.second, action.first];
      if (!isSingleMerge(from, to)) return notice('That is not a single-merge link.', 'One whole-group merge must connect the rooms. Do not split groups or skip a rank.');
      const link = edgeId(from, to);
      if (state.links.includes(link)) return notice('That link is already on your map.', 'Choose another pair of rooms.');
      return result({...state, links: [...state.links, link]});
    }
  }
  if (state.history && ['letters', 'slots', 'undo'].includes(action.type)) {
    if (level === 8 && ((state.task !== 1 && action.type === 'letters')
        || (state.task !== 2 && action.type === 'slots'))) {
      throw new Error('That control is not part of this signal puzzle.');
    }
    if (level === 5 && action.type === 'slots') throw new Error('This mission relabels letters only.');
    if (action.type === 'undo') return result({...state, history: state.history.slice(0, Math.max(1, state.history.length - 1))});
    const next = actOnLift(currentLift(state), action.type === 'slots' ? 'slots' : [action.first, action.second]);
    return result({...state, history: [...state.history, next]});
  }
  if (level === 5 && action.type === 'check') {
    const permutation = currentLift(state).permutation;
    const route = actionRoute(level, state).map((key) => relabel(key, permutation));
    const correct = state.stage === 0 ? same(route, ROUTE_TARGET)
      : route.at(-1) === PAIR && route[1] !== FIXED_ROUTE[1];
    if (!correct) return notice('Not quite the requested action.', state.stage === 0
      ? 'Match the intermediate checkpoint as well as the final grouping.'
      : 'The final grouping must be ac | bd, but the intermediate checkpoint must change.');
    return result({...state, stage: state.stage + 1,
      history: state.stage === 0 ? [identityLift()] : state.history});
  }
  if (level === 6 && action.type === 'check') {
    const lift = currentLift(state);
    if (!same(lift.permutation, [1, 3, 2, 4]) || !same(orderedImage(lift), [[3, 4], [1, 2]])) {
      return notice('Check both parts of the target.', 'The letters must swap only b and c, while slot A holds cd and slot B holds ab. A visually matching unordered grouping is not enough.');
    }
    return result({...state, stage: 1});
  }
  if (level === 7) {
    if (action.type === 'predict' && ['same', 'different'].includes(action.value)) return result({...state, prediction: action.value});
    if (action.type === 'step') return state.prediction
      ? result({...state, step: Math.min(2, state.step + 1)})
      : notice('Make a prediction first.', 'Will the two orders give the same ordered partition?');
    if (action.type === 'undo') return result({...state, step: Math.max(0, state.step - 1)});
    if (action.type === 'check') {
      if (state.step !== 2) return notice('Follow both paths first.', 'Run both steps before checking the prediction.');
      const [left, right] = squarePaths(state.round);
      const answer = same(orderedImage(left), orderedImage(right)) ? 'same' : 'different';
      if (state.prediction !== answer) return notice('Compare the two results again.', state.round === 0
        ? 'Slot position and letter identity are independent: these operations commute.'
        : 'These two swaps share a letter. Their order changes the result.');
      return result({round: state.round + 1, step: state.round === 0 ? 0 : 2, prediction: state.round === 0 ? null : state.prediction});
    }
  }
  if (level === 8) {
    if (action.type === 'weight' && state.task === 0 && [0, 1].includes(action.index) && [-1, 0, 1].includes(action.value)) {
      const coefficients = [...state.coefficients];
      coefficients[action.index] = action.value;
      return result({...state, coefficients});
    }
    if (action.type === 'sector-predict' && state.task === 2 && [0, 1].includes(action.index) && [-1, 1].includes(action.value)) {
      const predictions = [...state.predictions];
      predictions[action.index] = action.value;
      return result({...state, predictions});
    }
    if (action.type === 'check') {
      if (state.task === 0 && (state.coefficients[0] === 0 || state.coefficients[0] + state.coefficients[1] !== 0)) {
        return notice('Balance a nonzero signal.', 'The weights must add to zero, but they cannot both be zero.');
      }
      const image = cycleImage(currentLift(state));
      if (state.task === 1 && (image.pair !== PAIR || image.sign !== -1)) {
        return notice('Keep the destination, reverse the cycle.', 'Both conditions matter: the partition must still be ac | bd and the transported signal must be -z.');
      }
      if (state.task === 2 && (!currentLift(state).swapped
          || state.predictions[0] !== image.symmetric || state.predictions[1] !== image.antisymmetric)) {
        return notice('Swap the slots and compare the signals.', 'vAB + vBA is unchanged by exchange. vAB - vBA becomes its negative. Neither operation moves the underlying interval vertices.');
      }
      return result({...state, task: state.task + 1,
        history: state.task < 2 ? [identityLift()] : state.history});
    }
  }
  throw new Error('Unknown action for this mission.');
}

export function validChallenge(level, state) {
  if (!state || typeof state !== 'object') return false;
  const oneOf = (value, values) => values.includes(value);
  const distinctSubset = (array, values) => Array.isArray(array)
    && new Set(array).size === array.length && array.every((key) => values.includes(key));
  const historyValid = (history) => Array.isArray(history) && history.length > 0
    && same(history[0], identityLift())
    && history.every((lift) => lift && validPermutation(lift.permutation) && typeof lift.swapped === 'boolean')
    && history.slice(1).every((lift, index) => {
      const previous = history[index];
      return same(lift.permutation, previous.permutation) && lift.swapped !== previous.swapped
        || lift.swapped === previous.swapped && POINT_SWAPS.some(([a, b]) =>
          same(lift.permutation, swapLetters(previous.permutation, a, b)));
    });
  if (level === 4) {
    const keys = fivePartitions.map(keyOf);
    return Array.isArray(state.path) && state.path.length > 0 && state.path.length <= 5 && state.path[0] === START5
      && state.path.every((key) => keys.includes(key))
      && state.path.slice(1).every((key, index) => isSingleMerge(state.path[index], key))
      && distinctSubset(state.rooms, INTERIOR) && distinctSubset(state.links, INTERIOR_LINKS)
      && state.links.every((link) => link.split('>').every((key) => state.rooms.includes(key)))
      && typeof state.open === 'boolean';
  }
  if (level === 5 || level === 6) {
    if (!oneOf(state.stage, level === 5 ? [0, 1, 2] : [0, 1]) || !historyValid(state.history)) return false;
    const lift = currentLift(state);
    if (level === 5) return state.history.every((item) => !item.swapped)
      && (state.stage !== 2 || relabel(PAIR, lift.permutation) === PAIR && relabel(FIXED_ROUTE[1], lift.permutation) !== FIXED_ROUTE[1]);
    return state.stage !== 1 || same(lift.permutation, [1, 3, 2, 4]) && same(orderedImage(lift), [[3, 4], [1, 2]]);
  }
  if (level === 7) return oneOf(state.round, [0, 1, 2]) && oneOf(state.step, [0, 1, 2])
    && oneOf(state.prediction, [null, 'same', 'different']) && (state.step === 0 || state.prediction !== null)
    && (state.round !== 2 || state.step === 2 && state.prediction === 'different');
  if (level === 8) return oneOf(state.task, [0, 1, 2, 3]) && historyValid(state.history)
    && Array.isArray(state.coefficients) && state.coefficients.length === 2 && state.coefficients.every((n) => oneOf(n, [-1, 0, 1]))
    && Array.isArray(state.predictions) && state.predictions.length === 2 && state.predictions.every((n) => oneOf(n, [null, -1, 1]))
    && (state.task !== 1 || state.history.every((lift) => !lift.swapped))
    && (state.task === 0 || state.coefficients[0] !== 0 && state.coefficients[0] + state.coefficients[1] === 0)
    && (state.task < 2 || state.history.every((lift) => same(lift.permutation, IDENTITY)))
    && (state.task !== 3 || currentLift(state).swapped && same(state.predictions, [1, -1]));
  return false;
}
