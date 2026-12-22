const DATABASE_URL = 'https://miappgym-392ec-default-rtdb.europe-west1.firebasedatabase.app';
const CLIENT_ID_KEY = 'miappgym-v2:shared-sync-client-id';
let clientId;

export function getSharedSyncClientId() {
  if (clientId) return clientId;
  clientId = window.localStorage.getItem(CLIENT_ID_KEY);
  if (!clientId) {
    clientId = window.crypto?.randomUUID?.()
      || `client-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    window.localStorage.setItem(CLIENT_ID_KEY, clientId);
  }
  return clientId;
}

function getDatabaseUrl(accessCode, cacheBust = false) {
  const code = String(accessCode || '').trim();
  if (!code) throw new TypeError('Introduce el código para sincronizar.');

  const url = `${DATABASE_URL}/${encodeURIComponent(`${code}_v2`)}.json`;
  return cacheBust ? `${url}?t=${Date.now()}` : url;
}

function getLegacyDatabaseUrl(accessCode) {
  const code = String(accessCode || '').trim();
  return `${DATABASE_URL}/${encodeURIComponent(code)}.json?shallow=true`;
}

function isDatabase(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function parseDatabase(value) {
  if (value === null) return null;
  if (!isDatabase(value)) {
    throw new Error('Los datos recibidos de Firebase no son una base válida.');
  }
  return value;
}

export async function pullSharedDatabase(accessCode) {
  const response = await fetch(getDatabaseUrl(accessCode, true), {
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error(`Firebase no permitió leer los datos (${response.status}).`);
  }
  const database = parseDatabase(await response.json());
  if (database) return database;

  const legacyResponse = await fetch(getLegacyDatabaseUrl(accessCode), {
    cache: 'no-store'
  });
  if (!legacyResponse.ok) {
    throw new Error(`Firebase no permitió validar el código (${legacyResponse.status}).`);
  }
  const legacyKeys = await legacyResponse.json();
  if (!isDatabase(legacyKeys)) {
    throw new Error('El código no coincide con la base compartida antigua.');
  }
  return null;
}

export async function pushSharedDatabase(accessCode, database) {
  if (!isDatabase(database)) {
    throw new TypeError('Solo se puede sincronizar una base de datos válida.');
  }

  const timestamp = Math.max(
    Date.now(),
    (Number(database._ultimaActualizacion) || 0) + 1
  );
  const payload = {
    ...database,
    _ultimaActualizacion: timestamp,
    _syncOrigin: getSharedSyncClientId()
  };
  const response = await fetch(getDatabaseUrl(accessCode), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    throw new Error(`Firebase no permitió guardar los datos (${response.status}).`);
  }
  const saved = parseDatabase(await response.json());
  if (!saved) throw new Error('Firebase respondió sin la copia guardada.');
  return saved;
}

export function listenToSharedDatabase(accessCode, onUpdate, onError) {
  if (typeof EventSource === 'undefined') {
    throw new Error('Este navegador no admite la sincronización en tiempo real.');
  }

  const source = new EventSource(getDatabaseUrl(accessCode));
  const handleUpdate = (event) => {
    try {
      const update = JSON.parse(event.data);
      if (update.path !== '/' || update.data === null) return;
      onUpdate(parseDatabase(update.data));
    } catch (error) {
      onError(error);
    }
  };

  source.addEventListener('put', handleUpdate);
  source.addEventListener('error', () => {
    onError(new Error('Se perdió la conexión en tiempo real con Firebase.'));
  });
  return () => source.close();
}
