import {levelById, sampleProof} from './content.mjs';
import {checkMockProof, evaluateMockProof, MAX_PROOF_LENGTH} from './mockServer.mjs';
import {evaluateConstruction, sampleConstruction} from './visualPuzzles.mjs';

export function evaluateAttempt(id, source) {
  if (!Object.hasOwn(levelById, id)) throw new Error('Unknown FI Atlas level.');
  if (typeof source !== 'string' || source.length > MAX_PROOF_LENGTH) throw new Error('Invalid or oversized challenge attempt.');
  const level = levelById[id];
  return level.kind === 'visual' ? evaluateConstruction(level.puzzle, source) : evaluateMockProof(id, source);
}

export function checkAttempt(options) {
  if (levelById[options.levelId]?.kind !== 'visual') return checkMockProof(options);
  return Promise.resolve().then(() => {
    if (options.signal?.aborted) throw new DOMException('Check cancelled', 'AbortError');
    return evaluateAttempt(options.levelId, options.source);
  });
}

export const sampleAttempt = (level) => level.kind === 'visual' ? sampleConstruction(level.puzzle) : sampleProof(level);
