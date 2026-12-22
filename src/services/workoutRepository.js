/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra workout, segun el nombre del modulo.
 */
import { loadTrainingData } from './trainingRepository.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Guarda la sesión completada y actualiza sus métricas de rutina en los almacenes correspondientes. */
export function saveCompletedWorkout({ routineId, session }) {
  const database = loadDatabase() ?? {};
  const trainingData = loadTrainingData(database);
  const routineExists = trainingData.routines.some((routine) => routine.id === routineId);
  if (routineId && !routineExists) throw new Error('La rutina de esta sesión ya no existe.');

  if (database.sesiones !== undefined && !Array.isArray(database.sesiones)) {
    throw new Error('El campo local "sesiones" no contiene una lista válida.');
  }

  const routines = routineId ? trainingData.routines.map((routine) => {
    if (routine.id !== routineId) return routine;
    return {
      ...routine,
      completada: (Number(routine.completada) || 0) + 1,
      kgTotales: (Number(routine.kgTotales) || 0) + session.volumen
    };
  }) : trainingData.routines;

  saveDatabase({
    ...database,
    rutinas: routines,
    sesiones: [session, ...(database.sesiones || [])]
  });
}
