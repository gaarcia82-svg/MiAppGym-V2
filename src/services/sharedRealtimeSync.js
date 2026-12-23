const DATABASE_URL = 'https://miappgym-v2-default-rtdb.europe-west1.firebasedatabase.app';
const CLIENT_ID_KEY = 'miappgym-v2:shared-sync-client-id';
let clientId;

export class SharedSyncConflictError extends Error {
  constructor(message = 'La copia compartida cambió en otro dispositivo. Se conservaron los datos locales y no se sobrescribió la nube.') {
    super(message);
    this.name = 'SharedSyncConflictError';
  }
}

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

export async function pullSharedDatabaseWithMeta(accessCode) {
  const response = await fetch(getDatabaseUrl(accessCode, true), {
    cache: 'no-store',
    headers: { 'X-Firebase-ETag': 'true' }
  });
  if (!response.ok) {
    throw new Error(`Firebase no permitió leer los datos (${response.status}).`);
  }
  return {
    database: parseDatabase(await response.json()),
    etag: response.headers.get('ETag') || null
  };
}

export async function pullSharedDatabase(accessCode) {
  const { database } = await pullSharedDatabaseWithMeta(accessCode);
  return database;
}

export async function pushSharedDatabaseWithMeta(
  accessCode,
  database,
  { expectedRemoteTimestamp = 0, expectedEtag = null, force = false } = {}
) {
  if (!isDatabase(database)) {
    throw new TypeError('Solo se puede sincronizar una base de datos válida.');
  }

  let etag = expectedEtag;
  if (!etag) {
    // Only fetch current revision when we do not already have a verified ETag in memory.
    const currentResponse = await fetch(getDatabaseUrl(accessCode, true), {
      cache: 'no-store',
      headers: { 'X-Firebase-ETag': 'true' }
    });
    if (!currentResponse.ok) {
      throw new Error(`Firebase no permitió comprobar la revisión (${currentResponse.status}).`);
    }
    const currentDatabase = parseDatabase(await currentResponse.json());
    const currentTimestamp = Number(currentDatabase?._ultimaActualizacion) || 0;
    if (!force && currentTimestamp !== expectedRemoteTimestamp) {
      throw new SharedSyncConflictError();
    }
    etag = currentResponse.headers.get('ETag');
    if (!etag) {
      throw new Error('Firebase no devolvió una revisión segura; se canceló la escritura.');
    }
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
    headers: {
      'Content-Type': 'application/json',
      'X-Firebase-ETag': 'true',
      'If-Match': etag
    },
    body: JSON.stringify(payload)
  });
  if (response.status === 412) throw new SharedSyncConflictError();
  if (!response.ok) {
    throw new Error(`Firebase no permitió guardar los datos (${response.status}).`);
  }
  const saved = parseDatabase(await response.json());
  if (!saved) throw new Error('Firebase respondió sin la copia guardada.');
  return {
    database: saved,
    etag: response.headers.get('ETag') || null
  };
}

export async function pushSharedDatabase(accessCode, database, expectedRemoteTimestamp = 0) {
  const { database: saved } = await pushSharedDatabaseWithMeta(accessCode, database, {
    expectedRemoteTimestamp
  });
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
