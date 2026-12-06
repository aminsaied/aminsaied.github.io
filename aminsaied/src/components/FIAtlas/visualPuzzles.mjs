export const pointLabel = (point) => Array.isArray(point) ? `(${point.join(', ')})` : String(point);

export function isInjection(images, size) {
  return images.every((image) => Number.isInteger(image) && image >= 0 && image < size)
    && new Set(images).size === images.length;
}

export function acceptedCard(puzzle, card) {
  return isInjection(card.images, card.size)
    && (puzzle.rule !== 'bijection' || card.images.length === card.size);
}

export function readConstruction(puzzle, source) {
  const count = puzzle.kind === 'wire' ? puzzle.sources.length : puzzle.cards.length;
  if (source === '') return {version: 1, choices: Array(count).fill(puzzle.kind === 'wire' ? null : false)};
  const state = JSON.parse(source);
  if (!state || state.version !== 1 || Object.keys(state).length !== 2
      || !Array.isArray(state.choices) || state.choices.length !== count
      || !state.choices.every((value) => puzzle.kind === 'wire'
        ? value === null || (Number.isInteger(value) && value >= 0 && value < puzzle.targets.length)
        : typeof value === 'boolean')) {
    throw new Error('Unrecognized visual construction. The saved connections have not been replaced.');
  }
  return state;
}

function requiredWires(puzzle) {
  const [first, second] = puzzle.maps ?? [];
  switch (puzzle.rule) {
    case 'inverse': return puzzle.sources.map((_, index) => first.images.indexOf(index));
    case 'composition': return first.images.map((image) => second.images[image]);
    case 'transport': return first.images;
    case 'basis': return puzzle.sources.map((basis) => {
      const image = basis.map((point) => first.images[point]);
      return puzzle.targets.findIndex((target) => target.every((point, index) => point === image[index]));
    });
    case 'bijection':
    case 'injection': return null;
    default: throw new Error(`Unknown construction rule: ${puzzle.rule}`);
  }
}

export function evaluateConstruction(puzzle, source) {
  const {choices} = readConstruction(puzzle, source);
  if (puzzle.kind === 'select') {
    const extra = choices.filter((chosen, index) => chosen && !acceptedCard(puzzle, puzzle.cards[index])).length;
    const missing = choices.filter((chosen, index) => !chosen && acceptedCard(puzzle, puzzle.cards[index])).length;
    const complete = extra === 0 && missing === 0;
    return {status: complete ? 'complete' : 'incomplete', matched: choices.filter(Boolean).length, goal: null,
      message: complete ? puzzle.success
        : `${extra ? `${extra} selected ${extra === 1 ? 'diagram does' : 'diagrams do'} not satisfy the rule. ` : ''}${missing ? `${missing} eligible ${missing === 1 ? 'diagram is' : 'diagrams are'} still missing. ` : ''}${puzzle.feedback}`};
  }
  const matched = choices.filter((choice) => choice !== null).length;
  const incomplete = (message) => ({status: 'incomplete', matched, goal: null, message});
  if (matched < choices.length) return incomplete(`Connect every source first: ${matched} of ${choices.length} wires placed. Each source needs one destination.`);
  if (!isInjection(choices, puzzle.targets.length)) {
    return incomplete('There is a collision: two source points share a destination. Rewire one of them so their images are distinct.');
  }
  if (puzzle.rule === 'bijection' && new Set(choices).size !== puzzle.targets.length) {
    return incomplete('A bijection must reach every target point, not just avoid collisions.');
  }
  const required = requiredWires(puzzle);
  const wrong = required?.findIndex((destination, index) => destination !== choices[index]) ?? -1;
  if (wrong !== -1) return incomplete(`Revisit the wire from ${pointLabel(puzzle.sources[wrong])}. ${puzzle.feedback}`);
  return {status: 'complete', matched, goal: null, message: puzzle.success};
}

export function sampleConstruction(puzzle) {
  const choices = puzzle.kind === 'select' ? puzzle.cards.map((card) => acceptedCard(puzzle, card))
    : requiredWires(puzzle) ?? puzzle.sources.map((_, index) => (index + 1) % puzzle.targets.length);
  return JSON.stringify({version: 1, choices});
}

export function describeConstruction(puzzle, source) {
  const {choices} = readConstruction(puzzle, source);
  return puzzle.kind === 'select'
    ? puzzle.cards.filter((_, index) => choices[index]).map((card) => card.label).join('\n')
    : choices.map((destination, index) => `${pointLabel(puzzle.sources[index])} → ${destination === null ? '?' : pointLabel(puzzle.targets[destination])}`).join('\n');
}
