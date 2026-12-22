/**
 * Reglas de negocio y transformaciones puras; las funcionalidades las usan y los repositorios las aplican a datos. Este archivo concentra report, seg?n el nombre del modulo.
 */
import { toLocalISODate } from './date.js';

function asNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function readRecords(database, property) {
  const value = database?.[property];
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new Error(`El campo local "${property}" no contiene una lista válida.`);
  }
  value.forEach((record) => {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new Error(`El campo local "${property}" contiene un elemento no válido.`);
    }
  });
  return value;
}

/** Obtiene get Report Data; aplica las reglas de negocio del dominio y la usan las funcionalidades o repositorios relacionados. */
export function getReportData(database, date = new Date()) {
  const sessions = readRecords(database, 'sesiones');
  const weights = readRecords(database, 'pesos').map((record) => {
    const kg = Number(record.kg);
    if (!Number.isFinite(kg) || kg <= 0) {
      throw new Error('El historial local de peso contiene un valor no válido.');
    }
    return { ...record, kg };
  });

  const days = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - offset);
    const iso = toLocalISODate(day);
    days.push({
      iso,
      dayNumber: day.getDate(),
      label: day.toLocaleDateString('es-ES', { weekday: 'short' }),
      count: sessions.filter((session) => session.fecha === iso).length
    });
  }

  const muscleCounts = new Map();
  sessions.forEach((session) => {
    if (!session.musculos || typeof session.musculos !== 'object' || Array.isArray(session.musculos)) return;
    Object.entries(session.musculos).forEach(([name, value]) => {
      muscleCounts.set(name, (muscleCounts.get(name) || 0) + asNumber(value));
    });
  });

  return {
    sessions,
    weights,
    days,
    totalSessions: sessions.length,
    totalMinutes: sessions.reduce((total, session) => total + asNumber(session.minutos), 0),
    hypertrophyVolume: sessions
      .filter((session) => session.disciplina === 'Hipertrofia')
      .reduce((total, session) => total + asNumber(session.volumen), 0),
    muscleCounts: [...muscleCounts]
      .map(([name, count]) => ({ name, count }))
      .sort((left, right) => right.count - left.count || left.name.localeCompare(right.name, 'es'))
  };
}
