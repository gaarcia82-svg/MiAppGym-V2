/**
 * Pruebas automatizadas de agenda; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { agendaRecordSnapshot, getAgendaViewData } from '../src/domain/agenda.js';
import { addAgendaNote, addAgendaReminder, copyAgendaTaskToPage, deleteAgendaNote, deleteAgendaPage, moveAgendaTask, saveAgendaPage, toggleAgendaReminder } from '../src/services/agendaRepository.js';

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

test('muestra citas anuales desde su inicio y respeta los años bisiestos', () => {
  const database = {
    agenda: [
      { fecha: '2024-02-29', tipo: 'cita', recurrencia: 'anual', texto: 'Revisión', fechasHechas: { '2028-02-29': true } },
      { fecha: '2028-03-01', tipo: 'cita', texto: 'Examen' },
      { fecha: '2028-02-29', texto: 'Antigua', hecho: false }
    ],
    agendaNotas: [{ fecha: '2028-02-29', texto: 'Nota personal' }]
  };
  const view = getAgendaViewData(database, new Date(2028, 1, 1), '2028-02-29');
  assert.deepEqual(view.annualAppointments.map(({ record }) => [record.fecha, record.texto, Boolean(record.hecho)]), [
    ['2028-02-29', 'Revisión', true], ['2028-03-01', 'Examen', false]
  ]);
  assert.equal(view.notes[0].record.texto, 'Nota personal');
  assert.equal(view.days.find((day) => day.iso === '2028-02-29').hasNote, true);
  assert.equal(view.reminders.find(({ record }) => record.texto === 'Antigua').record.tipo, undefined);
  assert.equal(getAgendaViewData(database, new Date(2025, 1, 1), '2025-02-28').annualAppointments.length, 0);
  assert.equal(getAgendaViewData(database, new Date(2020, 1, 1), '2020-02-29').annualAppointments.length, 0);
});

test('guarda tareas, citas recurrentes y notas sin alterar los registros anteriores', () => {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  const legacy = { fecha: '2026-03-10', texto: 'Antigua', hecho: false };
  let serialized = JSON.stringify({ agenda: [legacy], otraInformacion: 'conservar' });
  globalThis.window = {
    localStorage: { getItem: () => serialized, setItem: (_key, value) => { serialized = value; } },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try {
    addAgendaReminder({ date: '2026-03-10', category: 'Salud', text: 'Médico', type: 'cita', repeatAnnually: true });
    addAgendaReminder({ date: '2026-03-10', category: 'Estudio', text: 'Estudiar', type: 'tarea' });
    addAgendaNote('2026-03-10', '  Nota privada  ');
    toggleAgendaReminder(1, '2027-03-10');
    let data = JSON.parse(serialized);
    assert.equal(data.agenda[1].fechasHechas['2027-03-10'], true);
    assert.equal(data.agenda[1].hecho, false);
    assert.deepEqual(data.agenda[2], legacy);
    assert.equal(data.agendaNotas[0].texto, 'Nota privada');
    assert.equal(data.otraInformacion, 'conservar');
    assert.throws(() => toggleAgendaReminder(1, '2027-03-11'), /fecha/);
    assert.throws(() => addAgendaNote('2026-02-30', 'Nota'), /fecha/);
    assert.throws(() => addAgendaReminder({ date: '2026-03-10', category: 'Salud', text: 'Tarea', type: 'tarea', repeatAnnually: true }), /Solo las citas/);
    deleteAgendaNote(0);
    data = JSON.parse(serialized);
    assert.deepEqual(data.agendaNotas, []);
    assert.deepEqual(data.agenda[2], legacy);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
});

test('mueve tareas y copia a hojas sin perder el original ni sobrescribir cambios', () => {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  const task = { id: 1, fecha: '2026-03-10', texto: 'Estudiar', tipo: 'tarea', hecho: true };
  let serialized = JSON.stringify({ agenda: [task], agendaNotas: [{ fecha: '2026-03-10', texto: 'Anterior' }], otro: 'conservar' });
  globalThis.window = {
    localStorage: { getItem: () => serialized, setItem: (_key, value) => { serialized = value; } },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try {
    const page = saveAgendaPage({ title: 'Ideas', text: 'Primera línea' });
    const taskSnapshot = agendaRecordSnapshot(task);
    copyAgendaTaskToPage(0, page.id, taskSnapshot);
    let data = JSON.parse(serialized);
    assert.deepEqual(data.agenda[0], task);
    assert.equal(data.agendaCuaderno[0].texto, 'Primera línea\n- 2026-03-10: Estudiar');
    assert.throws(() => saveAgendaPage({ id: page.id, title: 'Ideas', text: 'Borrador', snapshot: agendaRecordSnapshot(page) }), /cambió/);
    assert.throws(() => moveAgendaTask(0, '2026-02-30', taskSnapshot), /fecha/);
    moveAgendaTask(0, '2026-03-11', taskSnapshot);
    data = JSON.parse(serialized);
    assert.deepEqual(data.agenda[0], { ...task, fecha: '2026-03-11' });
    assert.throws(() => moveAgendaTask(0, '2026-03-12', taskSnapshot), /cambió/);
    const currentPage = data.agendaCuaderno[0];
    const updated = saveAgendaPage({ id: page.id, title: 'Ideas editadas', text: currentPage.texto, snapshot: agendaRecordSnapshot(currentPage) });
    deleteAgendaPage(updated.id, agendaRecordSnapshot(updated));
    data = JSON.parse(serialized);
    assert.deepEqual(data.agendaCuaderno, []);
    assert.equal(data.agendaNotas[0].texto, 'Anterior');
    assert.equal(data.otro, 'conservar');
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
});
