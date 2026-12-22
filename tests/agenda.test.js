/**
 * Pruebas automatizadas de agenda; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { getAgendaViewData } from '../src/domain/agenda.js';

test('builds a Monday-first calendar and marks dates with tasks, sessions or diary entries', () => {
  const view = getAgendaViewData({
    agenda: [{ fecha: '2026-02-02', texto: 'Cita', hecho: false }],
    sesiones: [{ fecha: '2026-02-03', nombre: 'Rutina' }],
    diario: [{ fecha: '2026-02-02', buenas: 'Día tranquilo' }]
  }, new Date(2026, 1, 1), '2026-02-02', new Date(2026, 1, 2));
  const monday = view.days.find((day) => day.iso === '2026-02-02');
  const tuesday = view.days.find((day) => day.iso === '2026-02-03');

  assert.equal(view.days[0].empty, true);
  assert.equal(monday.hasAgenda, true);
  assert.equal(monday.hasDiary, true);
  assert.equal(monday.isSelected, true);
  assert.equal(tuesday.hasSessions, true);
  assert.equal(view.reminders.length, 1);
  assert.equal(view.diaryEntries.length, 1);
});

test('rejects invalid selected dates and malformed local collections', () => {
  assert.throws(
    () => getAgendaViewData({}, new Date(2026, 0, 1), '2026-02-30'),
    /fecha/
  );
  assert.throws(
    () => getAgendaViewData({ agenda: 'invalid' }, new Date(2026, 0, 1), '2026-01-01'),
    /agenda/
  );
  assert.throws(
    () => getAgendaViewData({ diario: 'invalid' }, new Date(2026, 0, 1), '2026-01-01'),
    /diario/
  );
});
