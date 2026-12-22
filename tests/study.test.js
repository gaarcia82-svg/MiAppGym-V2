/**
 * Pruebas automatizadas de study; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createStudyRecords,
  formatStudyClock,
  readStudyHistory
} from '../src/domain/study.js';
import { saveStudyBlock } from '../src/services/studyRepository.js';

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

test('creates legacy study and daily-activity records with trimmed recall ideas', () => {
  const { studyEntry, session } = createStudyRecords({
    subject: ' Redes ',
    objective: 'Repasar el tema 2',
    minutes: 25,
    ideas: [' VLAN ', '', 'Troncal 802.1Q'],
    rating: 4
  }, 'est-test', new Date(2026, 11, 21, 18, 5));

  assert.deepEqual(studyEntry, {
    id: 'est-test',
    fecha: '2026-12-21',
    hora: '18:05',
    asignatura: 'Redes',
    minutos: 25,
    ideas: ['VLAN', 'Troncal 802.1Q'],
    estrellas: 4
  });
  assert.equal(session.disciplina, 'Estudio');
  assert.equal(session.segundos, 1500);
  assert.equal(session.notas, 'Active Recall (⭐⭐⭐⭐):\n• VLAN\n• Troncal 802.1Q');
});

test('keeps skipped recall at zero stars and validates historic entries', () => {
  const { studyEntry, session } = createStudyRecords({
    minutes: 50,
    objective: 'Terminar esquema',
    ideas: ['No guardar'],
    rating: 5,
    skipped: true
  }, 'est-skip', new Date(2026, 11, 21));

  assert.equal(studyEntry.asignatura, 'Estudio General');
  assert.deepEqual(studyEntry.ideas, []);
  assert.equal(studyEntry.estrellas, 0);
  assert.equal(session.notas, 'Objetivo: Terminar esquema');
  assert.throws(() => readStudyHistory({ estudioHistorial: [{ ...studyEntry, fecha: '2026-02-30' }] }), /fecha u hora/);
});

test('persists both study views together while preserving unrelated local fields', () => {
  const initial = {
    datoAjeno: 'conservar',
    estudioHistorial: [],
    sesiones: [{ id: 'previa', fecha: '2026-12-20', disciplina: 'Entreno' }]
  };

  withMockStorage(initial, (readDatabase) => {
    const entry = saveStudyBlock({
      subject: 'Anatomía',
      objective: 'Repasar músculos',
      minutes: 25,
      ideas: ['Origen', 'Inserción'],
      rating: 5
    });
    const saved = readDatabase();

    assert.equal(saved.datoAjeno, 'conservar');
    assert.equal(saved.estudioHistorial.length, 1);
    assert.equal(saved.estudioHistorial[0].id, entry.id);
    assert.equal(saved.sesiones.length, 2);
    assert.equal(saved.sesiones[0].disciplina, 'Estudio');
    assert.equal(saved.sesiones[1].id, 'previa');
  });
});

test('formats a non-negative study timer as minutes and seconds', () => {
  assert.equal(formatStudyClock(65), '01:05');
  assert.equal(formatStudyClock(-5), '00:00');
});

test('rejects invalid durations without producing records', () => {
  assert.throws(() => createStudyRecords({ minutes: 0 }, 'bad', new Date()), /entre 1 y 240/);
  assert.throws(() => createStudyRecords({ minutes: 25, rating: 6 }, 'bad', new Date()), /entre 1 y 5/);
});
