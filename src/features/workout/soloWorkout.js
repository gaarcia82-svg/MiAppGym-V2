import { expandUnilateralExercise } from '../../domain/workout.js';

export function createSoloExercises(exercise, mode, bySide) {
  const timed = mode === 'tiempo';
  return expandUnilateralExercise({
    ...exercise,
    unilateral: bySide,
    modo: bySide ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
    tipo: timed ? 'tiempo' : 'reps'
  }).map((item) => ({
    ...item,
    sets: [{ done: false, peso: 0, reps: timed ? 40 : 10 }]
  }));
}

export function soloTimerCues(duration, previous, remaining) {
  if (remaining >= previous || remaining <= 0) return { motivation: null, countdown: null };
  const elapsed = duration - remaining;
  const previousElapsed = duration - previous;
  return {
    motivation: Math.floor(elapsed / 30) > Math.floor(previousElapsed / 30) ? remaining : null,
    countdown: remaining <= 10 ? remaining : null
  };
}
