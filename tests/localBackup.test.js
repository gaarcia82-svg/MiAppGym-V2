import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createLocalBackup,
  saveAutoRollbackSnapshot,
  summarizeLocalBackup
} from '../src/services/localBackup.js';
import { createActionRunner } from '../src/ui/actionRunner.js';

test('preserves raw known stores including unknown fields and excludes other keys', () => {
  const values = {
    MiAppGym_Pro_v5: '{"extra":{"nested":true}}',
    miGym_historial_v1: '[1,2]',
    unrelated: 'private'
  };
  const storage = { getItem: (key) => values[key] ?? null };
  const backup = createLocalBackup(storage, 'https://example.test', new Date('2026-01-02T03:04:05Z'));
  assert.deepEqual(backup.entries, {
    MiAppGym_Pro_v5: '{"extra":{"nested":true}}',
    miGym_historial_v1: '[1,2]'
  });
  assert.equal(backup.origin, 'https://example.test');
});

test('reports an empty browser rather than downloading a misleading backup', () => {
  assert.throws(() => createLocalBackup({ getItem: () => null }, 'https://example.test'), /No hay datos/);
});

test('reports storage read errors', () => {
  assert.throws(() => createLocalBackup({ getItem() { throw new Error('denied'); } }, 'https://example.test'), /denied/);
});

test('resumes real database content counts in backup summary and saves rollback snapshot', () => {
  const store = {
    MiAppGym_Pro_v5: JSON.stringify({
      sesiones: [{ id: 1 }, { id: 2 }],
      rutinas: [{ id: 'r1' }],
      agenda: [{ id: 'a1' }],
      diario: [{ id: 'd1' }]
    })
  };
  const storage = {
    getItem: (key) => store[key] ?? null,
    setItem: (key, value) => { store[key] = value; }
  };
  const backup = createLocalBackup(storage, 'https://example.test', new Date('2026-12-23T22:00:00Z'));
  const summary = summarizeLocalBackup(backup);
  assert.equal(summary.contentSummary.sessions, 2);
  assert.equal(summary.contentSummary.routines, 1);
  assert.match(summary.contentSummary.text, /2 sesiones/);

  saveAutoRollbackSnapshot(storage);
  assert.equal(store.MiAppGym_Pro_v5_prev, store.MiAppGym_Pro_v5);
});

test('actionRunner captura tanto errores síncronos como rechazos asíncronos', async () => {
  const errors = [];
  const runAction = createActionRunner({ reportError: (err) => errors.push(err.message) });

  runAction(() => { throw new Error('fallo síncrono'); });
  await runAction(async () => { throw new Error('fallo asíncrono'); });

  assert.deepEqual(errors, ['fallo síncrono', 'fallo asíncrono']);
});
