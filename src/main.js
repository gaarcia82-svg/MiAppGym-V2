/**
 * Punto de entrada: carga la base, compone módulos, navega y sincroniza automáticamente.
 */
import { createFeatureRegistry } from './features/featureRegistry.js';
import {
  loadDatabase,
  saveDatabase,
  subscribeToDatabaseChanges
} from './services/localDatabase.js';
import {
  getSharedSyncClientId,
  listenToSharedDatabase,
  pullSharedDatabase,
  pushSharedDatabase,
  SharedSyncConflictError
} from './services/sharedRealtimeSync.js';
import { selectInitialSyncAction } from './services/syncCoordinator.js';
import {
  downloadLocalBackup,
  hasLocalBackupData,
  parseLocalBackup,
  restoreLocalBackup,
  summarizeLocalBackup
} from './services/localBackup.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';
import { showToast } from './ui/toast.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');
const statusLabel = document.querySelector('.local-only-status');
const syncButton = document.querySelector('[data-shared-sync-action]');

const SHARED_SYNC_INITIALIZED_KEY = 'miappgym-v2:shared-sync-initialized';
const DEFAULT_SYNC_CODE = 'miapp_manuel';
let sharedSyncCode = DEFAULT_SYNC_CODE;

let sharedSyncConnected = false;
let stopCloudListener = null;
let connectionGeneration = 0;
let localWriteVersion = 0;
let lastRemoteTimestamp = 0;
let lastSyncedLocalContent = null;
let writeQueue = Promise.resolve();

/** Actualiza la etiqueta de estado en la cabecera. */
function setSyncStatus(text) {
  if (!statusLabel) return;
  statusLabel.textContent = text;
  statusLabel.classList.remove('sync-ok', 'sync-saving', 'sync-err');
  if (text.startsWith('⏳')) statusLabel.classList.add('sync-saving');
  else if (text.startsWith('⚠️')) statusLabel.classList.add('sync-err');
  else if (text.startsWith('☁️')) statusLabel.classList.add('sync-ok');
}

function getDatabaseTimestamp(database) {
  return Number(database?._ultimaActualizacion) || 0;
}

function sameDatabaseContent(left, right) {
  if (!left || !right) return left === right;
  return getDatabaseContentKey(left) === getDatabaseContentKey(right);
}

function getDatabaseContentKey(database) {
  if (!database) return null;
  const copy = { ...database };
  delete copy._ultimaActualizacion;
  delete copy._syncOrigin;
  const sortKeys = (value) => {
    if (Array.isArray(value)) return value.map(sortKeys);
    if (!value || typeof value !== 'object') return value;
    return Object.keys(value).sort().reduce((result, key) => {
      result[key] = sortKeys(value[key]);
      return result;
    }, {});
  };
  return JSON.stringify(sortKeys(copy));
}

function pauseSyncForConflict() {
  connectionGeneration += 1;
  stopCloudListener?.();
  stopCloudListener = null;
  sharedSyncConnected = false;
  updateSyncButton();
  setSyncStatus('⚠️ Conflicto: datos locales conservados; sincronización pausada');
}

function updateSyncButton() {
  if (!syncButton) return;
  syncButton.textContent = sharedSyncConnected ? 'Desconectar nube' : 'Conectar nube';
  syncButton.setAttribute(
    'aria-label',
    sharedSyncConnected ? 'Desconectar sincronización automática' : 'Conectar sincronización automática'
  );
  syncButton.title = 'Sincroniza los datos de MiAppGym V2 entre dispositivos';
}

async function uploadInitialDatabase(database, generation) {
  const versionAtStart = localWriteVersion;
  const snapshotAtStart = JSON.stringify(database);
  const uploaded = await pushSharedDatabase(sharedSyncCode, database, lastRemoteTimestamp);
  if (generation !== connectionGeneration) return false;

  lastRemoteTimestamp = getDatabaseTimestamp(uploaded);
  const latest = loadDatabase();
  const changedDuringUpload = versionAtStart !== localWriteVersion
    || JSON.stringify(latest) !== snapshotAtStart;
  if (!changedDuringUpload) {
    saveDatabase(uploaded, window.localStorage, { sync: false });
  }
  lastSyncedLocalContent = getDatabaseContentKey(uploaded);
  return !changedDuringUpload;
}

