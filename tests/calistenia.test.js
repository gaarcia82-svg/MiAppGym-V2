import assert from 'node:assert/strict';
import test from 'node:test';
import { EXERCISE_BLOCKS, PARK_EQUIPMENT, PRESET_ROUTINES, SAFETY_PROTOCOLS } from '../src/features/calistenia/calisteniaData.js';
import { readCalisteniaData, toggleCalisteniaChallengeDay } from '../src/services/calisteniaRepository.js';

test('incluye los ocho bloques principales y material de parque', () => {
  assert.equal(EXERCISE_BLOCKS.length, 8);
  assert.equal(PARK_EQUIPMENT.length, 8);
  assert.ok(PRESET_ROUTINES.length >= 6);
  assert.ok(SAFETY_PROTOCOLS.objetivos.every((item) => item.dias === 90));
});

test('filtra ejercicios por equipo sin mutar el catálogo', () => {
  const onlyFloor = EXERCISE_BLOCKS.flatMap((block) => block.ejercicios)
    .filter((exercise) => exercise.equipo.includes('suelo'));
  assert.ok(onlyFloor.length > 0);
  assert.equal(EXERCISE_BLOCKS.some((block) => block.ejercicios.some((exercise) => exercise.equipo.includes('suelo'))), true);
});
