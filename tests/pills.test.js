import assert from 'node:assert/strict';
import test from 'node:test';
import { createPillsFeature, filterCatalogExercises, submitPill } from '../src/features/pillsFeature.js';

test('rechaza una duración vacía, cero y un temporizador incompleto sin llamar al guardado', () => {
  const saved = [];
  const save = (item) => saved.push(item);
  const input = { name: 'Plancha', timed: true, seconds: '', completed: true };
  assert.throws(() => submitPill(input, save), /duración/);
  assert.throws(() => submitPill({ ...input, seconds: '0' }, save), /duración/);
  assert.throws(() => submitPill({ ...input, seconds: '30', completed: false }, save), /temporizador/);
  assert.deepEqual(saved, []);
});

test('envía al guardado simulado un registro por tiempo o por repeticiones', () => {
  const saved = [];
  const save = (item) => saved.push(item);
  submitPill({ name: ' Plancha ', timed: true, seconds: '30', completed: true }, save);
  submitPill({ name: 'Sentadilla', timed: false, repetitions: '12', minutes: '2' }, save);
  assert.deepEqual(saved, [
    { name: 'Plancha', repetitions: 0, minutes: 1, seconds: 30 },
    { name: 'Sentadilla', repetitions: 12, minutes: 2, seconds: 0 }
  ]);
});

test('admite minutos opcionales, modo bilateral y registro de duración real en píldoras por tiempo', () => {
  const saved = [];
  const save = (item) => saved.push(item);

  // Repeticiones sin tiempo fijo obligatorio y marcando bilateral
  submitPill({ name: 'Zancadas', timed: false, repetitions: '15', minutes: '', bilateral: true }, save);
  // Por tiempo registrando duración real realizada (37 s de 60 s objetivo)
  submitPill({ name: 'Plancha frontal', timed: true, seconds: '60', elapsedSeconds: 37, completed: false }, save);

  assert.deepEqual(saved, [
    { name: 'Zancadas (izq. y der.)', repetitions: 15, minutes: 0, seconds: 0, bilateral: true },
    { name: 'Plancha frontal', repetitions: 0, minutes: 1, seconds: 37 }
  ]);
  assert.throws(() => submitPill({ name: 'Flexiones', timed: false, repetitions: '10', minutes: '0' }, save), /minutos/);
});

test('filtra el catálogo de ejercicios ignorando tildes y mayúsculas', () => {
  const catalog = [
    { id: '1', nombre: 'Plancha isométrica', musculo: 'Core' },
    { id: '2', nombre: 'Zancada búlgara', musculo: 'Piernas' },
    { id: '3', nombre: 'Dominadas', musculo: 'Espalda' }
  ];
  assert.deepEqual(filterCatalogExercises(catalog, 'bulgara').map((e) => e.id), ['2']);
  assert.deepEqual(filterCatalogExercises(catalog, 'isometrica core').map((e) => e.id), ['1']);
  assert.equal(filterCatalogExercises(catalog, '').length, 3);
});

