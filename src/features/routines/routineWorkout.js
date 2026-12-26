import { expandUnilateralExercise, isTimedExercise } from '../../domain/workout.js';
import { normalizeText } from '../../domain/text.js';

export function createRoutineEntries(exercise, count, reps, weight, catalog, groupId) {
  const matches = exercise.catalogExerciseId
    ? catalog.filter((item) => item.id === exercise.catalogExerciseId)
    : catalog.filter((item) => normalizeText(item.nombre) === normalizeText(exercise.nombre));
  const catalogExercise = matches.length === 1 ? matches[0] : null;
  const group = {
    id: groupId,
    catalogExerciseId: exercise.catalogExerciseId || catalogExercise?.id || '',
    name: exercise.nombre || 'Ejercicio',
    equipo: exercise.equipo || catalogExercise?.equipo || '',
    descansoSeg: Number.isFinite(Number(exercise.descansoSeg)) ? Math.max(0, Math.round(Number(exercise.descansoSeg))) : 90,
    notas: exercise.notas || catalogExercise?.notas || '',
    note: '',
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

/** Reordena una tarjeta completa, incluidos ambos lados, sin copiar sus series. */
export function moveRoutineGroup(exercises, group, targetGroup, placement = 'before') {
  if (!group || !targetGroup || !['before', 'after'].includes(placement)) {
    throw new Error('No se pudo determinar la posición del ejercicio.');
  }
  if (group === targetGroup) return exercises;
  const moving = exercises.filter((entry) => entry.routineGroup === group);
  const remaining = exercises.filter((entry) => entry.routineGroup !== group);
  const targetIndex = remaining.findIndex((entry) => entry.routineGroup === targetGroup);
  if (!moving.length || targetIndex < 0) throw new Error('No se encontró el ejercicio que quieres mover.');
  let insertionIndex = targetIndex;
  if (placement === 'after') {
    while (insertionIndex < remaining.length && remaining[insertionIndex].routineGroup === targetGroup) {
      insertionIndex += 1;
    }
  }
  return [...remaining.slice(0, insertionIndex), ...moving, ...remaining.slice(insertionIndex)];
}
