import assert from 'node:assert/strict';
import test from 'node:test';
import { reconcileAccountData } from '../src/services/syncCoordinator.js';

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
