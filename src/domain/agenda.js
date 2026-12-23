/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra agenda, segun el nombre del modulo.
 */
import { toLocalISODate } from './date.js';
import { readDiaryEntries } from './diary.js';

export function agendaRecordSnapshot(record) {
  return JSON.stringify(record, (_key, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, value[key]]));
  });
}

/** Valida y obtiene una lista de registros locales sin modificarla. */
function readList(database, property) {
  const records = database?.[property];
  if (records === undefined || records === null) return [];
  if (!Array.isArray(records)) {
    throw new Error(`El campo local "${property}" no contiene una lista válida.`);
  }
  records.forEach((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`El campo local "${property}" contiene un elemento no válido.`);
    }
  });
  return records;
}

/** Convierte una fecha ISO en fecha local y rechaza valores imposibles. */
function parseISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('La fecha seleccionada no tiene un formato válido.');
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (toLocalISODate(date) !== value) {
    throw new Error('La fecha seleccionada no existe.');
  }
  return date;
}

/** Devuelve la fecha de una cita en un año, sin anticiparla ni inventar el 29 de febrero. */
export function agendaOccurrenceDate(record, year) {
  if (record.recurrencia !== 'anual') {
    return typeof record.fecha === 'string' && record.fecha.startsWith(`${year}-`) ? record.fecha : null;
  }
  const start = parseISODate(record.fecha);
  if (year < start.getFullYear()) return null;
  const date = new Date(year, start.getMonth(), start.getDate());
  return date.getFullYear() === year && date.getMonth() === start.getMonth() ? toLocalISODate(date) : null;
}

function agendaOccurrences(agenda, year) {
  return agenda.flatMap((record, index) => {
    const date = agendaOccurrenceDate(record, year);
    if (!date) return [];
    const occurrence = record.recurrencia === 'anual'
      ? { ...record, fecha: date, hecho: Boolean(record.fechasHechas?.[date]) }
      : record;
    return [{ record: occurrence, index }];
  });
}

/** Prepara el calendario, las tareas, las sesiones y el diario de la fecha elegida. */
export function getAgendaViewData(database, monthDate, selectedDate, today = new Date()) {
  if (!(monthDate instanceof Date) || Number.isNaN(monthDate.getTime())) {
    throw new Error('El mes seleccionado no es válido.');
  }
  const selected = parseISODate(selectedDate);
  const agenda = readList(database, 'agenda');
  const sessions = readList(database, 'sesiones');
  const diary = readDiaryEntries(database);
  const notes = readList(database, 'agendaNotas');
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const occurrences = agendaOccurrences(agenda, year);
  const agendaDates = new Set(occurrences.map(({ record }) => record.fecha));
  const noteDates = new Set(notes.map((item) => item.fecha));
  const sessionDates = new Set(sessions.map((item) => item.fecha));
  const diaryDates = new Set(diary.map((item) => item.fecha));
  const days = Array.from({ length: cellCount }, (_, index) => {
    const dayNumber = index - firstDayOffset + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) return { empty: true, key: `empty-${index}` };

    const iso = toLocalISODate(new Date(year, month, dayNumber));
    return {
      empty: false,
      iso,
      dayNumber,
      isToday: iso === toLocalISODate(today),
      isSelected: iso === selectedDate,
      hasAgenda: agendaDates.has(iso),
      hasNote: noteDates.has(iso),
      hasSessions: sessionDates.has(iso),
      hasDiary: diaryDates.has(iso)
    };
  });
  const selectedISO = toLocalISODate(selected);

  return {
    monthTitle: monthDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
    selectedDate: selectedISO,
    selectedLabel: selected.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }),
    days,
    reminders: occurrences
      .filter(({ record }) => record.fecha === selectedISO),
    completedReminders: occurrences
      .filter(({ record }) => record.fecha === selectedISO && record.hecho),
    annualAppointments: occurrences
      .filter(({ record }) => record.tipo === 'cita')
      .sort((a, b) => a.record.fecha.localeCompare(b.record.fecha) || (a.record.hora || '').localeCompare(b.record.hora || '')),
    notes: notes.map((record, index) => ({ record, index })).filter(({ record }) => record.fecha === selectedISO),
    sessions: sessions.filter((session) => session.fecha === selectedISO),
    diaryEntries: diary.filter((entry) => entry.fecha === selectedISO)
  };
}
