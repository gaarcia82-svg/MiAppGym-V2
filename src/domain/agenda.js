/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra agenda, seg?n el nombre del modulo.
 */
import { toLocalISODate } from './date.js';
import { readDiaryEntries } from './diary.js';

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

/** Prepara el calendario, las tareas, las sesiones y el diario de la fecha elegida. */
export function getAgendaViewData(database, monthDate, selectedDate, today = new Date()) {
  if (!(monthDate instanceof Date) || Number.isNaN(monthDate.getTime())) {
    throw new Error('El mes seleccionado no es válido.');
  }
  const selected = parseISODate(selectedDate);
  const agenda = readList(database, 'agenda');
  const sessions = readList(database, 'sesiones');
  const diary = readDiaryEntries(database);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const agendaDates = new Set(agenda.map((item) => item.fecha));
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
    reminders: agenda
      .map((record, index) => ({ record, index }))
      .filter(({ record }) => record.fecha === selectedISO),
    completedReminders: agenda
      .map((record, index) => ({ record, index }))
      .filter(({ record }) => record.fecha === selectedISO && record.hecho),
    sessions: sessions.filter((session) => session.fecha === selectedISO),
    diaryEntries: diary.filter((entry) => entry.fecha === selectedISO)
  };
}
