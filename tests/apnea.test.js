import assert from 'node:assert/strict';
import test from 'node:test';
import { createApneaSession, createApneaTable } from '../src/domain/apnea.js';
import { saveApneaPersonalBest } from '../src/services/apneaRepository.js';
import { breathingGuideProgress } from '../src/ui/breathingGuide.js';

test('crea tablas CO2 con descansos decrecientes y apneas basadas en PB', () => {
  const table = createApneaTable({ type: 'CO2', personalBestSeconds: 100, intensity: 50, preparation: '4-8' });
  assert.equal(table.preparationSeconds, 120);
  assert.deepEqual(table.rounds.map((round) => round.restSeconds), [120, 102, 84, 66, 48, 30]);
  assert.ok(table.rounds.every((round) => round.holdSeconds === 50));
});

test('crea tablas O2 con descansos fijos y apneas progresivas', () => {
  const table = createApneaTable({ type: 'O2', personalBestSeconds: 100, intensity: 50, preparation: '0' });
  assert.equal(table.preparationSeconds, 0);
  assert.deepEqual(table.rounds.map((round) => round.restSeconds), [90, 90, 90, 90, 90, 90]);
  assert.deepEqual(table.rounds.map((round) => round.holdSeconds), [40, 47, 54, 61, 68, 75]);
});

test('rechaza tablas inválidas y crea una sesión compatible con Agenda e Informe', () => {
  assert.throws(() => createApneaTable({ type: 'otro', personalBestSeconds: 90 }), /válido/);
  const session = createApneaSession({
    type: 'CO2',
    elapsedSeconds: 75,
    roundsCompleted: 3,
    personalBestSeconds: 90,
    preparation: '4-6'
  }, 'apnea-test', new Date(2026, 11, 22, 20, 30));
  assert.equal(session.disciplina, 'Apnea');
  assert.equal(session.segundos, 75);
  assert.match(session.notas, /PB 90s/);
});

test('admite preparación personalizada y rechaza duraciones o ritmos inválidos', () => {
  const table = createApneaTable({ type: 'CO2', personalBestSeconds: 90, preparation: '3-7', preparationSeconds: 45 });
  assert.equal(table.preparation, '3-7');
  assert.equal(table.preparationSeconds, 45);
  assert.equal(createApneaTable({ type: 'CO2', personalBestSeconds: 90, preparation: '0', preparationSeconds: 45 }).preparationSeconds, 0);
  assert.throws(() => createApneaTable({ type: 'CO2', preparation: '0-7' }), /ritmo/);
  assert.throws(() => createApneaTable({ type: 'CO2', preparationSeconds: 601 }), /preparación/);
});

test('guarda la marca personal conservando el resto de datos y rechaza valores inválidos', () => {
  const previousWindow = globalThis.window;
  const previousEvent = globalThis.CustomEvent;
  let value = JSON.stringify({ otro: { dato: true } });
  globalThis.window = {
    localStorage: { getItem: () => value, setItem: (_key, next) => { value = next; } },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try {
    saveApneaPersonalBest(110);
    assert.equal(JSON.parse(value).apneaPB, 110);
    assert.deepEqual(JSON.parse(value).otro, { dato: true });
    assert.throws(() => saveApneaPersonalBest(10), /marca personal/);
    assert.equal(JSON.parse(value).apneaPB, 110);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = previousEvent;
  }
});

test('la guía sitúa cada fase en su segmento y limita el avance', () => {
  assert.equal(breathingGuideProgress('inhale', 0.5), 0.125);
  assert.equal(breathingGuideProgress('exhale', 0.5), 0.625);
  assert.equal(breathingGuideProgress('holdOut', 2), 1);
  assert.throws(() => breathingGuideProgress('desconocida', 0), /Fase/);
});
