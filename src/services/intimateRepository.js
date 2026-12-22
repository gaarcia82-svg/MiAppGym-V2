/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra intimate, seg?n el nombre del modulo.
 */
import { assertIntimateDate, readIntimateData } from '../domain/intimate.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

const encounterQualities = new Set(['Muy bien', 'Bien', 'Normal', 'Con prisas', 'Algo frío / distante']);

/** Devuelve una hora local breve para los registros íntimos. */
function getLocalTime(date = new Date()) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Añade un encuentro o rechazo al historial privado sin alterar el bloque del ciclo. */
export function addIntimateRecord({ date, type, quality, reason, note }) {
  assertIntimateDate(date);
  if (type !== 'encuentro' && type !== 'rechazo') {
    throw new Error('Selecciona un tipo de registro íntimo válido.');
  }
  if (type === 'encuentro' && !encounterQualities.has(quality)) {
    throw new Error('Selecciona cómo fue el encuentro.');
  }
  const database = loadDatabase() ?? {};
  const state = readIntimateData(database);
  const entry = {
    id: `priv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    fecha: date,
    hora: getLocalTime(),
    tipo: type,
    comoFue: type === 'encuentro' ? quality : '',
    motivo: type === 'rechazo' ? String(reason ?? '').trim() : '',
    nota: String(note ?? '').trim()
  };
  saveDatabase({
    ...database,
    intimidadData: {
      ...state.privateData,
      registros: [entry, ...state.entries]
    }
  });
  return entry;
}

/** Alterna el encuentro o el inicio de regla de un día desde el calendario. */
export function toggleIntimateDayRecord({ date, type }) {
  assertIntimateDate(date);
  if (type !== 'encuentro' && type !== 'regla') {
    throw new Error('Solo se puede alternar encuentro o regla desde el calendario.');
  }
  const database = loadDatabase() ?? {};
  const state = readIntimateData(database);
  const index = state.entries.findIndex((entry) => entry.tipo === type && entry.fecha === date);
  const records = [...state.entries];

  if (index >= 0) records.splice(index, 1);
  else {
    records.unshift({
      id: `priv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      fecha: date,
      hora: getLocalTime(),
      tipo: type,
      comoFue: type === 'encuentro' ? 'Bien' : '',
      motivo: '',
      nota: type === 'regla' ? 'Inicio de regla' : ''
    });
  }

  saveDatabase({
    ...database,
    intimidadData: {
      ...state.privateData,
      registros: records
    }
  });
}

/** Elimina un registro del historial privado manteniendo los demás datos intactos. */
export function deleteIntimateRecord(id) {
  const database = loadDatabase() ?? {};
  const state = readIntimateData(database);
  const records = state.entries.filter((entry) => entry.id !== id);
  if (records.length === state.entries.length) {
    throw new Error('El registro íntimo seleccionado ya no está disponible.');
  }
  saveDatabase({
    ...database,
    intimidadData: {
      ...state.privateData,
      registros: records
    }
  });
}

/** Guarda o elimina la nota privada asociada al día del ciclo seleccionado. */
export function saveIntimateNote({ date, note }) {
  assertIntimateDate(date);
  const database = loadDatabase() ?? {};
  const state = readIntimateData(database);
  const normalizedNote = String(note ?? '').trim();
  if (normalizedNote.length > 500) throw new Error('La nota no puede superar los 500 caracteres.');
  const notes = { ...state.notes };
  if (normalizedNote) notes[date] = normalizedNote;
  else delete notes[date];

  saveDatabase({
    ...database,
    intimoData: {
      ...state.cycle,
      notasDias: notes
    }
  });
}

/** Actualiza la configuración del ciclo sin reescribir los registros históricos. */
export function saveIntimateCycle({ startDate, cycleLength, periodLength }) {
  assertIntimateDate(startDate);
  const normalizedCycleLength = Number(cycleLength);
  const normalizedPeriodLength = Number(periodLength);
  if (!Number.isInteger(normalizedCycleLength) || normalizedCycleLength < 20 || normalizedCycleLength > 45) {
    throw new Error('La duración del ciclo debe estar entre 20 y 45 días.');
  }
  if (!Number.isInteger(normalizedPeriodLength) || normalizedPeriodLength < 1 || normalizedPeriodLength > 10) {
    throw new Error('La duración de la regla debe estar entre 1 y 10 días.');
  }

  const database = loadDatabase() ?? {};
  const state = readIntimateData(database);
  saveDatabase({
    ...database,
    intimoData: {
      ...state.cycle,
      inicioRegla: startDate,
      duracionCiclo: normalizedCycleLength,
      diasRegla: normalizedPeriodLength,
      notasDias: state.notes
    }
  });
}
