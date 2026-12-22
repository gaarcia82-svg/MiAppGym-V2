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
  hasSyncedAccount,
  listenToCloudDatabase,
  markAccountSynced,
  observeFirebaseAuth,
  pullDatabaseFromCloud,
  pushDatabaseToCloud,
  signInWithGoogle,
  signOutFromFirebase
} from './services/firebaseSync.js';
import { reconcileAccountData } from './services/syncCoordinator.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');
const statusLabel = document.querySelector('.local-only-status');
const authButton = document.querySelector('[data-auth-action="toggle"]');

let activeUser = null;
let connectedUserId = null;
let connectingUserId = null;
let stopCloudListener = null;
let authGeneration = 0;
let localWriteVersion = 0;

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

function updateAuthButton(user) {
  if (!authButton) return;
  authButton.textContent = user ? 'Salir' : 'Google';
  authButton.setAttribute('aria-label', user ? 'Cerrar sesión de Google' : 'Conectar con Google');
  authButton.title = user?.email || 'Vincular dispositivos con Google';
}

async function connectAccount(user) {
  const generation = ++authGeneration;
  activeUser = user;
  connectedUserId = null;
  connectingUserId = user?.uid || null;
  stopCloudListener?.();
  stopCloudListener = null;

  if (!user) {
    connectingUserId = null;
    setSyncStatus('☁️ Inicia sesión para sincronizar');
    return;
  }

  setSyncStatus('⏳ Vinculando dispositivos...');
  try {
    const result = await reconcileAccountData(user, {
      getLocalDatabase: loadDatabase,
      getLocalVersion: () => localWriteVersion,
      pullDatabase: pullDatabaseFromCloud,
      pushDatabase: pushDatabaseToCloud,
      hasSyncedAccount,
      saveLocalDatabase: (database) => {
        saveDatabase(database, window.localStorage, { sync: false });
      },
      markAccountSynced
    });
    if (generation !== authGeneration) return;

    if (result.action === 'upload') {
      setSyncStatus('☁️ Copia local subida');
    } else if (result.action === 'download') {
      setSyncStatus('☁️ Datos sincronizados');
    } else {
      setSyncStatus('☁️ Cuenta conectada; sin datos aún');
    }

    if (generation !== authGeneration) return;
    stopCloudListener = listenToCloudDatabase(
      user,
      (remoteDatabase) => {
        if (generation !== authGeneration) return;
        saveDatabase(remoteDatabase, window.localStorage, { sync: false });
        markAccountSynced(user.uid);
        setSyncStatus('☁️ Sincronizado');
      },
      (error) => {
        console.error('Error al escuchar Firebase:', error);
        setSyncStatus('⚠️ Error de sincronización');
      }
    );
    connectedUserId = user.uid;
    connectingUserId = null;
    if (result.needsFlush) {
      const database = loadDatabase();
      if (database) {
        setSyncStatus('⏳ Guardando los últimos cambios...');
        pushDatabaseToCloud(database, user)
          .then(() => {
            if (activeUser?.uid === user.uid) setSyncStatus('☁️ Sincronizado');
          })
          .catch((error) => {
            console.error('Error al guardar cambios locales pendientes:', error);
            if (activeUser?.uid === user.uid) setSyncStatus('⚠️ Solo local (sin nube)');
          });
      }
    }
  } catch (error) {
    if (generation !== authGeneration) return;
    if (connectingUserId === user.uid) connectingUserId = null;
    console.error('Error al iniciar la sincronización con Firebase:', error);
    setSyncStatus('⚠️ No se pudo sincronizar');
  }
}

async function toggleGoogleAccount() {
  if (activeUser) {
    try {
      await signOutFromFirebase();
    } catch (error) {
      console.error('Error al cerrar sesión de Firebase:', error);
      setSyncStatus('⚠️ No se pudo cerrar sesión');
    }
    return;
  }

  if (authButton) authButton.disabled = true;
  try {
    await signInWithGoogle();
  } catch (error) {
    console.error('Error al iniciar sesión con Google:', error);
    setSyncStatus('⚠️ No se pudo iniciar sesión');
  } finally {
    if (authButton) authButton.disabled = false;
  }
}

/** Sube la copia local al pulsar el indicador, o inicia sesión si aún no hay cuenta. */
async function syncNow() {
  if (!statusLabel || statusLabel.disabled) return;
  statusLabel.disabled = true;
  try {
    if (!activeUser) {
      await toggleGoogleAccount();
      return;
    }
    if (connectedUserId !== activeUser.uid) {
      await connectAccount(activeUser);
      return;
    }

    const database = loadDatabase();
    if (!database) {
      setSyncStatus('☁️ No hay datos locales');
      return;
    }

    setSyncStatus('⏳ Guardando en la nube...');
    await pushDatabaseToCloud(database, activeUser);
    setSyncStatus('☁️ Sincronizado');
  } catch (error) {
    console.error('Error al sincronizar con Firebase:', error);
    setSyncStatus('⚠️ Error al sincronizar');
  } finally {
    statusLabel.disabled = false;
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
    if (info.sync) localWriteVersion += 1;
    renderCurrentData();
    if (info.sync && activeUser) {
      const user = activeUser;
      if (connectingUserId === user.uid) return;
      const database = loadDatabase();
      if (database) {
        setSyncStatus('⏳ Guardando en la nube...');
        pushDatabaseToCloud(database, user)
          .then(() => {
            if (activeUser?.uid === user.uid) setSyncStatus('☁️ Sincronizado');
          })
          .catch((error) => {
            console.error('Error al sincronizar con Firebase:', error);
            if (activeUser?.uid === user.uid) setSyncStatus('⚠️ Solo local (sin nube)');
          });
      }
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
statusLabel?.addEventListener('click', syncNow);
authButton?.addEventListener('click', () => toggleGoogleAccount());
showScreen('inicio');

try {
  renderCurrentData();
} catch (error) {
  renderStorageError(error);
}

subscribeToDatabaseChanges(refresh);

observeFirebaseAuth(
  (user) => {
    activeUser = user;
    updateAuthButton(user);
    void connectAccount(user);
  },
  (error) => {
    console.error('Error al comprobar la sesión de Firebase:', error);
    setSyncStatus('⚠️ Error de autenticación');
  }
);
