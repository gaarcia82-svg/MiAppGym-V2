import assert from 'node:assert/strict';
import test from 'node:test';
import { getHomeDaySummary } from '../src/domain/homeDay.js';

test('resume la semana local, racha, tareas pendientes y diario nocturno sin inventar turnos', () => {
  const now = new Date(2026, 11, 22, 21);
  const summary = getHomeDaySummary({
    sesiones: [
      { fecha: '2026-12-22', disciplina: 'Hipertrofia', rutinaId: 'r1' },
      { fecha: '2026-12-21', disciplina: 'Estudio' },
      { fecha: '2026-12-21', disciplina: 'Estudio' },
      { fecha: '2026-12-20', disciplina: 'BJJ' },
      { fecha: '2026-12-23', disciplina: 'BJJ' }
    ],
    agenda: [{ fecha: '2026-12-22', hecho: false }, { fecha: '2026-12-22', hecho: true }],
    diario: []
  }, now);
  assert.equal(summary.activeDays, 2);
  assert.equal(summary.streak, 3);
  assert.equal(summary.pending, 1);
  assert.equal(summary.showDiaryReminder, true);
  assert.equal(summary.shift, null);
  assert.equal(summary.lastRoutineId, 'r1');
});

test('mantiene la racha de ayer y muestra solo turnos configurados', () => {
  const summary = getHomeDaySummary({
    sesiones: [{ fecha: '2026-12-21' }],
    diario: [{ fecha: '2026-12-22' }],
    turnosData: { overrides: { '2026-12-22': 'T' } }
  }, new Date(2026, 11, 22, 21));
  assert.equal(summary.streak, 1);
  assert.equal(summary.showDiaryReminder, false);
  assert.equal(summary.shift.nombre, 'Tarde');
});

test('informa de datos de agenda inválidos en lugar de reemplazarlos', () => {
  assert.throws(() => getHomeDaySummary({ agenda: 'inválida' }), /agenda/);
});
