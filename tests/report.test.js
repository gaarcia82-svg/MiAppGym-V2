/**
 * Pruebas automatizadas de report; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { getReportData } from '../src/domain/report.js';

test('builds weekly session counts, totals, and muscle frequencies', () => {
  const date = new Date(2026, 11, 21, 12);
  const report = getReportData({
    sesiones: [
      { fecha: '2026-12-21', disciplina: 'Hipertrofia', minutos: 45, volumen: 1200, musculos: { Empuje: 3 } },
      { fecha: '2026-12-20', disciplina: 'Estudio', minutos: 25, volumen: 0, musculos: { Core: 1 } },
      { fecha: '2026-12-10', disciplina: 'Hipertrofia', minutos: 60, volumen: 800, musculos: { Empuje: 2 } }
    ],
    pesos: [{ fecha: '2026-12-21', kg: '84' }]
  }, date);

  assert.equal(report.totalSessions, 3);
  assert.equal(report.totalMinutes, 130);
  assert.equal(report.hypertrophyVolume, 2000);
  assert.equal(report.days.at(-1).count, 1);
  assert.equal(report.days.at(-2).count, 1);
  assert.deepEqual(report.muscleCounts, [{ name: 'Empuje', count: 5 }, { name: 'Core', count: 1 }]);
  assert.equal(report.weights[0].kg, 84);
});

test('reports malformed session and weight collections explicitly', () => {
  assert.throws(() => getReportData({ sesiones: 'invalid' }), /sesiones/);
  assert.throws(() => getReportData({ pesos: [{ kg: 'invalid' }] }), /peso/);
});