test('permite elegir del catálogo o escribir manual, cambiar modalidad por botones, usar cronómetro real y limpiar al cerrar', () => {
  const savedGlobals = new Map(['window', 'document', 'Element', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));

  const spoken = [];
  let cancellations = 0;
  let intervalCb = null;
  let fakeNow = 50000;
  const realDateNow = Date.now;
  Date.now = () => fakeNow;

  class FakeEl {
    constructor(tag = 'div', attrs = {}) {
      this.tagName = tag.toUpperCase();
      this.dataset = { ...attrs };
      this.children = [];
      this.listeners = new Map();
      this.textContent = '';
      this.value = '';
      this.checked = false;
      this.disabled = false;
      this.hidden = false;
      this.max = 100;
      this.valueNum = 0;
      this.classes = new Set();
      this.classList = {
        toggle: (name, force) => {
          if (force) this.classes.add(name);
          else this.classes.delete(name);
        },
        contains: (name) => this.classes.has(name)
      };
      this.attrs = {};
    }
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = [...nodes]; }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(fn);
    }
    dispatch(type, event = {}) {
      this.listeners.get(type)?.forEach((fn) => fn({ preventDefault() {}, target: this, ...event }));
    }
    closest() { return this; }
    reportValidity() { return true; }
  }

  const searchInput = new FakeEl('input');
  const exerciseSelect = new FakeEl('select');
  const nameInput = new FakeEl('input');
  nameInput.value = 'Sentadillas';
  const repsInput = new FakeEl('input');
  repsInput.value = '20';
  const minutesInput = new FakeEl('input');
  minutesInput.value = '';
  const bilateralInput = new FakeEl('input');
  const repsFields = new FakeEl('div');
  const timerFields = new FakeEl('div');
  timerFields.hidden = true;
  const secondsInput = new FakeEl('input');
  secondsInput.value = '60';
  const clockEl = new FakeEl('strong');
  const statusEl = new FakeEl('span');
  const progressEl = new FakeEl('progress');
  const submitBtn = new FakeEl('button');
  const toggleBtn = new FakeEl('button', { action: 'toggle-pill-timer' });
  const voiceBtn = new FakeEl('button', { action: 'toggle-pill-voice' });
  const repsModeBtn = new FakeEl('button', { action: 'set-pill-mode', mode: 'reps' });
  const timedModeBtn = new FakeEl('button', { action: 'set-pill-mode', mode: 'timed' });
  const plusTenBtn = new FakeEl('button', { action: 'adjust-pill-seconds', delta: '10' });
  const formEl = new FakeEl('form');
  let modalOpen = false;
  const dialogEl = new FakeEl('dialog');
  dialogEl.showModal = () => { modalOpen = true; };
  dialogEl.close = () => { modalOpen = false; dialogEl.dispatch('close'); };
  dialogEl.querySelector = (selector) => {
    if (selector.includes('toggle-pill-timer')) return toggleBtn;
    if (selector.includes('toggle-pill-voice')) return voiceBtn;
    return null;
  };
  dialogEl.querySelectorAll = (selector) => {
    if (selector.includes('set-pill-mode')) return [repsModeBtn, timedModeBtn];
    if (selector.includes('adjust-pill-seconds')) return [plusTenBtn];
    return [];
  };

  const elements = {
    'pill-dialog': dialogEl,
    'pill-form': formEl,
    'pill-exercise-search': searchInput,
    'pill-exercise-select': exerciseSelect,
    'pill-name': nameInput,
    'pill-reps': repsInput,
    'pill-minutes': minutesInput,
    'pill-bilateral': bilateralInput,
    'pill-reps-fields': repsFields,
    'pill-timer-fields': timerFields,
    'pill-seconds': secondsInput,
    'pill-clock': clockEl,
    'pill-timer-status': statusEl,
    'pill-progress': progressEl,
    'pill-submit': submitBtn
  };

  const docListeners = new Map();
  globalThis.Element = FakeEl;
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) { this.text = text; this.lang = ''; }
  };
  globalThis.document = {
    hidden: false,
    createElement: (tag) => new FakeEl(tag),
    getElementById: (id) => elements[id] ?? null,
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, new Set());
      docListeners.get(type).add(fn);
    }
  };
  globalThis.window = {
    speechSynthesis: {
      speak: (u) => spoken.push(u.text),
      cancel: () => { cancellations += 1; }
    },
    setInterval(cb) { intervalCb = cb; return 1; },
    clearInterval() { intervalCb = null; }
  };

  const clickDoc = (target) => {
    docListeners.get('click')?.forEach((fn) => fn({ target }));
  };

  const savedPills = [];
  try {
    createPillsFeature({
      savePill: (record) => savedPills.push(record),
      runAction: (fn) => fn(),
      getExercises: () => [
        { id: 'ej-plancha', nombre: 'Plancha frontal', musculo: 'Core', modo: 'tiempo', tipo: 'tiempo' },
        { id: 'ej-zancada', nombre: 'Zancada', musculo: 'Piernas', unilateral: true, modo: 'unilateral', tipo: 'reps' }
      ]
    });

    // Abrir modal carga el catálogo en el desplegable
    clickDoc(new FakeEl('button', { action: 'open-pill' }));
    assert.equal(modalOpen, true);
    assert.equal(exerciseSelect.children.length, 3); // manual + 2 ejercicios

    // Seleccionar ejercicio por tiempo del catálogo rellena nombre y cambia a modo Por tiempo
    exerciseSelect.value = 'ej-plancha';
    exerciseSelect.dispatch('change');
    assert.equal(nameInput.value, 'Plancha frontal');
    assert.equal(timerFields.hidden, false);
    assert.equal(repsFields.hidden, true);
    assert.equal(timedModeBtn.attrs['aria-selected'], 'true');

    // Ajustar duración +10 s -> 70 s
    clickDoc(plusTenBtn);
    assert.equal(secondsInput.value, '70');
    assert.equal(clockEl.textContent, '01:10');

    // Iniciar cronómetro, avanzar 30 s (motivación) y luego guardar a los 35 s reales
    clickDoc(toggleBtn);
    fakeNow += 30000;
    intervalCb();
    assert.equal(spoken.at(-1), 'Vas bien, aguanta, te quedan 40 segundos');

    fakeNow += 5000;
    intervalCb();
    formEl.dispatch('submit');
    assert.deepEqual(savedPills[0], {
      name: 'Plancha frontal',
      repetitions: 0,
      minutes: 1,
      seconds: 35
    });
    assert.equal(intervalCb, null);

    // Reabrir, seleccionar Zancada unilateral, escribir manual y comprobar cierre con temporizador activo
    clickDoc(new FakeEl('button', { action: 'open-pill' }));
    exerciseSelect.value = 'ej-zancada';
    exerciseSelect.dispatch('change');
    assert.equal(bilateralInput.checked, true);
    assert.equal(repsFields.hidden, false);

    // Cambiar manualmente el texto limpia la selección del catálogo
    nameInput.value = 'Saltos improvisados';
    nameInput.dispatch('input');
    assert.equal(exerciseSelect.value, '');

    // Cambiar a Por tiempo, arrancar y pulsar Cerrar -> detiene intervalo y cancela voz
    clickDoc(timedModeBtn);
    clickDoc(toggleBtn);
    assert.ok(intervalCb !== null);
    const cancelsBeforeClose = cancellations;
    clickDoc(new FakeEl('button', { action: 'close-pill' }));
    assert.equal(intervalCb, null);
    assert.ok(cancellations > cancelsBeforeClose);
  } finally {
    Date.now = realDateNow;
    for (const [key, value] of savedGlobals) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
