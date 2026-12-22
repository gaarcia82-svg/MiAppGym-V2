/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra breathing, seg?n el nombre del modulo.
 */
import { createBreathingSession } from '../domain/breathing.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

/** Guarda una sesión respiratoria en el historial general de actividad. */
export function saveBreathingSession(input) {
  const database = loadDatabase() ?? {};
  const id = `res-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const session = createBreathingSession(input, id);
  saveDatabase({
    ...database,
    sesiones: prependActivitySession(database, session)
  });
  return session;
}
