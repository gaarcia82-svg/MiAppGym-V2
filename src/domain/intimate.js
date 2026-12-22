/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra intimate, segun el nombre del modulo.
 */
import { toLocalISODate } from './date.js';

export const INTIMATE_PHASES = {
  regla: { name: 'Regla', background: '#ffe4e6', foreground: '#9f1239', border: '#fb7185', color: '#f43f5e', curve: 0.22 },
  folicular: { name: 'Folicular', background: '#dcfce7', foreground: '#166534', border: '#4ade80', color: '#22c55e', curve: 0.65 },
  ovulacion: { name: 'Ovulación', background: '#fef08a', foreground: '#854d0e', border: '#facc15', color: '#eab308', curve: 0.95 },
  lutea: { name: 'Lútea', background: '#ede9fe', foreground: '#5b21b6', border: '#a78bfa', color: '#8b5cf6', curve: 0.42 },
  sinDato: { name: 'Sin dato', background: '#f1f5f9', foreground: '#475569', border: '#cbd5e1', color: '#94a3b8', curve: 0.5 }
};

const periodTypes = new Set(['semana', 'mes', 'ano', 'todo', 'rango']);

/** Valida una fecha ISO del calendario íntimo sin aceptar fechas imposibles. */
export function assertIntimateDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error('La fecha íntima no tiene un formato válido.');
  }
  const [year, month, day] = value.split('-').map(Number);
  if (toLocalISODate(new Date(year, month - 1, day)) !== value) {
    throw new Error('La fecha íntima no existe.');
  }
  return value;
}

/** Lee el ciclo y los registros íntimos conservando separados sus dos campos históricos. */
export function readIntimateData(database, today = new Date()) {
  const cycle = database?.intimoData ?? {};
  const privateData = database?.intimidadData ?? {};
  if (!cycle || typeof cycle !== 'object' || Array.isArray(cycle)) {
    throw new Error('El campo local "intimoData" no contiene un objeto válido.');
  }
  if (!privateData || typeof privateData !== 'object' || Array.isArray(privateData)) {
    throw new Error('El campo local "intimidadData" no contiene un objeto válido.');
  }

  const entries = privateData.registros ?? [];
  if (!Array.isArray(entries) || entries.some((entry) => (
    !entry || typeof entry !== 'object' || Array.isArray(entry)
    || typeof entry.tipo !== 'string' || !entry.tipo.trim()
  ))) {
    throw new Error('Los registros íntimos no contienen una lista válida.');
  }
  entries.forEach((entry) => assertIntimateDate(entry.fecha));

  const notes = cycle.notasDias ?? {};
  if (!notes || typeof notes !== 'object' || Array.isArray(notes)) {
    throw new Error('Las notas del calendario íntimo no son válidas.');
  }
  Object.entries(notes).forEach(([date, note]) => {
    assertIntimateDate(date);
    if (typeof note !== 'string') throw new Error(`La nota íntima del ${date} no es válida.`);
  });

  const ruleStarts = getRuleStarts(entries);
  const storedStart = cycle.inicioRegla ?? toLocalISODate(today);
  assertIntimateDate(storedStart);
  const cycleLength = clampNumber(cycle.duracionCiclo, 28, 20, 45);
  const periodLength = clampNumber(cycle.diasRegla, 5, 1, 10);
  const learnedCycles = getLearnedCycleLength(ruleStarts);
  const startDate = ruleStarts[ruleStarts.length - 1] || storedStart;

  return {
    cycle,
    privateData,
    entries,
    notes,
    startDate,
    hasCycleAnchor: ruleStarts.length > 0 || Boolean(cycle.inicioRegla),
    ruleStarts,
    cycleLength: learnedCycles ?? cycleLength,
    configuredCycleLength: cycleLength,
    periodLength,
    cycleSummary: getCycleSummary(ruleStarts, learnedCycles, cycleLength)
  };
}

