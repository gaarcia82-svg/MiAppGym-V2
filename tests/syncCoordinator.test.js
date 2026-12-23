import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyRemoteIfUnchanged,
  describeDatabaseSummary,
  reconcileAccountData,
  selectInitialSyncAction,
  shouldAutoPushLocal
} from '../src/services/syncCoordinator.js';

function makeSyncState({ local = null, remote = null, synced = false } = {}) {
  const state = { local, remote, synced, localVersion: 0, uploaded: [], saved: [] };
  const dependencies = {
    getLocalDatabase: () => state.local,
    getLocalVersion: () => state.localVersion,
    pullDatabase: async () => state.remote,
    pushDatabase: async (database) => {
      state.uploaded.push(database);
    },
    hasSyncedAccount: () => state.synced,
    saveLocalDatabase: (database) => {
      state.saved.push(database);
      state.local = database;
    },
    markAccountSynced: () => {
      state.synced = true;
    }
  };
  return { state, dependencies };
}

const user = { uid: 'user-1' };

test('uploads a local edit made while the initial cloud read is pending', async () => {
  const { state, dependencies } = makeSyncState({
    local: { count: 1 },
    remote: { database: { count: 0 }, revision: 'r1' },
    synced: true
  });
  dependencies.pullDatabase = async () => {
    state.local = { count: 2 };
    state.localVersion += 1;
    return state.remote;
  };

  const result = await reconcileAccountData(user, dependencies);

  assert.equal(result.action, 'upload');
  assert.equal(state.saved.length, 0);
  assert.deepEqual(state.uploaded.map((database) => database.count), [2]);
});

test('uploads the latest local copy when it changes during the initial upload', async () => {
  const { state, dependencies } = makeSyncState({ local: { count: 1 } });
  dependencies.pushDatabase = async (database) => {
    state.uploaded.push(database);
    if (database.count === 1) {
      state.local = { count: 2 };
      state.localVersion += 1;
    }
  };

  const result = await reconcileAccountData(user, dependencies);

  assert.equal(result.action, 'upload');
  assert.equal(result.needsFlush, false);
  assert.deepEqual(state.uploaded.map((database) => database.count), [1, 2]);
});

test('signals a final flush if local edits continue during reconciliation', async () => {
  const { state, dependencies } = makeSyncState({ local: { count: 1 } });
  dependencies.pushDatabase = async (database) => {
    state.uploaded.push(database);
    if (database.count < 3) {
      state.local = { count: database.count + 1 };
      state.localVersion += 1;
    }
  };

  const result = await reconcileAccountData(user, dependencies);

  assert.equal(result.needsFlush, true);
  assert.deepEqual(state.uploaded.map((database) => database.count), [1, 2]);
  assert.equal(state.local.count, 3);
});

test('does not replace local data or upload when the cloud read fails', async () => {
  const { state, dependencies } = makeSyncState({ local: { count: 4 } });
  dependencies.pullDatabase = async () => {
    throw new Error('offline');
  };

  await assert.rejects(reconcileAccountData(user, dependencies), /offline/);
  assert.deepEqual(state.local, { count: 4 });
  assert.equal(state.uploaded.length, 0);
  assert.equal(state.saved.length, 0);
});

test('preserves local data and reports an upload failure', async () => {
  const { state, dependencies } = makeSyncState({ local: { count: 5 } });
  dependencies.pushDatabase = async () => {
    throw new Error('storage denied');
  };

  await assert.rejects(reconcileAccountData(user, dependencies), /storage denied/);
  assert.deepEqual(state.local, { count: 5 });
  assert.equal(state.saved.length, 0);
});

test('does not apply a downloaded revision over edits made while Storage was reading it', async () => {
  const saved = [];
  let conflicts = 0;
  let current = { version: 2, snapshot: '{"count":2}', pending: true };

  const applied = await applyRemoteIfUnchanged({
    remoteDatabase: { count: 1 },
    localStateAtStart: { version: 1, snapshot: '{"count":1}', pending: false },
    getCurrentLocalState: () => current,
    applyRemote: async (database) => saved.push(database),
    onLocalConflict: async () => {
      conflicts += 1;
    }
  });

  assert.equal(applied, false);
  assert.equal(saved.length, 0);
  assert.equal(conflicts, 1);
});

