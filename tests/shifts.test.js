/**
 * Pruebas automatizadas de shifts; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getShiftForDate,
  getShiftMonthView,
  getShiftYearView,
  readShiftData
} from '../src/domain/shifts.js';

test('calculates the default work cycle and overlays multiple date annotations', () => {
  const data = readShiftData({
    turnosData: {
      anotaciones: {
        '2026-12-10': [
          { id: 'a1', category: 'asuntos', note: 'Trámite' },
          { id: 'a2', category: 'malestar', note: '' }
        ]
      }
    }
  });
  const workday = getShiftForDate(data, '2026-12-10');
  const restDay = getShiftForDate(data, '2026-12-16');

  assert.equal(workday.codigo, 'M');
  assert.equal(workday.esLaborable, true);
  assert.equal(workday.annotations.length, 2);
  assert.equal(restDay.codigo, 'L');
  assert.equal(restDay.esLaborable, false);
});

test('manual overrides do not remove annotations and month/year views include all dates', () => {
  const data = readShiftData({
    turnosData: {
      overrides: { '2026-12-10': 'T' },
      anotaciones: { '2026-12-10': [{ id: 'a1', category: 'vacaciones', note: '' }] }
    }
  });
  const shift = getShiftForDate(data, '2026-12-10');
  const month = getShiftMonthView(data, 2026, 11, '2026-12-10', new Date(2026, 11, 10));
  const year = getShiftYearView(data, 2026, new Date(2026, 11, 10));

  assert.equal(shift.codigo, 'T');
  assert.equal(shift.manual, true);
  assert.equal(shift.annotations[0].category, 'vacaciones');
  assert.equal(month.days.find((day) => day.date === '2026-12-10').shift.codigo, 'T');
  assert.equal(year.length, 12);
});

test('rejects malformed annotation collections and invalid dates', () => {
  assert.throws(
    () => readShiftData({ turnosData: { anotaciones: { '2026-02-30': [] } } }),
    /fecha/
  );
  assert.throws(
    () => readShiftData({ turnosData: { anotaciones: { '2026-02-01': [{ id: 'x', category: 'unknown', note: '' }] } } }),
    /anotaciones/
  );
});
