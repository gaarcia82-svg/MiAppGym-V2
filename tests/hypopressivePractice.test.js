import assert from 'node:assert/strict';
import test from 'node:test';
import { createHypopressiveTimeline, hypopressiveRemainingMs } from '../src/domain/hypopressivePractice.js';

const settings = { inhale: 2, exhale: 4, cycles: 3, hold: 5, recovery: 10, reps: 2 };

test('coloca el vacío tras la última exhalación y la recuperación antes de la siguiente repetición', () => {
  const steps = createHypopressiveTimeline(settings, 2);
  assert.deepEqual(steps.slice(0, 9).map((step) => step.phase), [
    'inhale', 'exhale', 'inhale', 'exhale', 'inhale', 'exhale',
    'vacuum', 'recovery', 'inhale'
  ]);
  assert.equal(steps[8].repetition, 2);
  assert.equal(steps[16].exerciseIndex, 1);
  assert.equal(steps[16].repetition, 1);
  assert.equal(hypopressiveRemainingMs(steps, 0, 2000), 132000);
  assert.equal(hypopressiveRemainingMs(steps, 6, 3000), 112000);
  assert.equal(hypopressiveRemainingMs(steps, steps.length, 0), 0);
});

test('admite cuatro respiraciones y omite la apnea si se configura a cero', () => {
  const steps = createHypopressiveTimeline({ ...settings, cycles: 4, hold: 0, reps: 1 }, 1);
  assert.deepEqual(steps.map((step) => step.phase), [
    'inhale', 'exhale', 'inhale', 'exhale', 'inhale', 'exhale', 'inhale', 'exhale', 'recovery'
  ]);
  assert.equal(hypopressiveRemainingMs(steps, 0, 2000), 34000);
  assert.throws(() => createHypopressiveTimeline({ ...settings, cycles: 5 }, 1), /límites/);
  assert.throws(() => createHypopressiveTimeline({ ...settings, hold: NaN }, 1), /límites/);
});

test('calcula el total desde la postura seleccionada', () => {
  const steps = createHypopressiveTimeline(settings, 3, 1);
  assert.equal(steps[0].exerciseIndex, 1);
  assert.equal(steps.at(-1).exerciseIndex, 2);
  assert.equal(hypopressiveRemainingMs(steps, 0, 2000), 132000);
});