test('applies the downloaded revision if local state stayed unchanged', async () => {
  const saved = [];
  const state = { version: 2, snapshot: '{"count":2}', pending: false };

  const applied = await applyRemoteIfUnchanged({
    remoteDatabase: { count: 1 },
    localStateAtStart: state,
    getCurrentLocalState: () => state,
    applyRemote: async (database) => saved.push(database),
    onLocalConflict: async () => assert.fail('no conflict expected')
  });

  assert.equal(applied, true);
  assert.deepEqual(saved, [{ count: 1 }]);
});

test('preserves local edits that occur while a listener downloads a remote revision', async () => {
  const saved = [];
  let local = { version: 1, snapshot: '{"count":1}', pending: false };
  let conflicts = 0;
  const captured = { ...local };

  const download = Promise.resolve().then(() => {
    local = { version: 2, snapshot: '{"count":2}', pending: true };
  });
  await download;
  const applied = await applyRemoteIfUnchanged({
    remoteDatabase: { count: 1 },
    localStateAtStart: captured,
    getCurrentLocalState: () => local,
    applyRemote: async (database) => saved.push(database),
    onLocalConflict: async () => {
      conflicts += 1;
    }
  });

  assert.equal(applied, false);
  assert.equal(saved.length, 0);
  assert.equal(conflicts, 1);
});

test('does not replace a pending local copy after a previous read failure', async () => {
  let saved = false;
  let conflictHandled = false;
  const pendingState = { version: 3, snapshot: '{"count":3}', pending: true };

  const applied = await applyRemoteIfUnchanged({
    remoteDatabase: { count: 0 },
    localStateAtStart: pendingState,
    getCurrentLocalState: () => pendingState,
    applyRemote: async () => {
      saved = true;
    },
    onLocalConflict: async () => {
      conflictHandled = true;
    }
  });

  assert.equal(applied, false);
  assert.equal(saved, false);
  assert.equal(conflictHandled, true);
});

test('after an initial read failure, a later edit stays local and wins on retry', async () => {
  const { state, dependencies } = makeSyncState({
    local: { count: 1 },
    remote: { database: { count: 0 }, revision: 'r1' },
    synced: true
  });
  dependencies.pullDatabase = async () => {
    throw new Error('offline');
  };
  await assert.rejects(reconcileAccountData(user, dependencies), /offline/);

  state.local = { count: 2 };
  state.localVersion += 1;
  assert.equal(shouldAutoPushLocal(user.uid, null, null), false);

  const result = await reconcileAccountData(user, {
    ...dependencies,
    preferLocal: true,
    pullDatabase: async () => state.remote
  });

  assert.equal(result.action, 'upload');
  assert.equal(state.saved.length, 0);
  assert.deepEqual(state.uploaded.map((database) => database.count), [2]);
});

test('auto-upload is only allowed after account reconciliation succeeds', () => {
  assert.equal(shouldAutoPushLocal(user.uid, null, null), false);
  assert.equal(shouldAutoPushLocal(user.uid, user.uid, user.uid), false);
  assert.equal(shouldAutoPushLocal(user.uid, user.uid, null), true);
});

test('requires conflict resolution when first connecting divergent local and shared copies', () => {
  assert.equal(
    selectInitialSyncAction(
      { sesiones: [{ id: 'nube' }], _ultimaActualizacion: 20 },
      { sesiones: [{ id: 'local' }], _ultimaActualizacion: 10 },
      false
    ),
    'conflict'
  );
});

test('does not use timestamps alone to overwrite divergent copies and downloads identical content', () => {
  assert.equal(
    selectInitialSyncAction(
      { rutinas: [{ id: 'r1' }], _ultimaActualizacion: 20 },
      { rutinas: [{ id: 'r2' }], _ultimaActualizacion: 10 },
      false
    ),
    'conflict'
  );
  assert.equal(
    selectInitialSyncAction(
      { rutinas: [{ id: 'r1' }], _ultimaActualizacion: 20 },
      { rutinas: [{ id: 'r1' }], _ultimaActualizacion: 10 },
      false
    ),
    'download'
  );
  const summary = describeDatabaseSummary({
    sesiones: [{ id: 1 }, { id: 2 }],
    rutinas: [{ id: 'r1' }],
    agenda: [{ id: 'a1' }]
  });
  assert.equal(summary.sessions, 2);
  assert.equal(summary.routines, 1);
  assert.match(summary.text, /2 sesiones · 1 rutinas · 1 tareas\/citas/);
});