/** Construye fases, registros y estadísticas para la fecha seleccionada. */
export function getIntimateView(database, monthDate, selectedDate, period, customRange, today = new Date()) {
  if (!(monthDate instanceof Date) || Number.isNaN(monthDate.getTime())) {
    throw new Error('El mes íntimo seleccionado no es válido.');
  }
  assertIntimateDate(selectedDate);
  if (!periodTypes.has(period)) throw new Error('El periodo de consulta íntima no es válido.');

  const state = readIntimateData(database, today);
  const range = getPeriodRange(period, customRange, today);
  const selectedPhase = getPhaseForDate(state, selectedDate);
  const selectedHasEncounter = state.entries.some((entry) => entry.tipo === 'encuentro' && entry.fecha === selectedDate);
  const selectedHasRule = state.entries.some((entry) => entry.tipo === 'regla' && entry.fecha === selectedDate);
  const encounters = new Set(state.entries.filter((entry) => entry.tipo === 'encuentro').map((entry) => entry.fecha));
  const rules = new Set(state.entries.filter((entry) => entry.tipo === 'regla').map((entry) => entry.fecha));
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;
  const days = Array.from({ length: cellCount }, (_, index) => {
    const dayNumber = index - firstDayOffset + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) return { empty: true, key: `empty-${index}` };

    const date = toLocalISODate(new Date(year, month, dayNumber));
    return {
      empty: false,
      date,
      dayNumber,
      isToday: date === toLocalISODate(today),
      isSelected: date === selectedDate,
      phase: getPhaseForDate(state, date),
      hasEncounter: encounters.has(date),
      hasRule: rules.has(date)
    };
  });
  const periodEntries = state.entries.filter((entry) => entry.fecha >= range.from && entry.fecha <= range.to);
  const encounterEntries = periodEntries.filter((entry) => entry.tipo === 'encuentro');
  const rejectionEntries = periodEntries.filter((entry) => entry.tipo === 'rechazo');
  const ruleEntries = periodEntries.filter((entry) => entry.tipo === 'regla');
  const qualityCounts = countValues(encounterEntries, 'comoFue', 'Sin indicar');
  const reasonCounts = countValues(rejectionEntries, 'motivo', 'Sin motivo anotado');

  return {
    monthTitle: monthDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
    selectedDate,
    selectedPhase,
    selectedHasEncounter,
    selectedHasRule,
    selectedNote: state.notes[selectedDate] || '',
    startDate: state.startDate,
    hasCycleAnchor: state.hasCycleAnchor,
    cycleSummary: state.cycleSummary,
    cycleLength: state.cycleLength,
    configuredCycleLength: state.configuredCycleLength,
    periodLength: state.periodLength,
    days,
    range,
    periodEntries,
    stats: {
      encounterDays: new Set(encounterEntries.map((entry) => entry.fecha)).size,
      encounterCount: encounterEntries.length,
      rejectionCount: rejectionEntries.length,
      ruleCount: ruleEntries.length,
      qualityCounts,
      reasonCounts
    }
  };
}

/** Calcula la fase estimada de un día sin mover inicios de regla ya registrados. */
export function getPhaseForDate(state, date) {
  assertIntimateDate(date);
  const realRuleDay = state.entries.some((entry) => entry.tipo === 'regla' && entry.fecha === date);
  if (!state.hasCycleAnchor && !realRuleDay) {
    return { key: 'sinDato', dayInCycle: '—', ...INTIMATE_PHASES.sinDato };
  }
  const starts = state.ruleStarts.length ? state.ruleStarts : [state.startDate];
  const startDate = [...starts].reverse().find((start) => start <= date);
  if (!startDate) {
    return {
      key: realRuleDay ? 'regla' : 'sinDato',
      dayInCycle: '—',
      ...INTIMATE_PHASES[realRuleDay ? 'regla' : 'sinDato']
    };
  }

  const difference = differenceInDays(startDate, date);
  const dayInCycle = (difference % state.cycleLength) + 1;
  const ovulationDay = Math.max(state.periodLength + 2, state.cycleLength - 14);
  let key = 'folicular';
  if (realRuleDay || dayInCycle <= state.periodLength) key = 'regla';
  else if (dayInCycle >= ovulationDay - 1 && dayInCycle <= ovulationDay + 1) key = 'ovulacion';
  else if (dayInCycle > ovulationDay + 1) key = 'lutea';
  return {
    key,
    dayInCycle,
    ...INTIMATE_PHASES[key]
  };
}

/** Devuelve el promedio aprendido con intervalos válidos entre inicios de regla. */
function getLearnedCycleLength(starts) {
  const intervals = [];
  for (let index = 1; index < starts.length; index += 1) {
    const difference = differenceInDays(starts[index - 1], starts[index]);
    if (difference >= 15 && difference <= 60) intervals.push(difference);
  }
  return intervals.length
    ? Math.round(intervals.reduce((sum, value) => sum + value, 0) / intervals.length)
    : null;
}

