import { DATABASE_KEY } from './localDatabase.js';
import { describeDatabaseSummary } from './syncCoordinator.js';

const AUTO_ROLLBACK_KEY = `${DATABASE_KEY}_prev`;

const BACKUP_KEYS = [
  DATABASE_KEY,
  'miGym_rutinas_v1',
  'miGym_historial_v1',
  'miGym_biblio_ediciones_v1',
  'miGym_biblio_papelera_v1'
];

const BACKUP_FORMAT = 'miappgym-local-backup';
const BACKUP_VERSION = 1;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateBackup(backup) {
  if (!isRecord(backup) || backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION) {
    throw new Error('El archivo no es una copia de MiAppGym compatible (formato o versión desconocidos).');
  }
  if (typeof backup.createdAt !== 'string' || !Number.isFinite(Date.parse(backup.createdAt))) {
    throw new Error('La copia no contiene una fecha de creación válida.');
  }
  if (typeof backup.origin !== 'string' || !isRecord(backup.entries)) {
    throw new Error('La estructura de la copia está incompleta.');
  }

  const keys = Object.keys(backup.entries);
  if (!keys.length) throw new Error('La copia no contiene datos para restaurar.');
  const unknownKey = keys.find((key) => !BACKUP_KEYS.includes(key));
  if (unknownKey) throw new Error(`La copia contiene un almacén no reconocido: ${unknownKey}`);
  const invalidValue = keys.find((key) => typeof backup.entries[key] !== 'string');
  if (invalidValue) throw new Error(`El dato de “${invalidValue}” no tiene un formato válido.`);
  return backup;
}

export function parseLocalBackup(serialized) {
  let backup;
  try {
    backup = JSON.parse(serialized);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`El archivo no contiene JSON válido: ${detail}`);
  }
  return validateBackup(backup);
}

export function summarizeLocalBackup(backup) {
  const validated = validateBackup(backup);
  let contentSummary = null;
  if (Object.hasOwn(validated.entries, DATABASE_KEY)) {
    try {
      contentSummary = describeDatabaseSummary(JSON.parse(validated.entries[DATABASE_KEY]));
    } catch {
      contentSummary = null;
    }
  }
  return {
    createdAt: validated.createdAt,
    origin: validated.origin,
    replaces: BACKUP_KEYS.filter((key) => Object.hasOwn(validated.entries, key)),
    removes: BACKUP_KEYS.filter((key) => !Object.hasOwn(validated.entries, key)),
    contentSummary
  };
}

/** Guarda un respaldo local rotativo antes de sobrescribir la base actual. */
export function saveAutoRollbackSnapshot(storage = window.localStorage) {
  try {
    const current = storage.getItem(DATABASE_KEY);
    if (current) storage.setItem(AUTO_ROLLBACK_KEY, current);
  } catch {
    // Si localStorage está casi lleno, no bloqueamos la operación principal.
  }
}

export function hasLocalBackupData(storage = window.localStorage) {
  return BACKUP_KEYS.some((key) => storage.getItem(key) !== null);
}

/** Restores exactly the known stores in a backup and rolls back if storage rejects a write. */
export function restoreLocalBackup(backup, storage = window.localStorage) {
  const validated = validateBackup(backup);
  const previous = Object.fromEntries(BACKUP_KEYS.map((key) => [key, storage.getItem(key)]));
  try {
    BACKUP_KEYS.forEach((key) => storage.removeItem(key));
    BACKUP_KEYS.forEach((key) => {
      if (Object.hasOwn(validated.entries, key)) storage.setItem(key, validated.entries[key]);
    });
  } catch (error) {
    try {
      BACKUP_KEYS.forEach((key) => storage.removeItem(key));
      BACKUP_KEYS.forEach((key) => {
        if (previous[key] !== null) storage.setItem(key, previous[key]);
      });
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], 'Falló la restauración y no se pudo completar el rollback local.');
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`No se pudo restaurar la copia; se recuperó el estado anterior: ${detail}`);
  }
  return summarizeLocalBackup(validated);
}

export function createLocalBackup(storage, origin, now = new Date()) {
  const entries = {};
  BACKUP_KEYS.forEach((key) => {
    const value = storage.getItem(key);
    if (value !== null) entries[key] = value;
  });
  if (!Object.keys(entries).length) {
    throw new Error('No hay datos de MiAppGym en este navegador y dirección para copiar.');
  }
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    createdAt: now.toISOString(),
    origin,
    entries
  };
}

export function downloadLocalBackup(storage = window.localStorage) {
  const backup = createLocalBackup(storage, window.location.origin);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `miappgym-copia-${backup.createdAt.slice(0, 10)}.json`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
