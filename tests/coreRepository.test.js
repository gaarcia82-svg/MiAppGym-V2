/**
 * Pruebas automatizadas de core (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deleteCoreRoutine,
  deleteCoreVideoLink,
  removeCorePhoto,
  saveCorePhoto,
  saveCoreRoutine,
  saveCoreVideoLink,
  saveCoreWorkoutSession
} from '../src/services/coreRepository.js';
import { extractCoreYoutubeId } from '../src/domain/coreVideos.js';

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

test('guarda y elimina fotos por espacio sin alterar el resto de coreData', () => {
  withMockStorage({
    datoAjeno: 'conservar',
    coreData: {
      fotos: { 'core-deadbug': { img2: 'data:image/png;base64,AA==' } },
      ejerciciosCustom: [],
      rutinasCustom: [{ id: 'rutina-existente', ejercicios: ['core-deadbug'] }]
    }
  }, (readDatabase) => {
    saveCorePhoto('core-deadbug', 'img1', 'data:image/jpeg;base64,AQ==');
    let saved = readDatabase();
    assert.equal(saved.coreData.fotos['core-deadbug'].img1, 'data:image/jpeg;base64,AQ==');
    assert.equal(saved.coreData.fotos['core-deadbug'].img2, 'data:image/png;base64,AA==');
    assert.equal(saved.coreData.rutinasCustom[0].id, 'rutina-existente');
    assert.equal(saved.datoAjeno, 'conservar');

    removeCorePhoto('core-deadbug', 'img1');
    saved = readDatabase();
    assert.deepEqual(saved.coreData.fotos['core-deadbug'], { img2: 'data:image/png;base64,AA==' });
    removeCorePhoto('core-deadbug', 'img2');
    assert.deepEqual(readDatabase().coreData.fotos, {});
  });
});

test('rechaza fotos no admitidas, espacios incorrectos y ejercicios inexistentes', () => {
  withMockStorage({}, () => {
    assert.throws(() => saveCorePhoto('core-deadbug', 'img3', 'data:image/png;base64,AA=='), /espacio de foto/);
    assert.throws(() => saveCorePhoto('core-deadbug', 'img1', 'data:image/svg+xml;base64,AA=='), /PNG, JPEG, WebP o GIF/);
    assert.throws(() => saveCorePhoto('ejercicio-inexistente', 'img1', 'data:image/png;base64,AA=='), /No se encontró el ejercicio/);
    assert.throws(() => removeCorePhoto('core-deadbug', 'img1'), /La foto seleccionada ya no existe/);
  });
});

test('guarda y elimina rutinas propias y registra sesiones sin perder otros datos', () => {
  withMockStorage({
    datoAjeno: 'conservar',
    sesiones: [{ id: 'sesion-anterior' }],
    coreData: { rutinasCustom: [], ejerciciosCustom: [] }
  }, (readDatabase) => {
    const routine = saveCoreRoutine({
      nombre: 'Mi circuito',
      enfoque: 'Transverso',
      nivel: 'Personalizada',
      desc: 'Rutina local',
      trabajoSeg: 30,
      descansoSeg: 15,
      rondas: 2,
      ejercicios: ['core-deadbug']
    });
    assert.equal(readDatabase().coreData.rutinasCustom[0].nombre, 'Mi circuito');
    deleteCoreRoutine(routine.id);
    assert.equal(readDatabase().coreData.rutinasCustom.length, 0);

    const session = saveCoreWorkoutSession({
      routine,
      elapsedSeconds: 60,
      notes: 'Técnica cómoda'
    });
    const saved = readDatabase();
    assert.equal(saved.sesiones.length, 2);
    assert.equal(saved.sesiones[0].id, session.id);
    assert.equal(saved.datoAjeno, 'conservar');
  });
});

test('guarda, valida y elimina enlaces de Core conservando el resto de coreData', () => {
  withMockStorage({
    datoAjeno: 'conservar',
    coreData: {
      enlaces: [],
      tests: [{ id: 'test-existente' }],
      campoHeredado: true
    }
  }, (readDatabase) => {
    const link = saveCoreVideoLink({
      titulo: 'Técnica de abdomen',
      url: 'youtube.com/watch?v=dQw4w9WgXcQ',
      cat: 'Técnica',
      nota: 'Minuto 1'
    });
    let saved = readDatabase();
    assert.equal(saved.coreData.enlaces[0].url, 'https://youtube.com/watch?v=dQw4w9WgXcQ');
    assert.equal(saved.coreData.enlaces[0].nota, 'Minuto 1');
    assert.equal(saved.coreData.tests[0].id, 'test-existente');
    assert.equal(saved.coreData.campoHeredado, true);
    assert.equal(saved.datoAjeno, 'conservar');
    assert.equal(extractCoreYoutubeId(link.url), 'dQw4w9WgXcQ');
    assert.equal(extractCoreYoutubeId('https://youtube.com.ejemplo.com/watch?v=dQw4w9WgXcQ'), null);
    assert.throws(() => saveCoreVideoLink({
      titulo: 'Enlace no permitido',
      url: 'javascript:alert(1)',
      cat: 'Técnica'
    }), /HTTP o HTTPS/);

    deleteCoreVideoLink(link.id);
    saved = readDatabase();
    assert.deepEqual(saved.coreData.enlaces, []);
    assert.equal(saved.coreData.campoHeredado, true);
  });
});
