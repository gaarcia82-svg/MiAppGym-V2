/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra study, segun el nombre del modulo.
 */
import { toLocalISODate } from './date.js';

export const STUDY_PRESETS = [
  { id: 'pomodoro', label: '🍅 Pomodoro 25/5', workMinutes: 25, breakMinutes: 5 },
  { id: 'deep', label: '🧠 Profundo 50/10', workMinutes: 50, breakMinutes: 10 },
  { id: 'ultradian', label: '🌊 Ultradiano 90/20', workMinutes: 90, breakMinutes: 20 }
];

/** Valida que el historial de estudio mantenga el contrato local anterior. */
export function readStudyHistory(database) {
  const history = database?.estudioHistorial ?? [];
  if (!Array.isArray(history)) {
    throw new Error('El campo local "estudioHistorial" no contiene una lista válida.');
  }
  history.forEach((entry, index) => validateStudyEntry(entry, index));
  return history;
}

/** Prepara el bloque de estudio y sus dos registros locales a partir de datos validados. */
export function createStudyRecords(input, id, now = new Date()) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Los datos del bloque de estudio no son válidos.');
  }
  if (typeof id !== 'string' || !id.trim()) {
    throw new Error('El identificador del bloque de estudio no es válido.');
  }
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new Error('La fecha del bloque de estudio no es válida.');
  }

  const subject = String(input.subject ?? '').trim() || 'Estudio General';
  const objective = String(input.objective ?? '').trim();
  const minutes = Number(input.minutes);
  const skipped = input.skipped === true;
  const rating = skipped ? 0 : Number(input.rating);
  const ideas = skipped ? [] : normalizeIdeas(input.ideas);
  if (subject.length > 100) throw new Error('La asignatura no puede superar los 100 caracteres.');
  if (objective.length > 500) throw new Error('El objetivo no puede superar los 500 caracteres.');
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) {
    throw new Error('La duración del bloque debe ser un número entero entre 1 y 240 minutos.');
  }
  if (!skipped && (!Number.isInteger(rating) || rating < 1 || rating > 5)) {
    throw new Error('La valoración del Active Recall debe estar entre 1 y 5.');
  }

  const fecha = toLocalISODate(now);
  const hora = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const studyEntry = {
    id,
    fecha,
    hora,
    asignatura: subject,
    minutos: minutes,
    ideas,
    estrellas: rating
  };
  const session = {
    id,
    fecha,
    hora,
    disciplina: 'Estudio',
    subtipo: `${subject} (${minutes} min)`,
    nombre: `Estudio · ${subject}`,
    minutos: minutes,
    segundos: minutes * 60,
    volumen: 0,
    musculos: {},
    valoracion: '',
    notas: createSessionNotes({ objective, ideas, rating, skipped })
  };

  return { studyEntry, session };
}

/** Formatea segundos restantes en minutos y segundos para el cronómetro. */
export function formatStudyClock(value) {
  const seconds = Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Comprueba los campos esenciales de cada registro histórico antes de mostrarlo o conservarlo. */
function validateStudyEntry(entry, index) {
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    throw new Error(`El registro de estudio ${index + 1} no es válido.`);
  }
  if ((typeof entry.id !== 'string' && typeof entry.id !== 'number') || !String(entry.id).trim()) {
    throw new Error(`El registro de estudio ${index + 1} no tiene un identificador válido.`);
  }
  if (!isValidStudyDate(entry.fecha) || typeof entry.hora !== 'string') {
    throw new Error(`La fecha u hora del registro de estudio ${index + 1} no es válida.`);
  }
  if (typeof entry.asignatura !== 'string' || !entry.asignatura.trim()) {
    throw new Error(`La asignatura del registro de estudio ${index + 1} no es válida.`);
  }
  if (!Number.isInteger(Number(entry.minutos)) || Number(entry.minutos) < 1) {
    throw new Error(`La duración del registro de estudio ${index + 1} no es válida.`);
  }
  if (!Array.isArray(entry.ideas) || entry.ideas.some((idea) => typeof idea !== 'string')) {
    throw new Error(`Las ideas del registro de estudio ${index + 1} no son válidas.`);
  }
  if (!Number.isInteger(Number(entry.estrellas)) || Number(entry.estrellas) < 0 || Number(entry.estrellas) > 5) {
    throw new Error(`La valoración del registro de estudio ${index + 1} no es válida.`);
  }
}

/** Normaliza las tres ideas de Active Recall sin aceptar valores que no sean texto. */
function normalizeIdeas(value) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || value.some((idea) => typeof idea !== 'string')) {
    throw new Error('Las ideas de Active Recall deben ser una lista de textos.');
  }
  const ideas = value.map((idea) => idea.trim()).filter(Boolean);
  if (ideas.length > 3) throw new Error('El Active Recall admite como máximo tres ideas.');
  if (ideas.some((idea) => idea.length > 500)) {
    throw new Error('Cada idea de Active Recall debe tener como máximo 500 caracteres.');
  }
  return ideas;
}

/** Genera el resumen que acompaña al bloque en el historial general de actividad. */
function createSessionNotes({ objective, ideas, rating, skipped }) {
  if (ideas.length && !skipped) {
    return `Active Recall (${'⭐'.repeat(rating)}):\n• ${ideas.join('\n• ')}`;
  }
  return objective ? `Objetivo: ${objective}` : 'Bloque completado';
}

/** Valida una fecha ISO sin aceptar días inexistentes. */
function isValidStudyDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) && toLocalISODate(date) === value;
}
