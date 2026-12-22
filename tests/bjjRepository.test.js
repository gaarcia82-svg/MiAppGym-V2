/**
 * Pruebas automatizadas de bjj (repositorio); comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  deleteBjjClass,
  deleteBjjExtraLesson,
  logBjjPractice,
  saveBjjClass,
  saveBjjExtraLesson,
  saveBjjLessonProgress,
  saveBjjReel,
  saveBjjTechnique
} from '../src/services/bjjRepository.js';
import { getBjjExtraLessonKey, getBjjProgressSummary } from '../src/domain/bjj.js';

/** Ejecuta una operación del repositorio con localStorage aislado. */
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

test('guarda el progreso de cursos con las claves heredadas y conserva datos ajenos', () => {
  withMockStorage({
    otroBloque: { conservar: true },
    bjjData: { progreso: {}, zfight: [], reels: [], diario: [], campoHeredado: 'valor' }
  }, (readDatabase) => {
    saveBjjLessonProgress('bjj_c1_0_0', { done: true, notas: 'Repasar base' });
    const saved = readDatabase();
    assert.deepEqual(saved.bjjData.progreso.bjj_c1_0_0, { done: true, notas: 'Repasar base' });
    assert.equal(saved.bjjData.campoHeredado, 'valor');
    assert.deepEqual(saved.otroBloque, { conservar: true });
    const summary = getBjjProgressSummary(saved);
    assert.equal(summary.completed, 1);
    assert.equal(summary.percentage, 0.2);
  });
});

test('guarda lecciones propias, cuenta su progreso y elimina solo su registro', () => {
  withMockStorage({
    bjjData: { progreso: {}, clasesExtra: [], zfight: [], reels: [], diario: [], legado: true }
  }, (readDatabase) => {
    const lesson = saveBjjExtraLesson('bjj_c1', 'Entrada a media guardia');
    const key = getBjjExtraLessonKey(lesson.id);
    saveBjjLessonProgress(key, { done: true, notas: 'Controlar el agarre' });
    const saved = readDatabase();
    assert.equal(saved.bjjData.clasesExtra[0].titulo, 'Entrada a media guardia');
    assert.deepEqual(saved.bjjData.progreso[key], { done: true, notas: 'Controlar el agarre' });
    assert.equal(getBjjProgressSummary(saved).total, 460);
    assert.equal(getBjjProgressSummary(saved).completed, 1);
    assert.equal(saved.bjjData.legado, true);

    deleteBjjExtraLesson(lesson.id);
    const afterDelete = readDatabase();
    assert.equal(afterDelete.bjjData.clasesExtra.length, 0);
    assert.equal(key in afterDelete.bjjData.progreso, false);
    assert.equal(getBjjProgressSummary(afterDelete).total, 459);
  });
});

test('guarda técnicas, clips y clases; las clases también se suman al historial general', () => {
  withMockStorage({
    sesiones: [{ id: 'anterior' }],
    bjjData: { progreso: {}, zfight: [], reels: [], diario: [], extra: 'conservar' }
  }, (readDatabase) => {
    const technique = saveBjjTechnique({
      titulo: 'Salida de media guardia',
      posicion: 'Media Guardia',
      fecha: '2026-12-21',
      video: 'https://example.com/tecnica',
      notas: 'Mantener postura'
    });
    const reel = saveBjjReel({
      titulo: 'Detalle del agarre',
      tag: 'guardia',
      url: 'https://example.com/clip',
      notas: ''
    });
    const classEntry = saveBjjClass({
      fecha: '2026-12-21',
      tipo: 'No-Gi',
      minutos: 90,
      posicion: 'Media Guardia',
      vinculo: 'Clase de hoy',
      notas: 'Técnica suave'
    });
    logBjjPractice({ nombre: 'Drill de guardia', fuente: 'Curso BJJ' });

    const saved = readDatabase();
    assert.equal(saved.bjjData.zfight[0].id, technique.id);
    assert.equal(saved.bjjData.reels[0].id, reel.id);
    assert.equal(saved.bjjData.diario[0].id, classEntry.id);
    assert.equal(saved.sesiones.length, 3);
    assert.equal(saved.sesiones[0].disciplina, 'BJJ');
    assert.equal(saved.bjjData.extra, 'conservar');
    deleteBjjClass(classEntry.id);
    assert.equal(readDatabase().bjjData.diario.length, 0);
    assert.equal(readDatabase().sesiones.length, 3);
  });
});

test('rechaza enlaces inseguros, fechas imposibles y claves de lección desconocidas', () => {
  withMockStorage({}, (readDatabase) => {
    assert.throws(() => saveBjjLessonProgress('no-existe', { done: true }), /no existe/);
    assert.throws(() => saveBjjExtraLesson('curso-desconocido', 'Lección'), /no existe/);
    assert.throws(() => saveBjjTechnique({
      titulo: 'Técnica',
      posicion: 'Monta',
      fecha: '2026-02-30',
      video: 'javascript:alert(1)'
    }), /no existe/);
    assert.throws(() => saveBjjReel({
      titulo: 'Clip',
      url: 'javascript:alert(1)'
    }), /http:\/\/ o https:\/\//);
    assert.deepEqual(readDatabase(), {});
  });
});
