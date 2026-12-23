function snapshot(database) {
  return JSON.stringify(database);
}

/** Genera una clave canónica del contenido real ignorando metadatos de sincronización. */
export function getDatabaseContentKey(database) {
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

export function sameDatabaseContent(left, right) {
  if (!left || !right) return left === right;
  return getDatabaseContentKey(left) === getDatabaseContentKey(right);
}

/** Resume cuántos registros reales contiene una base para ayudar a decidir conflictos o restauraciones. */
export function describeDatabaseSummary(database) {
  if (!database || typeof database !== 'object') {
    return {
      sessions: 0,
      routines: 0,
      exercises: 0,
      agenda: 0,
      notes: 0,
      diary: 0,
      total: 0,
      text: 'Vacía (sin datos guardados)'
    };
  }
  const sessions = Array.isArray(database.sesiones) ? database.sesiones.length : 0;
  const routines = Array.isArray(database.rutinas) ? database.rutinas.length : 0;
  const exercises = Array.isArray(database.catalogoEjercicios) ? database.catalogoEjercicios.length : 0;
  const agenda = Array.isArray(database.agenda) ? database.agenda.length : 0;
  const notes = (Array.isArray(database.agendaNotas) ? database.agendaNotas.length : 0)
    + (Array.isArray(database.agendaCuaderno) ? database.agendaCuaderno.length : 0);
  const diary = Array.isArray(database.diario) ? database.diario.length : 0;
  const parts = [];
  if (sessions) parts.push(`${sessions} sesiones`);
  if (routines) parts.push(`${routines} rutinas`);
  if (exercises) parts.push(`${exercises} ejercicios`);
  if (agenda) parts.push(`${agenda} tareas/citas`);
  if (notes) parts.push(`${notes} notas/hojas`);
  if (diary) parts.push(`${diary} diario`);
  const total = sessions + routines + exercises + agenda + notes + diary;
  return {
    sessions,
    routines,
    exercises,
    agenda,
    notes,
    diary,
    total,
    text: parts.length ? parts.join(' · ') : 'Vacía (sin registros principales)'
  };
}

export function selectInitialSyncAction(
  remote,
  local,
  localChangedDuringFetch
) {
  // An edit during the initial read means neither snapshot is authoritative.
  // Never resolve that race by silently replacing the shared copy.
  if (localChangedDuringFetch) {
    if (remote && local) return 'conflict';
    if (local) return 'upload';
    return remote ? 'download' : 'empty';
  }
  if (!remote) return local ? 'upload' : 'empty';
  if (!local) return 'download';
  if (sameDatabaseContent(remote, local)) return 'download';
  // Timestamps and per-browser flags cannot prove which divergent copy is safe
  // to replace. Require an explicit user decision instead of last-write-wins.
  return 'conflict';
}

function localChanged(getLocalDatabase, getLocalVersion, initialSnapshot, initialVersion) {
  return getLocalVersion() !== initialVersion
    || snapshot(getLocalDatabase()) !== initialSnapshot;
}

export function localSyncStateChanged(previous, current) {
  if (!previous) return false;
  return Boolean(previous.pending)
    || localDataChanged(previous, current);
}

export function localDataChanged(previous, current) {
  return previous?.version !== current?.version
    || previous?.snapshot !== current?.snapshot;
}

export async function applyRemoteIfUnchanged({
  remoteDatabase,
  localStateAtStart,
  getCurrentLocalState,
  applyRemote,
  onLocalConflict
}) {
  if (localSyncStateChanged(localStateAtStart, getCurrentLocalState())) {
    await onLocalConflict();
    return false;
  }
  await applyRemote(remoteDatabase);
  return true;
}

export function shouldAutoPushLocal(userId, connectedUserId, connectingUserId) {
  return Boolean(userId)
    && connectedUserId === userId
    && connectingUserId !== userId;
}

async function uploadAndCheckLocalChanges(database, user, dependencies) {
  const { getLocalDatabase, getLocalVersion, pushDatabase } = dependencies;
  let version = getLocalVersion();
  let currentSnapshot = snapshot(database);

  await pushDatabase(database, user);
  let needsFlush = localChanged(
    getLocalDatabase,
    getLocalVersion,
    currentSnapshot,
    version
  );
  if (!needsFlush) return { action: 'upload', needsFlush: false };

  const latestDatabase = getLocalDatabase();
  if (!latestDatabase) return { action: 'upload', needsFlush: true };

  version = getLocalVersion();
  currentSnapshot = snapshot(latestDatabase);
  await pushDatabase(latestDatabase, user);
  needsFlush = localChanged(
    getLocalDatabase,
    getLocalVersion,
    currentSnapshot,
    version
  );
  return { action: 'upload', needsFlush };
}

/** Reconciles the first local/cloud copies without discarding edits made during the fetch. */
export async function reconcileAccountData(user, dependencies) {
  const {
    getLocalDatabase,
    getLocalVersion,
    pullDatabase,
    hasSyncedAccount,
    preferLocal = false,
    saveLocalDatabase,
    markAccountSynced
  } = dependencies;
  const localVersionAtStart = getLocalVersion();
  const localAtStart = getLocalDatabase();
  const localSnapshotAtStart = snapshot(localAtStart);
  const remote = await pullDatabase(user);
  const local = getLocalDatabase();
  const changedDuringPull = localChanged(
    getLocalDatabase,
    getLocalVersion,
    localSnapshotAtStart,
    localVersionAtStart
  );

  if (remote && hasSyncedAccount(user.uid) && !changedDuringPull && !preferLocal) {
    saveLocalDatabase(remote.database);
    return { action: 'download', needsFlush: false };
  }

  if (remote && !local) {
    saveLocalDatabase(remote.database);
    markAccountSynced(user.uid);
    return { action: 'download', needsFlush: false };
  }

  if (local) return uploadAndCheckLocalChanges(local, user, dependencies);
  return { action: 'empty', needsFlush: false };
}
