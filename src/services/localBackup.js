import { DATABASE_KEY } from './localDatabase.js';

const BACKUP_KEYS = [
  DATABASE_KEY,
  'miGym_rutinas_v1',
  'miGym_historial_v1',
  'miGym_biblio_ediciones_v1',
  'miGym_biblio_papelera_v1'
];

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
    format: 'miappgym-local-backup',
    version: 1,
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
