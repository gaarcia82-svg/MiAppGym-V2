/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra workout, seg?n el nombre del modulo.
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

/** Formatea format Workout Clock; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function formatWorkoutClock(seconds) {
  const total = Math.max(0, Math.floor(asNumber(seconds)));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Calcula calculate Workout Summary; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function calculateWorkoutSummary(exercises) {
  let volume = 0;
  const muscles = {};

  exercises.forEach((exercise) => {
    (Array.isArray(exercise.sets) ? exercise.sets : []).forEach((set) => {
      if (!set?.done) return;
      const repetitions = asNumber(set.reps);
      const weight = asNumber(set.peso);
      const multiplier = exercise.modo === 'unilateral' ? 2 : 1;
      if (exercise.modo !== 'tiempo') volume += weight * repetitions * multiplier;

      const muscle = exercise.musculo || 'General';
      muscles[muscle] = (muscles[muscle] || 0) + 1;
    });
  });

  return { volume, muscles };
}

/** Crea create Workout Record; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function createWorkoutRecord(workout, date = new Date()) {
  const { date: sessionDate, time } = localDateParts(date);
  const { volume, muscles } = calculateWorkoutSummary(workout.exercises);
  const seconds = Math.max(0, Math.floor(asNumber(workout.elapsedSeconds)));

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
    notas: `Sesión en vivo (${formatWorkoutClock(seconds)})`
  };
}
