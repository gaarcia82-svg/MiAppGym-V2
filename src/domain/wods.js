/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra wods, segun el nombre del modulo.
 */
import { WODS_CATALOGO_DEFECTO, WODS_EJERCICIOS_BASE } from '../data/wods.js';

export const WOD_FORMATS = ['AFAP / For Time', 'AMRAP', 'EMOM', 'Rondas + Descanso'];
export const WOD_MODALITIES = ['Rx', 'Escalado', 'Adaptado'];

/** Busca una marca previa solo cuando se conocen y coinciden sus ajustes. */
export function getComparableWodAttempt(attempts, config) {
  return attempts.find((attempt) =>
    attempt?.wodId === config.id && attempt.formato === config.formato
    && attempt.modalidad === config.modalidad
    && attempt.minutosObjetivo === config.minutos && attempt.descansoSeg === config.descansoSeg
    && Number(attempt.pesoKg || 0) === Number(config.pesoKg || 0)
    && Number(attempt.chalecoKg || 0) === Number(config.chalecoKg || 0)
  ) ?? null;
}

/** Valida el bloque WOD y conserva los campos que esta versión aún no usa. */
export function getWodsData(database) {
  const source = database?.wodsData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "wodsData" no es válido.');
  }
  const photos = source.fotos ?? {};
  const customWods = source.customWods ?? [];
  const history = source.historial ?? [];
  if (!photos || typeof photos !== 'object' || Array.isArray(photos)) {
    throw new Error('Las fotos locales de WODs no tienen un formato válido.');
  }
  if (!Array.isArray(customWods) || !Array.isArray(history)) {
    throw new Error('Las listas locales de WODs no tienen un formato válido.');
  }
  return { ...source, fotos: photos, customWods, historial: history };
}

/** Devuelve el catálogo propio y heredado sin mutar los datos de origen. */
export function getAllWods(database) {
  const { customWods } = getWodsData(database);
  return [...customWods, ...WODS_CATALOGO_DEFECTO];
}

/** Normaliza y valida los ajustes temporales seleccionados para un WOD. */
export function normalizeWodConfig(wod, values = {}) {
  const config = { ...wod, ...values };
  if (!WOD_FORMATS.includes(config.formato)) throw new Error('El formato del WOD no es válido.');
  if (!WOD_MODALITIES.includes(config.modalidad)) throw new Error('La modalidad del WOD no es válida.');
  const minutes = Number(config.minutos);
  const rounds = Number(config.rondas);
  const rest = Number(config.descansoSeg);
  const weight = Number(config.pesoKg);
  const vestWeight = Number(config.chalecoKg);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) {
    throw new Error('El tiempo del WOD debe estar entre 1 y 600 minutos.');
  }
  if (!Number.isInteger(rounds) || rounds < 0 || rounds > 999) {
    throw new Error('Las rondas deben ser un número entero entre 0 y 999.');
  }
  if (!Number.isInteger(rest) || rest < 0 || rest > 7200) {
    throw new Error('El descanso debe estar entre 0 y 7200 segundos.');
  }
  if (![weight, vestWeight].every((value) => Number.isFinite(value) && value >= 0 && value <= 1000)) {
    throw new Error('Los pesos deben estar entre 0 y 1000 kg.');
  }
  return {
    ...config,
    minutos: minutes,
    rondas: rounds,
    descansoSeg: rest,
    pesoKg: weight,
    chalecoKg: vestWeight,
    ejercicios: Array.isArray(config.ejercicios) ? [...config.ejercicios] : []
  };
}

/** Calcula la mejor marca según sea un AMRAP o un WOD cronometrado. */
export function getBestWodResult(attempts, format) {
  if (!attempts.length) return '';
  if (/AMRAP/i.test(format)) {
    const best = [...attempts].sort((a, b) => (
      (Number(b.rondas) * 1000 + Number(b.repsExtra || 0))
      - (Number(a.rondas) * 1000 + Number(a.repsExtra || 0))
    ))[0];
    return `${best.rondas} rondas${best.repsExtra ? ` + ${best.repsExtra} reps` : ''}`;
  }
  const timed = attempts.filter((attempt) => Number(attempt.segundos) > 0);
  if (timed.length) {
    const best = timed.reduce((shortest, attempt) => (
      attempt.segundos < shortest.segundos ? attempt : shortest
    ));
    return formatWodDuration(best.segundos);
  }
  return `${attempts[0].rondas || 1} rondas`;
}

/** Formatea segundos como reloj mm:ss sin depender de la interfaz. */
export function formatWodDuration(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

/** Valida que un WOD personalizado use ejercicios incluidos en la enciclopedia. */
export function normalizeCustomWod(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del WOD personalizado no son válidos.');
  }
  const name = String(input.nombre ?? '').trim();
  const prescription = String(input.prescripcion ?? '').trim();
  if (!name || name.length > 120) throw new Error('El nombre del WOD es obligatorio y no puede superar 120 caracteres.');
  if (!prescription || prescription.length > 4000) {
    throw new Error('La prescripción es obligatoria y no puede superar 4000 caracteres.');
  }
  const exerciseIds = Array.isArray(input.ejercicios) ? input.ejercicios : [];
  const allowedIds = new Set(WODS_EJERCICIOS_BASE.map((exercise) => exercise.id));
  if (exerciseIds.some((id) => !allowedIds.has(id))) {
    throw new Error('El WOD contiene un ejercicio que no está en la enciclopedia.');
  }
  const config = normalizeWodConfig({
    formato: input.formato,
    modalidad: input.modalidad ?? 'Rx',
    minutos: input.minutos,
    rondas: input.rondas,
    descansoSeg: input.descansoSeg,
    pesoKg: input.pesoKg ?? 0,
    chalecoKg: input.chalecoKg ?? 0,
    ejercicios: exerciseIds
  });
  return {
    ...config,
    nombre: name,
    grupo: 'Mis WODs',
    rxDefecto: config.modalidad,
    pesoDefecto: config.pesoKg,
    chalecoDefecto: config.chalecoKg,
    prescripcion: prescription
  };
}

/** Valida un registro de sesión antes de compartirlo con Agenda e Informe. */
export function normalizeWodAttempt(input, wod) {
  if (!input || typeof input !== 'object' || Array.isArray(input) || !wod) {
    throw new Error('Los datos de la marca WOD no son válidos.');
  }
  const config = normalizeWodConfig(wod, input);
  const rounds = Number(input.rondas);
  const extraReps = Number(input.repsExtra ?? 0);
  const seconds = Number(input.segundos);
  const notes = String(input.notas ?? '').trim();
  if (!Number.isInteger(rounds) || rounds < 0 || rounds > 999) {
    throw new Error('Las rondas deben ser un número entero entre 0 y 999.');
  }
  if (!Number.isInteger(extraReps) || extraReps < 0 || extraReps > 9999) {
    throw new Error('Las repeticiones extra deben ser un número entre 0 y 9999.');
  }
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 36000) {
    throw new Error('La duración registrada debe estar entre 1 segundo y 10 horas.');
  }
  if (notes.length > 1000) throw new Error('Las notas no pueden superar 1000 caracteres.');
  return { config, rounds, extraReps, seconds, notes };
}
