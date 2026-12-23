/**
 * Pruebas automatizadas de bodywork (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deleteFasciaEntry,
  saveFasciaEntry,
  toggleFasciaFavorite
} from '../src/services/fasciaRepository.js';
import { saveHypopressiveWeek } from '../src/services/hypopressiveRepository.js';
import { gradeHypopressiveQuiz, readHypopressiveData } from '../src/domain/hypopressive.js';
import { HIPO_QUIZ } from '../src/data/hypopressiveData.js';

/** Ejecuta pruebas con localStorage aislado y devuelve una lectura de lo persistido. */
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

test('preserva los campos heredados al guardar el progreso hipopresivo', () => {
  withMockStorage({
    datoAjeno: true,
    hipoData: { evaluaciones: [{ id: 'anterior' }], fotos: { x: 'foto' }, semanasHechas: { 1: true } }
  }, (readDatabase) => {
    saveHypopressiveWeek(2, true);
    const saved = readDatabase();
    assert.deepEqual(saved.hipoData.semanasHechas, { 1: true, 2: true });
    assert.deepEqual(saved.hipoData.evaluaciones, [{ id: 'anterior' }]);
    assert.deepEqual(saved.hipoData.fotos, { x: 'foto' });
    assert.equal(saved.datoAjeno, true);
  });
});

test('acepta semanas recibidas como lista y conserva el progreso al guardar', () => {
  withMockStorage({ hipoData: { semanasHechas: [null, true, false], otroDato: 'conservar' } }, (readDatabase) => {
    assert.equal(readHypopressiveData(readDatabase()).semanasHechas[1], true);
    saveHypopressiveWeek(3, true);
    assert.equal(readDatabase().hipoData.semanasHechas[1], true);
    assert.equal(readDatabase().hipoData.semanasHechas[2], false);
    assert.equal(readDatabase().hipoData.semanasHechas[3], true);
    assert.equal(readDatabase().hipoData.otroDato, 'conservar');
  });
  assert.throws(() => readHypopressiveData({ hipoData: { semanasHechas: 'incorrecto' } }), /semanasHechas/);
});

test('corrige el cuestionario con las respuestas del catálogo y rechaza respuestas incompletas', () => {
  const answers = HIPO_QUIZ.map((question) => String(question.correcta));
  assert.equal(gradeHypopressiveQuiz(answers, HIPO_QUIZ).score, HIPO_QUIZ.length);
  answers[0] = undefined;
  assert.throws(() => gradeHypopressiveQuiz(answers, HIPO_QUIZ), /Contesta todas/);
});

test('registra favoritos y entradas del diario fascia sin reemplazar otros datos', () => {
  withMockStorage({
    datoAjeno: 'conservar',
    fasciaData: { fotos: { practica: { img1: 'foto' } }, favoritos: [], diario: [] }
  }, (readDatabase) => {
    const favorites = toggleFasciaFavorite('gom-01');
    assert.deepEqual(favorites, ['gom-01']);
    const entry = saveFasciaEntry({
      practiceId: 'gom-01',
      sensacion: 'Cómodo',
      pre: '5',
      post: '3',
      notas: 'Sin dolor'
    });
    assert.equal(entry.practiceId, 'gom-01');
    assert.equal(readDatabase().fasciaData.diario[0].notas, 'Sin dolor');
    assert.deepEqual(readDatabase().fasciaData.fotos, { practica: { img1: 'foto' } });
    assert.equal(readDatabase().datoAjeno, 'conservar');

    deleteFasciaEntry(entry.id);
    assert.deepEqual(readDatabase().fasciaData.diario, []);
  });
});

test('rechaza progreso y valoraciones fuera de rango antes de escribir', () => {
  withMockStorage({}, (readDatabase) => {
    assert.throws(() => saveHypopressiveWeek(9, true), /semana válida/);
    assert.throws(() => saveFasciaEntry({
      practiceId: 'gom-01',
      pre: 11,
      post: 0
    }), /entre 0 y 10/);
    assert.deepEqual(readDatabase(), {});
  });
});
