/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra shift, segun el nombre del modulo.
 */
import {
  assertShiftDate,
  readShiftData,
  SHIFT_ANNOTATION_TYPES
} from '../domain/shifts.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Persiste una copia de turnosData sin descartar propiedades ajenas al cambio. */
function persistShiftData(database, shiftData) {
  saveDatabase({ ...database, turnosData: shiftData });
}

/** Asigna un turno a una fecha o elimina su excepción para volver al ciclo. */
export function saveShiftOverride({ date, code }) {
  assertShiftDate(date);
  const database = loadDatabase() ?? {};
  const shiftData = readShiftData(database);
  if (code && !shiftData.tipos.some((type) => type.codigo.toUpperCase() === code.toUpperCase())) {
    throw new Error('El tipo de turno seleccionado ya no existe.');
  }
  if (code) shiftData.overrides[date] = code;
  else delete shiftData.overrides[date];
  persistShiftData(database, shiftData);
}

/** Guarda la fecha de inicio y la secuencia repetitiva de turnos. */
export function saveShiftCycle({ startDate, sequence }) {
  assertShiftDate(startDate);
  if (!Array.isArray(sequence) || !sequence.length) {
    throw new Error('Indica una secuencia de turnos antes de guardar.');
  }
  const database = loadDatabase() ?? {};
  const shiftData = readShiftData(database);
  const normalizedSequence = sequence.map((code) => String(code).trim()).filter(Boolean);
  if (!normalizedSequence.length || normalizedSequence.some((code) => (
    !shiftData.tipos.some((type) => type.codigo.toUpperCase() === code.toUpperCase())
  ))) {
    throw new Error('La secuencia contiene un código que no está definido.');
  }
  shiftData.fechaInicio = startDate;
  shiftData.secuencia = normalizedSequence;
  persistShiftData(database, shiftData);
}

/** Añade una anotación opcional sin reemplazar el turno de la fecha. */
export function addShiftAnnotation({ date, category, note }) {
  assertShiftDate(date);
  if (!SHIFT_ANNOTATION_TYPES.some((type) => type.value === category)) {
    throw new Error('Selecciona una categoría válida para la anotación.');
  }
  const normalizedNote = String(note ?? '').trim();
  if (normalizedNote.length > 500) {
    throw new Error('La anotación no puede superar los 500 caracteres.');
  }

  const database = loadDatabase() ?? {};
  const shiftData = readShiftData(database);
  const entry = {
    id: `nota-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    category,
    note: normalizedNote
  };
  shiftData.anotaciones[date] = [...(shiftData.anotaciones[date] || []), entry];
  persistShiftData(database, shiftData);
  return entry;
}

/** Elimina una anotación concreta y deja intactos el turno y las demás notas. */
export function deleteShiftAnnotation({ date, id }) {
  assertShiftDate(date);
  const database = loadDatabase() ?? {};
  const shiftData = readShiftData(database);
  const entries = shiftData.anotaciones[date] || [];
  const remaining = entries.filter((entry) => entry.id !== id);
  if (remaining.length === entries.length) {
    throw new Error('La anotación seleccionada ya no está disponible.');
  }
  if (remaining.length) shiftData.anotaciones[date] = remaining;
  else delete shiftData.anotaciones[date];
  persistShiftData(database, shiftData);
}
