/**
 * Pruebas automatizadas de dashboard; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { formatVolume, getDashboardStats } from '../src/domain/dashboard.js';

test('resume solo las sesiones de hoy y calcula categorías por separado', () => {
  const today = new Date(2026, 11, 21, 12);
  const database = {
    sesiones: [
      { fecha: '2026-12-21', disciplina: 'Hipertrofia', minutos: 45, volumen: 1200 },
      { fecha: '2026-12-21', disciplina: 'Estudio', minutos: 25, volumen: 0 },
      { fecha: '2026-12-20', disciplina: 'Hipertrofia', minutos: 60, volumen: 2000 }
    ]
  };

  assert.deepEqual(getDashboardStats(database, today), {
    activityCount: 2,
    minutes: 70,
    hypertrophyVolume: 1200,
    studyMinutes: 25,
    hasNoDatabase: false,
    hasInvalidSessions: false
  });
});

test('indica ausencia de base sin crear ni mutar datos', () => {
  assert.deepEqual(getDashboardStats(null, new Date(2026, 11, 21)), {
    activityCount: 0,
    minutes: 0,
    hypertrophyVolume: 0,
    studyMinutes: 0,
    hasNoDatabase: true,
    hasInvalidSessions: false
  });
});

test('detecta un campo de sesiones con formato incorrecto', () => {
  const result = getDashboardStats({ sesiones: 'no-es-un-array' }, new Date(2026, 11, 21));

  assert.equal(result.hasInvalidSessions, true);
  assert.equal(result.activityCount, 0);
});

test('formatea el volumen como en el resumen actual', () => {
  assert.equal(formatVolume(1000), '1000');
  assert.equal(formatVolume(1250), '1.3K');
});
