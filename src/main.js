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
  pullSharedDatabaseWithMeta,
  pushSharedDatabaseWithMeta,
  SharedSyncConflictError
} from './services/sharedRealtimeSync.js';
import {
  describeDatabaseSummary,
  getDatabaseContentKey,
  sameDatabaseContent,
  selectInitialSyncAction
} from './services/syncCoordinator.js';
import {
  downloadLocalBackup,
  hasLocalBackupData,
  parseLocalBackup,
  restoreLocalBackup,
  saveAutoRollbackSnapshot,
  summarizeLocalBackup
} from './services/localBackup.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';
import { showToast } from './ui/toast.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');
const statusLabel = document.querySelector('.local-only-status');
const sharedSyncStatusLabel = document.getElementById('shared-sync-status');
const syncButton = document.querySelector('[data-shared-sync-action]');

const SHARED_SYNC_INITIALIZED_KEY = 'miappgym-v2:shared-sync-initialized';
const DEFAULT_SYNC_CODE = 'miapp_manuel';
let sharedSyncCode = DEFAULT_SYNC_CODE;

let sharedSyncConnected = false;
let stopCloudListener = null;
let connectionGeneration = 0;
let localWriteVersion = 0;
let lastRemoteTimestamp = 0;
let lastRemoteEtag = null;
let lastSyncedLocalContent = null;
let writeQueue = Promise.resolve();

/** Actualiza la etiqueta de estado en la cabecera y dentro de Ajustes. */
function setSyncStatus(text) {
  if (sharedSyncStatusLabel) sharedSyncStatusLabel.textContent = text;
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

function promptSyncConflict(local, remote) {
  const dialog = document.getElementById('sync-conflict-dialog');
  const summaryBox = document.getElementById('sync-conflict-summary');
  const localSummary = describeDatabaseSummary(local);
  const remoteSummary = describeDatabaseSummary(remote);
  if (!dialog || !summaryBox || typeof dialog.showModal !== 'function') {
    const useRemote = window.confirm(
      `Este dispositivo: ${localSummary.text}\nNube: ${remoteSummary.text}\n\n` +
      'Aceptar: usar la copia de la nube (descargando antes copia local).\nCancelar: seguir en modo local.'
    );
    return Promise.resolve(useRemote ? 'use-remote' : 'cancel');
  }
  summaryBox.replaceChildren();
  [
    ['📱 Este dispositivo', localSummary.text, getDatabaseTimestamp(local)],
    ['☁️ Copia en la nube', remoteSummary.text, getDatabaseTimestamp(remote)]
  ].forEach(([title, details, ts]) => {
    const card = document.createElement('div');
    card.className = 'card';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const text = document.createElement('p');
    text.textContent = details;
    const stamp = document.createElement('small');
    stamp.className = 'muted';
    stamp.textContent = ts ? `Último cambio: ${new Date(ts).toLocaleString()}` : 'Sin fecha registrada';
    card.append(heading, text, stamp);
    summaryBox.append(card);
  });
  dialog.returnValue = 'cancel';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue || 'cancel'), { once: true });
  });
}

function promptRestoreConfirmation(lines) {
  const dialog = document.getElementById('restore-backup-dialog');
  const detailsBox = document.getElementById('restore-backup-details');
  if (!dialog || !detailsBox || typeof dialog.showModal !== 'function') {
    return Promise.resolve(window.confirm(lines.join('\n')));
  }
  detailsBox.replaceChildren();
  lines.filter(Boolean).forEach((line) => {
    const p = document.createElement('p');
    p.style.margin = '0.2rem 0';
    p.textContent = line;
    detailsBox.append(p);
  });
  dialog.returnValue = 'cancel';
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => resolve(dialog.returnValue === 'confirm'), { once: true });
  });
}

