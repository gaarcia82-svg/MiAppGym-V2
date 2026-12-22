/**
 * Pruebas automatizadas de breathing; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBreathingSession,
  formatBreathingClock,
  getBreathingPhase,
  normalizeBreathingTiming
} from '../src/domain/breathing.js';
import { saveBreathingSession } from '../src/services/breathingRepository.js';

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

test('calculates breathing phases across pauses and cycle boundaries', () => {
  const timing = { inhale: 4, holdIn: 2, exhale: 6, holdOut: 0 };
  assert.equal(getBreathingPhase(0, timing).id, 'inhale');
  assert.equal(getBreathingPhase(4, timing).id, 'holdIn');
  assert.equal(getBreathingPhase(6, timing).id, 'exhale');
  assert.equal(getBreathingPhase(12, timing).id, 'inhale');
  assert.throws(() => getBreathingPhase(Infinity, timing), /tiempo transcurrido no es válido/);
});

test('validates interval bounds and formats elapsed time', () => {
  assert.deepEqual(normalizeBreathingTiming({ inhale: '4', holdIn: '0', exhale: '6', holdOut: '0' }), {
    inhale: 4, holdIn: 0, exhale: 6, holdOut: 0
  });
  assert.throws(() => normalizeBreathingTiming({ inhale: 0, holdIn: 0, exhale: 6, holdOut: 0 }), /Cada fase/);
  assert.throws(() => normalizeBreathingTiming({ inhale: 60, holdIn: 60, exhale: 60, holdOut: 0 }), /no puede superar 120/);
  assert.equal(formatBreathingClock(65), '01:05');
});

test('creates an activity session with the selected technique and exact duration', () => {
  const session = createBreathingSession({
    category: 'calma',
    techniqueId: 'r_diaf',
    timing: { inhale: 4, holdIn: 0, exhale: 6, holdOut: 0 },
    elapsedSeconds: 75
  }, 'res-test', new Date(2026, 11, 21, 18, 30));

  assert.equal(session.disciplina, 'Respiración');
  assert.equal(session.subtipo, 'Calma · Diafragmática (4-6)');
  assert.equal(session.segundos, 75);
  assert.equal(session.minutos, 1);
  assert.equal(session.notas, 'Ritmo: 4-0-6-0');
  assert.throws(() => createBreathingSession({
    category: 'foco',
    techniqueId: 'r_diaf',
    timing: { inhale: 4, holdIn: 0, exhale: 6, holdOut: 0 },
    elapsedSeconds: 75
  }, 'res-bad'), /técnica respiratoria seleccionada no es válida/);
});

test('saves breathing sessions without discarding unrelated database fields', () => {
  withMockStorage({ datoAjeno: 'conservar', sesiones: [{ id: 'previa' }] }, (readDatabase) => {
    const session = saveBreathingSession({
      category: 'calma',
      techniqueId: 'r_diaf',
      timing: { inhale: 4, holdIn: 0, exhale: 6, holdOut: 0 },
      elapsedSeconds: 60
    });
    const saved = readDatabase();
    assert.equal(saved.datoAjeno, 'conservar');
    assert.equal(saved.sesiones.length, 2);
    assert.equal(saved.sesiones[0].id, session.id);
    assert.equal(saved.sesiones[1].id, 'previa');
  });
});
