/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a traves del registro. Este archivo concentra diary, segun el nombre del modulo.
 */
import { readDiaryEntries } from '../domain/diary.js';
import { toLocalISODate } from '../domain/date.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';

/** Guarda una entrada diaria respetando el formato histórico de la aplicación. */
export function addDiaryEntry({ health, positives, improvement }) {
  const healthValue = Number(health);
  if (!Number.isInteger(healthValue) || healthValue < 1 || healthValue > 5) {
    throw new Error('La valoración de salud debe estar entre 1 y 5.');
  }

  const database = loadDatabase() ?? {};
  const diary = readDiaryEntries(database);
  const entry = {
    id: globalThis.crypto?.randomUUID?.() || `diary-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    fecha: toLocalISODate(new Date()),
    salud: String(healthValue),
    buenas: String(positives ?? '').trim(),
    mejora: String(improvement ?? '').trim()
  };
  saveDatabase({ ...database, diario: [entry, ...diary] });
  return entry;
}
