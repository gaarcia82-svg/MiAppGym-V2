/**
 * Pruebas automatizadas de openExerciseLibrary; comprueban reglas del dominio o persistencia del modulo homonimo en src/.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  downloadOpenExerciseImage,
  searchOpenExerciseLibrary
} from '../src/services/openExerciseLibrary.js';

/** Crea una respuesta mínima compatible con la API Fetch para estas pruebas. */
function jsonResponse(payload, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload
  };
}

test('consulta el catálogo en español y normaliza músculos, GIFs e instrucciones', async () => {
  let requestedUrl = '';
  const result = await searchOpenExerciseLibrary('abs', async (url) => {
    requestedUrl = url;
    return jsonResponse([
      {
        id: 'exercise-1',
        name: 'Crunch controlado',
        target: 'abs',
        gifUrl: 'https://cdn.example/exercise.gif',
        instructions: ['Sube con control.', 'Baja despacio.']
      },
      { name: 'Registro sin imagen', target: 'abs' }
    ]);
  });

  assert.match(requestedUrl, /\/muscles\/abs\.json$/);
  assert.equal(result.provider, 'ExerciseGymGifsDB');
  assert.equal(result.exercises.length, 1);
  assert.equal(result.exercises[0].musculo, 'Core / Facial / Cuello');
  assert.equal(result.exercises[0].notes, 'Sube con control. Baja despacio.');
  assert.equal(result.skipped, 1);
});

test('usa el catálogo alternativo y filtra por el grupo seleccionado', async () => {
  let requests = 0;
  const result = await searchOpenExerciseLibrary('abs', async () => {
    requests += 1;
    if (requests === 1) throw new Error('sin conexión primaria');
    return jsonResponse([
      {
        id: 'fallback-1',
        name: 'Dead bug',
        primaryMuscles: ['abdominals'],
        images: ['dead-bug.png'],
        instructions: ['Mantén la espalda apoyada.']
      },
      {
        id: 'fallback-2',
        name: 'Remo',
        primaryMuscles: ['middle back'],
        images: ['row.png']
      }
    ]);
  });

  assert.equal(requests, 2);
  assert.equal(result.provider, 'Free Exercise DB');
  assert.equal(result.exercises.length, 1);
  assert.equal(result.exercises[0].musculo, 'Core / Facial / Cuello');
  assert.equal(result.exercises[0].image, 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/dead-bug.png');
});

test('rechaza grupos inválidos y expone el fallo de ambos repositorios', async () => {
  let requests = 0;
  await assert.rejects(
    searchOpenExerciseLibrary('unknown', async () => jsonResponse([])),
    /grupo muscular válido/
  );
  await assert.rejects(
    searchOpenExerciseLibrary('abs', async () => {
      requests += 1;
      if (requests === 1) throw new Error('primary failed');
      throw new Error('fallback failed');
    }),
    /primary failed.*fallback failed/
  );
});

test('rechaza imágenes no seguras o demasiado grandes antes de guardarlas', async () => {
  await assert.rejects(
    downloadOpenExerciseImage('javascript:alert(1)', async () => {
      throw new Error('No debe solicitarse una URL insegura.');
    }),
    /dirección de la imagen externa no es válida/
  );
  await assert.rejects(
    downloadOpenExerciseImage('https://cdn.example/large.gif', async () => ({
      ok: true,
      status: 200,
      blob: async () => ({ type: 'image/gif', size: 350001 })
    })),
    /350 KB/
  );
});