async function connectSharedSync(accessCode) {
  const generation = ++connectionGeneration;
  sharedSyncCode = accessCode.trim();
  sharedSyncConnected = false;
  stopCloudListener?.();
  stopCloudListener = null;
  updateSyncButton();
  setSyncStatus('⏳ Conectando con la nube...');
  try {
    const versionAtStart = localWriteVersion;
    const localAtStart = loadDatabase();
    const snapshotAtStart = JSON.stringify(localAtStart);
    const remote = await pullSharedDatabase(sharedSyncCode);
    if (generation !== connectionGeneration) return;
    lastRemoteTimestamp = getDatabaseTimestamp(remote);

    const local = loadDatabase();
    const localChangedDuringFetch = versionAtStart !== localWriteVersion
      || JSON.stringify(local) !== snapshotAtStart;
    const action = selectInitialSyncAction(
      remote,
      local,
      localChangedDuringFetch
    );
    let needsFlush = false;

    if (action === 'conflict' && remote && local) {
      const useRemote = window.confirm(
        'Hay datos distintos en este dispositivo y en la nube. No se combinarán automáticamente.\n\n' +
        'Aceptar: descargar primero una copia local y después usar la copia de la nube.\n' +
        'Cancelar: conservar los datos de este dispositivo y dejar la sincronización desconectada.'
      );
      if (!useRemote) {
        setSyncStatus('⚠️ Conflicto sin resolver · datos locales conservados');
        return;
      }
      downloadLocalBackup();
      saveDatabase(remote, window.localStorage, { sync: false });
      lastRemoteTimestamp = getDatabaseTimestamp(remote);
      lastSyncedLocalContent = getDatabaseContentKey(remote);
      setSyncStatus('☁️ Copia local descargada · usando copia compartida');
    } else if (action === 'download' && remote) {
      saveDatabase(remote, window.localStorage, { sync: false });
      lastRemoteTimestamp = getDatabaseTimestamp(remote);
      lastSyncedLocalContent = getDatabaseContentKey(remote);
      setSyncStatus('☁️ Copia compartida descargada');
    } else if (action === 'upload' && local) {
      needsFlush = !(await uploadInitialDatabase(local, generation));
      setSyncStatus(needsFlush ? '⏳ Guardando los últimos cambios...' : '☁️ Copia V2 compartida');
    } else {
      lastRemoteTimestamp = getDatabaseTimestamp(remote);
      lastSyncedLocalContent = getDatabaseContentKey(local);
      setSyncStatus('☁️ Sincronizado');
    }

    if (generation !== connectionGeneration) return;
    window.localStorage.setItem(SHARED_SYNC_INITIALIZED_KEY, 'true');
    sharedSyncConnected = true;
    stopCloudListener = listenToSharedDatabase(
      sharedSyncCode,
      (remoteDatabase) => {
        if (generation !== connectionGeneration) return;
        const remoteTimestamp = getDatabaseTimestamp(remoteDatabase);
        if (remoteTimestamp <= lastRemoteTimestamp) return;
        if (remoteDatabase._syncOrigin === getSharedSyncClientId()) {
          lastRemoteTimestamp = remoteTimestamp;
          return;
        }

        const currentLocal = loadDatabase();
        const hasPendingLocalChanges = currentLocal
          && lastSyncedLocalContent !== getDatabaseContentKey(currentLocal)
          && !sameDatabaseContent(currentLocal, remoteDatabase);
        if (hasPendingLocalChanges) {
          pauseSyncForConflict();
          return;
        }

        lastRemoteTimestamp = remoteTimestamp;
        saveDatabase(remoteDatabase, window.localStorage, { sync: false });
        lastSyncedLocalContent = getDatabaseContentKey(remoteDatabase);
        setSyncStatus('☁️ Sincronizado en tiempo real');
      },
      (error) => {
        console.error('Error al escuchar Firebase:', error);
        setSyncStatus('⚠️ Reconectando con Firebase...');
      }
    );
    updateSyncButton();
    if (needsFlush) void pushCurrentLocalDatabase();
  } catch (error) {
    if (generation !== connectionGeneration) return;
    sharedSyncConnected = false;
    updateSyncButton();
    console.error('Error al iniciar la sincronización:', error);
    setSyncStatus(error instanceof SharedSyncConflictError
      ? '⚠️ Conflicto detectado · copia local conservada; sincronización pausada'
      : '⚠️ No se pudo conectar con Firebase');
  }
}

