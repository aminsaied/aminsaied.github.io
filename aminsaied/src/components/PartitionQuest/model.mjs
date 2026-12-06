import {getPartition, keyOf, labelOf, merge, partitions, refines, isSingleMerge} from './lattice.mjs';
import {
  challengeFeedback, challengeHint, challengeSolved, initialChallenge, reduceChallenge, validChallenge,
} from './chapter.mjs';
export {canonical, edges, getPartition, isSingleMerge, keyOf, labelOf, merge, partitions, refines, spokenLabel} from './lattice.mjs';

export const START = '1|2|3|4';
export const TARGET = '13|24';
export const FINISH = '1234';
export const SAVE_KEY = 'partition-quest-v1';

const byKey = new Map(partitions.map((partition) => [keyOf(partition), partition]));

export const sameRoute = (first, second) =>
  first.length === second.length && first.every((key, index) => key === second[index]);

export function initialGame() {
  return {
    version: 2,
    level: 1,
    completed: 0,
    path: [START],
    firstRoute: null,
    secondRoute: null,
    chain: [START],
    discovered: [START],
    revealMap: false,
    advancedDone: [],
    challenge: initialChallenge(4),
  };
}

export function isSolved(game) {
  if (game.level >= 4) return challengeSolved(game.level, game.challenge);
  if (game.level === 3) return game.chain.at(-1) === FINISH;
  if (game.path.at(-1) !== TARGET) return false;
  return game.level === 1 || !sameRoute(game.path, game.firstRoute);
}

export function move(game, first, second) {
  if (game.level >= 3 || game.path.at(-1) === TARGET) {
    throw new Error('This mission is not accepting another merge.');
  }
  const next = merge(game.path.at(-1), first, second);
  const path = [...game.path, next];
  const result = {
    ...game,
    path,
    discovered: [...new Set([...game.discovered, next])],
  };
  if (next === TARGET && game.level === 1) {
    result.firstRoute = game.firstRoute ?? path;
    result.completed = Math.max(game.completed, 1);
  } else if (next === TARGET && !sameRoute(path, game.firstRoute)) {
    result.secondRoute = game.secondRoute ?? path;
    result.completed = Math.max(game.completed, 2);
    result.revealMap = true;
  }
  return result;
}

export function levelUnlocked(game, level) {
  return Number.isInteger(level) && level >= 1 && level <= 8
    && (level <= 3 ? level <= game.completed + 1 : level === 4 || game.advancedDone.includes(level - 1));
}

export function enterLevel(game, level) {
  if (!levelUnlocked(game, level)) {
    throw new Error('Finish the preceding mission to open this level.');
  }
  return {
    ...game,
    level,
    path: [START],
    chain: [START],
    revealMap: game.revealMap || level === 3,
    challenge: initialChallenge(Math.max(4, level)),
  };
}

export function playChallenge(game, action) {
  const result = reduceChallenge(game.level, game.challenge, action);
  return {
    game: {...game, challenge: result.state,
      advancedDone: challengeSolved(game.level, result.state)
        ? [...new Set([...game.advancedDone, game.level])].sort((a, b) => a - b) : game.advancedDone},
    feedback: result.feedback,
  };
}

export function undo(game) {
  if (game.level >= 4) return playChallenge(game, {type: 'undo'}).game;
  const field = game.level === 3 ? 'chain' : 'path';
  return {...game, [field]: game[field].slice(0, Math.max(1, game[field].length - 1))};
}

export function chainChoices(game) {
  if (!game.firstRoute || !game.secondRoute) {
    throw new Error('The chain mission needs two discovered routes.');
  }
  return [TARGET, game.firstRoute[1], FINISH, '12|34', game.secondRoute[1]];
}

export function chooseCheckpoint(game, key) {
  if (game.level !== 3 || !chainChoices(game).includes(key)) {
    throw new Error('Choose a checkpoint from the chain mission.');
  }
  const current = game.chain.at(-1);
  if (!isSingleMerge(current, key)) {
    return {
      game,
      feedback: refines(current, key)
        ? {
          title: 'That skips a checkpoint.',
          text: 'It can appear later in a chain, but this mission records every single merge. Choose a grouping with exactly one fewer group.',
          kind: 'notice',
        }
        : {
          title: 'Those checkpoints are on different branches.',
          text: 'Getting there would have to split a group you already joined. A merge-only route cannot include both of these groupings in this order.',
          kind: 'notice',
        },
    };
  }
  const chain = [...game.chain, key];
  return {
    game: {
      ...game,
      chain,
      completed: key === FINISH ? 3 : game.completed,
      discovered: [...new Set([...game.discovered, key])],
    },
    feedback: key === FINISH ? null : {
      title: 'That checkpoint fits.',
      text: 'One whole-group merge connects it to the previous checkpoint. Keep going until all four points share a group.',
      kind: 'info',
    },
  };
}

