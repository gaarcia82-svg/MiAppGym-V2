/**
 * Pruebas automatizadas del módulo Temporizador Tábata / HIIT.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TABATA_DEFAULT_CONFIG,
  TABATA_DEFAULT_SETTINGS,
  TABATA_PHASE_META,
  TABATA_PRESET_ROUTINES,
  buildTabataSequence,
  cloneTabataConfig,
  createSavedRoutine,
  createTabataGeneralSession,
  formatTabataClock,
  normalizeTabataConfig,
  summarizeTabataConfig
} from '../src/features/tabata/TabataData.js';
import {
  buildTabataPhaseAnnouncement,
  createTabataPlayer
} from '../src/features/tabata/TabataPlayer.js';

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName.toUpperCase();
    this.className = '';
    this.textContent = '';
    this.hidden = false;
    this.disabled = false;
    this.type = '';
    this.min = '';
    this.max = '';
    this.value = '';
    this.checked = false;
    this.dataset = {};
    this.attributes = new Map();
    this.children = [];
    this.parentNode = null;
    this.listeners = new Map();
    this.style = {
      width: '',
      props: new Map(),
      setProperty(name, value) { this.props.set(name, String(value)); },
      getPropertyValue(name) { return this.props.get(name) || ''; }
    };
  }
  append(...nodes) {
    nodes.forEach((node) => {
      if (node && typeof node === 'object') {
        node.parentNode = this;
        this.children.push(node);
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
      this.parentNode = null;
    }
  }
  setAttribute(name, value) {
    this.attributes.set(name, String(value));
    if (name === 'class') this.className = String(value);
  }
  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(listener);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) || []).filter((fn) => fn !== listener));
  }
  dispatchEvent(event) {
    (this.listeners.get(event.type) || []).forEach((fn) => fn(event));
  }
  matches(selector) {
    if (selector.startsWith('.')) return this.className.split(/\s+/).includes(selector.slice(1));
    const attrMatch = selector.match(/^\[data-([a-z-]+)(?:="([^"]+)")?\]$/);
    if (attrMatch) {
      const camel = attrMatch[1].replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      if (!(camel in this.dataset)) return false;
      return attrMatch[2] === undefined ? true : this.dataset[camel] === attrMatch[2];
    }
    return false;
  }
  closest(selector) {
    let cur = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }
  querySelector(selector) {
    for (const child of this.children) {
      if (child.matches(selector)) return child;
      const found = child.querySelector(selector);
      if (found) return found;
    }
    return null;
  }
}

class FakeInputElement extends FakeElement {
  constructor() { super('input'); }
}

test('construye la secuencia completa de Tábata con tiempos, colores y rotación de ejercicios', () => {
  const seq = buildTabataSequence({
    ...TABATA_DEFAULT_CONFIG,
    exerciseNote: 'Flexiones, Sentadillas'
  });

  // 1 prep (30) + 3 series * (3 trabajo 20 + 2 descanso 10 = 80) + 2 desc. serie (60) + 1 enfriamiento (30) = 420 s, 19 intervalos
  assert.equal(seq.totalSeconds, 420);
  assert.equal(seq.totalIntervals, 19);
  assert.equal(seq.steps[0].type, 'prepare');
  assert.equal(seq.steps[0].color, TABATA_PHASE_META.prepare.color);
  assert.equal(seq.steps[0].remainingAtStartSeconds, 420);

  assert.equal(seq.steps[1].type, 'work');
  assert.equal(seq.steps[1].exercise, 'Flexiones');
  assert.equal(seq.steps[1].color, '#E53935');
  assert.equal(seq.steps[1].remainingAtStartSeconds, 390);

  assert.equal(seq.steps[2].type, 'rest');
  assert.equal(seq.steps[2].color, '#2196F3');

  assert.equal(seq.steps[3].type, 'work');
  assert.equal(seq.steps[3].exercise, 'Sentadillas');

  assert.equal(seq.steps[6].type, 'restBetweenSets');
  assert.equal(seq.steps[6].color, '#8E24AA');

  const last = seq.steps[seq.steps.length - 1];
  assert.equal(last.type, 'cooldown');
  assert.equal(last.color, '#3F51B5');
  assert.equal(last.remainingAtStartSeconds, 30);

  const summary = summarizeTabataConfig(TABATA_DEFAULT_CONFIG);
  assert.equal(summary.summaryLine, '07:00 • 19 Intervalos • 3 Series');
  assert.equal(formatTabataClock(420), '07:00');
});

test('clonar y guardar rutinas mantiene intacta la plantilla original al editar una sesión', () => {
  const saved = createSavedRoutine({
    name: 'Mi Circuito',
    prepareSeconds: 15,
    workSeconds: 30,
    restSeconds: 15,
    cycles: 4,
    sets: 2,
    restBetweenSetsSeconds: 45,
    cooldownSeconds: 20,
    exerciseNote: 'Burpees'
  });

  const editable = cloneTabataConfig(saved);
  editable.workSeconds = 60;
  editable.name = 'Editado en sesión';

  assert.equal(saved.workSeconds, 30);
  assert.equal(saved.name, 'Mi Circuito');
  assert.ok(TABATA_PRESET_ROUTINES.length >= 4);
  assert.equal(normalizeTabataConfig({ workSeconds: 1 }).workSeconds, 5);
});

test('genera los avisos de voz en español y el registro compatible con el historial global', () => {
  assert.equal(
    buildTabataPhaseAnnouncement({ type: 'prepare', durationSeconds: 30 }, true),
    'Preparación: 30 segundos, prepárate'
  );
  assert.equal(
    buildTabataPhaseAnnouncement({ type: 'work', exercise: 'Sentadillas' }),
    '¡Trabajo! Haz Sentadillas'
  );
  assert.equal(
    buildTabataPhaseAnnouncement({ type: 'restBetweenSets', setIndex: 1 }),
    'Serie 1 completada, descansa'
  );

  const session = createTabataGeneralSession({
    name: 'Tábata Clásico',
    durationSeconds: 240,
    completedIntervals: 16,
    totalIntervals: 16,
    sets: 1,
    completed: true,
    timestamp: Date.now()
  }, new Date(2026, 11, 24, 12, 0));
  assert.equal(session.disciplina, 'Tábata / HIIT');
  assert.equal(session.minutos, 4);
  assert.equal(session.segundos, 240);
});

test('TabataPlayer mantiene el DOM del reloj entre fotogramas, cambia de fase, pausa al ocultar y completa la sesión', () => {
  const originalDocument = globalThis.document;
  const originalElement = globalThis.Element;
  const originalHTMLInputElement = globalThis.HTMLInputElement;
  const originalRAF = globalThis.requestAnimationFrame;
  const originalCAF = globalThis.cancelAnimationFrame;
  const originalDateNow = Date.now;

  const docListeners = new Map();
  let now = 50_000;
  Date.now = () => now;
  let rafCallback = null;
  globalThis.requestAnimationFrame = (cb) => { rafCallback = cb; return 1; };
  globalThis.cancelAnimationFrame = () => { rafCallback = null; };
  globalThis.Element = FakeElement;
  globalThis.HTMLInputElement = FakeInputElement;
  globalThis.document = {
    hidden: false,
    createElement: (tag) => (tag.toLowerCase() === 'input' ? new FakeInputElement() : new FakeElement(tag)),
    createElementNS: (_ns, tag) => new FakeElement(tag),
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      docListeners.set(type, (docListeners.get(type) || []).filter((f) => f !== fn));
    }
  };

  try {
    const root = new FakeElement('section');
    const completedRecords = [];
    const settings = { ...TABATA_DEFAULT_SETTINGS, voiceEnabled: false, transitionBeeps: false, backgroundSound: 'none' };

    const player = createTabataPlayer({
      root,
      runAction: (fn) => fn(),
      getSettings: () => settings,
      onCompleted: (record) => completedRecords.push(record)
    });

    player.start({
      name: 'Mini Test',
      prepareSeconds: 5,
      workSeconds: 10,
      restSeconds: 0,
      cycles: 1,
      sets: 1,
      restBetweenSetsSeconds: 0,
      cooldownSeconds: 0,
      exerciseNote: 'Sentadillas'
    });

    const panel = root.children[0];
    const countNodeBefore = panel.querySelector('.tb-ring-count');
    assert.equal(panel.style.getPropertyValue('--tb-phase-color'), '#4CAF50');

    // Avanza a fase de trabajo
    now += 6_000;
    rafCallback?.();
    const countNodeAfter = panel.querySelector('.tb-ring-count');
    assert.strictEqual(countNodeBefore, countNodeAfter, 'El DOM del contador no debe destruirse entre fotogramas');
    assert.equal(panel.style.getPropertyValue('--tb-phase-color'), '#E53935');
    assert.ok(panel.querySelector('.tb-player-phase').textContent.includes('Sentadillas'));

    // Al ocultar la pestaña se pausa
    globalThis.document.hidden = true;
    (docListeners.get('visibilitychange') || []).forEach((fn) => fn());
    assert.ok(panel.querySelector('.tb-player-phase').textContent.includes('PAUSADO'));

    // Reanudar y completar entrenamiento
    globalThis.document.hidden = false;
    player.togglePause();
    now += 10_000;
    rafCallback?.();

    assert.equal(completedRecords.length, 1);
    assert.equal(completedRecords[0].completed, true);
    assert.equal(completedRecords[0].durationSeconds, 15);
    assert.equal(player.isRunning(), false);

    player.destroy();
  } finally {
    Date.now = originalDateNow;
    if (originalDocument === undefined) delete globalThis.document; else globalThis.document = originalDocument;
    if (originalElement === undefined) delete globalThis.Element; else globalThis.Element = originalElement;
    if (originalHTMLInputElement === undefined) delete globalThis.HTMLInputElement; else globalThis.HTMLInputElement = originalHTMLInputElement;
    if (originalRAF === undefined) delete globalThis.requestAnimationFrame; else globalThis.requestAnimationFrame = originalRAF;
    if (originalCAF === undefined) delete globalThis.cancelAnimationFrame; else globalThis.cancelAnimationFrame = originalCAF;
  }
});
