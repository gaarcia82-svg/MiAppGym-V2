import assert from 'node:assert/strict';
import test from 'node:test';
import { createLocalBackup } from '../src/services/localBackup.js';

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
