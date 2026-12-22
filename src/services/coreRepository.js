/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra core, seg?n el nombre del modulo.
 */
import {
  CORE_QUIZ,
  evaluateCoreAssessment,
  normalizeCoreExercise,
  readCoreLibraryData
} from '../domain/core.js';
import { normalizeCoreVideoLink, readCoreVideoLinks } from '../domain/coreVideos.js';
import {
  createCoreWorkoutSession,
  normalizeCoreRoutine,
  readCoreRoutines
} from '../domain/coreTraining.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

/** Normaliza el bloque Core sin eliminar campos heredados que esta fase no utiliza. */
function readCoreData(database) {
  const source = database.coreData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "coreData" no es válido.');
  }
  const tests = source.tests ?? [];
  if (!Array.isArray(tests)) throw new Error('El historial local del autotest no es válido.');
  const links = source.enlaces ?? [];
  if (!Array.isArray(links)) throw new Error('La videoteca local de Core no contiene una lista válida.');
  const exercises = source.ejerciciosCustom ?? [];
  const photos = source.fotos ?? {};
  if (!Array.isArray(exercises)) throw new Error('La biblioteca local de Core no contiene una lista válida.');
  if (!photos || typeof photos !== 'object' || Array.isArray(photos)) {
    throw new Error('Las imágenes locales de Core no tienen un formato válido.');
  }
  const coreData = { ...source, tests, enlaces: links };
  if (source.ejerciciosCustom !== undefined) coreData.ejerciciosCustom = exercises;
  if (source.fotos !== undefined) coreData.fotos = photos;
  return coreData;
}

/** Guarda el resultado del autotest dentro del contrato local coreData. */
export function saveCoreAssessment(input) {
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const result = evaluateCoreAssessment(input);
  const assessment = {
    id: `core-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    fecha: toLocalISODate(new Date()),
    plancha: input.plankSeconds,
    lateral: input.lateralSeconds,
    control: input.control,
    birddog: input.birdDog,
    nivelSug: result.level,
    consejo: result.advice
  };
  saveDatabase({
    ...database,
    coreData: { ...coreData, tests: [assessment, ...coreData.tests] }
  });
  return assessment;
}

/** Guarda la nota del quiz manteniendo el resto de datos propios de Core. */
export function saveCoreQuizScore(score) {
  if (!Number.isInteger(score) || score < 0 || score > CORE_QUIZ.length) {
    throw new Error('La nota del cuestionario de Core no es válida.');
  }
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  saveDatabase({
    ...database,
    coreData: { ...coreData, quizScore: score }
  });
}

/** Guarda un ejercicio propio en coreData sin reemplazar los demás datos del usuario. */
export function saveCoreExercise(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del ejercicio propio de Core no son válidos.');
  }
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const id = `core-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const exercise = normalizeCoreExercise({
    ...input,
    id,
    segDefecto: input.modo === 'tiempo' ? 30 : 35,
    repsDefecto: input.modo === 'tiempo' ? 1 : 12,
    img1: '',
    img2: ''
  });
  if (readCoreLibraryData(database).some((item) => item.id === id)) {
    throw new Error('No se pudo generar un identificador único para el ejercicio.');
  }
  saveDatabase({
    ...database,
    coreData: { ...coreData, ejerciciosCustom: [exercise, ...(coreData.ejerciciosCustom ?? [])] }
  });
  return exercise;
}

/** Guarda una foto local en uno de los dos espacios de un ejercicio Core. */
export function saveCorePhoto(id, slot, source) {
  if (!['img1', 'img2'].includes(slot)) {
    throw new Error('El espacio de foto de Core no es válido.');
  }
  if (typeof source !== 'string' || !/^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(source)) {
    throw new Error('El archivo debe ser una imagen PNG, JPEG, WebP o GIF.');
  }
  if (source.length > 2800000) {
    throw new Error('La imagen supera el límite local de 2 MB.');
  }

  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  if (!readCoreLibraryData(database).some((exercise) => exercise.id === id)) {
    throw new Error('No se encontró el ejercicio de Core al que pertenece la imagen.');
  }
  const photos = {
    ...(coreData.fotos ?? {}),
    [id]: { ...(coreData.fotos?.[id] ?? {}), [slot]: source }
  };
  saveDatabase({ ...database, coreData: { ...coreData, fotos: photos } });
}

/** Quita una foto y conserva la otra y los demás datos del ejercicio. */
export function removeCorePhoto(id, slot) {
  if (!['img1', 'img2'].includes(slot)) {
    throw new Error('El espacio de foto de Core no es válido.');
  }
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  if (!readCoreLibraryData(database).some((exercise) => exercise.id === id)) {
    throw new Error('No se encontró el ejercicio de Core al que pertenece la imagen.');
  }
  const currentPhotos = coreData.fotos?.[id];
  if (!currentPhotos || typeof currentPhotos !== 'object' || Array.isArray(currentPhotos) || !currentPhotos[slot]) {
    throw new Error('La foto seleccionada ya no existe.');
  }
  const exercisePhotos = { ...currentPhotos };
  delete exercisePhotos[slot];
  const photos = { ...(coreData.fotos ?? {}) };
  if (Object.keys(exercisePhotos).length) photos[id] = exercisePhotos;
  else delete photos[id];
  saveDatabase({ ...database, coreData: { ...coreData, fotos: photos } });
}

/** Guarda una rutina propia dentro de coreData tras validar sus ejercicios. */
export function saveCoreRoutine(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la rutina de Core no son válidos.');
  }
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const exerciseIds = new Set(readCoreLibraryData(database).map((exercise) => exercise.id));
  const id = `cr-custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const routine = normalizeCoreRoutine({
    ...input,
    id,
    nivel: input.nivel || 'Personalizada'
  }, exerciseIds);
  if (readCoreRoutines(database).some((item) => item.id === id)) {
    throw new Error('No se pudo generar un identificador único para la rutina de Core.');
  }
  saveDatabase({
    ...database,
    coreData: { ...coreData, rutinasCustom: [routine, ...(coreData.rutinasCustom ?? [])] }
  });
  return routine;
}

/** Elimina una rutina personalizada sin tocar las rutinas base. */
export function deleteCoreRoutine(id) {
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const routines = coreData.rutinasCustom ?? [];
  if (!Array.isArray(routines)) {
    throw new Error('Las rutinas propias de Core no contienen una lista válida.');
  }
  if (!routines.some((routine) => routine.id === id)) {
    throw new Error('La rutina propia de Core ya no existe.');
  }
  saveDatabase({
    ...database,
    coreData: {
      ...coreData,
      rutinasCustom: routines.filter((routine) => routine.id !== id)
    }
  });
}

/** Añade la sesión completada al historial general sin alterar otros bloques. */
export function saveCoreWorkoutSession(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos de la sesión de Core no son válidos.');
  }
  const database = loadDatabase() ?? {};
  const sessionId = `core-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const exerciseIds = new Set(readCoreLibraryData(database).map((exercise) => exercise.id));
  const routine = normalizeCoreRoutine(input.routine, exerciseIds);
  const session = createCoreWorkoutSession({ ...input, routine }, sessionId);
  saveDatabase({
    ...database,
    sesiones: prependActivitySession(database, session)
  });
  return session;
}