async function toggleSharedSync() {
  if (sharedSyncConnected) {
    connectionGeneration += 1;
    stopCloudListener?.();
    stopCloudListener = null;
    sharedSyncConnected = false;
    updateSyncButton();
    setSyncStatus('☁️ Modo local · nube desconectada');
    return;
  }

  sharedSyncCode = DEFAULT_SYNC_CODE;
  await connectSharedSync(sharedSyncCode);
}

/** Sincroniza ahora con Firebase sin pedir ningún código. */
async function syncNow() {
  if (!statusLabel || statusLabel.disabled) return;
  statusLabel.disabled = true;
  try {
    if (!sharedSyncConnected) {
      await connectSharedSync(DEFAULT_SYNC_CODE);
      return;
    }
    await pushCurrentLocalDatabase();
  } catch (error) {
    console.error('Error al sincronizar con Firebase:', error);
    setSyncStatus('⚠️ Error al sincronizar');
  } finally {
    statusLabel.disabled = false;
  }
}

async function pushCurrentLocalDatabase() {
  const accessCode = sharedSyncCode;
  if (!sharedSyncConnected || !accessCode) return;

  const write = writeQueue.catch(() => undefined).then(async () => {
    if (!sharedSyncConnected || sharedSyncCode !== accessCode) return;
    const database = loadDatabase();
    if (!database) return;

    const versionAtStart = localWriteVersion;
    const snapshotAtStart = JSON.stringify(database);
    setSyncStatus('⏳ Guardando en la nube...');
    const uploaded = await pushSharedDatabase(accessCode, database, lastRemoteTimestamp);
    if (sharedSyncCode !== accessCode) return;

    lastRemoteTimestamp = getDatabaseTimestamp(uploaded);
    const current = loadDatabase();
    const changedDuringUpload = versionAtStart !== localWriteVersion
      || JSON.stringify(current) !== snapshotAtStart;
    if (changedDuringUpload) {
      setSyncStatus('⏳ Guardando los últimos cambios...');
      void pushCurrentLocalDatabase();
      return;
    }

    saveDatabase(uploaded, window.localStorage, { sync: false });
    lastSyncedLocalContent = getDatabaseContentKey(uploaded);
    setSyncStatus('☁️ Sincronizado');
  });
  writeQueue = write;

  try {
    await write;
  } catch (error) {
    console.error('Error al sincronizar con Firebase:', error);
    if (error instanceof SharedSyncConflictError) pauseSyncForConflict();
    else setSyncStatus('⚠️ Solo local (sin nube)');
  }
}

/** Lee la base local y delega el renderizado a los módulos registrados. */
function renderCurrentData() {
  const database = loadDatabase();
  themeFeature.render(database?.tema);
  featureRegistry.render(database);
  feedback.hidden = true;
  feedback.textContent = '';
}

/** Informa de errores de lectura o escritura de la base local. */
function renderStorageError(error) {
  const message = error instanceof Error ? error.message : String(error);
  feedback.textContent = `No se pudieron leer o guardar los datos locales: ${message}`;
  feedback.hidden = false;
}

/** Muestra un error generado por una acción concreta de la interfaz. */
function reportActionError(error) {
  const message = error instanceof Error ? error.message : String(error);
  feedback.textContent = `No se pudo completar la acción: ${message}`;
  feedback.hidden = false;
}

/** Oculta el mensaje de error antes de iniciar la siguiente acción. */
function clearActionError() {
  feedback.hidden = true;
  feedback.textContent = '';
}

/** Actualiza todos los módulos y, si el cambio fue local, lo sube a Firebase. */
function refresh(info = { sync: false }) {
  try {
    if (info.sync) {
      localWriteVersion += 1;
    }
    renderCurrentData();
    if (info.sync) showToast('✓ Guardado en este dispositivo');
    if (info.sync && sharedSyncConnected) {
      void pushCurrentLocalDatabase();
    }
  } catch (error) {
    renderStorageError(error);
  }
}

