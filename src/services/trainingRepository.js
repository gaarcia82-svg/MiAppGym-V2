/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra training, seg?n el nombre del modulo.
 */
import { loadDatabase, saveDatabase } from './localDatabase.js';
import {
  cloneDefaultExercises,
  cloneDefaultGroups,
  cloneDefaultRoutines,
  DEFAULT_EXERCISES
} from '../data/trainingDefaults.js';

function readList(database, property, fallback) {
  const value = database[property];
  if (value === undefined || value === null) return fallback();
  if (!Array.isArray(value)) {
    throw new Error(`El campo local "${property}" no contiene una lista válida.`);
  }
  return value.length ? value : fallback();
}

function copyRecords(records, property) {
  return records.map((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`El campo local "${property}" contiene un elemento no válido.`);
    }
    return { ...record };
  });
}

/** Carga load Training Data; ofrece este comportamiento a las funcionalidades que lo reciben desde el registro central. */
export function loadTrainingData(database = loadDatabase()) {
  const source = database ?? {};
  const groups = [...readList(source, 'gruposMusculares', cloneDefaultGroups)];
  const exercises = copyRecords(
    readList(source, 'catalogoEjercicios', cloneDefaultExercises),
    'catalogoEjercicios'
  );
  const routines = copyRecords(
    readList(source, 'rutinas', cloneDefaultRoutines),
    'rutinas'
  ).map((routine) => ({
    ...routine,
    ejercicios: Array.isArray(routine.ejercicios)
      ? copyRecords(routine.ejercicios, 'rutinas.ejercicios')
      : routine.ejercicios
  }));
  const exerciseIds = new Set(exercises.map((exercise) => exercise.id));

  DEFAULT_EXERCISES
    .filter((exercise) => exercise.id.startsWith('ej-iso-') && !exerciseIds.has(exercise.id))
    .forEach((exercise) => exercises.push({ ...exercise }));

  return {
    database: source,
    groups,
    exercises,
    routines
  };
}

/** Guarda save Training Data; ofrece este comportamiento a las funcionalidades que lo reciben desde el registro central. */
export function saveTrainingData(trainingData) {
  const currentDatabase = loadDatabase() ?? {};
  saveDatabase({
    ...currentDatabase,
    gruposMusculares: trainingData.groups,
    catalogoEjercicios: trainingData.exercises,
    rutinas: trainingData.routines
  });
}
