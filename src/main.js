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
  listenToCloudDatabase,
  synchronizeDatabase
} from './services/firebaseSync.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');
const statusLabel = document.querySelector('.local-only-status');

/** Actualiza la etiqueta de estado en la cabecera. */
function setSyncStatus(text) {
  if (statusLabel) statusLabel.textContent = text;
}

/** Envía al momento la base local a Firebase al pulsar la etiqueta verde. */
async function syncNow() {
  if (!statusLabel || statusLabel.disabled) return;
  statusLabel.disabled = true;
  setSyncStatus('⏳ Sincronizando…');
  try {
    const database = loadDatabase();
    if (!database) throw new Error('No hay datos locales para sincronizar.');
    const synchronized = await synchronizeDatabase(database);
    if (synchronized !== database) saveDatabase(synchronized, window.localStorage, { sync: false });
    renderCurrentData();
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
    renderCurrentData();
    if (info.sync) {
      const database = loadDatabase();
      if (database) {
        setSyncStatus('⏳ Guardando en la nube...');
        pushDatabaseToCloud(database)
          .then(() => setSyncStatus('☁️ Sincronizado'))
          .catch((error) => {
            console.error('Error al sincronizar con Firebase:', error);
            setSyncStatus('⚠️ Solo local (sin nube)');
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
showScreen('inicio');

try {
  renderCurrentData();
} catch (error) {
  renderStorageError(error);
}

subscribeToDatabaseChanges(refresh);

// Escucha cambios en tiempo real desde Firebase (tablet, PC, portátil, móvil)
listenToCloudDatabase(
  (remoteDatabase) => {
    saveDatabase(remoteDatabase, window.localStorage, { sync: false });
    setSyncStatus('☁️ Sincronizado');
  },
  (error) => {
    console.error('Error al escuchar Firebase:', error);
    setSyncStatus('⚠️ Solo local (sin nube)');
  }
);
