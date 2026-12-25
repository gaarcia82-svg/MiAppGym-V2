/**
 * Pruebas automatizadas del módulo Retos (88 retos completos, diccionario de ejercicios,
 * adaptador "Adaptar hoy", expansión de formatos y récords PB).
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  RETOS_CATALOG,
  RETOS_EXERCISES,
  RETOS_TARGET_TOTAL,
  adaptRetoForFilters,
  buildRetoSteps,
  computeRetoRecords,
  createRetoGeneralSession,
  getCatalogStats,
  isNewPersonalBest
} from '../src/modules/retos/retosData.js';
import {
  getRetoExercise,
  isBilateralRetoExercise,
  resolveRetoExerciseImage
} from '../src/modules/retos/retosExercises.js';
import { createRetosPlayer } from '../src/modules/retos/retosPlayer.js';

test('el catálogo contiene exactamente 88 retos (76 peso corporal + 12 carrera) sin IDs ni nombres duplicados', () => {
  const stats = getCatalogStats();
  assert.equal(stats.total, 88);
  assert.equal(stats.total, RETOS_TARGET_TOTAL);
  assert.equal(stats.bodyweight, 76);
  assert.equal(stats.running, 12);

  const ids = new Set();
  const names = new Set();
  RETOS_CATALOG.forEach((reto, idx) => {
    assert.equal(reto.numero, idx + 1, `Numeración desalineada en ${reto.id}`);
    assert.ok(!ids.has(reto.id), `ID duplicado: ${reto.id}`);
    assert.ok(!names.has(reto.nombre.toLowerCase()), `Nombre duplicado: ${reto.nombre}`);
    ids.add(reto.id);
    names.add(reto.nombre.toLowerCase());
  });
});

test('todos los ejercicios usados en los 88 retos existen en retosExercises.js con técnica y etiquetas válidas', () => {
  const collectStepIds = (reto) => {
    const out = reto.ejercicios.map((e) => e.exerciseId);
    if (Array.isArray(reto.secuenciaRondas)) {
      reto.secuenciaRondas.forEach((round) => round.forEach((e) => out.push(e.exerciseId)));
    }
    if (Array.isArray(reto.emomBloques)) {
      reto.emomBloques.forEach((blk) => blk.ejercicios.forEach((e) => out.push(e.exerciseId)));
    }
    return out;
  };

  for (const reto of RETOS_CATALOG) {
    const ids = collectStepIds(reto);
    assert.ok(ids.length > 0, `${reto.id} sin ejercicios`);
    for (const exId of ids) {
      const ex = getRetoExercise(exId);
      assert.ok(ex, `Ejercicio desconocido "${exId}" en ${reto.id}`);
      assert.ok(ex.nombre && ex.tecnica && ex.grupoMuscular, `Metadatos incompletos en ${exId}`);
      assert.ok(Array.isArray(ex.etiquetas) && ex.etiquetas.length > 0, `Sin etiquetas en ${exId}`);
    }
  }

  // Verifica ejercicios bilaterales
  assert.equal(isBilateralRetoExercise(RETOS_EXERCISES.plancha_lateral), true);
  assert.equal(isBilateralRetoExercise(RETOS_EXERCISES.zancada_lateral), true);
  assert.equal(isBilateralRetoExercise(RETOS_EXERCISES.puente_una_pierna), true);
});

test('reutiliza automáticamente fotos del catálogo de la app y reserva la ruta de burpees.webp', () => {
  assert.equal(resolveRetoExerciseImage('burpees', {}), './src/modules/retos/img/burpees.webp');

  const dbWithPhoto = {
    catalogoEjercicios: [
      { id: 'ej-hiit-1', nombre: 'Burpees', img1: 'https://example.com/mi-burpee.gif', img2: '' },
      { id: 'ej-iso-deadbug', nombre: 'Dead Bug isométrico', img1: 'https://example.com/deadbug.webp', img2: '' }
    ]
  };
  assert.equal(resolveRetoExerciseImage('burpees', dbWithPhoto), 'https://example.com/mi-burpee.gif');
  assert.equal(resolveRetoExerciseImage('dead_bug', dbWithPhoto), 'https://example.com/deadbug.webp');
});

test('Adaptar hoy filtra carrera en espacio pequeño y sustituye saltos o apoyos automáticamente', () => {
  const runningReto = RETOS_CATALOG.find((r) => r.id === 'reto-11-kilometro-vivo');
  assert.equal(adaptRetoForFilters(runningReto, ['espacio_pequeno']).compatible, false);

  const tormenta = RETOS_CATALOG.find((r) => r.id === 'reto-07-tormenta');
  const quiet = adaptRetoForFilters(tormenta, ['sin_saltos']);
  assert.equal(quiet.compatible, true);
  assert.ok(quiet.substitutionsCount >= 2);
  assert.ok(quiet.reto.ejercicios.every((step) => !getRetoExercise(step.exerciseId).etiquetas.includes('con_saltos')));

  const roble = RETOS_CATALOG.find((r) => r.id === 'reto-03-roble');
  const noChair = adaptRetoForFilters(roble, ['sin_apoyo']);
  assert.equal(noChair.compatible, true);
  assert.equal(noChair.reto.ejercicios.some((step) => step.exerciseId === 'fondos_silla'), false);
});

test('expande escaleras, pirámides, EMOM, secuencias personalizadas y calcula récords PB correctamente', () => {
  const centella = RETOS_CATALOG.find((r) => r.id === 'reto-02-centella');
  const centellaSteps = buildRetoSteps(centella);
  assert.equal(centellaSteps.length, 9); // 3 escalones x 3 ejercicios
  assert.equal(centellaSteps[0].cantidad, 30);
  assert.equal(centellaSteps[3].cantidad, 20);
  assert.equal(centellaSteps[6].cantidad, 10);

  const boveda = RETOS_CATALOG.find((r) => r.id === 'reto-30-boveda');
  const bovedaSteps = buildRetoSteps(boveda);
  assert.equal(bovedaSteps.length, 15);
  assert.equal(bovedaSteps[14].cantidad, 2); // última ronda walkout = 2

  const colmena = RETOS_CATALOG.find((r) => r.id === 'reto-19-colmena');
  const colmenaSteps = buildRetoSteps(colmena);
  assert.equal(colmenaSteps.length, 24); // 12 minutos x 2 ejercicios por minuto

  // Récords PB (Por tiempo: menor tiempo gana; AMRAP: más rondas gana)
  const history = [
    { retoId: 'reto-01-bruma', retoNombre: 'Bruma', formato: 'for_time', duracionSeg: 520, rondasCompletadas: 3, timestamp: 1000 },
    { retoId: 'reto-01-bruma', retoNombre: 'Bruma', formato: 'for_time', duracionSeg: 495, rondasCompletadas: 3, timestamp: 2000 },
    { retoId: 'reto-08-horizonte', retoNombre: 'Horizonte', formato: 'amrap', duracionSeg: 720, rondasCompletadas: 5, timestamp: 1500 }
  ];
  assert.equal(isNewPersonalBest({ retoId: 'reto-01-bruma', formato: 'for_time', duracionSeg: 480 }, history), true);
  assert.equal(isNewPersonalBest({ retoId: 'reto-01-bruma', formato: 'for_time', duracionSeg: 510 }, history), false);
  assert.equal(isNewPersonalBest({ retoId: 'reto-08-horizonte', formato: 'amrap', rondasCompletadas: 6, repsTotales: 0 }, history), true);

  const records = computeRetoRecords(history);
  assert.equal(records['reto-01-bruma'].pbLabel, '08:15');
  assert.equal(records['reto-01-bruma'].count, 2);
  assert.equal(records['reto-01-bruma'].deltaText, '00:25 más rápido');

  const generalSession = createRetoGeneralSession(history[1], new Date(2026, 11, 25, 22, 0));
  assert.equal(generalSession.disciplina, 'Retos');
  assert.equal(generalSession.segundos, 495);
});

test('prioriza fotos propias subidas en Retos sobre el catálogo y la ruta base', () => {
  const custom = { sentadillas: 'data:image/jpeg;base64,Rk9UT19SRVRPUw==' };
  assert.equal(resolveRetoExerciseImage('sentadillas', {}, custom), 'data:image/jpeg;base64,Rk9UT19SRVRPUw==');
  assert.equal(
    resolveRetoExerciseImage('sentadillas', { retosData: { exercisePhotos: custom } }),
    'data:image/jpeg;base64,Rk9UT19SRVRPUw=='
  );
});

test('retosPlayer renderiza sin fallar cuando element.dataset es solo lectura (como en navegadores reales)', () => {
  const originalDocument = globalThis.document;
  const originalElement = globalThis.Element;

  class StrictDomElement {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.className = '';
      this.textContent = '';
      this.hidden = false;
      this.type = '';
      this.title = '';
      this.src = '';
      this.alt = '';
      this.children = [];
      this.parentNode = null;
      this.style = {};
      this._dataset = {};
      this.listeners = new Map();
    }
    get dataset() {
      return this._dataset;
    }
    // Sin setter: exactamente como HTMLElement.prototype.dataset en Chrome/Safari/Firefox
    append(...nodes) {
      nodes.forEach((n) => {
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.push(n);
        }
      });
    }
    replaceChildren(...nodes) {
      this.children = [];
      this.append(...nodes);
    }
    remove() {
      if (this.parentNode) {
        this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
      }
    }
    setAttribute() {}
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener() {}
    querySelector() { return null; }
  }

  globalThis.Element = StrictDomElement;
  globalThis.document = {
    hidden: false,
    createElement: (tag) => new StrictDomElement(tag),
    addEventListener() {},
    removeEventListener() {}
  };

  try {
    const root = new StrictDomElement('section');
    const player = createRetosPlayer({
      root,
      runAction: (fn) => fn(),
      getDatabase: () => ({}),
      getHistory: () => [],
      onSaveAttempt: () => {}
    });

    // Prueba reto Por tiempo con ejercicio por segundos (Roble) y reto AMRAP (Horizonte)
    const roble = RETOS_CATALOG.find((r) => r.id === 'reto-03-roble');
    player.start(roble);
    assert.equal(player.isRunning(), true);
    assert.ok(root.children[0].children.length > 0, 'El reproductor no debe quedar en blanco');

    const horizonte = RETOS_CATALOG.find((r) => r.id === 'reto-08-horizonte');
    player.start(horizonte);
    assert.equal(player.isRunning(), true);
    assert.ok(root.children[0].children.length > 0, 'El reproductor AMRAP no debe quedar en blanco');

    player.destroy();
  } finally {
    if (originalDocument === undefined) delete globalThis.document; else globalThis.document = originalDocument;
    if (originalElement === undefined) delete globalThis.Element; else globalThis.Element = originalElement;
  }
});
