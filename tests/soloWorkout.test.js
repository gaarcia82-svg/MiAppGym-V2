import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkoutRecord } from '../src/domain/workout.js';
import { createSoloExercises, soloTimerCues } from '../src/features/workout/soloWorkout.js';

test('registra las repeticiones de cada lado por separado aunque el ejercicio original sea por tiempo', () => {
  const exercises = createSoloExercises(
    { nombre: 'Plancha lateral', modo: 'tiempo', tipo: 'tiempo', musculo: 'Core' },
    'reps',
    true
  );
  exercises[0].sets[0] = { done: true, peso: 0, reps: 8 };
  exercises[1].sets[0] = { done: true, peso: 0, reps: 12 };
  const record = createWorkoutRecord({ exercises, elapsedSeconds: 30 });

  assert.deepEqual(record.detalleEjercicios.map(({ lado, tipo, series }) => [lado, tipo, series[0].reps]), [
    ['izquierdo', 'reps', 8],
    ['derecho', 'reps', 12]
  ]);
});

test('permite elegir tiempo sin lados incluso si el catálogo indica unilateral', () => {
  const exercises = createSoloExercises({ nombre: 'Zancada', unilateral: true, modo: 'unilateral' }, 'tiempo', false);
  assert.equal(exercises.length, 1);
  exercises[0].sets[0] = { done: true, peso: 0, reps: 45 };
  const record = createWorkoutRecord({ exercises, elapsedSeconds: 45 });
  assert.equal(record.detalleEjercicios[0].lado, '');
  assert.equal(record.detalleEjercicios[0].tipo, 'tiempo');
  assert.equal(record.detalleEjercicios[0].series[0].reps, 45);
});

test('anuncia cada 30 segundos y muestra los últimos diez sin repetir avisos', () => {
  assert.deepEqual(soloTimerCues(100, 71, 70), { motivation: 70, countdown: null });
  assert.deepEqual(soloTimerCues(100, 41, 40), { motivation: 40, countdown: null });
  assert.deepEqual(soloTimerCues(100, 11, 10), { motivation: 10, countdown: 10 });
  for (let remaining = 9; remaining >= 1; remaining -= 1) {
    assert.deepEqual(soloTimerCues(100, remaining + 1, remaining), { motivation: null, countdown: remaining });
  }
  assert.deepEqual(soloTimerCues(100, 1, 0), { motivation: null, countdown: null });
  assert.deepEqual(soloTimerCues(100, 70, 70), { motivation: null, countdown: null });
  assert.deepEqual(soloTimerCues(90, 59, 58), { motivation: null, countdown: null });
  assert.deepEqual(soloTimerCues(100, 80, 38), { motivation: 38, countdown: null });
});
