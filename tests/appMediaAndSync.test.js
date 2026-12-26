/**
 * Pruebas unitarias de la capa compartida de fotos (appMediaAndSync.js),
 * prioridad de resolución, compatibilidad legada, borrado y notificación al sincronizador RTDB.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extraerImagenDeEventoPaste,
  guardarFotoApp,
  leerFotoDelPortapapeles,
  quitarFotoApp,
  resolverFotoApp
} from '../src/services/appMediaAndSync.js';
import { DATABASE_CHANGED_EVENT, DATABASE_KEY, loadDatabase } from '../src/services/localDatabase.js';
import { createRoutineEntries } from '../src/features/routines/routineWorkout.js';

function createMockStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); }
  };
}

test('resolverFotoApp prioriza foto subida en appMediaFotos sobre foto fija y legada, y respeta borrados', () => {
  const fotoSubida = 'data:image/webp;base64,SUBIDA';
  const fotoLegada = 'data:image/jpeg;base64,LEGADA';
  const fotoFija = './assets/demo.webp';

  // 1) Sin appMediaFotos: legada tiene prioridad sobre fija (compatibilidad anterior)
  assert.equal(
    resolverFotoApp({ database: {}, modulo: 'ejercicios', id: 'ej1', slot: 'img1', fotoFija, fotoLegada }),
    fotoLegada
  );
  assert.equal(
    resolverFotoApp({ database: {}, modulo: 'ejercicios', id: 'ej1', slot: 'img1', fotoFija }),
    fotoFija
  );

  // 2) Con foto subida en appMediaFotos: sobrescribe tanto fotoFija como fotoLegada ("Cambiar foto")
  const dbConSubida = {
    appMediaFotos: {
      ejercicios: {
        ej1: { img1: fotoSubida, removedSlots: [] }
      }
    }
  };
  assert.equal(
    resolverFotoApp({ database: dbConSubida, modulo: 'ejercicios', id: 'ej1', slot: 'img1', fotoFija, fotoLegada }),
    fotoSubida
  );

  // 3) Si el slot se marcó como borrado: no resucita fotoLegada, pero restaura fotoFija si existe
  const dbBorrado = {
    appMediaFotos: {
      ejercicios: {
        ej1: { img1: '', removedSlots: ['img1'] }
      }
    }
  };
  assert.equal(
    resolverFotoApp({ database: dbBorrado, modulo: 'ejercicios', id: 'ej1', slot: 'img1', fotoFija: '', fotoLegada }),
    ''
  );
  assert.equal(
    resolverFotoApp({ database: dbBorrado, modulo: 'ejercicios', id: 'ej1', slot: 'img1', fotoFija, fotoLegada }),
    fotoFija
  );
});

test('guardarFotoApp y quitarFotoApp preservan el resto de la base y disparan evento de sincronización RTDB', () => {
  const originalWindow = globalThis.window;
  const events = [];
  const storage = createMockStorage({
    [DATABASE_KEY]: JSON.stringify({
      sesiones: [{ id: 's1', nombre: 'Rutina A' }],
      tema: 'dark'
    })
  });

  globalThis.window = {
    localStorage: storage,
    dispatchEvent(event) { events.push(event); }
  };

  try {
    const webp = 'data:image/webp;base64,AAAA';
    guardarFotoApp('calistenia', 'dom-1', 'default', webp, storage);

    const db1 = loadDatabase(storage);
    assert.equal(db1.tema, 'dark');
    assert.equal(db1.sesiones.length, 1);
    assert.equal(db1.appMediaFotos.calistenia['dom-1'].default, webp);
    assert.equal(events.length, 1);
    assert.equal(events[0].type, DATABASE_CHANGED_EVENT);
    assert.equal(events[0].detail.sync, true);

    // También acepta URL https segura (usada por Hipopresivos)
    guardarFotoApp('hipopresivos', 'hipo-1', 'img1', 'https://example.com/venus.webp', storage);
    const db2 = loadDatabase(storage);
    assert.equal(db2.appMediaFotos.hipopresivos['hipo-1'].img1, 'https://example.com/venus.webp');

    // Quitar foto no borra otros módulos ni sesiones
    quitarFotoApp('calistenia', 'dom-1', 'default', storage);
    const db3 = loadDatabase(storage);
    assert.equal(db3.appMediaFotos.calistenia['dom-1'].default, '');
    assert.ok(db3.appMediaFotos.calistenia['dom-1'].removedSlots.includes('default'));
    assert.equal(db3.appMediaFotos.hipopresivos['hipo-1'].img1, 'https://example.com/venus.webp');
    assert.equal(db3.sesiones.length, 1);

    // Rechaza entradas inválidas
    assert.throws(() => guardarFotoApp('yoga', 'y1', 'default', 'javascript:alert(1)', storage), TypeError);
  } finally {
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
  }
});

test('createRoutineEntries conserva catalogExerciseId para resolver fotos compartidas en entreno en vivo', () => {
  const catalog = [{ id: 'ej-sentadilla', nombre: 'Sentadilla', img1: './assets/sq.webp' }];
  const entries = createRoutineEntries(
    { nombre: 'Sentadilla', tipo: 'reps' },
    3,
    10,
    60,
    catalog,
    'grp-1'
  );
  assert.equal(entries[0].routineGroup.catalogExerciseId, 'ej-sentadilla');
});

test('extraerImagenDeEventoPaste y leerFotoDelPortapapeles soportan recortes binarios, URLs y fallback Ctrl+V', async () => {
  const fakeFile = new Blob(['png-bytes'], { type: 'image/png' });
  const fromItems = extraerImagenDeEventoPaste({
    clipboardData: {
      items: [{ type: 'image/png', getAsFile: () => fakeFile }],
      files: [],
      getData: () => ''
    }
  });
  assert.equal(fromItems.file, fakeFile);

  const fromUrl = extraerImagenDeEventoPaste({
    clipboardData: {
      items: [],
      files: [],
      getData: () => 'https://example.com/ejercicio.webp'
    }
  });
  assert.equal(fromUrl.url, 'https://example.com/ejercicio.webp');

  // Sin navigator.clipboard.read -> pide Ctrl+V manual sin fallar
  const originalNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    value: {},
    configurable: true
  });
  try {
    const fallback = await leerFotoDelPortapapeles();
    assert.equal(fallback.needsManualPaste, true);

    // Con clipboard.read devolviendo una imagen recortada (Win+Shift+S)
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        clipboard: {
          read: async () => [{
            types: ['image/png'],
            getType: async () => fakeFile
          }]
        }
      },
      configurable: true
    });
    const pasted = await leerFotoDelPortapapeles();
    assert.equal(pasted.file, fakeFile);
  } finally {
    if (originalNavigator === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, 'navigator', { value: originalNavigator, configurable: true });
  }
});
