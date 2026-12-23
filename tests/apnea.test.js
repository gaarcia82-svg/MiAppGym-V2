import assert from 'node:assert/strict';
import test from 'node:test';
import { createApneaSession, createApneaTable } from '../src/domain/apnea.js';
import { saveApneaPersonalBest } from '../src/services/apneaRepository.js';
import { breathingGuideProgress } from '../src/ui/breathingGuide.js';
import { createApneaFeature } from '../src/features/apneaFeature.js';

test('crea tablas CO2 con descansos decrecientes y apneas basadas en PB', () => {
  const table = createApneaTable({ type: 'CO2', personalBestSeconds: 100, intensity: 50, preparation: '4-8' });
  assert.equal(table.preparationSeconds, 120);
  assert.deepEqual(table.rounds.map((round) => round.restSeconds), [120, 102, 84, 66, 48, 30]);
  assert.ok(table.rounds.every((round) => round.holdSeconds === 50));
});

test('crea tablas O2 con descansos fijos y apneas progresivas', () => {
  const table = createApneaTable({ type: 'O2', personalBestSeconds: 100, intensity: 50, preparation: '0' });
  assert.equal(table.preparationSeconds, 0);
  assert.deepEqual(table.rounds.map((round) => round.restSeconds), [90, 90, 90, 90, 90, 90]);
  assert.deepEqual(table.rounds.map((round) => round.holdSeconds), [40, 47, 54, 61, 68, 75]);
});

test('rechaza tablas inválidas y crea una sesión compatible con Agenda e Informe', () => {
  assert.throws(() => createApneaTable({ type: 'otro', personalBestSeconds: 90 }), /válido/);
  const session = createApneaSession({
    type: 'CO2',
    elapsedSeconds: 75,
    roundsCompleted: 3,
    personalBestSeconds: 90,
    preparation: '4-6'
  }, 'apnea-test', new Date(2026, 11, 22, 20, 30));
  assert.equal(session.disciplina, 'Apnea');
  assert.equal(session.segundos, 75);
  assert.match(session.notas, /PB 90s/);
});

test('admite preparación personalizada y rechaza duraciones o ritmos inválidos', () => {
  const table = createApneaTable({ type: 'CO2', personalBestSeconds: 90, preparation: '3-7', preparationSeconds: 45 });
  assert.equal(table.preparation, '3-7');
  assert.equal(table.preparationSeconds, 45);
  assert.equal(createApneaTable({ type: 'CO2', personalBestSeconds: 90, preparation: '0', preparationSeconds: 45 }).preparationSeconds, 0);
  assert.throws(() => createApneaTable({ type: 'CO2', preparation: '0-7' }), /ritmo/);
  assert.throws(() => createApneaTable({ type: 'CO2', preparationSeconds: 601 }), /preparación/);
});

test('guarda la marca personal conservando el resto de datos y rechaza valores inválidos', () => {
  const previousWindow = globalThis.window;
  const previousEvent = globalThis.CustomEvent;
  let value = JSON.stringify({ otro: { dato: true } });
  globalThis.window = {
    localStorage: { getItem: () => value, setItem: (_key, next) => { value = next; } },
    dispatchEvent() {}
  };
  globalThis.CustomEvent = class CustomEvent {};
  try {
    saveApneaPersonalBest(110);
    assert.equal(JSON.parse(value).apneaPB, 110);
    assert.deepEqual(JSON.parse(value).otro, { dato: true });
    assert.throws(() => saveApneaPersonalBest(10), /marca personal/);
    assert.equal(JSON.parse(value).apneaPB, 110);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    if (previousEvent === undefined) delete globalThis.CustomEvent;
    else globalThis.CustomEvent = previousEvent;
  }
});

test('la guía sitúa cada fase en su segmento y limita el avance', () => {
  assert.equal(breathingGuideProgress('inhale', 0.5), 0.125);
  assert.equal(breathingGuideProgress('exhale', 0.5), 0.625);
  assert.equal(breathingGuideProgress('holdOut', 2), 1);
  assert.throws(() => breathingGuideProgress('desconocida', 0), /Fase/);
});

test('detiene el reloj y cancela la voz propia al pausar o salir', () => {
  const saved = new Map(['window', 'document', 'Element', 'HTMLButtonElement', 'MutationObserver', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));
  const rootEvents = {};
  const documentEvents = {};
  const resume = { hidden: true };
  class Element {}
  class Button extends Element {
    constructor(action) { super(); this.dataset = { apneaAction: action }; }
    closest() { return this; }
    setAttribute() {}
  }
  const root = {
    hidden: false,
    querySelector: () => resume,
    addEventListener(type, handler) { rootEvents[type] = handler; }
  };
  const input = (value) => ({ value, checkValidity: () => true, addEventListener() {} });
  const elements = {
    'mente-apnea-panel': root, 'view-mente': { classList: { contains: () => true } },
    'apnea-pb': input('90'), 'apnea-intensity': input('50'),
    'apnea-intensity-value': {}, 'apnea-preparation': input('4-6'),
    'apnea-preparation-seconds': input('120'), 'apnea-inhale': input('4'),
    'apnea-exhale': input('6'), 'apnea-canvas': { getContext: () => null },
    'apnea-phase': {}, 'apnea-clock': {}, 'apnea-next': {},
    'apnea-runner': {}, 'apnea-marks': {}
  };
  const spoken = [];
  let cancellations = 0;
  let intervals = 0;
  globalThis.Element = Element;
  globalThis.HTMLButtonElement = Button;
  globalThis.MutationObserver = class { observe() {} };
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.document = {
    hidden: false,
    getElementById: (id) => elements[id],
    addEventListener(type, handler) { documentEvents[type] = handler; }
  };
  globalThis.window = {
    speechSynthesis: { speak: (utterance) => spoken.push(utterance.text), cancel: () => { cancellations += 1; } },
    setInterval() { intervals += 1; return 1; },
    clearInterval() { intervals -= 1; }
  };
  try {
    createApneaFeature({ getDatabase: () => ({}), savePersonalBest() {}, saveSession() {}, runAction: (action) => action() });
    const click = (action) => rootEvents.click({ target: new Button(action) });
    click('start-co2');
    assert.deepEqual(spoken, ['Inhala']);
    assert.equal(intervals, 1);
    const beforePause = cancellations;
    click('stop');
    assert.equal(intervals, 0);
    assert.equal(cancellations, beforePause + 1);
    click('resume');
    const beforeExit = cancellations;
    globalThis.document.hidden = true;
    documentEvents.visibilitychange();
    assert.equal(intervals, 0);
    assert.equal(cancellations, beforeExit + 1);
    documentEvents.visibilitychange();
    assert.equal(cancellations, beforeExit + 1);
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
