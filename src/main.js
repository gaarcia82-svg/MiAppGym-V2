import { createFeatureRegistry } from './features/featureRegistry.js';
import {
  loadDatabase,
  saveDatabase,
  subscribeToDatabaseChanges
} from './services/localDatabase.js';
import { createThemeFeature } from './features/themeFeature.js';
import { bindNavigation, showScreen } from './ui/navigation.js';

const dashboardContainer = document.getElementById('dashboard-stats');
const feedback = document.getElementById('app-feedback');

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

/** Actualiza todos los módulos y expone cualquier error de datos al usuario. */
function refresh() {
  try {
    renderCurrentData();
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
showScreen('inicio');

try {
  renderCurrentData();
} catch (error) {
  renderStorageError(error);
}

subscribeToDatabaseChanges(refresh);
