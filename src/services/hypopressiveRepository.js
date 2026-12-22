/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra hypopressive, seg?n el nombre del modulo.
 */
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Guarda el estado de una semana en hipoData y conserva el resto del bloque heredado. */
export function saveHypopressiveWeek(week, completed) {
  if (!Number.isInteger(week) || week < 1 || week > 8 || typeof completed !== 'boolean') {
    throw new Error('El progreso semanal de Hipopresivos no es válido.');
  }
  const database = loadDatabase() ?? {};
  const source = database.hipoData ?? {};
  if (!source || typeof source !== 'object' || Array.isArray(source)) {
    throw new Error('El bloque local "hipoData" no es válido.');
  }
  const weeks = source.semanasHechas ?? {};
  if (!weeks || typeof weeks !== 'object' || Array.isArray(weeks)) {
    throw new Error('El progreso local de Hipopresivos no tiene un formato válido.');
  }
  saveDatabase({
    ...database,
    hipoData: { ...source, semanasHechas: { ...weeks, [week]: completed } }
  });
}
