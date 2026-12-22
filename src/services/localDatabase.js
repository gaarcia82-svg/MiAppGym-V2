/**
 * Lee, valida, guarda y notifica cambios de la base local del navegador.
 */
export const DATABASE_KEY = 'MiAppGym_Pro_v5';
export const DATABASE_CHANGED_EVENT = 'miappgym-v2:database-changed';

/** Lee y normaliza la base local para que los módulos trabajen con una estructura conocida. */
export function loadDatabase(storage = window.localStorage) {
  const serialized = storage.getItem(DATABASE_KEY);
  if (serialized === null) return null;

  let database;
  try {
    database = JSON.parse(serialized);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Los datos locales no contienen JSON válido: ${detail}`);
  }

  if (!database || typeof database !== 'object' || Array.isArray(database)) {
    throw new Error('Los datos locales deben ser un objeto JSON.');
  }

  return database;
}

/** Serializa la base normalizada en el almacenamiento local y avisa a los suscriptores del cambio. */
export function saveDatabase(database, storage = window.localStorage, options = {}) {
  if (!database || typeof database !== 'object' || Array.isArray(database)) {
    throw new TypeError('Solo se puede guardar un objeto de base de datos.');
  }

  const persistedDatabase = options.sync === false
    ? database
    : { ...database, _ultimaActualizacion: Date.now() };
  const serialized = JSON.stringify(persistedDatabase);
  if (typeof serialized !== 'string') {
    throw new Error('No se pudieron serializar los datos locales.');
  }

  const sync = options.sync !== false;
  storage.setItem(DATABASE_KEY, serialized);
  window.dispatchEvent(new CustomEvent(DATABASE_CHANGED_EVENT, {
    detail: { key: DATABASE_KEY, sync }
  }));
}

/** Registra una función para reaccionar a cambios locales o a cambios hechos desde otra pestaña. */
export function subscribeToDatabaseChanges(onChange) {
  const handleLocalChange = (event) => {
    if (event.detail?.key === DATABASE_KEY) {
      onChange({ sync: event.detail.sync !== false });
    }
  };
  const handleOtherTabChange = (event) => {
    if (event.key === DATABASE_KEY) {
      onChange({ sync: false });
    }
  };

  window.addEventListener(DATABASE_CHANGED_EVENT, handleLocalChange);
  window.addEventListener('storage', handleOtherTabChange);

  return () => {
    window.removeEventListener(DATABASE_CHANGED_EVENT, handleLocalChange);
    window.removeEventListener('storage', handleOtherTabChange);
  };
}
