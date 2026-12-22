/**
 * Pruebas automatizadas de workout; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateWorkoutSummary,
  createWorkoutRecord,
  expandUnilateralExercise,
  formatWorkoutClock,
  getPreviousWorkout,
  getPreviousSet
} from '../src/domain/workout.js';

test('calculates load, counting unilateral work twice and timed work without load', () => {
  const summary = calculateWorkoutSummary([
    {
      modo: 'unilateral',
      musculo: 'Pierna',
      sets: [{ done: true, peso: 12, reps: 8 }, { done: false, peso: 12, reps: 8 }]
    },
    { modo: 'tiempo', musculo: 'Core', sets: [{ done: true, peso: 0, reps: 40 }] }
  ]);

  assert.deepEqual(summary, { volume: 192, muscles: { Pierna: 1, Core: 1 } });
});

test('guarda referencias por rutina y solo muestra series anteriores completadas y coincidentes', () => {
  const exercise = { nombre: 'Zancada', lado: 'izquierdo', modo: 'bilateral', sets: [{ done: true, peso: 12, reps: 8 }, { done: false, peso: 14, reps: 8 }] };
  const record = createWorkoutRecord({ routineId: 'rut-1', name: 'A', elapsedSeconds: 30, exercises: [exercise] });
  const database = { sesiones: [{ disciplina: 'Hipertrofia', rutinaId: 'otra' }, record] };
  assert.equal(getPreviousWorkout(database, 'rut-1'), record);
  assert.deepEqual(getPreviousSet(record, exercise, 0), { done: true, peso: 12, reps: 8 });
  assert.equal(getPreviousSet(record, exercise, 1), null);
  assert.equal(getPreviousSet(record, { ...exercise, lado: 'derecho' }, 0), null);
  assert.equal(getPreviousWorkout(database, 'sin-registro'), null);
});

test('creates a local session record with the legacy field names', () => {
  const record = createWorkoutRecord({
    name: 'Rutina A',
    elapsedSeconds: 90,
    exercises: [{ modo: 'bilateral', musculo: 'Empuje', sets: [{ done: true, peso: 20, reps: 5 }] }]
  }, new Date(2026, 11, 21, 17, 5));

  assert.equal(record.fecha, '2026-12-21');
  assert.equal(record.hora, '17:05');
  assert.equal(record.minutos, 2);
  assert.equal(record.segundos, 90);
  assert.equal(record.volumen, 100);
  assert.deepEqual(record.musculos, { Empuje: 1 });
  assert.equal(record.notas, 'Sesión en vivo (01:30)');
});

test('formats elapsed seconds as MM:SS', () => {
  assert.equal(formatWorkoutClock(65), '01:05');
  assert.equal(formatWorkoutClock(-4), '00:00');
});

test('expands unilateral exercises into independent left and right entries', () => {
  const [left, right] = expandUnilateralExercise({
    nombre: 'Zancada',
    modo: 'unilateral',
    tipo: 'tiempo',
    sets: [{ done: false, peso: 0, reps: 30 }]
  });

  assert.equal(left.lado, 'izquierdo');
  assert.equal(right.lado, 'derecho');
  assert.equal(left.nombre, 'Zancada · lado izquierdo');
  assert.notEqual(left.sets, right.sets);
  assert.equal(left.tipo, 'tiempo');
  assert.deepEqual(expandUnilateralExercise({ nombre: 'Sentadilla', modo: 'bilateral' }), [
    { nombre: 'Sentadilla', modo: 'bilateral' }
  ]);
});

test('counts each expanded unilateral side once and supports unilateral timed exercises', () => {
  const summary = calculateWorkoutSummary([
    { modo: 'bilateral', lado: 'izquierdo', musculo: 'Pierna', sets: [{ done: true, peso: 12, reps: 8 }] },
    { modo: 'bilateral', lado: 'derecho', musculo: 'Pierna', sets: [{ done: true, peso: 12, reps: 8 }] },
    { modo: 'unilateral', tipo: 'tiempo', musculo: 'Core', sets: [{ done: true, peso: 0, reps: 30 }] }
  ]);

  assert.deepEqual(summary, { volume: 192, muscles: { Pierna: 2, Core: 1 } });
});
