/**
 * Punto de entrada: carga la base, compone modulos, navega y reacciona a cambios.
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
  pushSharedDatabase
} from './services/sharedRealtimeSync.js';
import { selectInitialSyncAction } from './services/syncCoordinator.js';
import { downloadLocalBackup } from './services/localBackup.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';
import { showToast } from './ui/toast.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');
const statusLabel = document.querySelector('.local-only-status');
const syncButton = document.querySelector('[data-shared-sync-action]');

const SHARED_SYNC_CODE_KEY = 'miappgym-v2:shared-sync-code';
const SHARED_SYNC_INITIALIZED_KEY = 'miappgym-v2:shared-sync-initialized';
const DEFAULT_SYNC_CODE = 'miapp_manuel';
let sharedSyncCode = DEFAULT_SYNC_CODE;

let sharedSyncConnected = false;
let stopCloudListener = null;
let connectionGeneration = 0;
let localWriteVersion = 0;
let lastRemoteTimestamp = 0;
let writeQueue = Promise.resolve();

/** Actualiza la etiqueta de estado en la cabecera. */
function setSyncStatus(text) {
  if (!statusLabel) return;
  statusLabel.textContent = text;
  statusLabel.classList.remove('sync-ok', 'sync-saving', 'sync-err');
  if (text.startsWith('⏳')) statusLabel.classList.add('sync-saving');
  else if (text.startsWith('⚠️')) statusLabel.classList.add('sync-err');
  else if (text.startsWith('☁️') && !text.startsWith('☁️ Inicia')) {
    statusLabel.classList.add('sync-ok');
  }
}

function getDatabaseTimestamp(database) {
  return Number(database?._ultimaActualizacion) || 0;
}

function updateSyncButton() {
  if (!syncButton) return;
  syncButton.textContent = sharedSyncConnected ? 'Desconectar nube' : 'Conectar nube';
  syncButton.setAttribute(
    'aria-label',
    sharedSyncConnected ? 'Desconectar sincronización compartida' : 'Conectar con el código compartido'
  );
  syncButton.title = 'Sincroniza los datos de MiAppGym V2 entre dispositivos';
}

async function uploadInitialDatabase(database, generation) {
  const versionAtStart = localWriteVersion;
  const snapshotAtStart = JSON.stringify(database);
  const uploaded = await pushSharedDatabase(sharedSyncCode, database);
  if (generation !== connectionGeneration) return false;

  lastRemoteTimestamp = getDatabaseTimestamp(uploaded);
  const latest = loadDatabase();
  const changedDuringUpload = versionAtStart !== localWriteVersion
    || JSON.stringify(latest) !== snapshotAtStart;
  if (!changedDuringUpload) {
    saveDatabase(uploaded, window.localStorage, { sync: false });
  }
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

    const local = loadDatabase();
    const localChangedDuringFetch = versionAtStart !== localWriteVersion
      || JSON.stringify(local) !== snapshotAtStart;
    const preferLocal = window.localStorage.getItem(SHARED_SYNC_INITIALIZED_KEY) !== 'true';
    const action = selectInitialSyncAction(
      remote,
      local,
      localChangedDuringFetch,
      preferLocal
    );
    let needsFlush = false;

    if (action === 'download' && remote) {
      saveDatabase(remote, window.localStorage, { sync: false });
      lastRemoteTimestamp = getDatabaseTimestamp(remote);
      setSyncStatus('☁️ Copia compartida descargada');
    } else if (action === 'upload' && local) {
      needsFlush = !(await uploadInitialDatabase(local, generation));
      setSyncStatus(needsFlush ? '⏳ Guardando los últimos cambios...' : '☁️ Copia V2 compartida');
    } else {
      lastRemoteTimestamp = getDatabaseTimestamp(remote);
      setSyncStatus('☁️ Listo para sincronizar');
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
        if (currentLocal && getDatabaseTimestamp(currentLocal) >= remoteTimestamp) {
          lastRemoteTimestamp = remoteTimestamp;
          void pushCurrentLocalDatabase();
          return;
        }

        lastRemoteTimestamp = remoteTimestamp;
        saveDatabase(remoteDatabase, window.localStorage, { sync: false });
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
    console.error('Error al iniciar la sincronización compartida:', error);
    setSyncStatus('⚠️ No se pudo conectar con Firebase');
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

/** Sincroniza ahora o solicita el código compartido si aún no está configurado. */
async function syncNow() {
  if (!statusLabel || statusLabel.disabled) return;
  statusLabel.disabled = true;
  try {
    if (!sharedSyncCode) {
      await toggleSharedSync();
      return;
    }
    if (!sharedSyncConnected) {
      await connectSharedSync(sharedSyncCode);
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
    const database = loadDatabase();
    if (!database) return;

    const versionAtStart = localWriteVersion;
    const snapshotAtStart = JSON.stringify(database);
    setSyncStatus('⏳ Guardando en la nube...');
    const uploaded = await pushSharedDatabase(accessCode, database);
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
    setSyncStatus('☁️ Sincronizado');
  });
  writeQueue = write;

  try {
    await write;
  } catch (error) {
    console.error('Error al sincronizar con Firebase:', error);
    setSyncStatus('⚠️ Solo local (sin nube)');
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
document.getElementById('settings-open').addEventListener('click', () => settingsDialog.showModal());
document.getElementById('settings-close').addEventListener('click', () => settingsDialog.close());
document.getElementById('download-local-backup')?.addEventListener('click', () => {
  clearActionError();
  try {
    downloadLocalBackup();
  } catch (error) {
    reportActionError(error);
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
if (sharedSyncCode) {
  void connectSharedSync(sharedSyncCode);
} else {
  setSyncStatus('☁️ Modo local · conecta para sincronizar');
}
