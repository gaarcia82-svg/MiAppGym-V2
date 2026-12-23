import { expandUnilateralExercise, isTimedExercise } from '../../domain/workout.js';
import { normalizeText } from '../../domain/text.js';

export function createRoutineEntries(exercise, count, reps, weight, catalog, groupId) {
  const matches = exercise.catalogExerciseId
    ? catalog.filter((item) => item.id === exercise.catalogExerciseId)
    : catalog.filter((item) => normalizeText(item.nombre) === normalizeText(exercise.nombre));
  const catalogExercise = matches.length === 1 ? matches[0] : null;
  const group = {
    id: groupId,
    name: exercise.nombre || 'Ejercicio',
    img1: exercise.img1 || catalogExercise?.img1,
    img2: exercise.img2 || catalogExercise?.img2,
    defaultReps: isTimedExercise(exercise) ? 10 : reps,
    defaultSeconds: isTimedExercise(exercise) ? reps : 40
  };
  const entries = expandUnilateralExercise(exercise).map((item) => ({
    ...item,
    routineGroup: group,
    sets: Array.from({ length: count }, () => ({ done: false, peso: weight, reps }))
  }));
  group.baseline = JSON.stringify(entries.map((item) => item.sets));
  return entries;
}

export function setRoutineEntriesMode(entries, timed) {
  entries.forEach((entry) => {
    entry.tipo = timed ? 'tiempo' : 'reps';
    entry.modo = timed ? 'tiempo' : 'bilateral';
    entry.sets.forEach((set) => {
      set.done = false;
      set.reps = timed ? entry.routineGroup.defaultSeconds : entry.routineGroup.defaultReps;
    });
  });
}
