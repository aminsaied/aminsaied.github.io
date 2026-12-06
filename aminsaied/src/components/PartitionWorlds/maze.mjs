import {boards} from '../PartitionBuilder/model.mjs';
import {getPartition, keyOf, refines} from '../PartitionQuest/lattice.mjs';

export const mazeWorld = {
  id: 5, name: 'Shifting mazes', theme: 'maze', subtitle: 'Move the world. Find a way.',
  description: 'Walk around walls, shift the lattice, and escape through ordered rooms.',
};
export const locationOf = (room, key) => `${room}:${key}`;
export const readLocation = (location) => {
  const [room, key] = location.split(':');
  return {room: Number(room), key};
};
export const edgeKey = (a, b) => [a, b].sort().join('>');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const identity = (degree) => Array.from({length: degree}, (_, i) => i + 1);
export const permutePartition = (key, permutation) =>
  keyOf(getPartition(key).map((block) => block.map((point) => permutation[point - 1])));

const symbols = [
  {id: 'swap-1-2', kind: 'symbols', label: 'Swap 1 & 2', permutation: [2, 1, 3, 4]},
  {id: 'swap-2-3', kind: 'symbols', label: 'Swap 2 & 3', permutation: [1, 3, 2, 4]},
];
const blockGate = {id: 'swap-blocks', kind: 'blocks', label: 'Swap block slots'};
const pairGate = {id: 'exchange-pairs', kind: 'symbols', label: '1 with 3, 2 with 4', permutation: [3, 4, 1, 2]};
const orderedRooms = [[[1, 2], [3, 4]], [[3, 4], [1, 2]]];
const T = '1|2|3|4', A = '12|3|4', B = '1|2|34', G = '12|34';

function defineMaze(spec) {
  const rooms = spec.rooms ?? [null];
  const keys = boards[spec.degree].keys.filter((key) => !spec.rooms || refines(key, keyOf(spec.rooms[0])));
  const covers = boards[spec.degree].edges.filter(([a, b]) => keys.includes(a) && keys.includes(b));
  const connections = rooms.flatMap((_, room) => covers.map(([a, b]) => [locationOf(room, a), locationOf(room, b)]));
  const passages = spec.passages.flatMap((edges, room) => edges.map(([a, b]) => [locationOf(room, a), locationOf(room, b)]));
  const connectionKeys = new Set(connections.map(([a, b]) => edgeKey(a, b)));
  if (spec.passages.length !== rooms.length || passages.some(([a, b]) => !connectionKeys.has(edgeKey(a, b)))) {
    throw new Error(`Invalid passage in ${spec.id}.`);
  }
  const open = new Set(passages.map(([a, b]) => edgeKey(a, b)));
  return {...spec, kind: 'maze', world: 5, rooms, keys, covers, connections, passages,
    locations: rooms.flatMap((_, room) => keys.map((key) => locationOf(room, key))),
    walls: connections.filter(([a, b]) => !open.has(edgeKey(a, b)))};
}

export const mazeLevels = [
  defineMaze({
    id: 'first-breach', name: 'First breach', degree: 3, start: '0:1|2|3', finish: '0:123', minimum: 3,
    mission: 'The path is blocked. Carry yourself across the wall by swapping symbols.',
    gates: [{id: 'swap-2-3', kind: 'symbols', label: 'Swap 2 & 3', permutation: [1, 3, 2]}],
    passages: [[['1|2|3', '12|3'], ['13|2', '123'], ['1|23', '123']]],
    clue: 'First walk onto the branch you can reach. A symbol swap can carry you onto another branch.',
    discovery: 'Walk, shift, walk. The walls stayed fixed while your permutation carried you onto another branch.',
  }),
  defineMaze({
    id: 'wrong-turn', name: 'Wrong turn', degree: 4, start: `0:${T}`, finish: '0:1234', minimum: 6,
    mission: 'Several doors open. Find the right place to shift before heading for the exit.',
    gates: symbols,
    passages: [[
      [T, '13|2|4'], [T, '14|2|3'], [T, '1|23|4'], [T, '1|24|3'],
      ['12|3|4', '124|3'], ['12|3|4', '12|34'], ['13|2|4', '123|4'],
      ['1|23|4', '1|234'], ['1|24|3', '1|234'], ['1|2|34', '134|2'],
      ['1|2|34', '1|234'], ['14|23', '1234'],
    ]],
    clue: 'Work backward from the exit. Which two-block partition is its only open neighbor?',
    discovery: 'Both symbol switches mattered. The trick was choosing where to stand before shifting.',
  }),
  defineMaze({
    id: 'eight-steps', name: 'Eight steps', degree: 4, start: `0:${T}`, finish: '0:1234', minimum: 8, limit: 8,
    mission: 'Escape in eight moves. Sometimes the way down begins by walking back up.',
    gates: symbols,
    passages: [[
      [T, '1|23|4'], ['12|3|4', '124|3'], ['13|2|4', '123|4'],
      ['13|2|4', '134|2'], ['14|2|3', '134|2'], ['14|2|3', '14|23'],
      ['1|23|4', '123|4'], ['1|24|3', '124|3'], ['1|24|3', '1|234'],
      ['1|2|34', '134|2'], ['1|2|34', '1|234'], ['12|34', '1234'],
    ]],
    clue: 'The switches cannot change block sizes. To leave a triple for two pairs, you may need to split first.',
    discovery: 'You needed the detour. Permutations preserve block sizes; walking changes which blocks have merged.',
  }),
  defineMaze({
    id: 'other-side', name: 'The other side', degree: 4, rooms: orderedRooms,
    start: `0:${T}`, finish: `1:${G}`, minimum: 3, gates: [blockGate],
    mission: 'Same interval, different doors. Swap block slots to cross into the other ordered room.',
    passages: [[[T, A], [B, G]], [[T, B], [A, G]]],
    clue: 'Look at the doors around your landing point in the other room before switching.',
    discovery: 'A block swap changed your ordered room without changing the partition.',
  }),
  defineMaze({
    id: 'two-keys', name: 'Two keys', degree: 4, rooms: orderedRooms,
    start: `0:${T}`, finish: `0:${G}`, minimum: 4, limit: 4, gates: [pairGate, blockGate],
    mission: 'Escape in four moves. Both keys matter, even when the second room has no open doors.',
    passages: [[[T, A], [B, G]], []],
    clue: 'A block swap changes only the room. The symbol switch changes the room and the interior branch.',
    discovery: 'Neither key alone could free you. Together, the commuting actions traded branches in the same ordered room.',
  }),
];

