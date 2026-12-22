/**
 * Pruebas automatizadas de intimate; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { getIntimateView, getPhaseForDate, readIntimateData } from '../src/domain/intimate.js';
import {
  addIntimateRecord,
  saveIntimateCycle,
  saveIntimateNote,
  toggleIntimateDayRecord
} from '../src/services/intimateRepository.js';

/** Ejecuta una operación del repositorio con localStorage simulado y restaura el entorno global. */
function withMockStorage(initialDatabase, callback) {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  let serialized = JSON.stringify(initialDatabase);
  globalThis.window = {
    localStorage: {
      getItem: () => serialized,
      setItem: (_key, value) => { serialized = value; }
    },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};

  try {
    callback(() => JSON.parse(serialized));
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = originalCustomEvent;
  }
}

test('learns cycle length and combines cycle phases with private period statistics', () => {
  const database = {
    intimoData: {
      inicioRegla: '2027-01-01',
      duracionCiclo: 28,
      diasRegla: 5,
      notasDias: { '2027-01-15': 'Más energía' }
    },
    intimidadData: {
      registros: [
        { id: 'r1', fecha: '2027-01-01', tipo: 'regla' },
        { id: 'r2', fecha: '2027-01-02', tipo: 'regla' },
        { id: 'r3', fecha: '2027-01-30', tipo: 'regla' },
        { id: 'e1', fecha: '2027-01-03', tipo: 'encuentro', comoFue: 'Bien' },
        { id: 'e2', fecha: '2027-01-03', tipo: 'encuentro', comoFue: 'Muy bien' },
        { id: 'x1', fecha: '2027-01-05', tipo: 'rechazo', motivo: 'Cansancio' }
      ]
    }
  };
  const view = getIntimateView(
    database,
    new Date(2027, 0, 1),
    '2027-01-15',
    'mes',
    {},
    new Date(2027, 0, 15)
  );
  const state = readIntimateData(database, new Date(2027, 0, 15));

  assert.equal(view.cycleLength, 29);
  assert.equal(view.selectedPhase.key, 'ovulacion');
  assert.equal(view.selectedNote, 'Más energía');
  assert.equal(view.stats.encounterDays, 1);
  assert.equal(view.stats.encounterCount, 2);
  assert.equal(view.stats.rejectionCount, 1);
  assert.equal(view.stats.ruleCount, 3);
  assert.equal(state.ruleStarts.length, 2);
  assert.equal(view.days.find((day) => day.date === '2027-01-03').hasEncounter, true);
});

test('does not invent cycle phases before a rule start or cycle anchor exists', () => {
  const state = readIntimateData({}, new Date(2027, 0, 1));
  const phase = getPhaseForDate(state, '2027-01-01');

  assert.equal(phase.key, 'sinDato');
  assert.equal(state.cycleSummary.learned, false);
});

test('preserves both legacy data blocks when writing private records and cycle notes', () => {
  const initial = {
    campoAjeno: 'conservar',
    intimoData: { inicioRegla: '2027-01-01', duracionCiclo: 28, diasRegla: 5, notasDias: {}, extra: 'ciclo' },
    intimidadData: { registros: [], extra: 'privado' }
  };

  withMockStorage(initial, (readDatabase) => {
    const entry = addIntimateRecord({
      date: '2027-01-03',
      type: 'encuentro',
      quality: 'Bien',
      reason: '',
      note: 'Nota privada'
    });
    saveIntimateNote({ date: '2027-01-03', note: 'Energía estable' });
    saveIntimateCycle({ startDate: '2027-01-01', cycleLength: 30, periodLength: 5 });
    toggleIntimateDayRecord({ date: '2027-01-04', type: 'regla' });
    const saved = readDatabase();

    assert.equal(saved.campoAjeno, 'conservar');
    assert.equal(saved.intimoData.extra, 'ciclo');
    assert.equal(saved.intimoData.notasDias['2027-01-03'], 'Energía estable');
    assert.equal(saved.intimoData.duracionCiclo, 30);
    assert.equal(saved.intimidadData.extra, 'privado');
    assert.ok(saved.intimidadData.registros.some((record) => record.id === entry.id));
    assert.ok(saved.intimidadData.registros.some((record) => record.tipo === 'regla' && record.fecha === '2027-01-04'));
  });
});
