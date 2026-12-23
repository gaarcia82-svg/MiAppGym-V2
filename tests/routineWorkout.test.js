import assert from 'node:assert/strict';
import test from 'node:test';
import { createWorkoutRecord } from '../src/domain/workout.js';
import { createRoutineEntries, moveRoutineGroup, setRoutineEntriesMode } from '../src/features/routines/routineWorkout.js';
import { saveCompletedWorkout } from '../src/services/workoutRepository.js';
import { loadTrainingData } from '../src/services/trainingRepository.js';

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

test('mueve la tarjeta completa con ambos lados y conserva sus series al guardar sin alterar la plantilla', () => {
  const template = {
    id: 'rutina', nombre: 'Rutina',
    ejercicios: [{ nombre: 'A', modo: 'unilateral', series: 2, reps: 8, peso: 12 }, { nombre: 'B', series: 1, reps: 10 }, { nombre: 'C', series: 1, reps: 5 }]
  };
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  let serialized = JSON.stringify({ rutinas: [template], sesiones: [], otro: 'conservar' });
  globalThis.window = {
    localStorage: { getItem: () => serialized, setItem: (_key, value) => { serialized = value; } },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try {
    const data = loadTrainingData();
    const [a, b, c] = data.routines[0].ejercicios.map((item, index) =>
      createRoutineEntries(item, item.series, item.reps, item.peso || 0, [], index + 1));
    a[0].sets[0] = { done: true, peso: 17.5, reps: 9 };
    a[1].sets[0] = { done: true, peso: 15, reps: 7 };
    b[0].sets[0].done = true;
    let exercises = [...a, ...b, ...c];
    exercises = moveRoutineGroup(exercises, a[0].routineGroup, c[0].routineGroup, 'after');
    exercises = exercises.filter((entry) => entry.routineGroup !== b[0].routineGroup);
    const session = createWorkoutRecord({ routineId: 'rutina', exercises, elapsedSeconds: 30 });
    saveCompletedWorkout({ routineId: 'rutina', session });
    const saved = JSON.parse(serialized);
    assert.deepEqual(saved.sesiones[0].detalleEjercicios.map((entry) => entry.nombre), ['C', 'A · lado izquierdo', 'A · lado derecho']);
    assert.deepEqual(saved.sesiones[0].detalleEjercicios.slice(1).map((entry) => entry.series[0]), [
      { done: true, peso: 17.5, reps: 9 }, { done: true, peso: 15, reps: 7 }
    ]);
    assert.deepEqual(saved.rutinas[0].ejercicios, template.ejercicios);
    assert.deepEqual(loadTrainingData().routines[0].ejercicios, template.ejercicios);
    assert.equal(saved.otro, 'conservar');
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
});

test('mueve hacia arriba o abajo sin mezclar ejercicios repetidos ni perder referencias', () => {
  const a = createRoutineEntries({ nombre: 'Repetido' }, 1, 8, 10, [], 1);
  const b = createRoutineEntries({ nombre: 'Repetido', modo: 'unilateral' }, 1, 7, 5, [], 2);
  const c = createRoutineEntries({ nombre: 'C' }, 1, 6, 0, [], 3);
  const moved = moveRoutineGroup([...a, ...b, ...c], b[0].routineGroup, a[0].routineGroup, 'before');
  assert.deepEqual(moved, [...b, ...a, ...c]);
  assert.equal(moved[0], b[0]);
  assert.equal(moved[1], b[1]);
  assert.throws(() => moveRoutineGroup(moved, {}, a[0].routineGroup), /No se encontró/);
});
