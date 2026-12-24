import assert from 'node:assert/strict';
import test from 'node:test';
import { EXERCISE_BLOCKS, PEDREGUER_PARK, PRESET_ROUTINES, PRESET_WORKOUTS, SAFETY_PROTOCOLS, exerciseFitsEquipment } from '../src/features/calistenia/calisteniaData.js';
import {
  readCalisteniaData, saveCalisteniaAdaptationDay, saveCalisteniaPark,
  saveCalisteniaPhoto, saveCalisteniaSession, setCalisteniaAdaptation
} from '../src/services/calisteniaRepository.js';
import { resolveCalisteniaExerciseMedia } from '../src/features/calisteniaFeature.js';

function withMockStorage(initial, callback) {
  const originalWindow = globalThis.window;
  const originalCustomEvent = globalThis.CustomEvent;
  let serialized = JSON.stringify(initial);
  globalThis.window = {
    localStorage: {
      getItem: () => serialized,
      setItem: (_key, value) => { serialized = value; }
    },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try { callback(() => JSON.parse(serialized)); }
  finally {
    if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow;
    if (originalCustomEvent === undefined) delete globalThis.CustomEvent; else globalThis.CustomEvent = originalCustomEvent;
  }
}

test('ofrece Pedreguer por defecto sin reemplazar el parque activo anterior', () => {
  const initial = readCalisteniaData({});
  assert.equal(initial.parqueActivo, PEDREGUER_PARK.id);
  assert.ok(initial.parques[0].equipment.includes('monkey'));
  assert.equal(readCalisteniaData({ calisteniaData: { parques: [], parqueActivo: '' } }).parqueActivo, PEDREGUER_PARK.id);
  assert.equal(readCalisteniaData({ calisteniaData: { parques: [PEDREGUER_PARK], parqueActivo: '' } }).parqueActivo, '');
  const previous = readCalisteniaData({ calisteniaData: { parques: [{ id: 'mio', name: 'Mi parque', equipment: ['suelo'] }], parqueActivo: 'mio' } });
  assert.equal(previous.parqueActivo, 'mio');
  assert.ok(previous.parques.some((park) => park.id === PEDREGUER_PARK.id));
});

test('filtra material alternativo y material requerido conjuntamente', () => {
  const all = EXERCISE_BLOCKS.flatMap((block) => block.ejercicios);
  const find = (id) => all.find((exercise) => exercise.id === id);
  assert.equal(exerciseFitsEquipment(find('flex-inclinada'), ['barra_baja']), true);
  assert.equal(exerciseFitsEquipment(find('pino-pared'), ['suelo']), false);
  assert.equal(exerciseFitsEquipment(find('pino-pared'), ['suelo', 'pared']), true);
  assert.equal(exerciseFitsEquipment(find('salto-banco'), PEDREGUER_PARK.equipment), false);
  assert.equal(exerciseFitsEquipment(find('crunch-banco-inclinado'), PEDREGUER_PARK.equipment), true);
  assert.equal(exerciseFitsEquipment(find('monkey-traverse'), ['monkey']), true);
  assert.equal(exerciseFitsEquipment(find('monkey-traverse'), ['suelo']), false);
});

test('cada rutina predefinida contiene pasos ejecutables', () => {
  for (const routine of PRESET_ROUTINES) {
    assert.ok(PRESET_WORKOUTS[routine.id]?.length, routine.id);
    assert.ok(PRESET_WORKOUTS[routine.id].every((item) => item.nombre && item.series > 0 && item.repeticiones > 0));
  }
  assert.ok(SAFETY_PROTOCOLS.objetivos.every((item) => item.dias === 90));
});

test('actualiza el parque elegido sin duplicarlo ni perder otros datos', () => {
  withMockStorage({ otro: 1 }, (read) => {
    saveCalisteniaPark({ id: PEDREGUER_PARK.id, name: PEDREGUER_PARK.name, equipment: ['suelo'] });
    const saved = read();
    assert.equal(saved.otro, 1);
    assert.equal(saved.calisteniaData.parques.filter((park) => park.id === PEDREGUER_PARK.id).length, 1);
    assert.deepEqual(saved.calisteniaData.parques[0].equipment, ['suelo']);
    assert.equal(readCalisteniaData(saved).parqueActivo, PEDREGUER_PARK.id);
  });
});

test('marca, edita y desmarca días de adaptación conservando la fecha inicial y otros objetivos', () => {
  withMockStorage({ calisteniaData: { adaptations: { planche: { startDate: '2026-01-01' }, 'front-lever': { startDate: '2025-01-01' } } } }, (read) => {
    saveCalisteniaAdaptationDay({ id: 'planche', day: 90, date: '2026-12-23', activity: 'Planche lean', note: 'Suave' });
    setCalisteniaAdaptation({ id: 'planche', startDate: '2026-02-01' });
    assert.deepEqual(read().calisteniaData.adaptations.planche.days['90'], { fecha: '2026-12-23', actividad: 'Planche lean', nota: 'Suave' });
    assert.equal(read().calisteniaData.adaptations['front-lever'].startDate, '2025-01-01');
    assert.throws(() => saveCalisteniaAdaptationDay({ id: 'planche', day: 91, date: '2026-12-23', activity: 'X' }), /día/);
    assert.throws(() => saveCalisteniaAdaptationDay({ id: 'planche', day: 1, date: '2026-02-30', activity: 'X' }), /fecha/);
    saveCalisteniaAdaptationDay({ id: 'planche', day: 90, completed: false });
    assert.deepEqual(read().calisteniaData.adaptations.planche.days, {});
    assert.equal(read().calisteniaData.adaptations.planche.startDate, '2026-02-01');
  });
});

test('guarda series de Calistenia sin modificar rutinas generales y rechaza sesiones vacías', () => {
  withMockStorage({ rutinas: [{ id: 'hiper' }], sesiones: [{ id: 'anterior' }] }, (read) => {
    const input = {
      tipo: 'rutina', nombre: 'Pedreguer Inicio', rutinaId: 'pedreguer-inicio', duracionSeg: 90,
      ejercicios: [{ nombre: 'Flexiones', series: [
        { modo: 'reps', repeticiones: 8, segundos: 30, completada: true },
        { modo: 'tiempo', repeticiones: 10, segundos: 20, completada: true }
      ] }]
    };
    saveCalisteniaSession(input);
    const saved = read();
    assert.equal(saved.calisteniaData.sesiones[0].ejercicios[0].series[1].segundos, 20);
    assert.deepEqual(saved.rutinas, [{ id: 'hiper' }]);
    assert.deepEqual(saved.sesiones, [{ id: 'anterior' }]);
    input.ejercicios[0].series.forEach((set) => { set.completada = false; });
    assert.throws(() => saveCalisteniaSession(input), /al menos una serie/);
    assert.equal(read().calisteniaData.sesiones.length, 1);
  });
});

test('guarda una foto de referencia por ejercicio sin alterar el resto de datos', () => {
  withMockStorage({ sesiones: [{ id: 'anterior' }] }, (read) => {
    saveCalisteniaPhoto('flex-inclinada', 'data:image/jpeg;base64,ZmFrZQ==');
    assert.equal(read().calisteniaData.fotos['flex-inclinada'], 'data:image/jpeg;base64,ZmFrZQ==');
    assert.deepEqual(read().sesiones, [{ id: 'anterior' }]);
    assert.throws(() => saveCalisteniaPhoto('desconocido', 'data:image/jpeg;base64,ZmFrZQ=='), /foto/);
    assert.throws(() => saveCalisteniaPhoto('flex-inclinada', 'https://example.com/foto.jpg'), /foto/);
  });
});

test('resuelve fotos de Calistenia y del catálogo general al entrenar ejercicios o rutinas', () => {
  const db = {
    calisteniaData: {
      fotos: {
        'flex-inclinada': 'data:image/jpeg;base64,Q0FMSVNURU5JQQ=='
      }
    },
    catalogoEjercicios: [
      {
        id: 'cat-dom',
        nombre: 'Dominadas',
        musculo: 'Espalda',
        tipo: 'reps',
        img1: 'https://example.com/dominadas-1.jpg',
        img2: 'https://example.com/dominadas-2.mp4'
      }
    ]
  };

  assert.deepEqual(
    resolveCalisteniaExerciseMedia({ id: 'flex-inclinada', nombre: 'Flexiones inclinadas' }, db),
    { img1: 'data:image/jpeg;base64,Q0FMSVNURU5JQQ==', img2: '' }
  );
  assert.deepEqual(
    resolveCalisteniaExerciseMedia({ nombre: 'Flexiones inclinadas en barra baja' }, db),
    { img1: 'data:image/jpeg;base64,Q0FMSVNURU5JQQ==', img2: '' }
  );
  assert.deepEqual(
    resolveCalisteniaExerciseMedia({ nombre: '3x5 Dominadas' }, db),
    { img1: 'https://example.com/dominadas-1.jpg', img2: 'https://example.com/dominadas-2.mp4' }
  );
  assert.equal(resolveCalisteniaExerciseMedia({ nombre: 'Ejercicio inexistente XYZ' }, db), null);
});
