/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra shifts, seg?n el nombre del modulo.
 */
import { toLocalISODate } from './date.js';

export const SHIFT_COLORS = {
  manana: { background: '#fef08a', foreground: '#713f12', border: '#eab308' },
  tarde: { background: '#fed7aa', foreground: '#7c2d12', border: '#f97316' },
  noche: { background: '#c7d2fe', foreground: '#1e1b4b', border: '#6366f1' },
  libre: { background: '#dcfce7', foreground: '#14532d', border: '#22c55e' },
  vacaciones: { background: '#ccfbf1', foreground: '#115e59', border: '#14b8a6' },
  asunto: { background: '#e9d5ff', foreground: '#3b0764', border: '#a855f7' }
};

export const SHIFT_ANNOTATION_TYPES = [
  { value: 'asuntos', label: 'Asuntos' },
  { value: 'vacaciones', label: 'Vacaciones' },
  { value: 'malestar', label: 'Enfermedad / malestar' },
  { value: 'otro', label: 'Otro' }
];

const defaultTypes = [
  { id: 't-m', codigo: 'M', nombre: 'Mañana', horario: '08:00-14:00', color: 'manana' },
  { id: 't-t', codigo: 'T', nombre: 'Tarde', horario: '14:00-21:00', color: 'tarde' },
  { id: 't-n', codigo: 'N', nombre: 'Noche', horario: '21:00-07:00', color: 'noche' },
  { id: 't-l', codigo: 'L', nombre: 'Libre', horario: 'Descanso', color: 'libre' },
  { id: 't-vac', codigo: 'Vac', nombre: 'Vacaciones', horario: 'Día libre', color: 'vacaciones' },
  { id: 't-asu', codigo: 'Asu', nombre: 'Asuntos', horario: 'Gestión / Trámite', color: 'asunto' }
];

const defaultSequence = ['M', 'M', 'T', 'T', 'N', 'N', 'L', 'L', 'L', 'L', 'L', 'L'];
const defaultStartDate = '2026-12-10';

/** Valida que una fecha ISO exista en el calendario gregoriano local. */
export function assertShiftDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('La fecha del turno no tiene un formato válido.');
  }
  const [year, month, day] = value.split('-').map(Number);
  if (toLocalISODate(new Date(year, month - 1, day)) !== value) {
    throw new Error('La fecha del turno no existe.');
  }
  return value;
}

/** Lee y valida el calendario manteniendo los campos no gestionados de turnosData. */
export function readShiftData(database) {
  const raw = database?.turnosData ?? {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('El campo local "turnosData" no contiene un objeto válido.');
  }

  const storedSequence = raw.secuencia ?? defaultSequence;
  if (!Array.isArray(storedSequence) || storedSequence.some((code) => typeof code !== 'string' || !code.trim())) {
    throw new Error('La secuencia de turnos debe contener códigos válidos.');
  }
  const sequence = storedSequence.length ? storedSequence : defaultSequence;

  const storedTypes = raw.tipos ?? defaultTypes;
  if (!Array.isArray(storedTypes) || storedTypes.some((type) => (
    !type || typeof type !== 'object' || Array.isArray(type)
    || typeof type.codigo !== 'string' || !type.codigo.trim()
    || typeof type.nombre !== 'string' || !type.nombre.trim()
  ))) {
    throw new Error('La lista de tipos de turno no es válida.');
  }
  const types = storedTypes.length ? storedTypes : defaultTypes;

  const overrides = raw.overrides ?? {};
  const modifiers = raw.modificadores ?? {};
  const annotations = raw.anotaciones ?? {};
  [overrides, modifiers, annotations].forEach((value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new Error('La configuración diaria de turnos no es válida.');
    }
  });

  Object.entries(annotations).forEach(([date, entries]) => {
    assertShiftDate(date);
    if (!Array.isArray(entries) || entries.some((entry) => (
      !entry || typeof entry !== 'object' || Array.isArray(entry)
      || (typeof entry.id !== 'string' && typeof entry.id !== 'number')
      || !SHIFT_ANNOTATION_TYPES.some((type) => type.value === entry.category)
      || typeof entry.note !== 'string'
    ))) {
      throw new Error(`Las anotaciones de turnos del ${date} no son válidas.`);
    }
  });

  const startDate = raw.fechaInicio ?? defaultStartDate;
  assertShiftDate(startDate);
  return {
    ...raw,
    fechaInicio: startDate,
    secuencia: sequence.map((code) => code.trim()),
    tipos: types,
    overrides,
    modificadores: modifiers,
    anotaciones: annotations
  };
}

/** Calcula el turno efectivo de una fecha, aplicando primero los cambios manuales. */
export function getShiftForDate(data, date) {
  assertShiftDate(date);
  const code = Object.prototype.hasOwnProperty.call(data.overrides, date)
    ? data.overrides[date]
    : getCycleCode(data, date);
  const normalizedCode = String(code || '').toUpperCase();
  const type = data.tipos.find((item) => item.codigo.toUpperCase() === normalizedCode);
  const fallback = type || {
    codigo: normalizedCode || 'L',
    nombre: normalizedCode || 'Libre',
    horario: '',
    color: 'libre'
  };
  const annotations = data.anotaciones[date] || [];

  return {
    codigo: fallback.codigo,
    nombre: fallback.nombre,
    horario: fallback.horario || '',
    color: SHIFT_COLORS[fallback.color] ? fallback.color : 'libre',
    manual: Object.prototype.hasOwnProperty.call(data.overrides, date),
    esLaborable: ['manana', 'tarde', 'noche'].includes(fallback.color),
    annotations
  };
}

/** Construye las celdas del mes con su turno calculado y anotaciones independientes. */
export function getShiftMonthView(data, year, month, selectedDate, today = new Date()) {
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const todayISO = toLocalISODate(today);
  const days = Array.from({ length: cellCount }, (_, index) => {
    const dayNumber = index - firstDayOffset + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) return { empty: true, key: `empty-${index}` };

    const date = toLocalISODate(new Date(year, month, dayNumber));
    return {
      empty: false,
      date,
      dayNumber,
      isToday: date === todayISO,
      isSelected: date === selectedDate,
      shift: getShiftForDate(data, date)
    };
  });

  return {
    title: new Date(year, month, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
    days
  };
}

/** Construye la cuadrícula anual agrupando los días por mes. */
export function getShiftYearView(data, year, today = new Date()) {
  return Array.from({ length: 12 }, (_, month) => ({
    month,
    ...getShiftMonthView(data, year, month, '', today)
  }));
}

/** Calcula el código del ciclo repetitivo usando fechas UTC para evitar cambios horarios. */
function getCycleCode(data, date) {
  const [startYear, startMonth, startDay] = data.fechaInicio.split('-').map(Number);
  const [year, month, day] = date.split('-').map(Number);
  const difference = Math.floor(
    (Date.UTC(year, month - 1, day) - Date.UTC(startYear, startMonth - 1, startDay)) / 86400000
  );
  const index = ((difference % data.secuencia.length) + data.secuencia.length) % data.secuencia.length;
  return data.secuencia[index];
}
