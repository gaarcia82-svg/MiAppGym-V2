/**
 * Pruebas automatizadas del motor reutilizable de temporizador de intervalos por fases.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildIntervalQueue,
  createEditableIntervalConfig,
  createIntervalSequenceEngine,
  formatIntervalTime,
  mountIntervalSequenceWidget
} from '../src/services/intervalSequenceEngine.js';
import { createApneaFeature } from '../src/features/apneaFeature.js';
import { createHypopressiveFeature } from '../src/features/hypopressiveFeature.js';

function createFakeEnvironment() {
  let currentTime = 0;
  let nextIntervalId = 1;
  const activeIntervals = new Map();
  const spoken = [];
  let cancelCount = 0;
  const windowListeners = new Map();
  const documentListeners = new Map();

  class FakeUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
    }
  }

  const host = {
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: {
      speak(utterance) {
        spoken.push({ text: utterance.text, lang: utterance.lang });
      },
      cancel() {
        cancelCount += 1;
      }
    },
    setInterval(callback, delay) {
      const id = nextIntervalId;
      nextIntervalId += 1;
      activeIntervals.set(id, { callback, delay });
      return id;
    },
    clearInterval(id) {
      activeIntervals.delete(id);
    },
    addEventListener(type, handler) {
      if (!windowListeners.has(type)) windowListeners.set(type, new Set());
      windowListeners.get(type).add(handler);
    },
    removeEventListener(type, handler) {
      windowListeners.get(type)?.delete(handler);
    },
    dispatch(type) {
      windowListeners.get(type)?.forEach((handler) => handler());
    }
  };

  const doc = {
    hidden: false,
    addEventListener(type, handler) {
      if (!documentListeners.has(type)) documentListeners.set(type, new Set());
      documentListeners.get(type).add(handler);
    },
    removeEventListener(type, handler) {
      documentListeners.get(type)?.delete(handler);
    },
    dispatch(type) {
      documentListeners.get(type)?.forEach((handler) => handler());
    }
  };

  function advanceBy(ms, stepMs = 250) {
    let remaining = ms;
    while (remaining > 0) {
      const delta = Math.min(stepMs, remaining);
      currentTime += delta;
      remaining -= delta;
      Array.from(activeIntervals.values()).forEach(({ callback }) => callback());
    }
  }

  return {
    host,
    doc,
    now: () => currentTime,
    spoken,
    get cancelCount() { return cancelCount; },
    get activeIntervalCount() { return activeIntervals.size; },
    get windowListenerCount() {
      let count = 0;
      windowListeners.forEach((set) => { count += set.size; });
      return count;
    },
    get documentListenerCount() {
      let count = 0;
      documentListeners.forEach((set) => { count += set.size; });
      return count;
    },
    advanceBy
  };
}

function createFakeDomDocument() {
  class FakeElement {
    constructor(tagName) {
      this.tagName = tagName.toUpperCase();
      this.className = '';
      this.textContent = '';
      this.children = [];
      this.parentNode = null;
      this.dataset = {};
      this.attributes = {};
      this.listeners = new Map();
      this.hidden = false;
      this.disabled = false;
      this.checked = false;
      this.value = '';
      this.type = '';
      this.max = 100;
      this.style = {
        vars: {},
        setProperty(name, value) { this.vars[name] = value; }
      };
      this.ownerDocument = fakeDoc;
    }

    append(...nodes) {
      nodes.forEach((node) => {
        if (node.parentNode) {
          node.parentNode.children = node.parentNode.children.filter((child) => child !== node);
        }
        node.parentNode = this;
        this.children.push(node);
      });
    }

    prepend(...nodes) {
      nodes.slice().reverse().forEach((node) => {
        if (node.parentNode) {
          node.parentNode.children = node.parentNode.children.filter((child) => child !== node);
        }
        node.parentNode = this;
        this.children.unshift(node);
      });
    }

    getContext() {
      return null;
    }

    appendChild(node) {
      this.append(node);
      return node;
    }

    replaceChildren(...nodes) {
      this.children = [];
      this.append(...nodes);
    }

    remove() {
      if (!this.parentNode) return;
      this.parentNode.children = this.parentNode.children.filter((child) => child !== this);
      this.parentNode = null;
    }

    setAttribute(name, value) {
      this.attributes[name] = String(value);
    }

    addEventListener(type, handler) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(handler);
    }

    removeEventListener(type, handler) {
      this.listeners.get(type)?.delete(handler);
    }

    dispatchEvent(type, target = this) {
      const event = { type, target };
      let current = this;
      while (current) {
        current.listeners.get(type)?.forEach((handler) => handler(event));
        current = current.parentNode;
      }
    }

    contains(node) {
      let current = node;
      while (current) {
        if (current === this) return true;
        current = current.parentNode;
      }
      return false;
    }

    matches(selector) {
      if (selector === 'input') return this.tagName === 'INPUT';
      if (selector === '[data-interval-action]') return Boolean(this.dataset.intervalAction);
      if (selector === '[data-hypopressive-tab]') return Boolean(this.dataset.hypopressiveTab);
      if (selector === '[data-hypopressive-action]') return Boolean(this.dataset.hypopressiveAction);
      if (selector === '[data-apnea-action]') return Boolean(this.dataset.apneaAction);
      if (selector === '[data-practice-clock]') return Boolean(this.dataset.practiceClock);
      if (selector === '[data-practice-status]') return Boolean(this.dataset.practiceStatus);
      if (selector === '[data-practice-guide]') return Boolean(this.dataset.practiceGuide);
      if (selector === '[data-practice-total]') return Boolean(this.dataset.practiceTotal);
      if (selector === '[data-practice-progress]') return Boolean(this.dataset.practiceProgress);
      if (selector === '[data-practice-repetitions]') return Boolean(this.dataset.practiceRepetitions);
      if (selector === '.hipo-orb') return this.className.split(/\s+/).includes('hipo-orb');
      const roleMatch = selector.match(/^\[data-interval-role="(.+)"\]$/);
      if (roleMatch) return this.dataset.intervalRole === roleMatch[1];
      const actionMatch = selector.match(/^\[data-interval-action="(.+)"\]$/);
      if (actionMatch) return this.dataset.intervalAction === actionMatch[1];
      const hipoActionMatch = selector.match(/^\[data-hypopressive-action="(.+)"\]$/);
      if (hipoActionMatch) return this.dataset.hypopressiveAction === hipoActionMatch[1];
      return false;
    }

    closest(selector) {
      let current = this;
      while (current) {
        if (current.matches(selector)) return current;
        current = current.parentNode;
      }
      return null;
    }

    querySelectorAll(selector) {
      const results = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (child.matches(selector)) results.push(child);
          walk(child);
        }
      };
      walk(this);
      return results;
    }

    querySelector(selector) {
      return this.querySelectorAll(selector)[0] ?? null;
    }
  }

  const fakeDoc = {
    hidden: false,
    listeners: new Map(),
    createElement(tag) {
      return new FakeElement(tag);
    },
    addEventListener(type, handler) {
      if (!this.listeners.has(type)) this.listeners.set(type, new Set());
      this.listeners.get(type).add(handler);
    },
    removeEventListener(type, handler) {
      this.listeners.get(type)?.delete(handler);
    }
  };

  return fakeDoc;
}

test('construye la cola completa con bloque de preparación repetido, fases A-D y rondas sin límites médicos', () => {
  const queue = buildIntervalQueue({
    repeticionesPreparacion: 4,
    rondas: 2,
    fasesPreparacion: [
      { etiqueta: 'Inhala', duracionSegundos: 3, color: '#0ea5e9', avisoVoz: 'Inhala suave' },
      { etiqueta: 'Exhala', duracionSegundos: 5, color: '#6366f1', avisoVoz: 'Exhala largo' }
    ],
    fases: [
      { etiqueta: 'Mantén', duracionSegundos: 180, color: '#f59e0b', avisoVoz: 'Mantén' },
      { etiqueta: 'Recupera', duracionSegundos: 20, color: '#10b981', avisoVoz: 'Recupera' }
    ]
  });

  // Por ronda: 4*(Inhala+Exhala) + Mantén + Recupera = 10 pasos => 2 rondas = 20 pasos
  assert.equal(queue.totalPasos, 20);
  assert.equal(queue.totalRondas, 2);
  // Por ronda: 4*(3+5) + 180 + 20 = 232 s => 2 rondas = 464 s
  assert.equal(queue.duracionTotalSegundos, 464);
  assert.deepEqual(
    queue.pasos.slice(0, 10).map((step) => step.etiqueta),
    ['Inhala', 'Exhala', 'Inhala', 'Exhala', 'Inhala', 'Exhala', 'Inhala', 'Exhala', 'Mantén', 'Recupera']
  );
  assert.equal(queue.pasos[0].ronda, 1);
  assert.equal(queue.pasos[9].ronda, 1);
  assert.equal(queue.pasos[10].ronda, 2);
  assert.equal(queue.pasos[19].finAcumuladoSegundos, 464);
  assert.equal(formatIntervalTime(464), '07:44');
  assert.equal(formatIntervalTime(3665), '1:01:05');
});

test('admite lista genérica de fases HIIT/Tabata, omite fases de 0 s y valida estructura', () => {
  const hiit = buildIntervalQueue({
    rondas: 3,
    fases: [
      { etiqueta: 'Sprint', duracionSegundos: 20, color: '#ef4444', avisoVoz: 'Sprint' },
      { etiqueta: 'Transición', duracionSegundos: 0, color: '#94a3b8', avisoVoz: '' },
      { etiqueta: 'Descanso', duracionSegundos: 10, color: '#22c55e', avisoVoz: 'Descanso' }
    ]
  });

  assert.equal(hiit.totalPasos, 6);
  assert.equal(hiit.duracionTotalSegundos, 90);
  assert.deepEqual(hiit.pasos.map((step) => step.etiqueta), [
    'Sprint', 'Descanso', 'Sprint', 'Descanso', 'Sprint', 'Descanso'
  ]);

  assert.throws(() => buildIntervalQueue({ fases: [{ etiqueta: 'Mal', duracionSegundos: -1 }] }), /duración/);
  assert.throws(() => buildIntervalQueue({ rondas: 0, fases: [{ etiqueta: 'A', duracionSegundos: 5 }] }), /rondas/);
  assert.throws(() => buildIntervalQueue({ fases: [{ etiqueta: 'Cero', duracionSegundos: 0 }] }), /mayor que 0/);
});

test('reproduce avisoVoz en español al cambiar de fase y cuenta los últimos segundos solo si dura 10 s o más', () => {
  const env = createFakeEnvironment();
  let completedSnapshot = null;

  const engine = createIntervalSequenceEngine({
    rondas: 1,
    fases: [
      { etiqueta: 'Corta', duracionSegundos: 6, color: '#0ea5e9', avisoVoz: 'Empieza corta' },
      { etiqueta: 'Larga', duracionSegundos: 10, color: '#f59e0b', avisoVoz: 'Empieza larga' }
    ]
  }, {
    host: env.host,
    document: env.doc,
    now: env.now,
    tickMs: 250,
    onComplete(snapshot) {
      completedSnapshot = snapshot;
    }
  });

  engine.iniciar();
  assert.deepEqual(env.spoken, [{ text: 'Empieza corta', lang: 'es-ES' }]);

  // Durante la fase corta (< 10 s) no debe contar los últimos segundos.
  env.advanceBy(5750);
  assert.equal(env.spoken.length, 1);
  assert.equal(engine.getState().etiquetaActual, 'Corta');
  assert.equal(engine.getState().segundosRestantes, 1);

  // Al terminar los 6 s cambia a la fase larga (>= 10 s) y anuncia su avisoVoz.
  env.advanceBy(250);
  assert.equal(engine.getState().etiquetaActual, 'Larga');
  assert.equal(engine.getState().segundosRestantes, 10);
  assert.deepEqual(env.spoken[1], { text: 'Empieza larga', lang: 'es-ES' });

  // Avanza hasta el final de la fase larga: debe contar 9..1 (10 s con aviso inicial) una sola vez y finalizar.
  env.advanceBy(10000);
  assert.deepEqual(
    env.spoken.map((entry) => entry.text),
    ['Empieza corta', 'Empieza larga', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'Tiempo terminado']
  );
  assert.ok(env.spoken.every((entry) => entry.lang === 'es-ES'));
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(completedSnapshot?.estado, 'completed');
  assert.equal(completedSnapshot?.tiempoTotalRestanteSegundos, 0);

  engine.destruir();
});

test('limpia setInterval y llama a speechSynthesis.cancel() al pausar, detener y salir', () => {
  const env = createFakeEnvironment();
  const engine = createIntervalSequenceEngine({
    rondas: 2,
    fases: [
      { etiqueta: 'Trabajo', duracionSegundos: 12, color: '#ef4444', avisoVoz: 'Trabajo' },
      { etiqueta: 'Descanso', duracionSegundos: 8, color: '#22c55e', avisoVoz: 'Descanso' }
    ]
  }, {
    host: env.host,
    document: env.doc,
    now: env.now,
    tickMs: 250
  });

  engine.iniciar();
  assert.equal(env.activeIntervalCount, 1);
  env.advanceBy(3000);
  assert.equal(engine.getState().segundosRestantes, 9);
  assert.equal(engine.getState().textoProgresoRonda, 'Ronda 1 de 2');
  assert.equal(engine.getState().tiempoTotalRestanteSegundos, 37);

  // Al pausar limpia setInterval y cancela speechSynthesis.
  const cancelsBeforePause = env.cancelCount;
  engine.pausar();
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(env.cancelCount, cancelsBeforePause + 1);
  assert.equal(engine.getState().estado, 'paused');

  // El tiempo no avanza mientras está pausado.
  env.advanceBy(5000);
  assert.equal(engine.getState().segundosRestantes, 9);

  // Al reanudar vuelve a activar setInterval y sigue desde donde se quedó.
  engine.reanudar();
  assert.equal(env.activeIntervalCount, 1);
  env.advanceBy(2000);
  assert.equal(engine.getState().segundosRestantes, 7);

  // Al ocultar la pestaña (salir) pausa, limpia setInterval y cancela voz.
  const cancelsBeforeHide = env.cancelCount;
  env.doc.hidden = true;
  env.doc.dispatch('visibilitychange');
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(env.cancelCount, cancelsBeforeHide + 1);
  assert.equal(engine.getState().estado, 'paused');

  // Al detener reinicia progreso y cancela voz.
  env.doc.hidden = false;
  engine.reanudar();
  const cancelsBeforeStop = env.cancelCount;
  engine.detener();
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(env.cancelCount, cancelsBeforeStop + 1);
  assert.equal(engine.getState().estado, 'idle');
  assert.equal(engine.getState().tiempoTotalRestanteSegundos, 40);

  // Al destruir elimina listeners y limpia todo.
  const cancelsBeforeDestroy = env.cancelCount;
  engine.destruir();
  assert.equal(env.cancelCount, cancelsBeforeDestroy + 1);
  assert.equal(env.windowListenerCount, 0);
  assert.equal(env.documentListenerCount, 0);
});

test('monta la interfaz con etiqueta, segundos, color, progreso, botones y configuración editable', () => {
  const env = createFakeEnvironment();
  const fakeDoc = createFakeDomDocument();
  const container = fakeDoc.createElement('div');
  const config = createEditableIntervalConfig({
    repeticionesPreparacion: 2,
    rondas: 2
  });

  const widget = mountIntervalSequenceWidget(container, {
    config,
    document: fakeDoc,
    host: env.host,
    now: env.now,
    tickMs: 250
  });

  const root = widget.element;
  const label = root.querySelector('[data-interval-role="phase-label"]');
  const seconds = root.querySelector('[data-interval-role="phase-seconds"]');
  const colorDot = root.querySelector('[data-interval-role="phase-color"]');
  const roundProgress = root.querySelector('[data-interval-role="round-progress"]');
  const totalRemaining = root.querySelector('[data-interval-role="total-remaining"]');
  const startBtn = root.querySelector('[data-interval-action="start"]');
  const pauseBtn = root.querySelector('[data-interval-action="toggle-pause"]');
  const stopBtn = root.querySelector('[data-interval-action="stop"]');

  // Estado inicial en pantalla: 2*(4+6) + 12 + 15 = 47 s por ronda => 94 s = 01:34
  assert.equal(label.textContent, 'Inhala');
  assert.equal(seconds.textContent, '4 s');
  assert.equal(colorDot.style.backgroundColor, '#0ea5e9');
  assert.equal(roundProgress.textContent, 'Ronda 1 de 2');
  assert.equal(totalRemaining.textContent, 'Tiempo total restante: 01:34');
  assert.equal(startBtn.disabled, false);
  assert.equal(pauseBtn.disabled, true);
  assert.equal(stopBtn.disabled, true);

  // El usuario edita el número de rondas en el formulario y se recalcula el tiempo total.
  const roundsInput = root.querySelectorAll('input').find((inp) => inp.dataset.intervalField === 'rondas');
  roundsInput.value = '3';
  roundsInput.dispatchEvent('change');
  assert.equal(roundProgress.textContent, 'Ronda 1 de 3');
  assert.equal(totalRemaining.textContent, 'Tiempo total restante: 02:21');

  // Pulsa Iniciar -> avanza a la siguiente fase -> Pausar -> Reanudar -> Detener.
  startBtn.dispatchEvent('click');
  assert.equal(startBtn.disabled, true);
  assert.equal(pauseBtn.disabled, false);
  assert.equal(pauseBtn.textContent, 'Pausar');
  assert.equal(stopBtn.disabled, false);
  assert.equal(env.activeIntervalCount, 1);

  env.advanceBy(4000);
  assert.equal(label.textContent, 'Exhala');
  assert.equal(seconds.textContent, '6 s');
  assert.equal(colorDot.style.backgroundColor, '#6366f1');

  const cancelsBeforePause = env.cancelCount;
  pauseBtn.dispatchEvent('click');
  assert.equal(pauseBtn.textContent, 'Reanudar');
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(env.cancelCount, cancelsBeforePause + 1);

  pauseBtn.dispatchEvent('click');
  assert.equal(pauseBtn.textContent, 'Pausar');
  assert.equal(env.activeIntervalCount, 1);

  const cancelsBeforeStop = env.cancelCount;
  stopBtn.dispatchEvent('click');
  assert.equal(env.activeIntervalCount, 0);
  assert.equal(env.cancelCount, cancelsBeforeStop + 1);
  assert.equal(label.textContent, 'Inhala');
  assert.equal(roundProgress.textContent, 'Ronda 1 de 3');

  widget.destroy();
  assert.equal(container.children.length, 0);
});

test('integra el temporizador de intervalos en Apneas y pausa/cancela al salir de la sección', () => {
  const saved = new Map(['window', 'document', 'Element', 'HTMLButtonElement', 'MutationObserver', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));
  const env = createFakeEnvironment();
  const fakeDoc = createFakeDomDocument();
  const observers = [];
  const root = fakeDoc.createElement('section');
  const intervalSlot = fakeDoc.createElement('div');
  const resumeBtn = fakeDoc.createElement('button');
  resumeBtn.dataset.apneaAction = 'resume';
  root.append(resumeBtn, intervalSlot);
  const input = (value) => {
    const el = fakeDoc.createElement('input');
    el.value = value;
    el.checkValidity = () => true;
    return el;
  };
  const viewMente = { classList: { contains: () => true } };
  const elements = {
    'mente-apnea-panel': root,
    'apnea-interval-engine': intervalSlot,
    'view-mente': viewMente,
    'apnea-pb': input('90'),
    'apnea-intensity': input('50'),
    'apnea-intensity-value': fakeDoc.createElement('strong'),
    'apnea-preparation': input('4-6'),
    'apnea-preparation-seconds': input('120'),
    'apnea-inhale': input('4'),
    'apnea-exhale': input('6'),
    'apnea-canvas': fakeDoc.createElement('canvas'),
    'apnea-phase': fakeDoc.createElement('div'),
    'apnea-clock': fakeDoc.createElement('div'),
    'apnea-next': fakeDoc.createElement('div'),
    'apnea-runner': fakeDoc.createElement('div'),
    'apnea-marks': fakeDoc.createElement('p')
  };
  fakeDoc.getElementById = (id) => elements[id] ?? null;

  globalThis.Element = root.constructor;
  globalThis.HTMLButtonElement = root.constructor;
  globalThis.SpeechSynthesisUtterance = env.host.SpeechSynthesisUtterance;
  globalThis.MutationObserver = class {
    constructor(cb) { this.cb = cb; observers.push(cb); }
    observe() {}
  };
  globalThis.document = fakeDoc;
  globalThis.window = env.host;

  try {
    createApneaFeature({
      getDatabase: () => ({}),
      savePersonalBest() {},
      saveSession() {},
      runAction: (action) => action()
    });

    const startBtn = intervalSlot.querySelector('[data-interval-action="start"]');
    const pauseBtn = intervalSlot.querySelector('[data-interval-action="toggle-pause"]');
    const roundProgress = intervalSlot.querySelector('[data-interval-role="round-progress"]');
    assert.ok(startBtn);
    assert.equal(roundProgress.textContent, 'Ronda 1 de 4');

    startBtn.dispatchEvent('click');
    assert.equal(env.activeIntervalCount, 1);
    assert.equal(env.spoken[0].text, 'Inhala');
    assert.equal(env.spoken[0].lang, 'es-ES');

    // Al ocultar la sección de Apneas se pausa el motor y se cancela speechSynthesis.
    const cancelsBeforeExit = env.cancelCount;
    root.hidden = true;
    observers.forEach((cb) => cb());
    assert.equal(env.activeIntervalCount, 0);
    assert.equal(env.cancelCount, cancelsBeforeExit + 1);
    assert.equal(pauseBtn.textContent, 'Reanudar');
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

test('integra el temporizador de intervalos en Hipopresivos y pausa/cancela al cambiar de pestaña', () => {
  const saved = new Map(['window', 'document', 'MutationObserver', 'SpeechSynthesisUtterance']
    .map((key) => [key, globalThis[key]]));
  const env = createFakeEnvironment();
  const fakeDoc = createFakeDomDocument();
  const root = fakeDoc.createElement('section');
  const tabPractica = fakeDoc.createElement('button');
  tabPractica.dataset.hypopressiveTab = 'practica';
  tabPractica.classList = { toggle() {} };
  const tabAcademia = fakeDoc.createElement('button');
  tabAcademia.dataset.hypopressiveTab = 'academia';
  tabAcademia.classList = { toggle() {} };
  const content = fakeDoc.createElement('div');
  root.append(tabPractica, tabAcademia, content);

  const viewMente = { classList: { contains: () => true } };
  const elements = {
    'mente-hypopressive-panel': root,
    'hypopressive-content': content,
    'view-mente': viewMente
  };
  fakeDoc.getElementById = (id) => elements[id] ?? null;

  globalThis.SpeechSynthesisUtterance = env.host.SpeechSynthesisUtterance;
  globalThis.MutationObserver = class { observe() {} };
  globalThis.document = fakeDoc;
  globalThis.window = env.host;

  try {
    const feature = createHypopressiveFeature({
      saveWeek() {},
      saveCustomExercise() {},
      deleteCustomExercise() {},
      savePhoto() {},
      saveLink() {},
      deleteLink() {},
      saveQuizScore() {},
      saveAssessment() {},
      saveSession() {},
      runAction: (action) => action()
    });
    feature.render({});

    // Abre la pestaña Practicar y arranca el temporizador de intervalos integrado.
    tabPractica.dispatchEvent('click');
    const startBtn = content.querySelector('[data-interval-action="start"]');
    const roundProgress = content.querySelector('[data-interval-role="round-progress"]');
    assert.ok(startBtn);
    assert.equal(roundProgress.textContent, 'Ronda 1 de 3');

    startBtn.dispatchEvent('click');
    assert.equal(env.activeIntervalCount, 1);
    assert.equal(env.spoken[0].text, 'Inhala');

    // Al cambiar a otra pestaña de Hipopresivos se pausa y limpia intervalo + voz.
    const cancelsBeforeTabSwitch = env.cancelCount;
    tabAcademia.dispatchEvent('click');
    assert.equal(env.activeIntervalCount, 0);
    assert.equal(env.cancelCount, cancelsBeforeTabSwitch + 1);
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