const themeFeature = createThemeFeature({
  getDatabase: loadDatabase,
  saveDatabase,
  reportError: renderStorageError
});

const featureRegistry = createFeatureRegistry({
  dashboardContainer,
  showScreen,
  reportError: reportActionError,
  clearError: clearActionError
});

bindNavigation(showScreen);
const settingsDialog = document.getElementById('settings-dialog');
document.getElementById('settings-open')?.addEventListener('click', () => settingsDialog?.showModal());
document.getElementById('settings-close')?.addEventListener('click', () => settingsDialog?.close());
document.getElementById('download-local-backup')?.addEventListener('click', () => {
  clearActionError();
  try {
    downloadLocalBackup();
  } catch (error) {
    reportActionError(error);
  }
});
const restoreBackupInput = document.getElementById('restore-local-backup-file');
const restoreBackupStatus = document.getElementById('restore-local-backup-status');
const backupBeforeRestore = document.getElementById('backup-before-restore');
const backupStoreLabels = {
  MiAppGym_Pro_v5: 'Base principal',
  miGym_rutinas_v1: 'Rutinas antiguas',
  miGym_historial_v1: 'Historial antiguo',
  miGym_biblio_ediciones_v1: 'Ediciones de biblioteca',
  miGym_biblio_papelera_v1: 'Papelera de biblioteca'
};

restoreBackupInput?.addEventListener('change', async () => {
  const file = restoreBackupInput.files?.[0];
  if (!file) return;
  restoreBackupInput.value = '';
  if (restoreBackupStatus) restoreBackupStatus.textContent = 'Validando copia…';

  try {
    if (file.size > 25 * 1024 * 1024) {
      throw new Error('El archivo supera el límite de 25 MB.');
    }
    const backup = parseLocalBackup(await file.text());
    const summary = summarizeLocalBackup(backup);
    const replaces = summary.replaces.map((key) => `• ${backupStoreLabels[key]}`).join('\n') || '• Ninguno';
    const removes = summary.removes.map((key) => `• ${backupStoreLabels[key]}`).join('\n') || '• Ninguno';
    const willDownloadBackup = backupBeforeRestore?.checked && hasLocalBackupData();
    const confirmation = [
      `Copia creada: ${new Date(summary.createdAt).toLocaleString()}`,
      `Origen: ${summary.origin || 'no indicado'}`,
      '',
      'Se reemplazarán:', replaces,
      '',
      'Se eliminarán porque no están en el archivo:', removes,
      '',
      willDownloadBackup
        ? 'Antes se descargará una copia del estado actual de este navegador.'
        : 'No se descargará una copia previa del estado actual.',
      '',
      'La nube no se modificará y la aplicación quedará en modo local tras restaurar.',
      '¿Continuar? La aplicación se recargará al terminar.'
    ].join('\n');

    if (!window.confirm(confirmation)) {
      if (restoreBackupStatus) restoreBackupStatus.textContent = 'Restauración cancelada; no se cambiaron datos.';
      return;
    }
    if (willDownloadBackup) downloadLocalBackup();
    restoreLocalBackup(backup);
    window.localStorage.removeItem(SHARED_SYNC_INITIALIZED_KEY);
    if (restoreBackupStatus) restoreBackupStatus.textContent = 'Copia restaurada. Recargando la aplicación…';
    window.location.reload();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (restoreBackupStatus) restoreBackupStatus.textContent = `No se restauró la copia: ${message}`;
  }
});
statusLabel?.addEventListener('click', syncNow);
syncButton?.addEventListener('click', () => toggleSharedSync());
showScreen('inicio');

try {
  renderCurrentData();
} catch (error) {
  renderStorageError(error);
}

subscribeToDatabaseChanges(refresh);
updateSyncButton();
if (window.localStorage.getItem(SHARED_SYNC_INITIALIZED_KEY) === 'true') {
  void connectSharedSync(DEFAULT_SYNC_CODE);
} else {
  setSyncStatus('☁️ Modo local · pulsa para conectar');
}