export function missionFeedback(game) {
  if (game.level >= 4) return challengeFeedback(game.level, game.challenge);
  if (isSolved(game)) {
    if (game.level === 1) return {
      title: 'You made a partition.',
      text: 'Every number belongs to exactly one group. Moving the bubbles around would not change the grouping. The map has recorded the route you took.',
      kind: 'success',
    };
    if (game.level === 2) return {
      title: 'Same destination. Different route.',
      text: 'You changed which pair joined first, not the final grouping. Both routes meet at the same room on the map. This branching map is the partition lattice.',
      kind: 'success',
    };
    return {
      title: 'You collected a chain.',
      text: 'These checkpoints fit into one merge-only history. Your route includes every step, so it is a maximal chain. A grouping remembers who is together; a chain also remembers the intermediate groupings.',
      kind: 'success',
    };
  }
  if (game.level === 3) return {
    title: 'A route is made of compatible checkpoints.',
    text: 'Choose a card that is exactly one merge after your last checkpoint. Some cards are on another branch; some skip a step. You can try either and see why.',
    kind: 'info',
  };
  const current = game.path.at(-1);
  if (!refines(current, TARGET)) return {
    title: 'This route cannot reach the target by merging.',
    text: 'You joined numbers that the target keeps apart. Merging cannot separate them again. Use Undo to return to the last grouping and try another pair.',
    kind: 'notice',
  };
  if (current === TARGET) return {
    title: 'That is your original route.',
    text: 'The destination is right, but the intermediate grouping is the same as before. Try again and join the other pair first.',
    kind: 'notice',
  };
  return {
    title: game.path.length === 1 ? 'One small rule.' : 'A new room on the map.',
    text: game.path.length === 1
      ? 'Choose one group, then choose another. They become a single group. You can only merge whole groups; Undo lets you explore without getting stuck.'
      : 'You used one merge, so there is one fewer group. The connecting line on the map records that move. Now make the other pair.',
    kind: 'info',
  };
}

export function hintFor(game) {
  if (game.level >= 4) return challengeHint(game.level, game.challenge);
  if (game.level === 3) {
    const next = chainChoices(game).find((key) => isSingleMerge(game.chain.at(-1), key));
    return next
      ? `Try ${labelOf(next)}. It has exactly one fewer group, without splitting any existing group.`
      : 'You have already reached the final checkpoint.';
  }
  if (!refines(game.path.at(-1), TARGET)) return 'Undo the last merge. Keep 1 with 3, and 2 with 4.';
  if (game.level === 2 && game.path.length === 1) {
    const first = getPartition(game.firstRoute[1]).find((block) => block.length === 2);
    const other = [1, 2, 3, 4].filter((point) => !first.includes(point));
    return `Your original route joined ${first.join(' and ')} first. This time, start with ${other.join(' and ')}.`;
  }
  if (game.path.at(-1) === TARGET) return 'Use Try again, then begin with the other pair.';
  const groups = getPartition(game.path.at(-1));
  for (let first = 0; first < groups.length; first += 1) {
    for (let second = first + 1; second < groups.length; second += 1) {
      if (refines(merge(game.path.at(-1), first, second), TARGET)) {
        return `Join the group containing ${groups[first].join(', ')} to the group containing ${groups[second].join(', ')}.`;
      }
    }
  }
  throw new Error('A reachable target must have a next merge.');
}

export function restoreGame(serialized) {
  const saved = JSON.parse(serialized);
  if (saved?.version === 1 && (!Number.isInteger(saved.level) || saved.level < 1 || saved.level > 3)) {
    throw new Error('Saved progress does not match the original chapter.');
  }
  const game = saved?.version === 1
    ? {...saved, version: 2, advancedDone: [], challenge: initialChallenge(4)} : saved;
  const validRoute = (route) => Array.isArray(route) && route.length >= 1 && route.length <= 4
    && route[0] === START && route.every((key) => byKey.has(key))
    && route.slice(1).every((key, index) => isSingleMerge(route[index], key));
  const winningRoute = (route) => validRoute(route) && route.at(-1) === TARGET;
  if (!game || game.version !== 2 || !Number.isInteger(game.level)
      || !Number.isInteger(game.completed) || game.completed < 0 || game.completed > 3
      || !Array.isArray(game.advancedDone)
      || game.advancedDone.some((level, index) => level !== index + 4)
      || game.advancedDone.length > 5 || !levelUnlocked(game, game.level)
      || !validChallenge(Math.max(4, game.level), game.challenge)
      || (game.level >= 4 && challengeSolved(game.level, game.challenge) && !game.advancedDone.includes(game.level))
      || !validRoute(game.path) || !validRoute(game.chain)
      || typeof game.revealMap !== 'boolean'
      || !Array.isArray(game.discovered) || game.discovered.length > 15
      || !game.discovered.every((key) => byKey.has(key))
      || new Set(game.discovered).size !== game.discovered.length
      || (game.firstRoute !== null && !winningRoute(game.firstRoute))
      || (game.secondRoute !== null && (!winningRoute(game.secondRoute)
        || !game.firstRoute || sameRoute(game.firstRoute, game.secondRoute)))
      || (game.completed >= 1 && !game.firstRoute)
      || (game.completed >= 2 && !game.secondRoute)
      || ![...game.path, ...game.chain, ...(game.firstRoute ?? []), ...(game.secondRoute ?? [])]
        .every((key) => game.discovered.includes(key))) {
    throw new Error('Saved progress does not match this chapter.');
  }
  return {
    version: 2, level: game.level, completed: game.completed, path: game.path,
    firstRoute: game.firstRoute, secondRoute: game.secondRoute, chain: game.chain,
    discovered: game.discovered, revealMap: game.revealMap,
    advancedDone: game.advancedDone, challenge: game.challenge,
  };
}