/** Elimina un ejercicio propio y sus fotos sin dejarlo usado por una rutina guardada. */
export function deleteCoreExercise(id) {
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const exercise = coreData.ejerciciosCustom.find((item) => item.id === id);
  if (!exercise) throw new Error('El ejercicio propio de Core ya no existe.');
  const routines = coreData.rutinasCustom ?? [];
  if (!Array.isArray(routines)) throw new Error('Las rutinas locales de Core no tienen un formato válido.');
  const isUsed = routines.some((routine) => (
    Array.isArray(routine?.ejercicios) && routine.ejercicios.includes(id)
  ));
  if (isUsed) throw new Error('No se puede borrar: una rutina de Core guardada utiliza este ejercicio.');

  const photos = { ...(coreData.fotos ?? {}) };
  delete photos[id];
  saveDatabase({
    ...database,
    coreData: {
      ...coreData,
      ejerciciosCustom: (coreData.ejerciciosCustom ?? []).filter((item) => item.id !== id),
      fotos
    }
  });
}

/** Guarda un enlace de vídeo o consulta en la videoteca local de Core. */
export function saveCoreVideoLink(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del enlace de Core no son válidos.');
  }
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const id = `core-link-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  const link = normalizeCoreVideoLink({ ...input, id });
  if (readCoreVideoLinks(database).some((item) => item.id === link.id)) {
    throw new Error('No se pudo generar un identificador único para el enlace de Core.');
  }
  saveDatabase({
    ...database,
    coreData: { ...coreData, enlaces: [link, ...coreData.enlaces] }
  });
  return link;
}

/** Elimina un enlace propio de Core y conserva los demás datos del módulo. */
export function deleteCoreVideoLink(id) {
  const database = loadDatabase() ?? {};
  const coreData = readCoreData(database);
  const links = readCoreVideoLinks(database);
  if (!links.some((link) => link.id === id)) {
    throw new Error('El enlace de Core ya no existe.');
  }
  saveDatabase({
    ...database,
    coreData: { ...coreData, enlaces: links.filter((link) => link.id !== id) }
  });
}
