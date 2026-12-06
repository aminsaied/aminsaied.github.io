import {getPartition, isSingleMerge, keyOf} from '../PartitionQuest/lattice.mjs';
import {boards} from '../PartitionBuilder/model.mjs';
import {extraLevels, extraSnapshot, extraSolved, initialExtra, isExtra, orbitMatches} from './symmetry.mjs';
import {initialMaze, mazeLevels, mazeSnapshot} from './maze.mjs';

export const SAVE_KEY = 'partition-worlds-v1';
export const pieceworkLevels = [
  {
    id: 'first-pieces', name: 'First pieces', kind: 'tiles', degree: 3,
    mission: 'Fit the five pieces into the lattice. Each line merges two groups.',
    pieces: ['12|3', '123', '1|23', '1|2|3', '13|2'],
    discovery: 'The three middle pieces can trade places. Connections matter, not left-to-right order.',
  },
  {
    id: 'broken-branches', name: 'Broken branches', kind: 'tiles', degree: 4,
    mission: 'Repair five gaps. Use the connected pieces to work out what belongs where.',
    pieces: ['13|24', '123|4', '1|234', '12|34', '124|3'],
    discovery: 'Each line merges two whole groups. The neighboring pieces determine these missing pieces.',
  },
  {
    id: 'star-trail', name: 'Star trail', kind: 'merge', degree: 4,
    mission: 'Join groups to reach the bottom with at least 3 stars.',
    start: '1|2|3|4', finish: '1234', target: 3,
    stars: {'12|3|4': 1, '1|2|34': 1, '1|23|4': 1, '12|34': 2, '123|4': 1, '1|234': 1},
    discovery: 'Different chains can reach the same destination. Your checkpoints make this route your own.',
  },
  {
    id: 'break-trail', name: 'Break trail', kind: 'split', degree: 4,
    mission: 'Climb to four singletons with exactly 3 stars. Split one group at a time.',
    start: '1234', finish: '1|2|3|4', target: 3, exact: true,
    stars: {'12|34': 1, '13|24': 2, '14|23': 2, '13|2|4': 1, '1|24|3': 2, '14|2|3': 1, '1|23|4': 1},
    discovery: 'Splitting reverses a merge. A split can separate non-neighboring numbers, such as 13 from 24.',
  },
];
export const levels = [...pieceworkLevels.map((level) => ({...level, world: 0})), ...extraLevels, ...mazeLevels];

export function levelById(id) {
  const level = levels.find((candidate) => candidate.id === id);
  if (!level) throw new Error('Unknown partition level.');
  return level;
}

export const initialLevel = (level) => level.kind === 'maze' ? initialMaze()
  : isExtra(level) ? initialExtra() : level.kind === 'tiles' ? {moves: []} : {path: [level.start]};
export const initialWorlds = () => ({
  version: 4,
  levels: Object.fromEntries(levels.map((level) => [level.id, initialLevel(level)])),
  completed: [],
});

export function placedTiles(level, state) {
  const fixed = boards[level.degree].keys.filter((key) => !level.pieces.includes(key)).map((key) => [key, key]);
  return Object.fromEntries([...fixed, ...state.moves.map(({slot, key}) => [slot, key])]);
}

export function tileFits(level, state, slot, key) {
  if (!level.pieces.includes(slot) || !level.pieces.includes(key)) return false;
  const placed = placedTiles(level, state);
  if (placed[slot] || Object.values(placed).includes(key)
      || getPartition(slot).length !== getPartition(key).length) return false;
  // Preserve both edges and non-edges; horizontal ordering is not mathematical data.
  return Object.entries(placed).every(([otherSlot, otherKey]) =>
    isSingleMerge(slot, otherSlot) === isSingleMerge(key, otherKey)
      && isSingleMerge(otherSlot, slot) === isSingleMerge(otherKey, key));
}

export function placeTile(level, state, slot, key) {
  if (!tileFits(level, state, slot, key)) {
    return {error: 'That does not fit. Match the group count and connected pieces.'};
  }
  return {state: {moves: [...state.moves, {slot, key}]}};
}

