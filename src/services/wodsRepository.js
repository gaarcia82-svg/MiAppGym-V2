/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra wods, segun el nombre del modulo.
 */
import { WODS_EJERCICIOS_BASE } from '../data/wods.js';
import { getAllWods, getWodsData, normalizeCustomWod, normalizeWodAttempt } from '../domain/wods.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

/** Guarda un nuevo WOD personalizado en el bloque local heredado. */
export function saveCustomWod(input) {
  const wod = normalizeCustomWod(input);
  wod.id = createId('wod-custom');
  const database = loadDatabase() ?? {};
  const wodsData = getWodsData(database);
  saveDatabase({ ...database, wodsData: { ...wodsData, customWods: [wod, ...wodsData.customWods] } });
  return wod;
}

/** Registra una marca de WOD y crea su sesión compartida en Agenda e Informe. */
export function saveWodAttempt(input) {
  const database = loadDatabase() ?? {};
  const wodsData = getWodsData(database);
  const wod = getAllWods(database).find((item) => item.id === input?.wodId);
  if (!wod) throw new Error('El WOD seleccionado ya no existe.');
  const { config, rounds, extraReps, seconds, notes } = normalizeWodAttempt(input, wod);
  const date = toLocalISODate(new Date());
  const time = formatTime(new Date());
  const attempt = {
    id: createId('wh'),
    wodId: wod.id,
    nombre: config.nombre,
    fecha: date,
    hora: time,
    formato: config.formato,
    modalidad: config.modalidad,
    minutosObjetivo: config.minutos,
    descansoSeg: config.descansoSeg,
    segundos: seconds,
    rondas: rounds,
    repsExtra: extraReps,
    pesoKg: config.pesoKg,
    chalecoKg: config.chalecoKg,
    notas: notes
  };
  const result = [
    config.modalidad,
    `${rounds} rondas${extraReps ? ` + ${extraReps} reps` : ''}`,
    `Tiempo ${formatDuration(seconds)}`,
    config.pesoKg ? `Peso ${config.pesoKg} kg` : '',
    config.chalecoKg ? `Chaleco ${config.chalecoKg} kg` : '',
    notes
  ].filter(Boolean).join(' · ');
  const session = {
    id: attempt.id,
    fecha: date,
    hora: time,
    disciplina: 'WOD / CrossFit',
    subtipo: `${config.formato} · ${config.modalidad}`,
    nombre: `WOD · ${config.nombre}`,
    minutos: Math.max(1, Math.round(seconds / 60)),
    segundos: seconds,
    volumen: 0,
    musculos: { General: Math.max(1, rounds || 1) },
    valoracion: '',
    notas: result
  };
  saveDatabase({
    ...database,
    wodsData: { ...wodsData, historial: [attempt, ...wodsData.historial] },
    sesiones: prependActivitySession(database, session)
  });
  return attempt;
}

/** Elimina una marca de la biblioteca WOD sin borrar su sesión compartida. */
export function deleteWodAttempt(id) {
  const database = loadDatabase() ?? {};
  const wodsData = getWodsData(database);
  if (!wodsData.historial.some((attempt) => attempt?.id === id)) {
    throw new Error('La marca WOD ya no existe.');
  }
  saveDatabase({
    ...database,
    wodsData: {
      ...wodsData,
      historial: wodsData.historial.filter((attempt) => attempt.id !== id)
    }
  });
}

/** Guarda una foto personalizada para uno de los ejercicios de la enciclopedia. */
export function saveWodExercisePhoto(exerciseId, slot, source) {
  const allowedSlots = ['img1', 'img2'];
  if (!WODS_EJERCICIOS_BASE.some((exercise) => exercise.id === exerciseId)) {
    throw new Error('El ejercicio de la foto no existe.');
  }
  if (!allowedSlots.includes(slot)) throw new Error('La posición de la foto no es válida.');
  const value = String(source ?? '').trim();
  if (value.length > 3_000_000) throw new Error('La foto supera el tamaño permitido.');
  if (value && !/^(data:image\/|https?:\/\/|\.{0,2}\/)/i.test(value)) {
    throw new Error('La foto debe ser una imagen local o un enlace web.');
  }
  const database = loadDatabase() ?? {};
  const wodsData = getWodsData(database);
  const current = wodsData.fotos[exerciseId] ?? {};
  if (!current || typeof current !== 'object' || Array.isArray(current)) {
    throw new Error('Las fotos guardadas del ejercicio no tienen un formato válido.');
  }
  saveDatabase({
    ...database,
    wodsData: {
      ...wodsData,
      fotos: { ...wodsData.fotos, [exerciseId]: { ...current, [slot]: value } }
    }
  });
}

/** Formatea segundos para escribir el resultado en Agenda e Informe. */
function formatDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

/** Genera identificadores locales diferenciados por tipo de dato. */
function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

/** Formatea la hora local en un formato breve de 24 horas. */
function formatTime(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}
