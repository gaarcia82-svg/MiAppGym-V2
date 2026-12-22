function snapshot(database) {
  return JSON.stringify(database);
}

function localChanged(getLocalDatabase, getLocalVersion, initialSnapshot, initialVersion) {
  return getLocalVersion() !== initialVersion
    || snapshot(getLocalDatabase()) !== initialSnapshot;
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

  if (remote && hasSyncedAccount(user.uid) && !changedDuringPull) {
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
