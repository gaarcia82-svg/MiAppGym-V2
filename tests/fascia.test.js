/**
 * Pruebas automatizadas de las recomendaciones fasciales.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { recommendFasciaSession } from '../src/domain/fascia.js';

test('prefers a selected tension signal and returns its matching practice session', () => {
  const recommendation = recommendFasciaSession({
    momentoId: 'obj-post',
    senalId: 'sig-lumbar'
  });

  assert.equal(recommendation.requiereValoracion, false);
  assert.equal(recommendation.opcion.id, 'sig-lumbar');
  assert.equal(recommendation.sesion.id, 'ses-gom-6');
});

test('uses the selected moment when no specific signal is provided', () => {
  const recommendation = recommendFasciaSession({ momentoId: 'obj-pre' });

  assert.equal(recommendation.sesion.id, 'proto-pre3d');
});

test('ofrece una rutina de descarga nocturna y respeta las señales de alarma', () => {
  assert.equal(recommendFasciaSession({ momentoId: 'obj-noche' }).sesion.id, 'proto-postbjj');
  assert.equal(recommendFasciaSession({ momentoId: 'obj-noche', senalesDeAlarma: true }).requiereValoracion, true);
});

test('prioritizes the pre-training protocol while retaining the selected tension signal', () => {
  const recommendation = recommendFasciaSession({
    momentoId: 'obj-pre',
    senalId: 'sig-lumbar'
  });

  assert.equal(recommendation.opcion.id, 'obj-pre');
  assert.equal(recommendation.senal.id, 'sig-lumbar');
  assert.equal(recommendation.sesion.id, 'proto-pre3d');
  assert.equal(recommendation.sesion.pasos[0], 'pre-lumbar');
  assert.ok(!recommendation.sesion.pasos.includes('ext-02'));
});

test('adapts a pre-training session to all selected areas', () => {
  const result = recommendFasciaSession({
    momentoId: 'obj-pre',
    senalesIds: ['sig-hombros', 'sig-pies']
  });
  assert.deepEqual(result.sesion.pasos.slice(0, 2), ['pre-hombros', 'pre-pies']);
  assert.ok(!result.sesion.pasos.includes('ext-02'));
  assert.deepEqual(result.alternativas, []);
});

test('offers a separate protocol for each selected post-training sensation', () => {
  const result = recommendFasciaSession({
    momentoId: 'obj-post',
    senalesIds: ['sig-lumbar', 'sig-cuello', 'sig-pies']
  });
  assert.equal(result.sesion.id, 'ses-gom-6');
  assert.deepEqual(result.alternativas.map(({ opcion, sesion }) => [opcion.id, sesion.id]), [
    ['sig-cuello', 'proto-cuello-atm'],
    ['sig-pies', 'proto-pies']
  ]);
});

test('uses the selected tension protocol after training', () => {
  const recommendation = recommendFasciaSession({
    momentoId: 'obj-post',
    senalId: 'sig-lumbar'
  });

  test('preserves multiple selected signals while using the first for a post-training session', () => {
    const result = recommendFasciaSession({
      momentoId: 'obj-post',
      senalesIds: ['sig-lumbar', 'sig-hombros']
    });
    assert.equal(result.sesion.id, 'ses-gom-6');
    assert.deepEqual(result.senales.map((item) => item.id), ['sig-lumbar', 'sig-hombros']);
  });

  test('rejects unknown signals rather than producing a misleading recommendation', () => {
    assert.throws(() => recommendFasciaSession({
      momentoId: 'obj-pre',
      senalesIds: ['sig-lumbar', 'not-a-signal']
    }), /señal reconocida/);
  });

  assert.equal(recommendation.opcion.id, 'sig-lumbar');
  assert.equal(recommendation.sesion.id, 'ses-gom-6');
});

test('does not recommend a practice when a warning sign is selected', () => {
  assert.deepEqual(recommendFasciaSession({
    momentoId: 'obj-post',
    senalesDeAlarma: true
  }), { requiereValoracion: true, opcion: null, sesion: null });
});

test('rejects unknown recommendation options instead of silently choosing a routine', () => {
  assert.throws(() => recommendFasciaSession({ momentoId: 'unknown' }), /Selecciona un momento/);
});