function pauseSyncForConflict() {
  connectionGeneration += 1;
  stopCloudListener?.();
  stopCloudListener = null;
  sharedSyncConnected = false;
  lastRemoteEtag = null;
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

async function uploadInitialDatabase(database, generation, { force = false } = {}) {
  const versionAtStart = localWriteVersion;
  const snapshotAtStart = JSON.stringify(database);
  const { database: uploaded, etag } = await pushSharedDatabaseWithMeta(sharedSyncCode, database, {
    expectedRemoteTimestamp: lastRemoteTimestamp,
    expectedEtag: lastRemoteEtag,
    force
  });
  if (generation !== connectionGeneration) return false;

  lastRemoteTimestamp = getDatabaseTimestamp(uploaded);
  lastRemoteEtag = etag;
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
  lastRemoteEtag = null;
  stopCloudListener?.();
  stopCloudListener = null;
  updateSyncButton();
  setSyncStatus('⏳ Conectando con la nube...');
  try {
    const versionAtStart = localWriteVersion;
    const localAtStart = loadDatabase();
    const snapshotAtStart = JSON.stringify(localAtStart);
    const { database: remote, etag: remoteEtag } = await pullSharedDatabaseWithMeta(sharedSyncCode);
    if (generation !== connectionGeneration) return;
    lastRemoteTimestamp = getDatabaseTimestamp(remote);
    lastRemoteEtag = remoteEtag;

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
      const choice = await promptSyncConflict(local, remote);
      if (generation !== connectionGeneration) return;
      if (choice === 'upload-local') {
        const latestLocal = loadDatabase() ?? local;
        saveAutoRollbackSnapshot();
        needsFlush = !(await uploadInitialDatabase(latestLocal, generation, { force: true }));
        setSyncStatus(needsFlush ? '⏳ Guardando los últimos cambios...' : '☁️ Copia local subida a la nube');
      } else if (choice === 'use-remote') {
        saveAutoRollbackSnapshot();
        try { downloadLocalBackup(); } catch { /* si no hay datos descargables seguimos */ }
        saveDatabase(remote, window.localStorage, { sync: false });
        lastRemoteTimestamp = getDatabaseTimestamp(remote);
        lastSyncedLocalContent = getDatabaseContentKey(remote);
        setSyncStatus('☁️ Copia local guardada · usando copia compartida');
      } else {
        setSyncStatus('⚠️ Conflicto sin resolver · datos locales conservados');
        return;
      }
    } else if (action === 'download' && remote) {
      saveAutoRollbackSnapshot();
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

        saveAutoRollbackSnapshot();
        lastRemoteTimestamp = remoteTimestamp;
        lastRemoteEtag = null;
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
    lastRemoteEtag = null;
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
    const { database: uploaded, etag } = await pushSharedDatabaseWithMeta(accessCode, database, {
      expectedRemoteTimestamp: lastRemoteTimestamp,
      expectedEtag: lastRemoteEtag
    });
    if (sharedSyncCode !== accessCode) return;

    lastRemoteTimestamp = getDatabaseTimestamp(uploaded);
    lastRemoteEtag = etag;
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
    const replaces = summary.replaces.map((key) => backupStoreLabels[key]).join(', ') || 'Ninguno';
    const removes = summary.removes.map((key) => backupStoreLabels[key]).join(', ') || 'Ninguno';
    const willDownloadBackup = backupBeforeRestore?.checked && hasLocalBackupData();
    const confirmationLines = [
      `Copia creada: ${new Date(summary.createdAt).toLocaleString()}`,
      `Origen: ${summary.origin || 'no indicado'}`,
      summary.contentSummary ? `Contenido detectado: ${summary.contentSummary.text}` : '',
      `Se reemplazarán: ${replaces}`,
      `Se eliminarán (no presentes en el archivo): ${removes}`,
      willDownloadBackup
        ? 'Antes se descargará una copia del estado actual de este navegador.'
        : 'No se descargará una copia previa del estado actual.',
      'La nube no se modificará y la aplicación quedará en modo local tras restaurar.'
    ];

    const confirmed = await promptRestoreConfirmation(confirmationLines);
    if (!confirmed) {
      if (restoreBackupStatus) restoreBackupStatus.textContent = 'Restauración cancelada; no se cambiaron datos.';
      return;
    }
    saveAutoRollbackSnapshot();
    if (willDownloadBackup) {
      downloadLocalBackup();
      // Pequeña espera para que navegadores móviles (iOS/Android) inicien la descarga antes de recargar.
      await new Promise((resolve) => window.setTimeout(resolve, 600));
    }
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

window.addEventListener('online', () => {
  if (sharedSyncConnected) {
    void pushCurrentLocalDatabase();
  } else if (window.localStorage.getItem(SHARED_SYNC_INITIALIZED_KEY) === 'true') {
    void connectSharedSync(DEFAULT_SYNC_CODE);
  }
});

if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
