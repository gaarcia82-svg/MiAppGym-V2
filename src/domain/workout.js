/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra workout, segun el nombre del modulo.
 */
function asNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function localDateParts(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return {
    date: `${year}-${month}-${day}`,
    time: `${hours}:${minutes}`
  };
}

/** Convierte una duración en segundos al formato de reloj que muestra el entrenamiento. */
export function formatWorkoutClock(seconds) {
  const total = Math.max(0, Math.floor(asNumber(seconds)));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function isTimedExercise(exercise) {
  return exercise?.tipo === 'tiempo' || exercise?.modo === 'tiempo';
}

export function isUnilateralExercise(exercise) {
  return exercise?.unilateral === true || exercise?.modo === 'unilateral';
}

/** Expande un ejercicio unilateral en registros independientes para el lado izquierdo y el derecho. */
export function expandUnilateralExercise(exercise) {
  if (!isUnilateralExercise(exercise)) return [{ ...exercise }];

  return ['izquierdo', 'derecho'].map((side) => ({
    ...exercise,
    sets: Array.isArray(exercise.sets) ? exercise.sets.map((set) => ({ ...set })) : exercise.sets,
    nombre: `${exercise.nombre || 'Ejercicio'} · lado ${side}`,
    modo: 'bilateral',
    tipo: isTimedExercise(exercise) ? 'tiempo' : (exercise.tipo || 'reps'),
    unilateral: false,
    lado: side
  }));
}

/** Resume ejercicios, series y duración para mostrar o guardar una sesión terminada. */
export function calculateWorkoutSummary(exercises) {
  let volume = 0;
  const muscles = {};

  exercises.forEach((exercise) => {
    (Array.isArray(exercise.sets) ? exercise.sets : []).forEach((set) => {
      if (!set?.done) return;
      const repetitions = asNumber(set.reps);
      const weight = asNumber(set.peso);
      const multiplier = exercise.lado || !isUnilateralExercise(exercise) ? 1 : 2;
      if (!isTimedExercise(exercise)) volume += weight * repetitions * multiplier;

      const muscle = exercise.musculo || 'General';
      muscles[muscle] = (muscles[muscle] || 0) + 1;
    });
  });

  return { volume, muscles };
}

export function getPreviousWorkout(database, routineId) {
  if (!routineId) return null;
  const sessions = database?.sesiones ?? [];
  if (!Array.isArray(sessions)) throw new Error('El campo local "sesiones" no contiene una lista válida.');
  return sessions.find((session) => session?.disciplina === 'Hipertrofia' && session.rutinaId === routineId) ?? null;
}

export function getPreviousSet(previous, exercise, index) {
  if (!Array.isArray(previous?.detalleEjercicios)) return null;
  const matches = previous.detalleEjercicios.filter((item) =>
    item.nombre === exercise.nombre && (item.lado ?? '') === (exercise.lado ?? '') && item.tipo === (isTimedExercise(exercise) ? 'tiempo' : 'reps')
  );
  if (matches.length !== 1 || !Array.isArray(matches[0].series)) return null;
  const set = matches[0].series[index];
  return set?.done && Number.isFinite(set.peso) && Number.isFinite(set.reps) ? set : null;
}

/** Construye el registro persistible de una sesión a partir del entrenamiento completado. */
export function createWorkoutRecord(workout, date = new Date()) {
  const { date: sessionDate, time } = localDateParts(date);
  const { volume, muscles } = calculateWorkoutSummary(workout.exercises);
  const seconds = Math.max(0, Math.floor(asNumber(workout.elapsedSeconds)));
  const sessionNote = typeof workout.note === 'string' && workout.note.trim()
    ? workout.note.trim()
    : '';

  return {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fecha: sessionDate,
    hora: time,
    disciplina: 'Hipertrofia',
    subtipo: 'Rutina completa',
    nombre: workout.name || 'Entreno',
    minutos: Math.max(1, Math.round(seconds / 60)),
    segundos: seconds,
    volumen: volume,
    musculos: muscles,
    valoracion: '',
    notas: sessionNote
      ? `${sessionNote} · Sesión en vivo (${formatWorkoutClock(seconds)})`
      : `Sesión en vivo (${formatWorkoutClock(seconds)})`,
    rutinaId: workout.routineId ?? null,
    detalleEjercicios: workout.exercises.map((exercise) => {
      const noteText = String(exercise.routineGroup?.note ?? exercise.nota ?? '').trim();
      return {
        nombre: exercise.nombre || '',
        lado: exercise.lado || '',
        tipo: isTimedExercise(exercise) ? 'tiempo' : 'reps',
        ...(noteText ? { nota: noteText } : {}),
        series: (Array.isArray(exercise.sets) ? exercise.sets : []).map((set) => ({
          done: Boolean(set.done), peso: asNumber(set.peso), reps: asNumber(set.reps)
        }))
      };
    })
  };
}
