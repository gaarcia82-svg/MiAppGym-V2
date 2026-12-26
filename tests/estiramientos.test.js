/**
 * Pruebas automatizadas del módulo Estiramientos (68 ejercicios, 8 rutinas, 8 deportes,
 * bilateral automático, PNF 3 fases, integridad de IDs y reproductor con DOM estricto).
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ESTIRAMIENTOS_CATALOGO,
  ESTIRAMIENTOS_MUSCULOS,
  formatFuenteBadge,
  formatFuenteCopyText,
  getEstiramientoById,
  musculoLabel
} from '../src/modules/estiramientos/estiramientosCatalogo.js';
import {
  ESTIRAMIENTOS_RUTINAS,
  calculateEstiramientosDuration,
  cloneRoutineExercises
} from '../src/modules/estiramientos/estiramientosRutinas.js';
import { ESTIRAMIENTOS_DEPORTES } from '../src/modules/estiramientos/estiramientosDeportes.js';
import {
  buildEstiramientosQueue,
  buildPnfPhases,
  createEstiramientosPlayer
} from '../src/modules/estiramientos/estiramientosPlayer.js';
import {
  buscarEstiramientosPorMusculo,
  buscarTarjetaMusculo,
  calcularCoberturaAnatomia
} from '../src/modules/estiramientos/estiramientosAnatomiaBridge.js';
import {
  ESTIRAMIENTOS_STORAGE_KEY,
  deleteCustomEstiramiento,
  getAllEstiramientos,
  loadEstiramientosState,
  resolveEstiramientoImage,
  saveCustomEstiramiento,
  saveEstiramientoPhoto
} from '../src/modules/estiramientos/estiramientosStorage.js';
import { DATABASE_CHANGED_EVENT, DATABASE_KEY, loadDatabase } from '../src/services/localDatabase.js';

test('incluye los 68 estiramientos completos, 8 rutinas y 8 deportes sin IDs duplicados ni rotos', () => {
  assert.equal(ESTIRAMIENTOS_CATALOGO.length, 68);
  assert.equal(ESTIRAMIENTOS_MUSCULOS.length, 12);
  assert.equal(ESTIRAMIENTOS_RUTINAS.length, 8);
  assert.equal(ESTIRAMIENTOS_DEPORTES.length, 8);

  const validMuscles = new Set(ESTIRAMIENTOS_MUSCULOS.map((m) => m.id));
  const ids = new Set();

  ESTIRAMIENTOS_CATALOGO.forEach((ex) => {
    assert.ok(!ids.has(ex.id), `ID duplicado en catálogo: ${ex.id}`);
    ids.add(ex.id);
    assert.ok(ex.nombre && ex.tecnico && ex.resena, `Faltan campos en ${ex.id}`);
    assert.ok(validMuscles.has(ex.musculo), `Músculo inválido "${ex.musculo}" en ${ex.id}`);
    assert.ok(Array.isArray(ex.musculosAnatomia) && ex.musculosAnatomia.length > 0, `Falta musculosAnatomia en ${ex.id}`);
    assert.equal(ex.imagen, '', `imagen debe quedar vacío en ${ex.id}`);
    assert.ok(formatFuenteBadge(ex.fuente).includes('·'), `Referencia incompleta en ${ex.id}`);
    assert.ok(formatFuenteCopyText(ex.fuente).length > 4);
    assert.ok(musculoLabel(ex.musculo).length > 2);
  });

  // Verifica que todos los IDs de las 8 rutinas existen en el catálogo
  ESTIRAMIENTOS_RUTINAS.forEach((rutina) => {
    assert.ok(rutina.ejercicios.length >= 6, `Rutina corta: ${rutina.id}`);
    rutina.ejercicios.forEach((step) => {
      assert.ok(getEstiramientoById(step.id), `ID inexistente "${step.id}" en rutina ${rutina.id}`);
    });
  });

  // Verifica que todos los IDs de los 8 deportes (antes y después) existen en el catálogo
  ESTIRAMIENTOS_DEPORTES.forEach((deporte) => {
    assert.ok(deporte.antes.length >= 4, `Deporte ${deporte.id} sin lista antes`);
    assert.ok(deporte.despues.length >= 6, `Deporte ${deporte.id} sin lista después`);
    [...deporte.antes, ...deporte.despues].forEach((step) => {
      assert.ok(getEstiramientoById(step.id), `ID inexistente "${step.id}" en deporte ${deporte.id}`);
    });
  });
});

test('expande automáticamente ejercicios bilaterales (Izq -> 5s cambio -> Der) y 3 fases PNF (10/5/15)', () => {
  // Estático bilateral
  const staticQueue = buildEstiramientosQueue([{ id: 'pecho_pared_unilateral_codo', duracionSeg: 30 }]);
  assert.equal(staticQueue.length, 3);
  assert.equal(staticQueue[0].side, 'Lado izquierdo');
  assert.equal(staticQueue[0].duracionSeg, 30);
  assert.equal(staticQueue[1].kind, 'switch');
  assert.equal(staticQueue[1].duracionSeg, 5);
  assert.equal(staticQueue[1].avisoVoz, 'Cambia de lado');
  assert.equal(staticQueue[2].side, 'Lado derecho');
  assert.equal(staticQueue[2].duracionSeg, 30);

  // PNF bilateral: 3 fases izquierda + 1 cambio + 3 fases derecha = 7 pasos
  const pnfPhases = buildPnfPhases(30);
  assert.deepEqual(pnfPhases.map((p) => p.duracionSeg), [10, 5, 15]);
  const pnfQueue = buildEstiramientosQueue([{ id: 'gluteo_piriforme_pnf', duracionSeg: 30 }]);
  assert.equal(pnfQueue.length, 7);
  assert.equal(pnfQueue[0].pnfPhase.numero, 1);
  assert.equal(pnfQueue[1].pnfPhase.numero, 2);
  assert.equal(pnfQueue[2].pnfPhase.numero, 3);
  assert.equal(pnfQueue[3].kind, 'switch');
  assert.equal(pnfQueue[4].side, 'Lado derecho');

  // Dinámico no bilateral
  const singleQueue = buildEstiramientosQueue([{ id: 'pecho_abrazo_dinamico', duracionSeg: 30 }]);
  assert.equal(singleQueue.length, 1);
});

test('editar tiempos de rutina clonados nunca modifica la plantilla original', () => {
  const original = ESTIRAMIENTOS_RUTINAS[0];
  const initialFirst = original.ejercicios[0].duracionSeg;
  const draft = cloneRoutineExercises(original.ejercicios);
  draft[0].duracionSeg = 90;
  assert.equal(original.ejercicios[0].duracionSeg, initialFirst);
  assert.ok(calculateEstiramientosDuration(draft) > calculateEstiramientosDuration(original.ejercicios));
});

test('estiramientosPlayer renderiza y controla sesión sin fallar con dataset de solo lectura', () => {
  const originalDocument = globalThis.document;
  const originalElement = globalThis.Element;

  class StrictDomEl {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.className = '';
      this.textContent = '';
      this.hidden = false;
      this.type = '';
      this.src = '';
      this.alt = '';
      this.accept = '';
      this.children = [];
      this.parentNode = null;
      this.style = {};
      this._dataset = {};
      this.listeners = new Map();
    }
    get dataset() { return this._dataset; }
    append(...nodes) {
      nodes.forEach((n) => {
        if (n && typeof n === 'object') {
          n.parentNode = this;
          this.children.push(n);
        }
      });
    }
    replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
    remove() {}
    setAttribute() {}
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener() {}
    querySelector() { return null; }
  }

  globalThis.Element = StrictDomEl;
  globalThis.document = {
    hidden: false,
    createElement: (tag) => new StrictDomEl(tag),
    addEventListener() {},
    removeEventListener() {}
  };

  try {
    const root = new StrictDomEl('section');
    const player = createEstiramientosPlayer({
      root,
      runAction: (fn) => fn()
    });
    player.start({
      titulo: 'Sesión PNF',
      items: [{ id: 'gluteo_piriforme_pnf', duracionSeg: 30 }]
    });
    assert.equal(player.isRunning(), true);
    assert.ok(root.children[0].children.length > 0);
    player.stop();
    assert.equal(player.isRunning(), false);
    player.destroy();
  } finally {
    if (originalDocument === undefined) delete globalThis.document; else globalThis.document = originalDocument;
    if (originalElement === undefined) delete globalThis.Element; else globalThis.Element = originalElement;
  }
});

test('puente Estiramientos <-> Anatomía resuelve tildes, sinónimos, cobertura 100% y ausencias seguras', () => {
  // Búsqueda exacta sin importar tildes/mayúsculas
  const pectoral = buscarTarjetaMusculo('pectoral mayor');
  assert.ok(pectoral && pectoral.nombre === 'Pectoral mayor');

  // Sinónimos anatómicos solicitados
  const piriforme = buscarTarjetaMusculo('Piramidal');
  assert.ok(piriforme && piriforme.nombre === 'Piriforme');

  const gemelos = buscarTarjetaMusculo('gemelos');
  assert.ok(gemelos && gemelos.nombre.includes('Gastrocnemio'));

  const psoas = buscarTarjetaMusculo('psoas');
  assert.ok(psoas && psoas.nombre === 'Psoas mayor');

  const isquios = buscarTarjetaMusculo('Isquiotibiales');
  assert.ok(isquios && /Bíceps femoral|Semitendinoso|Semimembranoso/i.test(isquios.nombre));

  // Foto de usuario del database se inyecta correctamente si existe
  const pectoralConFoto = buscarTarjetaMusculo('Pectoral mayor', {
    anatomiaFotos: { [pectoral.id]: 'data:image/webp;base64,abc' }
  });
  assert.equal(pectoralConFoto.imagen, 'data:image/webp;base64,abc');

  // Músculo inexistente no falla y devuelve null / []
  assert.equal(buscarTarjetaMusculo('Músculo inventado inexistente'), null);
  assert.equal(buscarTarjetaMusculo(''), null);
  assert.deepEqual(buscarEstiramientosPorMusculo('Músculo inventado inexistente'), []);

  // Búsqueda inversa Anatomía -> Estiramientos con sinónimos
  const estPectoral = buscarEstiramientosPorMusculo('Pectoral mayor');
  assert.ok(estPectoral.length >= 6);
  const estPiriforme = buscarEstiramientosPorMusculo('Piriforme');
  assert.ok(estPiriforme.some((e) => e.id === 'gluteo_piriforme_pnf'));
  const estBicepsFemoral = buscarEstiramientosPorMusculo('Bíceps femoral (cabeza larga)');
  assert.ok(estBicepsFemoral.length >= 5);
  const estGastrocnemio = buscarEstiramientosPorMusculo('Gastrocnemio (Gemelos)');
  assert.ok(estGastrocnemio.length >= 2);

  // Cobertura total de los 68 estiramientos sobre las 93 tarjetas de Anatomía
  const cobertura = calcularCoberturaAnatomia();
  assert.equal(cobertura.totalEstiramientos, 68);
  assert.equal(cobertura.enlazados, 68);
  assert.equal(cobertura.porcentaje, 100);
  assert.equal(cobertura.totalTarjetas, 93);
  assert.ok(cobertura.tarjetasConEstiramientos >= 50);
});

test('saveEstiramientoPhoto guarda en appMediaFotos sin duplicar en localStorage, dispara sync RTDB y persiste al reentrar', () => {
  const originalWindow = globalThis.window;
  const events = [];
  const store = new Map([
    [DATABASE_KEY, JSON.stringify({ sesiones: [{ id: 's1' }] })]
  ]);
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); }
  };
  globalThis.window = {
    localStorage: storage,
    dispatchEvent: (ev) => events.push(ev)
  };

  try {
    const webp = 'data:image/webp;base64,ESTIRAMIENTO_OK';
    const afterSave = saveEstiramientoPhoto('cuello_inclinacion_lateral', webp, storage);
    assert.equal(afterSave.fotos.cuello_inclinacion_lateral, webp);

    // Persiste en appMediaFotos.estiramientos y dispara evento de sincronización RTDB
    const db = loadDatabase(storage);
    assert.equal(db.appMediaFotos.estiramientos.cuello_inclinacion_lateral.default, webp);
    assert.equal(events.length, 1);
    assert.equal(events[0].type, DATABASE_CHANGED_EVENT);
    assert.equal(events[0].detail.sync, true);

    // No duplica la foto base64 en el espejo secundario MiAppGym_Estiramientos
    const mirror = storage.getItem(ESTIRAMIENTOS_STORAGE_KEY);
    assert.ok(!mirror || !mirror.includes('ESTIRAMIENTO_OK'));

    // Al salir y volver a entrar (loadEstiramientosState), la foto sigue ahí
    const reloaded = loadEstiramientosState(storage);
    assert.equal(reloaded.fotos.cuello_inclinacion_lateral, webp);
    assert.equal(
      resolveEstiramientoImage(getEstiramientoById('cuello_inclinacion_lateral'), reloaded.fotos, db),
      webp
    );

    // Al eliminarla desaparece limpiamente sin tocar las sesiones
    const afterDelete = saveEstiramientoPhoto('cuello_inclinacion_lateral', '', storage);
    assert.equal(afterDelete.fotos.cuello_inclinacion_lateral, undefined);
    assert.equal(loadDatabase(storage).sesiones.length, 1);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test('crear, editar, reproducir, enlazar con Anatomía y eliminar un estiramiento manual propio', () => {
  const originalWindow = globalThis.window;
  const originalLocalStorage = globalThis.localStorage;
  const store = new Map([
    [DATABASE_KEY, JSON.stringify({ sesiones: [{ id: 's1' }] })]
  ]);
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); }
  };
  globalThis.localStorage = storage;
  globalThis.window = {
    localStorage: storage,
    dispatchEvent() {}
  };

  try {
    const webp = 'data:image/webp;base64,PROPIO_1';
    const { entry, state: savedState } = saveCustomEstiramiento(
      {
        nombre: 'Estiramiento de pectoral en barra',
        musculo: 'pecho_hombros',
        tipo: 'pnf',
        bilateral: true,
        duracionBaseSeg: 30,
        bloques: ['abrir_pecho'],
        musculosAnatomia: 'Pectoral mayor, Deltoides',
        resena: 'Agarra la barra y gira suavemente el tronco.',
        fuente: { libro: 'Mi cuaderno', pagina: 'Pág. 4' }
      },
      { photoDataUrl: webp, storage }
    );

    assert.ok(entry.id.startsWith('est-custom-'));
    assert.equal(entry.esPersonalizado, true);
    assert.equal(savedState.personalizados.length, 1);
    assert.equal(savedState.fotos[entry.id], webp);

    // Persiste al recargar, aparece en catálogo completo y es reproducible (7 pasos: PNF bilateral)
    const reloaded = loadEstiramientosState(storage);
    const fullCatalog = getAllEstiramientos(reloaded);
    assert.equal(fullCatalog.length, 69);
    const queue = buildEstiramientosQueue([{ id: entry.id, duracionSeg: 30 }], fullCatalog);
    assert.equal(queue.length, 7);

    // Enlaza automáticamente con Anatomía
    const matchesPectoral = buscarEstiramientosPorMusculo('Pectoral mayor');
    assert.ok(matchesPectoral.some((item) => item.id === entry.id));

    // Editar conserva mismo ID sin duplicar
    const { state: editedState } = saveCustomEstiramiento(
      { ...entry, nombre: 'Estiramiento pectoral editado' },
      { storage }
    );
    assert.equal(editedState.personalizados.length, 1);
    assert.equal(editedState.personalizados[0].nombre, 'Estiramiento pectoral editado');

    // No permite borrar estiramientos del catálogo base
    assert.throws(() => deleteCustomEstiramiento('cuello_inclinacion_lateral', storage));

    // Borrar el propio limpia ejercicio y foto sin tocar sesiones
    const afterDel = deleteCustomEstiramiento(entry.id, storage);
    assert.equal(afterDel.personalizados.length, 0);
    assert.equal(afterDel.fotos[entry.id], undefined);
    assert.equal(loadDatabase(storage).sesiones.length, 1);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalLocalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalLocalStorage;
  }
});
