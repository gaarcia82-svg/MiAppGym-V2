/**
 * Pruebas automatizadas de la sección educativa modular de Apneas:
 * contenido estructurado, glosario, calculadora orientativa CO2/O2,
 * mini-test de 5 preguntas y persistencia en MiAppGym_Apnea_Educacion.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  APNEA_CO2_O2_COMPARISON,
  APNEA_EDU_STORAGE_KEY,
  APNEA_EDU_TABS,
  APNEA_GLOSSARY,
  APNEA_INTRO_PILLS,
  APNEA_MYTHS,
  APNEA_PROGRESSION_LEVELS,
  APNEA_QUIZ_QUESTIONS,
  APNEA_SAFETY_CHECKLIST,
  APNEA_SENSATIONS_MAP,
  buildEducationalPreviewTable,
  gradeApneaQuiz,
  loadApneaEducacionProgress,
  saveApneaEducacionProgress
} from '../src/modules/apnea/educacion/apneaEducacionData.js';

test('incluye todas las pestañas, niveles, sensaciones, mitos, glosario y 5 preguntas de test', () => {
  assert.equal(APNEA_EDU_TABS.length, 5);
  assert.ok(APNEA_INTRO_PILLS.length >= 3);
  assert.equal(APNEA_CO2_O2_COMPARISON.length, 2);
  assert.equal(APNEA_SENSATIONS_MAP.length, 4);
  assert.ok(APNEA_SENSATIONS_MAP.some((s) => s.nivel === 'alarma'));
  assert.equal(APNEA_PROGRESSION_LEVELS.length, 4);
  assert.ok(APNEA_MYTHS.length >= 3);
  assert.equal(APNEA_SAFETY_CHECKLIST.length, 5);
  assert.equal(APNEA_QUIZ_QUESTIONS.length, 5);

  const glossaryText = APNEA_GLOSSARY.map((g) => g.termino.toLowerCase()).join(' ');
  ['apnea estática', 'contracciones diafragmáticas', 'hipercapnia', 'hipoxia', 'hook breathing'].forEach((term) => {
    assert.ok(glossaryText.includes(term), `Falta el término "${term}" en el glosario`);
  });
});

test('calculadora orientativa genera tablas CO2 y O2 con aviso educativo', () => {
  const co2 = buildEducationalPreviewTable({ type: 'CO2', personalBestSeconds: 100, intensity: 45 });
  assert.equal(co2.type, 'CO2');
  assert.equal(co2.rounds.length, 6);
  assert.ok(co2.rounds[0].restSeconds > co2.rounds[5].restSeconds);
  assert.ok(co2.avisoEducativo.includes('orientativa'));

  const o2 = buildEducationalPreviewTable({ type: 'O2', personalBestSeconds: 100 });
  assert.equal(o2.type, 'O2');
  assert.equal(o2.rounds[0].restSeconds, o2.rounds[5].restSeconds);
  assert.ok(o2.rounds[5].holdSeconds > o2.rounds[0].holdSeconds);
});

test('mini-test de 5 preguntas exige responder todas y califica correctamente', () => {
  assert.throws(() => gradeApneaQuiz({ q1_avisador: 1 }), /5 preguntas/);

  const perfect = Object.fromEntries(APNEA_QUIZ_QUESTIONS.map((q) => [q.id, q.correcta]));
  const resOk = gradeApneaQuiz(perfect);
  assert.equal(resOk.score, 5);
  assert.equal(resOk.total, 5);
  assert.equal(resOk.passed, true);

  const wrong = Object.fromEntries(APNEA_QUIZ_QUESTIONS.map((q) => [q.id, (q.correcta + 1) % 3]));
  const resFail = gradeApneaQuiz(wrong);
  assert.equal(resFail.score, 0);
  assert.equal(resFail.passed, false);
});

test('guarda y recupera el progreso educativo bajo MiAppGym_Apnea_Educacion sin tocar otros almacenes', () => {
  const store = new Map([['MiAppGym_Pro_v5', '{"sesiones":[]}']]);
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); }
  };

  saveApneaEducacionProgress({
    leccionesLeidas: ['que_es_apnea'],
    checklistMarcado: ['regla_seco', 'regla_no_hiperventilar'],
    ultimoTest: { score: 5, total: 5, fecha: '2026-12-27' },
    tabActiva: 'seguridad'
  }, storage);

  assert.ok(store.has(APNEA_EDU_STORAGE_KEY));
  const loaded = loadApneaEducacionProgress(storage);
  assert.deepEqual(loaded.leccionesLeidas, ['que_es_apnea']);
  assert.equal(loaded.checklistMarcado.length, 2);
  assert.equal(loaded.ultimoTest.score, 5);
  assert.equal(loaded.tabActiva, 'seguridad');
  assert.equal(store.get('MiAppGym_Pro_v5'), '{"sesiones":[]}');
});
