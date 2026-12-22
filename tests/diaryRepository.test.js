/**
 * Pruebas automatizadas de diary (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { addDiaryEntry } from '../src/services/diaryRepository.js';

test('stores the legacy diary fields and preserves unrelated local data', () => {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  let serialized = JSON.stringify({
    notaPersonal: 'conservar',
    diario: [{ id: 1, fecha: '2026-12-20', salud: '3', buenas: 'Anterior', mejora: '' }]
  });
  const storage = {
    getItem: () => serialized,
    setItem: (_key, value) => { serialized = value; }
  };
  globalThis.window = { localStorage: storage, dispatchEvent() {} };
  globalThis.CustomEvent = class CustomEvent {};

  try {
    const entry = addDiaryEntry({
      health: '5',
      positives: 'Entrené y descansé',
      improvement: 'Preparar la comida'
    });
    const stored = JSON.parse(serialized);

    assert.equal(entry.salud, '5');
    assert.equal(entry.buenas, 'Entrené y descansé');
    assert.equal(entry.mejora, 'Preparar la comida');
    assert.equal(stored.diario.length, 2);
    assert.equal(stored.diario[0].id, entry.id);
    assert.equal(stored.notaPersonal, 'conservar');
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
});

test('rejects health values outside the supported range without writing', () => {
  const originalWindow = globalThis.window;
  let writes = 0;
  globalThis.window = {
    localStorage: { getItem: () => null, setItem: () => { writes += 1; } },
    dispatchEvent() {}
  };

  try {
    assert.throws(() => addDiaryEntry({ health: 6 }), /entre 1 y 5/);
    assert.equal(writes, 0);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});
