/**
 * Persistencia, integraciones y utilidades con efectos externos; las funcionalidades las reciben a trav?s del registro. Este archivo concentra study, seg?n el nombre del modulo.
 */
import { createStudyRecords, readStudyHistory } from '../domain/study.js';
import { loadDatabase, saveDatabase } from './localDatabase.js';
import { prependActivitySession } from './sessionRepository.js';

/** Guarda el historial de estudio y la actividad diaria en una sola escritura local. */
export function saveStudyBlock(input) {
  const database = loadDatabase() ?? {};
  const history = readStudyHistory(database);
  const id = `est-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const { studyEntry, session } = createStudyRecords(input, id);
  saveDatabase({
    ...database,
    estudioHistorial: [studyEntry, ...history],
    sesiones: prependActivitySession(database, session)
  });
  return studyEntry;
}
