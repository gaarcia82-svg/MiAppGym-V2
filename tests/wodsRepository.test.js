/**
 * Pruebas automatizadas de wods (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { getBestWodResult, getComparableWodAttempt, getWodsData } from '../src/domain/wods.js';
import { matchesSearch } from '../src/domain/text.js';
import {
  deleteWodAttempt,
  saveCustomWod,
  saveWodAttempt,
  saveWodExercisePhoto
} from '../src/services/wodsRepository.js';

test('la búsqueda de WODs ignora tildes y admite varios términos', () => {
  assert.equal(matchesSearch('Bárbara Girls', 'barbara girls'), true);
  assert.equal(matchesSearch('Bárbara Girls', 'barbara heroes'), false);
});

test('compara solo marcas con WOD y ajustes equivalentes conocidos', () => {
  const config = { id: 'w1', formato: 'AMRAP', modalidad: 'Rx', minutos: 12, descansoSeg: 0, pesoKg: 20, chalecoKg: 0 };
  const attempt = { wodId: 'w1', formato: 'AMRAP', modalidad: 'Rx', minutosObjetivo: 12, descansoSeg: 0, pesoKg: 20, chalecoKg: 0 };
  assert.equal(getComparableWodAttempt([attempt], config), attempt);
  assert.equal(getComparableWodAttempt([attempt], { ...config, minutos: 10 }), null);
  assert.equal(getComparableWodAttempt([attempt], { ...config, pesoKg: 10 }), null);
  assert.equal(getComparableWodAttempt([{ ...attempt, minutosObjetivo: undefined }], config), null);
});

/** Ejecuta una operación del repositorio con localStorage aislado. */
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

test('guarda WOD propio, marca e historial compartido sin sobrescribir datos ajenos', () => {
  withMockStorage({
    sesiones: [{ id: 'previa' }],
    otroBloque: { conservar: true },
    wodsData: { customWods: [], historial: [], fotos: {}, legado: 'ok' }
  }, (readDatabase) => {
    const wod = saveCustomWod({
      nombre: 'WOD de prueba',
      formato: 'AMRAP',
      minutos: 12,
      rondas: 0,
      descansoSeg: 0,
      pesoKg: 16,
      ejercicios: ['wod-ej-deadlift'],
      prescripcion: 'AMRAP 12: 10 Deadlifts'
    });
    const attempt = saveWodAttempt({
      wodId: wod.id,
      formato: 'AMRAP',
      modalidad: 'Escalado',
      minutos: 12,
      rondas: 8,
      descansoSeg: 0,
      pesoKg: 12,
      chalecoKg: 0,
      ejercicios: wod.ejercicios,
      prescripcion: wod.prescripcion,
      segundos: 720,
      repsExtra: 4,
      notas: 'Buen ritmo'
    });
    const saved = readDatabase();
    assert.equal(saved.wodsData.customWods[0].nombre, 'WOD de prueba');
    assert.equal(saved.wodsData.historial[0].id, attempt.id);
    assert.equal(attempt.minutosObjetivo, 12);
    assert.equal(attempt.descansoSeg, 0);
    assert.equal(saved.sesiones.length, 2);
    assert.equal(saved.sesiones[0].disciplina, 'WOD / CrossFit');
    assert.deepEqual(saved.otroBloque, { conservar: true });
    assert.equal(saved.wodsData.legado, 'ok');
    assert.equal(getBestWodResult(saved.wodsData.historial, 'AMRAP'), '8 rondas + 4 reps');

    deleteWodAttempt(attempt.id);
    const afterDelete = readDatabase();
    assert.equal(afterDelete.wodsData.historial.length, 0);
    assert.equal(afterDelete.sesiones.length, 2);
  });
});

test('preserva fotos locales y rechaza ejercicios desconocidos', () => {
  withMockStorage({
    wodsData: { customWods: [], historial: [], fotos: {}, campoHeredado: true }
  }, (readDatabase) => {
    saveWodExercisePhoto('wod-ej-deadlift', 'img1', 'data:image/png;base64,AA==');
    const saved = readDatabase();
    assert.equal(saved.wodsData.fotos['wod-ej-deadlift'].img1, 'data:image/png;base64,AA==');
    assert.equal(saved.wodsData.campoHeredado, true);
    assert.throws(() => saveWodExercisePhoto('ej-desconocido', 'img1', ''), /no existe/);
    assert.equal(getWodsData(saved).customWods.length, 0);
  });
});

test('mantiene un catálogo heredado con 42 WODs y 49 ejercicios', async () => {
  const { WODS_CATALOGO_DEFECTO, WODS_EJERCICIOS_BASE } = await import('../src/data/wods.js');
  assert.equal(WODS_CATALOGO_DEFECTO.length, 42);
  assert.equal(WODS_EJERCICIOS_BASE.length, 49);
});
