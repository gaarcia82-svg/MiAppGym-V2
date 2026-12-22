/**
 * Pruebas automatizadas de training (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_EXERCISES } from '../src/data/trainingDefaults.js';
import { loadTrainingData } from '../src/services/trainingRepository.js';

test('uses the legacy defaults in memory without modifying an empty database', () => {
  const database = {};
  const data = loadTrainingData(database);

  assert.equal(data.groups.length, 6);
  assert.equal(data.exercises.length, DEFAULT_EXERCISES.length);
  assert.equal(data.routines[0].id, 'rut-gemini-a');
  assert.deepEqual(database, {});
});

test('preserves custom exercises and adds only missing legacy isometric defaults', () => {
  const customExercise = { id: 'my-exercise', nombre: 'Mi ejercicio' };
  const database = {
    catalogoEjercicios: [customExercise],
    gruposMusculares: ['Personalizado'],
    rutinas: [{ id: 'my-routine', nombre: 'Mi rutina', ejercicios: [] }]
  };
  const data = loadTrainingData(database);
  const isometricDefaults = DEFAULT_EXERCISES.filter((exercise) => exercise.id.startsWith('ej-iso-'));

  assert.equal(data.exercises[0].id, 'my-exercise');
  assert.equal(
    data.exercises.filter((exercise) => exercise.id.startsWith('ej-iso-')).length,
    isometricDefaults.length
  );
  assert.equal(database.catalogoEjercicios.length, 1);
  assert.deepEqual(data.groups, ['Personalizado']);
  assert.equal(data.routines[0].id, 'my-routine');
});

test('rejects malformed collections instead of silently replacing them', () => {
  assert.throws(
    () => loadTrainingData({ catalogoEjercicios: { invalid: true } }),
    /catalogoEjercicios/
  );
});
