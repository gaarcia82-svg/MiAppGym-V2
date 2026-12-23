/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra agenda, segun el nombre del modulo.
 */
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { toLocalISODate } from '../domain/date.js';
import { agendaOccurrenceDate, agendaRecordSnapshot } from '../domain/agenda.js';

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

function validateDate(date) {
  const [year, month, day] = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date.split('-').map(Number) : [];
  if (!year || toLocalISODate(new Date(year, month - 1, day)) !== date) {
    throw new Error('Selecciona una fecha válida.');
  }
}

function readPages(database) {
  const pages = database.agendaCuaderno ?? [];
  if (!Array.isArray(pages) || pages.some((page) => !page || typeof page !== 'object' || Array.isArray(page)
    || typeof page.id !== 'string' || typeof page.titulo !== 'string' || typeof page.texto !== 'string')) {
    throw new Error('Las hojas del cuaderno no contienen una lista válida.');
  }
  return pages;
}

function getTask(database, index, snapshot) {
  const task = readAgenda(database)[index];
  if (!Number.isInteger(index) || index < 0 || !task || task.tipo !== 'tarea'
    || agendaRecordSnapshot(task) !== snapshot) {
    throw new Error('La tarea cambió. Vuelve a seleccionarla.');
  }
  return task;
}

function getPage(pages, id) {
  const index = pages.findIndex((page) => page.id === id);
  if (index < 0) throw new Error('La hoja ya no está disponible.');
  return index;
}

export function moveAgendaTask(index, date, snapshot) {
  validateDate(date);
  const database = loadDatabase() ?? {};
  const task = getTask(database, index, snapshot);
  if (task.fecha === date) throw new Error('Elige un día diferente para mover la tarea.');
  const agenda = readAgenda(database).map((record, currentIndex) => currentIndex === index ? { ...task, fecha: date } : record);
  saveDatabase({ ...database, agenda });
}

export function saveAgendaPage({ id, title, text, snapshot }) {
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 120) throw new Error('Escribe un título de hasta 120 caracteres.');
  if (typeof text !== 'string' || text.length > 20000) throw new Error('La hoja no puede superar los 20000 caracteres.');
  const database = loadDatabase() ?? {};
  const pages = readPages(database);
  if (id) {
    const index = getPage(pages, id);
    if (agendaRecordSnapshot(pages[index]) !== snapshot) throw new Error('La hoja cambió. Copia tu texto antes de volver a abrirla.');
    const updated = { ...pages[index], titulo: title.trim(), texto: text };
    saveDatabase({ ...database, agendaCuaderno: pages.map((page, i) => i === index ? updated : page) });
    return updated;
  }
  const page = { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, titulo: title.trim(), texto: text };
  saveDatabase({ ...database, agendaCuaderno: [...pages, page] });
  return page;
}

export function deleteAgendaPage(id, snapshot) {
  const database = loadDatabase() ?? {};
  const pages = readPages(database);
  const index = getPage(pages, id);
  if (agendaRecordSnapshot(pages[index]) !== snapshot) throw new Error('La hoja cambió. Vuelve a seleccionarla.');
  saveDatabase({ ...database, agendaCuaderno: pages.filter((_, i) => i !== index) });
}

export function copyAgendaTaskToPage(index, pageId, snapshot) {
  const database = loadDatabase() ?? {};
  const task = getTask(database, index, snapshot);
  const pages = readPages(database);
  const pageIndex = getPage(pages, pageId);
  const page = pages[pageIndex];
  const text = [page.texto, `- ${task.fecha}: ${task.texto}`].filter(Boolean).join('\n');
  if (text.length > 20000) throw new Error('La tarea no cabe en esta hoja. Crea otra hoja o acorta su texto.');
  saveDatabase({ ...database, agendaCuaderno: pages.map((item, i) => i === pageIndex ? { ...item, texto: text } : item) });
}

/** Añade una cita o tarea al principio de la agenda para el día elegido. */
export function addAgendaReminder({ date, time, category, text, note, type, repeatAnnually = false }) {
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
  if (type !== undefined && !['tarea', 'cita'].includes(type)) throw new Error('Selecciona un tipo de entrada válido.');
  if (typeof repeatAnnually !== 'boolean' || (repeatAnnually && type !== 'cita')) {
    throw new Error('Solo las citas pueden repetirse cada año.');
  }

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
  if (type) record.tipo = type;
  if (repeatAnnually) record.recurrencia = 'anual';
  saveDatabase({ ...database, agenda: [record, ...agenda] });
  return record;
}

/** Invierte el estado de una tarea existente sin reemplazar sus demás campos. */
export function toggleAgendaReminder(index, occurrenceDate) {
  const database = loadDatabase() ?? {};
  const agenda = readAgenda(database);
  if (!Number.isInteger(index) || index < 0 || index >= agenda.length) {
    throw new Error('La tarea seleccionada ya no está disponible.');
  }
  const record = agenda[index];
  let replacement;
  if (record.recurrencia === 'anual') {
    if (typeof occurrenceDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate)
      || agendaOccurrenceDate(record, Number(occurrenceDate.slice(0, 4))) !== occurrenceDate) {
      throw new Error('La fecha de esta cita periódica no es válida.');
    }
    const completedDates = record.fechasHechas ?? {};
    if (!completedDates || typeof completedDates !== 'object' || Array.isArray(completedDates)) {
      throw new Error('Las fechas completadas de la cita no son válidas.');
    }
    replacement = { ...record, fechasHechas: { ...completedDates, [occurrenceDate]: !completedDates[occurrenceDate] } };
  } else {
    replacement = { ...record, hecho: !record.hecho };
  }
  const updated = agenda.map((item, currentIndex) => currentIndex === index ? replacement : item);
  saveDatabase({ ...database, agenda: updated });
}

/** Guarda notas libres separadas de las tareas y citas. */
export function addAgendaNote(date, text) {
  const [year, month, day] = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? date.split('-').map(Number) : [];
  if (!year || toLocalISODate(new Date(year, month - 1, day)) !== date) {
    throw new Error('Selecciona una fecha válida para la nota.');
  }
  if (typeof text !== 'string' || !text.trim() || text.trim().length > 2000) {
    throw new Error('Escribe una nota de hasta 2000 caracteres.');
  }
  const database = loadDatabase() ?? {};
  const notes = database.agendaNotas ?? [];
  if (!Array.isArray(notes)) throw new Error('Las notas de agenda no contienen una lista válida.');
  const record = { fecha: date, texto: text.trim() };
  saveDatabase({ ...database, agendaNotas: [record, ...notes] });
  return record;
}

export function deleteAgendaNote(index) {
  const database = loadDatabase() ?? {};
  const notes = database.agendaNotas ?? [];
  if (!Array.isArray(notes) || !Number.isInteger(index) || index < 0 || index >= notes.length) {
    throw new Error('La nota seleccionada ya no está disponible.');
  }
  saveDatabase({ ...database, agendaNotas: notes.filter((_, currentIndex) => currentIndex !== index) });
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
