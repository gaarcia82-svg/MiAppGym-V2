import assert from 'node:assert/strict';
import test from 'node:test';
import { submitPill } from '../src/features/pillsFeature.js';

test('rechaza una duración vacía, cero y un temporizador incompleto sin llamar al guardado', () => {
  const saved = [];
  const save = (item) => saved.push(item);
  const input = { name: 'Plancha', timed: true, seconds: '', completed: true };
  assert.throws(() => submitPill(input, save), /duración/);
  assert.throws(() => submitPill({ ...input, seconds: '0' }, save), /duración/);
  assert.throws(() => submitPill({ ...input, seconds: '30', completed: false }, save), /temporizador/);
  assert.deepEqual(saved, []);
});

test('envía al guardado simulado un registro por tiempo o por repeticiones', () => {
  const saved = [];
  const save = (item) => saved.push(item);
  submitPill({ name: ' Plancha ', timed: true, seconds: '30', completed: true }, save);
  submitPill({ name: 'Sentadilla', timed: false, repetitions: '12', minutes: '2' }, save);
  assert.deepEqual(saved, [
    { name: 'Plancha', repetitions: 0, minutes: 1, seconds: 30 },
    { name: 'Sentadilla', repetitions: 12, minutes: 2, seconds: 0 }
  ]);
});
