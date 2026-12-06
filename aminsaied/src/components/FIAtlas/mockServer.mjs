import {levelById, proofPaths} from './content.mjs';

export const MAX_PROOF_LENGTH = 5000;

function commands(source) {
  return source.split('\n')
    .map((line) => line.replace(/--.*$/, ''))
    .join('\n').split(/[;\n]/)
    .map((line) => line.trim().replace(/\s+/g, ' ').replace(/\s*,\s*/g, ', '))
    .filter(Boolean);
}

// Deliberately a scripted adapter, not a Lean parser or proof checker.
export function evaluateMockProof(levelId, source) {
  if (!Object.hasOwn(levelById, levelId)) throw new Error('Unknown FI Atlas level.');
  const level = levelById[levelId];
  if (level.kind !== 'proof') throw new Error('This level requires a visual construction, not Lean proof text.');
  if (typeof source !== 'string' || source.length > MAX_PROOF_LENGTH) {
    throw new Error(`Proofs must be text of at most ${MAX_PROOF_LENGTH} characters.`);
  }
  const lines = commands(source);
  if (lines[0] === 'by') lines.shift();
  const candidates = proofPaths(level).map((path) => {
    let matched = 0;
    while (matched < lines.length && matched < path.length
        && lines[matched] === commands(path[matched].command)[0]) {
      matched += 1;
    }
    return {path, matched};
  });
  const supported = candidates.find(({matched}) => matched === lines.length);
  const {path, matched} = supported
    ?? candidates.reduce((best, candidate) => candidate.matched > best.matched ? candidate : best);
  const last = path[matched - 1];
  if (!supported) {
    return {
      status: 'unsupported', matched, goal: last ? last.goal : level.target,
      message: /\b(sorry|admit|axiom)\b/.test(lines[matched])
        ? 'A placeholder does not finish this level. Try the lesson, a hint, or the sample proof.'
        : `Step ${matched + 1} is not supported by this preview checker. Your Lean may still be valid; the sample proof shows a supported approach.`,
    };
  }
  const complete = matched === path.length;
  return {
    status: complete ? 'complete' : 'incomplete', matched,
    goal: complete ? null : last ? last.goal : level.target,
    message: last ? last.explanation : 'Write your first proof step, then run your proof.',
  };
}

export function checkMockProof({levelId, source, signal}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {reject(new DOMException('Run cancelled', 'AbortError')); return;}
    const abort = () => {
      clearTimeout(timer);
      reject(new DOMException('Run cancelled', 'AbortError'));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', abort);
      try {resolve(evaluateMockProof(levelId, source));}
      catch (error) {reject(error);}
    }, 350);
    signal?.addEventListener('abort', abort, {once: true});
  });
}
