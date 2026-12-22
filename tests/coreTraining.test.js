/**
 * Pruebas automatizadas de core (entrenamiento); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { CORE_ROUTINE_FOCI, createCoreWorkoutSession, generateCoreRoutine, readCoreRoutines } from '../src/domain/coreTraining.js';

test('carga las siete rutinas base y comprueba sus referencias al catálogo', () => {
  const routines = readCoreRoutines({});
  assert.equal(routines.length, 7);
  assert.ok(routines.every((routine) => routine.ejercicios.length > 0));
});

test('genera rutinas sin material para los enfoques y niveles válidos', () => {
  const globalRoutine = generateCoreRoutine({}, 'Core Global', 'Todos', () => 0);
  const obliqueRoutine = generateCoreRoutine({}, 'Oblicuos', '2 - Intermedio', () => 0);
  assert.ok(CORE_ROUTINE_FOCI.includes(globalRoutine.enfoque));
  assert.equal(globalRoutine.ejercicios.length, 5);
  assert.equal(globalRoutine.nivel, 'Mixto');
  assert.equal(obliqueRoutine.ejercicios.length, 4);
  assert.throws(() => generateCoreRoutine({}, 'Desconocido', 'Todos'), /enfoque/);
});

test('rechaza rutinas con referencias o ajustes fuera de límites', () => {
  assert.throws(() => readCoreRoutines({
    coreData: {
      rutinasCustom: [{
        id: 'cr-custom-mal',
        nombre: 'Rutina rota',
        enfoque: 'Core Global',
        nivel: 'Personalizada',
        desc: '',
        trabajoSeg: 30,
        descansoSeg: 15,
        rondas: 3,
        ejercicios: ['ejercicio-inexistente']
      }]
    }
  }), /ejercicio inexistente/);
});

test('crea sesiones locales compatibles con Agenda e Informe', () => {
  const session = createCoreWorkoutSession({
    routine: {
      nombre: 'Circuito corto',
      enfoque: 'Transverso',
      rondas: 2,
      trabajoSeg: 30,
      descansoSeg: 15
    },
    elapsedSeconds: 75,
    notes: 'Buena técnica'
  }, 'core-session-test', new Date(2026, 11, 21, 17, 5));

  assert.equal(session.disciplina, 'Core / Abdominales');
  assert.equal(session.subtipo, 'Transverso · 2 rondas');
  assert.equal(session.minutos, 1);
  assert.equal(session.segundos, 75);
  assert.equal(session.notas, 'Ritmo 30s/15s · Buena técnica');
  assert.throws(() => createCoreWorkoutSession({
    routine: { nombre: 'Circuito corto', enfoque: 'Transverso', rondas: 2, trabajoSeg: 30, descansoSeg: 15 },
    elapsedSeconds: 0
  }, 'core-session-bad'), /al menos un segundo/);
});
