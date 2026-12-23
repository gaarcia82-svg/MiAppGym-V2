import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkoutRecord } from '../src/domain/workout.js';
import { createRoutineEntries, setRoutineEntriesMode } from '../src/features/routines/routineWorkout.js';

test('agrupa los dos lados sin mezclar sus series ni alterar el historial', () => {
  const entries = createRoutineEntries(
    { nombre: 'Zancada', modo: 'unilateral', tipo: 'reps', musculo: 'Pierna' },
    1, 8, 12, [{ id: 'a', nombre: 'Zancada', img1: 'zancada.gif' }], 1
  );
  assert.equal(entries.length, 2);
  assert.equal(entries[0].routineGroup, entries[1].routineGroup);
  assert.equal(entries[0].routineGroup.img1, 'zancada.gif');
  entries[0].sets[0].done = true;
  entries[0].sets[0].reps = 7;
  entries[1].sets[0].done = true;
  entries[1].sets[0].reps = 9;
  const record = createWorkoutRecord({ exercises: entries, elapsedSeconds: 30 });
  assert.deepEqual(record.detalleEjercicios.map((item) => [item.lado, item.series[0].reps]), [
    ['izquierdo', 7], ['derecho', 9]
  ]);
  assert.equal(record.volumen, 192);
});

test('asocia la imagen por identificador y evita elegir entre nombres ambiguos', () => {
  const catalog = [
    { id: 'a', nombre: 'Plancha', img1: 'a.gif' },
    { id: 'b', nombre: 'Plancha', img1: 'b.gif' }
  ];
  assert.equal(createRoutineEntries({ nombre: 'Plancha', catalogExerciseId: 'b' }, 1, 10, 0, catalog, 1)[0].routineGroup.img1, 'b.gif');
  assert.equal(createRoutineEntries({ nombre: 'Plancha' }, 1, 10, 0, catalog, 2)[0].routineGroup.img1, undefined);
});

test('el modo de la tarjeta se aplica a ambos lados y mantiene registros separados', () => {
  const entries = createRoutineEntries({ nombre: 'Zancada', modo: 'unilateral', tipo: 'reps' }, 1, 8, 12, [], 1);
  entries[0].sets[0].done = true;
  setRoutineEntriesMode(entries, true);
  assert.deepEqual(entries.map((item) => [item.tipo, item.sets[0].done, item.sets[0].reps]), [
    ['tiempo', false, 40], ['tiempo', false, 40]
  ]);
  entries[0].sets[0].reps = 60;
  assert.equal(entries[1].sets[0].reps, 40);
  setRoutineEntriesMode(entries, false);
  assert.deepEqual(entries.map((item) => [item.tipo, item.sets[0].reps]), [['reps', 8], ['reps', 8]]);
});

test('recupera la duración configurada al volver al modo por tiempo', () => {
  const entries = createRoutineEntries({ nombre: 'Plancha', modo: 'tiempo' }, 1, 75, 0, [], 1);
  setRoutineEntriesMode(entries, false);
  assert.equal(entries[0].sets[0].reps, 10);
  setRoutineEntriesMode(entries, true);
  assert.equal(entries[0].sets[0].reps, 75);
});
