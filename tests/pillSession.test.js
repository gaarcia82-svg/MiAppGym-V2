import assert from 'node:assert/strict';
import test from 'node:test';
import { getDashboardStats } from '../src/domain/dashboard.js';
import { createPillSession } from '../src/domain/pillSession.js';
import { saveCompletedWorkout } from '../src/services/workoutRepository.js';

test('guarda una píldora con repeticiones en sesiones y la incluye en la actividad diaria', () => {
  const previousWindow = globalThis.window;
  const previousCustomEvent = globalThis.CustomEvent;
  const now = new Date(2026, 11, 24, 9, 7);
  let serialized = JSON.stringify({ sesiones: [], datoAjeno: 'conservar' });
  globalThis.window = {
    localStorage: {
      getItem: () => serialized,
      setItem: (_key, value) => { serialized = value; }
    },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};

  try {
    const session = createPillSession({
      name: 'Sentadilla', repetitions: 20, minutes: 0, seconds: 0
    }, now, 'pill-test');
    saveCompletedWorkout({ routineId: null, session });

    const database = JSON.parse(serialized);
    assert.equal(database.sesiones.length, 1);
    assert.equal(database.sesiones[0].nombre, '20 Sentadilla');
    assert.equal(database.sesiones[0].disciplina, 'Píldora Rápida');
    assert.equal(getDashboardStats(database, now).activityCount, 1);
    assert.equal(database.datoAjeno, 'conservar');
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = previousCustomEvent;
  }
});

test('guarda una píldora cronometrada con los segundos efectivamente realizados', () => {
  const now = new Date(2026, 11, 24, 9, 7);
  const session = createPillSession({
    name: 'Plancha', repetitions: 0, minutes: 1, seconds: 37
  }, now, 'pill-timed-test');

  assert.equal(session.nombre, 'Plancha · 37 s');
  assert.equal(session.minutos, 1);
  assert.equal(session.segundos, 37);
});
