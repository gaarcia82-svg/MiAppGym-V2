import assert from 'node:assert/strict';
import test from 'node:test';
import { YOGA_CATEGORIES, YOGA_POSTURES, normalizeYogaPostures } from '../src/domain/yoga.js';

test('loads the complete yoga catalog with Spanish alignment fields', () => {
  const postures = normalizeYogaPostures();
  assert.equal(postures.length, 40);
  assert.equal(new Set(postures.map((posture) => posture.id)).size, 40);
  assert.equal(postures.every((posture) => typeof posture.alineacion === 'string' && posture.alineacion.length > 20), true);
  assert.equal(postures.every((posture) => posture.imagen === ''), true);
  assert.equal(YOGA_CATEGORIES.length, 6);
});

test('rejects an incomplete yoga catalog or posture', () => {
  assert.throws(() => normalizeYogaPostures(YOGA_POSTURES.slice(0, 39)), /40 posturas/);
  assert.throws(() => normalizeYogaPostures([{ id: 'incompleta' }]), /40 posturas/);
});

test('includes Sanskrit and all requested category groups', () => {
  assert.equal(YOGA_POSTURES[0].nombre, 'Postura Fácil');
  assert.equal(YOGA_POSTURES[0].sanscrito, 'Sukhasana');
  assert.equal(YOGA_POSTURES.at(-1).nombre, 'Equilibrio sobre Barbilla');
  assert.equal(YOGA_POSTURES.at(-1).sanscrito, 'Ganda Bherundasana');
  assert.deepEqual(YOGA_CATEGORIES, [
    'Sentadas y meditación',
    'De pie y equilibrio',
    'Fuerza y flexibilidad',
    'Invertidas',
    'Extensiones de espalda',
    'Flexiones y movilidad'
  ]);
});
