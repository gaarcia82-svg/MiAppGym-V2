/**
 * Pruebas automatizadas de anatomy; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ANATOMY_CARDS,
  createAnatomyCard,
  normalizeAnatomyFields,
  readAnatomyData
} from '../src/domain/anatomy.js';
import {
  deleteAnatomyCard,
  saveAnatomyCard,
  saveAnatomyPhoto,
  setAnatomyStudyStatus
} from '../src/services/anatomyRepository.js';

/** Ejecuta una operación del repositorio con almacenamiento aislado y lo restaura al terminar. */
function withMockStorage(initialDatabase, callback) {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  let serialized = JSON.stringify(initialDatabase);
  globalThis.window = {
    localStorage: {
      getItem: () => serialized,
      setItem: (_key, value) => { serialized = value; }
    },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};

  try {
    callback(() => JSON.parse(serialized));
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
}

test('reads base cards and applies legacy edits, hidden cards, and custom entries', () => {
  const custom = createAnatomyCard({ nombre: 'Mi tarjeta', region: 'Estudio' }, 'custom-1');
  const data = readAnatomyData({
    anatomiaPersonalizadas: [custom],
    anatomiaOcultas: ['anat_piriforme'],
    anatomiaEditadas: { anat_gluteo_menor: { nombre: 'Glúteo menor editado' } },
    anatomiaFotos: { 'anat_gluteo_menor': 'data:image/png;base64,AA==' }
  });

  assert.equal(ANATOMY_CARDS.length, 93);
  assert.equal(data.cards.length, 93);
  assert.equal(data.cards[0].id, 'custom-1');
  assert.equal(data.cards.some((card) => card.id === 'anat_piriforme'), false);
  assert.equal(data.cards.find((card) => card.id === 'anat_gluteo_menor').nombre, 'Glúteo menor editado');
  assert.equal(data.photos.anat_gluteo_menor, 'data:image/png;base64,AA==');
});

test('validates required anatomy fields and malformed local collections', () => {
  assert.throws(() => normalizeAnatomyFields({ nombre: '', region: 'Pierna' }), /necesita un nombre/);
  assert.throws(() => readAnatomyData({ anatomiaOcultas: 'anat_piriforme' }), /no contiene una lista válida/);
  assert.throws(() => readAnatomyData({ anatomiaPersonalizadas: [{ id: 'custom' }] }), /tarjeta 1/);
});

test('saves and deletes custom cards while preserving unrelated database data', () => {
  withMockStorage({ datoAjeno: 'conservar' }, (readDatabase) => {
    const created = saveAnatomyCard({ nombre: 'Tarjeta propia', region: 'General' });
    const updated = saveAnatomyCard({ nombre: 'Tarjeta modificada', region: 'Cadera' }, created.id);
    assert.equal(updated.nombre, 'Tarjeta modificada');
    let saved = readDatabase();
    assert.equal(saved.datoAjeno, 'conservar');
    assert.equal(saved.anatomiaPersonalizadas[0].nombre, 'Tarjeta modificada');

    deleteAnatomyCard(created.id);
    deleteAnatomyCard('anat_piriforme');
    saved = readDatabase();
    assert.equal(saved.anatomiaPersonalizadas.length, 0);
    assert.deepEqual(saved.anatomiaOcultas, ['anat_piriforme']);
    assert.equal(saved.datoAjeno, 'conservar');
  });
});

test('stores only supported local image data within the size limit', () => {
  withMockStorage({ datoAjeno: 'conservar' }, (readDatabase) => {
    saveAnatomyPhoto('anat_piriforme', 'data:image/png;base64,AA==');
    assert.equal(readDatabase().anatomiaFotos.anat_piriforme, 'data:image/png;base64,AA==');
    assert.throws(() => saveAnatomyPhoto('anat_piriforme', 'data:image/svg+xml;base64,AA=='), /PNG, JPEG, WebP o GIF/);
    assert.throws(() => saveAnatomyPhoto('anat_piriforme', `data:image/png;base64,${'A'.repeat(2800000)}`), /2 MB/);
    assert.equal(readDatabase().datoAjeno, 'conservar');
  });
});

test('stores anatomy study progress without touching unrelated database data', () => {
  withMockStorage({ datoAjeno: 'conservar' }, (readDatabase) => {
    setAnatomyStudyStatus('anat_piriforme', 'dominado');
    setAnatomyStudyStatus('anat_gluteo_medio', 'repasar');
    const saved = readDatabase();
    assert.equal(saved.anatomiaProgreso.anat_piriforme, 'dominado');
    assert.equal(saved.anatomiaProgreso.anat_gluteo_medio, 'repasar');
    assert.equal(saved.datoAjeno, 'conservar');
  });
});