export function splitGroup(key, chosen) {
  const blocks = getPartition(key);
  if (!Array.isArray(chosen) || !chosen.length || new Set(chosen).size !== chosen.length) {
    throw new Error('Choose some, but not all, points from one group.');
  }
  const block = blocks.find((candidate) => chosen.every((point) => candidate.includes(point)));
  if (!block || chosen.length === block.length) throw new Error('Leave at least one point in the original group.');
  return keyOf([...blocks.filter((candidate) => candidate !== block), chosen, block.filter((point) => !chosen.includes(point))]);
}

export function moveAlong(level, state, next) {
  const current = state.path.at(-1);
  if (!boards[level.degree].keys.includes(next) || current === level.finish
      || !(level.kind === 'merge' ? isSingleMerge(current, next) : isSingleMerge(next, current))) {
    return {error: level.kind === 'merge' ? 'Join exactly two whole groups.' : 'Split exactly one group into two nonempty groups.'};
  }
  return {state: {path: [...state.path, next]}};
}

export function score(level, state) {
  return level.kind === 'tiles' ? state.moves.length
    : state.path.reduce((sum, key) => sum + (level.stars[key] ?? 0), 0);
}

export function solved(level, state) {
  if (level.kind === 'maze') return mazeSnapshot(level, state).position === level.finish;
  if (isExtra(level)) return extraSolved(level, state);
  return level.kind === 'tiles' ? state.moves.length === level.pieces.length
    : state.path.at(-1) === level.finish
      && (level.exact ? score(level, state) === level.target : score(level, state) >= level.target);
}

export function undo(level, state) {
  if (isExtra(level)) return {actions: state.actions.slice(0, -1)};
  return level.kind === 'tiles' ? {moves: state.moves.slice(0, -1)}
    : {path: state.path.slice(0, Math.max(1, state.path.length - 1))};
}

export function saveLevel(game, level, state) {
  return {...game, levels: {...game.levels, [level.id]: state},
    completed: solved(level, state) ? [...new Set([...game.completed, level.id])] : game.completed};
}

export function restoreWorlds(serialized) {
  const saved = JSON.parse(serialized);
  if (!saved || ![1, 2, 3, 4].includes(saved.version) || !saved.levels || !Array.isArray(saved.completed)
      || new Set(saved.completed).size !== saved.completed.length
      || !saved.completed.every((id) => levels.some((level) => level.id === id
        && (saved.version >= 2 || level.world === 0) && (saved.version >= 4 || level.kind !== 'maze')))) {
    throw new Error('Saved progress does not match these worlds.');
  }
  const restored = initialWorlds();
  for (const level of levels) {
    if (level.kind === 'maze') {
      if (saved.version >= 4) {
        mazeSnapshot(level, saved.levels[level.id]);
        restored.levels[level.id] = {actions: [...saved.levels[level.id].actions]};
      }
      continue;
    }
    if (saved.version === 1 && isExtra(level)) continue;
    const state = saved.levels[level.id];
    if (isExtra(level)) {
      const snapshot = extraSnapshot(level, state);
      restored.levels[level.id] = {actions: saved.version < 3 && level.kind === 'orbit' && orbitMatches(level, snapshot)
        ? [...state.actions, {type: 'check-orbit'}] : state.actions};
      continue;
    }
    const entries = level.kind === 'tiles' ? state?.moves : state?.path;
    if (!Array.isArray(entries) || entries.length > (level.kind === 'tiles' ? level.pieces.length : level.degree)
        || (level.kind !== 'tiles' && entries[0] !== level.start)) {
      throw new Error(`Invalid saved route or pieces in ${level.name}.`);
    }
    let replay = initialLevel(level);
    for (const entry of level.kind === 'tiles' ? entries : entries.slice(1)) {
      const result = level.kind === 'tiles' ? placeTile(level, replay, entry?.slot, entry?.key)
        : moveAlong(level, replay, entry);
      if (result.error) throw new Error(`Invalid saved move in ${level.name}. ${result.error}`);
      replay = result.state;
    }
    restored.levels[level.id] = replay;
  }
  restored.completed = [...saved.completed];
  return restored;
}
