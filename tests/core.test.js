/**
 * Pruebas automatizadas de core; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CORE_QUIZ,
  evaluateCoreAssessment,
  filterCoreExercises,
  gradeCoreQuiz,
  readCoreLibraryData
} from '../src/domain/core.js';

test('clasifica las respuestas del autotest Core con niveles orientativos', () => {
  assert.equal(evaluateCoreAssessment({
    plankSeconds: 20,
    lateralSeconds: 10,
    control: 'bajo',
    birdDog: 'inestable'
  }).level, '1 - Aprendiz');
  assert.equal(evaluateCoreAssessment({
    plankSeconds: 40,
    lateralSeconds: 30,
    control: 'medio',
    birdDog: 'firme'
  }).level, '2 - Intermedio');
  assert.equal(evaluateCoreAssessment({
    plankSeconds: 60,
    lateralSeconds: 40,
    control: 'alto',
    birdDog: 'firme'
  }).level, '3 - Maestro');
});

test('rechaza tiempos u opciones inválidas en el autotest', () => {
  assert.throws(() => evaluateCoreAssessment({
    plankSeconds: -1,
    lateralSeconds: 10,
    control: 'bajo',
    birdDog: 'firme'
  }));
  assert.throws(() => evaluateCoreAssessment({
    plankSeconds: 10,
    lateralSeconds: 10,
    control: 'desconocido',
    birdDog: 'firme'
  }));
});

test('califica respuestas omitidas y completas del cuestionario', () => {
  const allCorrect = CORE_QUIZ.map((question) => question.answer);
  assert.equal(gradeCoreQuiz(allCorrect).score, CORE_QUIZ.length);
  assert.equal(gradeCoreQuiz([null, ...allCorrect.slice(1)]).score, CORE_QUIZ.length - 1);
  assert.throws(() => gradeCoreQuiz([99, ...allCorrect.slice(1)]));
});

test('carga los ejercicios base y combina filtros de texto y zona', () => {
  const exercises = readCoreLibraryData({});
  assert.equal(exercises.length, 24);
  assert.equal(filterCoreExercises(exercises, { query: 'dead bug' }).length, 1);
  assert.ok(filterCoreExercises(exercises, { zone: 'Oblicuos' }).length > 0);
});

test('incluye ejercicios propios, mantiene sus fotos y rechaza duplicados o esquemas inseguros', () => {
  const customExercise = {
    id: 'core-custom-test',
    nombre: 'Plancha propia',
    zona: 'Core Global',
    funcion: 'Estabilidad',
    nivel: '1 - Aprendiz',
    equipo: 'Sin material',
    modo: 'tiempo',
    comoHacerlo: 'Mantén una postura cómoda.'
  };
  const exercises = readCoreLibraryData({
    coreData: {
      ejerciciosCustom: [customExercise],
      fotos: { 'core-custom-test': { img1: 'data:image/png;base64,abc' } }
    }
  });
  assert.equal(exercises.length, 25);
  assert.equal(exercises.find((exercise) => exercise.id === customExercise.id).img1, 'data:image/png;base64,abc');
  assert.throws(() => readCoreLibraryData({
    coreData: { ejerciciosCustom: [{ ...customExercise, id: 'core-deadbug' }] }
  }));
  assert.throws(() => readCoreLibraryData({
    coreData: { fotos: { 'core-deadbug': { img1: 'javascript:alert(1)' } } }
  }));
});
