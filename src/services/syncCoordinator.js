function snapshot(database) {
  return JSON.stringify(database);
}

function databaseTimestamp(database) {
  return Number(database?._ultimaActualizacion) || 0;
}

export function selectInitialSyncAction(
  remote,
  local,
  localChangedDuringFetch,
  preferLocal = false
) {
  if (localChangedDuringFetch) return local ? 'upload' : (remote ? 'download' : 'empty');
  if (!remote) return local ? 'upload' : 'empty';
  if (!local) return 'download';
  if (preferLocal) return 'upload';
  return databaseTimestamp(remote) >= databaseTimestamp(local) ? 'download' : 'upload';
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
