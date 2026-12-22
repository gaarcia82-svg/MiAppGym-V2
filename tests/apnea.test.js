import assert from 'node:assert/strict';
import test from 'node:test';
import { createApneaSession, createApneaTable } from '../src/domain/apnea.js';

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
