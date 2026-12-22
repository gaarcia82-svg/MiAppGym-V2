/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra agenda, seg?n el nombre del modulo.
 */
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { toLocalISODate } from '../domain/date.js';

const categories = new Set(['Entreno', 'Estudio', 'Familia', 'Salud']);

/** Lee la lista de agenda local y valida que se pueda modificar con seguridad. */
function readAgenda(database) {
  const agenda = database.agenda ?? [];
  if (!Array.isArray(agenda)) {
    throw new Error('El campo local "agenda" no contiene una lista válida.');
  }
  agenda.forEach((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error('La agenda local contiene un registro no válido.');
    }
  });
  return agenda;
}

/** Añade una cita o tarea al principio de la agenda para el día elegido. */
export function addAgendaReminder({ date, time, category, text, note }) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error('Selecciona una fecha válida para la cita.');
  }
  const [year, month, day] = date.split('-').map(Number);
  if (toLocalISODate(new Date(year, month - 1, day)) !== date) {
    throw new Error('Selecciona una fecha válida para la cita.');
  }
  const normalizedText = String(text || '').trim();
  if (!normalizedText) throw new Error('Escribe una cita o tarea para la agenda.');
  if (normalizedText.length > 160) throw new Error('La cita no puede superar los 160 caracteres.');
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error('La hora de la cita no es válida.');
  }
  if (!categories.has(category)) throw new Error('Selecciona una categoría válida.');

  const database = loadDatabase() ?? {};
  const agenda = readAgenda(database);
  const record = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    fecha: date,
    hora: time || '',
    categoria: category,
    texto: normalizedText,
    nota: String(note || '').trim().slice(0, 500),
    hecho: false
  };
  saveDatabase({ ...database, agenda: [record, ...agenda] });
  return record;
}

/** Invierte el estado de una tarea existente sin reemplazar sus demás campos. */
export function toggleAgendaReminder(index) {
  const database = loadDatabase() ?? {};
  const agenda = readAgenda(database);
  if (!Number.isInteger(index) || index < 0 || index >= agenda.length) {
    throw new Error('La tarea seleccionada ya no está disponible.');
  }
  const updated = agenda.map((record, currentIndex) => (
    currentIndex === index ? { ...record, hecho: !record.hecho } : record
  ));
  saveDatabase({ ...database, agenda: updated });
}

/** Elimina una tarea concreta de la agenda después de validar su posición. */
export function deleteAgendaReminder(index) {
  const database = loadDatabase() ?? {};
  const agenda = readAgenda(database);
  if (!Number.isInteger(index) || index < 0 || index >= agenda.length) {
    throw new Error('La tarea seleccionada ya no está disponible.');
  }
  saveDatabase({ ...database, agenda: agenda.filter((_, currentIndex) => currentIndex !== index) });
}
