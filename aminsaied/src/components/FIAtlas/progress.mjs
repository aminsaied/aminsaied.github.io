import {levelById, levels} from './content.mjs';
import {MAX_PROOF_LENGTH} from './mockServer.mjs';
import {evaluateAttempt} from './attempts.mjs';
import {readConstruction} from './visualPuzzles.mjs';

export const SAVE_KEY = 'fi-atlas-prototype-v1';
export const initialProgress = () => ({version: 1, active: levels[0].id, activeStage: 'lesson', drafts: {}, completed: {}});

export function isUnlocked(progress, id) {
  return Object.hasOwn(levelById, id)
    && levelById[id].requires.every((required) => Object.hasOwn(progress.completed, required));
}

export function nextLevel(progress, current) {
  const available = (level) => !Object.hasOwn(progress.completed, level.id) && isUnlocked(progress, level.id);
  return levels.slice(levels.findIndex((level) => level.id === current) + 1).find(available) ?? levels.find(available);
}

export function completeLevel(progress, id, proof) {
  if (!isUnlocked(progress, id)) throw new Error('Finish this challenge’s prerequisites first.');
  if (evaluateAttempt(id, proof).status !== 'complete') throw new Error('The challenge check is not complete.');
  return {...progress, completed: {...progress.completed, [id]: proof}};
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function restoreProgress(serialized) {
  const saved = JSON.parse(serialized);
  if (!isRecord(saved) || saved.version !== 1 || !Object.hasOwn(levelById, saved.active)
      || (saved.activeStage !== undefined && !['lesson', 'challenge'].includes(saved.activeStage))
      || !isRecord(saved.drafts) || !isRecord(saved.completed)) {
    throw new Error('Unrecognized FI Atlas save format.');
  }
  for (const entries of [saved.drafts, saved.completed]) {
    for (const [id, proof] of Object.entries(entries)) {
      if (!Object.hasOwn(levelById, id) || typeof proof !== 'string' || proof.length > MAX_PROOF_LENGTH) {
        throw new Error('The saved progress contains an unknown level or invalid challenge text.');
      }
      if (levelById[id].kind === 'visual') readConstruction(levelById[id].puzzle, proof);
    }
  }
  const restored = initialProgress();
  for (const level of levels) {
    if (Object.hasOwn(saved.completed, level.id)) {
      if (!isUnlocked(restored, level.id)
          || evaluateAttempt(level.id, saved.completed[level.id]).status !== 'complete') {
        throw new Error('A saved completion does not match the challenge rules and prerequisites.');
      }
      restored.completed[level.id] = saved.completed[level.id];
    }
  }
  if (!isUnlocked(restored, saved.active)
      || Object.keys(saved.drafts).some((id) => !isUnlocked(restored, id))) {
    throw new Error('The save contains a level whose prerequisites are missing.');
  }
  return {...restored, active: saved.active, drafts: {...saved.drafts},
    activeStage: saved.activeStage ?? (saved.drafts[saved.active] ? 'challenge' : 'lesson')};
}