export const initialMaze = () => ({actions: []});

function pointRoom(level, room, permutation) {
  if (!level.rooms[room]) return room;
  const blocks = level.rooms[room].map((block) => block.map((p) => permutation[p - 1]).sort((a, b) => a - b));
  const next = level.rooms.findIndex((candidate) => same(candidate, blocks));
  if (next < 0) throw new Error('This symbol action leaves the displayed interval copies.');
  return next;
}

export function mazeImage(level, location, permutation, swapped = false) {
  const {room, key} = readLocation(location);
  const nextRoom = pointRoom(level, room, permutation);
  return locationOf(swapped ? 1 - nextRoom : nextRoom, permutePartition(key, permutation));
}

export function gateDestination(level, location, gate) {
  return mazeImage(level, location, gate.permutation ?? identity(level.degree), gate.kind === 'blocks');
}

export function walkingNeighbors(level, location) {
  return level.passages.filter((edge) => edge.includes(location)).map((edge) => edge.find((p) => p !== location));
}

class MazeInputError extends Error {}
function applyAction(level, state, action) {
  if (!action || !['walk', 'gate'].includes(action.type)) throw new MazeInputError('Choose a passage or a permutation switch.');
  if (state.position === level.finish) throw new MazeInputError('You escaped. Replay to try a new route.');
  if (level.limit && state.moves >= level.limit) throw new MazeInputError('Out of moves. Undo a step or restart.');
  if (action.type === 'walk') {
    if (!level.locations.includes(action.to)) throw new MazeInputError('Choose a node in this maze.');
    if (!walkingNeighbors(level, state.position).includes(action.to)) {
      const connected = level.connections.some((edge) => edgeKey(...edge) === edgeKey(state.position, action.to));
      throw new MazeInputError(connected ? 'A wall blocks that passage. Try a different route or shift the lattice.'
        : 'Walk one edge at a time. The lit neighbors are your open passages.');
    }
    return {...state, position: action.to, moves: state.moves + 1, walked: state.walked + 1};
  }
  const gate = level.gates.find((item) => item.id === action.id);
  if (!gate) throw new MazeInputError('That permutation switch is not available here.');
  const position = gateDestination(level, state.position, gate);
  if (position === state.position) throw new MazeInputError('This switch fixes your current partition. Walk somewhere else first; no move was spent.');
  return {...state, position, moves: state.moves + 1, shifted: state.shifted + 1,
    permutation: gate.permutation ? state.permutation.map((p) => gate.permutation[p - 1]) : state.permutation,
    swapped: gate.kind === 'blocks' ? !state.swapped : state.swapped};
}

export function mazeSnapshot(level, progress) {
  if (!progress || !Array.isArray(progress.actions)) throw new Error(`Invalid maze history in ${level.name}.`);
  return progress.actions.reduce((state, action) => applyAction(level, state, action),
    {position: level.start, permutation: identity(level.degree), swapped: false, moves: 0, walked: 0, shifted: 0});
}

export function mazeMove(level, progress, action) {
  const state = mazeSnapshot(level, progress);
  try {
    applyAction(level, state, action);
    return {state: {actions: [...progress.actions, action]}};
  } catch (error) {
    if (!(error instanceof MazeInputError)) throw error;
    return {error: error.message};
  }
}

export function solveMaze(level, start = level.start, gateIds = level.gates.map((gate) => gate.id)) {
  const queue = [{position: start, path: []}], seen = new Set([start]);
  for (let i = 0; i < queue.length; i += 1) {
    const {position, path} = queue[i];
    if (position === level.finish) return path;
    const moves = walkingNeighbors(level, position).map((to) => ({to, action: {type: 'walk', to}}));
    for (const gate of level.gates.filter((item) => gateIds.includes(item.id))) {
      moves.push({to: gateDestination(level, position, gate), action: {type: 'gate', id: gate.id}});
    }
    for (const {to, action} of moves) if (!seen.has(to)) {
      seen.add(to);
      queue.push({position: to, path: [...path, action]});
    }
  }
  return null;
}

export function mazeHint(level, state) {
  const solution = solveMaze(level, state.position);
  if (!solution) return 'There is no route from here. Undo a move to return to an earlier position.';
  if (!solution.length) return 'You are already at the exit.';
  if (level.limit && solution.length > level.limit - state.moves) {
    return `You need at least ${solution.length} more moves, but only ${level.limit - state.moves} remain. Undo and try another route.`;
  }
  const next = solution[0];
  if (next.type === 'gate') return `Next step: ${level.gates.find((gate) => gate.id === next.id).label}.`;
  const {key, room} = readLocation(next.to);
  return `Next step: walk to ${key}${level.rooms.length > 1 ? ` in room ${room === 0 ? 'A' : 'B'}` : ''}.`;
}
