import {actOnMatching, matchings} from '../WhitneyLab/model.mjs';

export const identity = [1, 2, 3, 4];
export const doubleSwap = [2, 1, 4, 3];

export function identifyPairing(pairs) {
  if (!Array.isArray(pairs) || pairs.length > 2
      || pairs.some((pair) => !Array.isArray(pair) || pair.length !== 2
        || pair.some((point) => !Number.isInteger(point) || point < 1 || point > 4))
      || new Set(pairs.flat()).size !== pairs.length * 2) {
    throw new Error('A pairing uses each of the four points at most once.');
  }
  if (pairs.length < 2) return null;
  const canonical = pairs.map((pair) => [...pair].sort((a, b) => a - b))
    .sort((a, b) => a[0] - b[0]);
  const index = matchings.findIndex((matching) => JSON.stringify(matching) === JSON.stringify(canonical));
  if (index < 0) throw new Error('The completed pairing is not a matching of the four points.');
  return index;
}

export function initialPairingPlay() {
  return {pairs: [], discovered: [], selected: null, notice: 'Connect two points. Then connect the other two.'};
}

function connectPair(state, from, to) {
  for (const point of [from, to]) {
    if (!Number.isInteger(point) || point < 1 || point > 4) throw new Error('Unknown point.');
  }
  if (from === to) {
    return {...state, selected: null, notice: 'A pair needs two different points. Try another point.'};
  }
  if (state.pairs.flat().some((point) => point === from || point === to)) {
    return {...state, selected: null, notice: 'That point already has a partner. Undo a connection, or start another pairing.'};
  }
  const pairs = [...state.pairs, [from, to]];
  const index = identifyPairing(pairs);
  if (index === null) {
    return {...state, pairs, selected: null, notice: 'One pair connected. Join the two remaining points.'};
  }
  if (state.discovered.includes(index)) {
    return {...state, pairs, selected: null, notice: 'You already found this way. Your collection is unchanged.'};
  }
  const discovered = [...state.discovered, index];
  return {
    pairs, discovered, selected: null,
    notice: discovered.length === 3 ? 'All three found! Each pairing is saved in your collection.'
      : `A new way! You have found ${discovered.length} of the three pairings.`,
  };
}

export function pairingPlayReducer(state, action) {
  switch (action.type) {
    case 'pick': {
      const point = action.point;
      if (!Number.isInteger(point) || point < 1 || point > 4) throw new Error('Unknown point.');
      if (state.pairs.flat().includes(point)) {
        return {...state, selected: null, notice: `Point ${point} already has a partner. Undo a connection to change it.`};
      }
      if (state.selected === point) {
        return {...state, selected: null, notice: 'Selection cleared. Choose a point to begin.'};
      }
      return state.selected === null
        ? {...state, selected: point, notice: `Point ${point} is selected. Choose its partner.`}
        : connectPair(state, state.selected, point);
    }
    case 'connect':
      return connectPair(state, action.from, action.to);
    case 'new':
      return {...state, pairs: [], selected: null, notice: 'A fresh board. Your discovered pairings are still on the shelf.'};
    case 'undo':
      return {...state, pairs: state.pairs.slice(0, -1), selected: null,
        notice: 'Connection undone. Your discovered pairings are kept.'};
    case 'cancel':
      return {...state, selected: null, notice: 'Connection canceled. Drag onto another point, or tap two points.'};
    case 'recall':
      if (!state.discovered.includes(action.index)) throw new Error('That pairing has not been discovered.');
      return {...state, pairs: matchings[action.index].map((pair) => [...pair]), selected: null,
        notice: 'Back to a pairing you found. Try another way whenever you like.'};
    default:
      throw new Error('Unknown pairing-board action.');
  }
}

export function intervalVertices(index) {
  if (!Number.isInteger(index) || !matchings[index]) {
    throw new Error('Unknown four-point matching.');
  }
  const [first, second] = matchings[index];
  return [
    [first, ...second.map((point) => [point])],
    [...first.map((point) => [point]), second],
  ];
}

// Each ordered copy uses the canonical interval cycle, independent of slot order.
export function projectedCopies(index, permutation, swapSlots, sector) {
  if (!['symmetric', 'antisymmetric'].includes(sector)) {
    throw new Error('Unknown block-action sector.');
  }
  const action = actOnMatching(index, permutation);
  const input = sector === 'symmetric' ? [1, 1] : [1, -1];
  const numerators = [0, 0];
  input.forEach((value, slot) => {
    const targetSlot = slot ^ Number(action.swapsBlocks) ^ Number(swapSlots);
    numerators[targetSlot] = action.sign * value;
  });
  return {target: action.target, numerators, denominator: 2};
}

export function blocksOfProfile(profile) {
  if (!Array.isArray(profile) || profile.length === 0
      || profile.some((part) => !Number.isSafeInteger(part) || part < 1)) {
    throw new Error('A block profile must contain positive integer sizes.');
  }
  let point = 0;
  return profile.map((length) => Array.from({length}, () => ++point));
}