/** Agrupa marcas de días consecutivos para contar solo los inicios reales de regla. */
function getRuleStarts(entries) {
  const dates = [...new Set(entries
    .filter((entry) => entry.tipo === 'regla')
    .map((entry) => entry.fecha))]
    .sort();
  const starts = [];
  dates.forEach((date) => {
    if (!starts.length || differenceInDays(starts[starts.length - 1], date) > 7) starts.push(date);
  });
  return starts;
}

/** Resume los ciclos aprendidos y calcula la siguiente fecha estimada si hay datos. */
function getCycleSummary(starts, learnedLength, configuredLength) {
  if (!starts.length) {
    return {
      learned: false,
      cycleLength: configuredLength,
      nextDate: '',
      text: 'Ciclo en calibración: registra el inicio de una regla para estimar la media.'
    };
  }
  if (starts.length === 1) {
    return {
      learned: false,
      cycleLength: configuredLength,
      nextDate: '',
      text: `1 regla registrada (${starts[0]}). Se necesitan al menos 2 inicios para calcular la media.`
    };
  }
  if (!learnedLength) {
    return {
      learned: false,
      cycleLength: configuredLength,
      nextDate: '',
      text: 'Las fechas de regla están muy juntas o separadas; revisa los registros.'
    };
  }
  const lastStart = starts[starts.length - 1];
  const next = new Date(`${lastStart}T00:00:00`);
  next.setDate(next.getDate() + learnedLength);
  const nextDate = toLocalISODate(next);
  return {
    learned: true,
    cycleLength: learnedLength,
    nextDate,
    text: `Media aprendida: ${learnedLength} días · Próximo inicio estimado: ${nextDate}`
  };
}

/** Calcula los límites de semana, mes, año, historial completo o rango personalizado. */
function getPeriodRange(period, customRange, today) {
  const todayISO = toLocalISODate(today);
  if (period === 'todo') return { from: '0000-01-01', to: '9999-12-31', label: 'Todo el historial' };
  if (period === 'ano') return { from: `${todayISO.slice(0, 4)}-01-01`, to: `${todayISO.slice(0, 4)}-12-31`, label: `Año ${todayISO.slice(0, 4)}` };
  if (period === 'mes') {
    const [year, month] = todayISO.split('-').map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    return {
      from: `${todayISO.slice(0, 7)}-01`,
      to: `${todayISO.slice(0, 7)}-${String(lastDay).padStart(2, '0')}`,
      label: todayISO.slice(0, 7)
    };
  }
  if (period === 'semana') {
    const date = new Date(`${todayISO}T00:00:00`);
    const offset = (date.getDay() + 6) % 7;
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const from = toLocalISODate(monday);
    const to = toLocalISODate(sunday);
    return { from, to, label: 'Semana actual' };
  }
  const from = customRange?.from || todayISO;
  const to = customRange?.to || todayISO;
  assertIntimateDate(from);
  assertIntimateDate(to);
  if (from > to) throw new Error('La fecha inicial no puede ser posterior a la final.');
  return { from, to, label: `${from} a ${to}` };
}

/** Cuenta frecuencias de una propiedad para los resúmenes de encuentros y rechazos. */
function countValues(entries, property, fallback) {
  const counts = new Map();
  entries.forEach((entry) => {
    const value = String(entry[property] || '').trim() || fallback;
    counts.set(value, (counts.get(value) || 0) + 1);
  });
  return [...counts].map(([label, count]) => ({ label, count }));
}

/** Devuelve los días entre dos fechas ISO sin depender del horario de verano. */
function differenceInDays(start, end) {
  const [startYear, startMonth, startDay] = start.split('-').map(Number);
  const [endYear, endMonth, endDay] = end.split('-').map(Number);
  return Math.floor(
    (Date.UTC(endYear, endMonth - 1, endDay) - Date.UTC(startYear, startMonth - 1, startDay)) / 86400000
  );
}

/** Limita una configuración numérica del ciclo al rango permitido. */
function clampNumber(value, fallback, minimum, maximum) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0
    ? Math.max(minimum, Math.min(maximum, number))
    : fallback;
}
