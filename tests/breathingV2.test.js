/**
 * Pruebas automatizadas del módulo Respiración Inmersiva V2 y audio ambiente procedural.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BREATHING_DEFAULT_EXERCISES,
  BREATHING_DEFAULT_SETTINGS,
  normalizeCustomPattern,
  normalizeSettings,
  summarizeTechnique
} from '../src/features/breathing/BreathingData.js';
import { breathingOrbScale, createBreathingPlayer } from '../src/features/breathing/BreathingPlayer.js';
import { createAudioAmbientService } from '../src/services/audioAmbientService.js';

function createFakeAmbientAudioContext() {
  const created = { closed: 0, suspended: 0, resumed: 0, stoppedSources: 0, gainValues: [] };
  class FakeAudioContext {
    constructor() {
      this.state = 'suspended';
      this.currentTime = 0;
      this.sampleRate = 8000;
      this.destination = {};
    }
    resume() {
      created.resumed += 1;
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() {
      created.suspended += 1;
      this.state = 'suspended';
      return Promise.resolve();
    }
    close() {
      created.closed += 1;
      this.state = 'closed';
      return Promise.resolve();
    }
    createBuffer(channels, length) {
      const data = Array.from({ length: channels }, () => new Float32Array(length));
      return { getChannelData: (index) => data[index] };
    }
    createBufferSource() {
      return {
        buffer: null,
        loop: false,
        connect() {},
        disconnect() {},
        start() {},
        stop() { created.stoppedSources += 1; }
      };
    }
    createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: { value: 0 },
        Q: { value: 0 },
        connect() {},
        disconnect() {}
      };
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 0 },
        connect() {},
        disconnect() {},
        start() {},
        stop() { created.stoppedSources += 1; }
      };
    }
    createGain() {
      return {
        gain: {
          value: 0,
          setValueAtTime(v) { this.value = v; created.gainValues.push(v); },
          cancelScheduledValues() {},
          exponentialRampToValueAtTime(v) { this.value = v; created.gainValues.push(v); },
          setTargetAtTime(v) { this.value = v; created.gainValues.push(v); }
        },
        connect() {},
        disconnect() {}
      };
    }
  }
  return { FakeAudioContext, created };
}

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
  }
  addEventListener(type, listener) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(listener);
  }
  removeEventListener(type, listener) {
    const list = this.listeners.get(type) || [];
    this.listeners.set(type, list.filter((fn) => fn !== listener));
  }
  dispatchEvent(event) {
    const list = this.listeners.get(event.type) || [];
    list.forEach((fn) => fn(event));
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
  constructor() {
    super('input');
  }
}

test('breathingOrbScale expande al inhalar, mantiene alto en holdIn, contrae al exhalar y mantiene bajo en holdOut', () => {
  assert.equal(breathingOrbScale('inhale', 0), 0.88);
  assert.equal(breathingOrbScale('inhale', 1), 1.55);
  assert.equal(breathingOrbScale('holdIn', 0.5), 1.55);
  assert.equal(breathingOrbScale('exhale', 0), 1.55);
  assert.equal(breathingOrbScale('exhale', 1), 0.88);
  assert.equal(breathingOrbScale('holdOut', 0.5), 0.88);
});

test('los ejercicios por defecto y patrones personalizados usan UTF-8 limpio y validan fases', () => {
  for (const exercise of BREATHING_DEFAULT_EXERCISES) {
    assert.ok(!exercise.symbol.includes('?'), `Símbolo corrupto en ${exercise.id}`);
    assert.ok(!exercise.name.includes('\uFFFD'), `UTF-8 roto en ${exercise.id}`);
    assert.ok(summarizeTechnique(exercise).length > 0);
  }
  const wolf = BREATHING_DEFAULT_EXERCISES.find((e) => e.id === 'wolf-breathing');
  assert.ok(wolf.phases.some((phase) => phase.id === 'holdOut'));

  const custom = normalizeCustomPattern({
    name: 'Mi calma',
    inhaleSeconds: 4,
    holdInSeconds: 2,
    exhaleSeconds: 6,
    holdOutSeconds: 2,
    cycles: 5
  });
  assert.equal(custom.phases.length, 4);
  assert.equal(custom.phases[3].id, 'holdOut');
  assert.throws(() => normalizeCustomPattern({ name: '   ', inhaleSeconds: 4, exhaleSeconds: 4, cycles: 5 }), /nombre/);
  assert.equal(normalizeSettings({ ambientVolume: 9 }).ambientVolume, 1);
});

test('audioAmbientService genera lluvia procedural offline, regula volumen y libera recursos', async () => {
  const originalAudioContext = globalThis.AudioContext;
  const { FakeAudioContext, created } = createFakeAmbientAudioContext();
  globalThis.AudioContext = FakeAudioContext;
  try {
    const service = createAudioAmbientService();
    await service.start({ preset: 'forest-rain', initialVolume: 0.6 });
    assert.equal(service.isPlaying, true);
    assert.equal(service.presetId, 'forest-rain');
    service.setVolume(0.35);
    assert.equal(service.volume, 0.35);
    service.pause({ fadeOutMs: 0 });
    assert.equal(service.isPlaying, false);
    await service.resume();
    assert.equal(service.isPlaying, true);
    assert.ok(created.resumed >= 1);
    service.setPreset('none');
    assert.equal(service.isPlaying, false);
    service.destroy();
    assert.equal(created.closed, 1);
  } finally {
    if (originalAudioContext === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = originalAudioContext;
  }
});

test('BreathingPlayer conserva el DOM del orbe entre fotogramas, guarda la prueba de apnea y pausa al ocultar la pestaña', () => {
  const originalDocument = globalThis.document;
  const originalElement = globalThis.Element;
  const originalHTMLInputElement = globalThis.HTMLInputElement;
  const originalRAF = globalThis.requestAnimationFrame;
  const originalCAF = globalThis.cancelAnimationFrame;
  const originalDateNow = Date.now;

  const docListeners = new Map();
  let now = 10_000;
  Date.now = () => now;

  let rafCallback = null;
  globalThis.requestAnimationFrame = (cb) => { rafCallback = cb; return 1; };
  globalThis.cancelAnimationFrame = () => { rafCallback = null; };
  globalThis.Element = FakeElement;
  globalThis.HTMLInputElement = FakeInputElement;
  globalThis.document = {
    hidden: false,
    createElement(tag) {
      return tag.toLowerCase() === 'input' ? new FakeInputElement() : new FakeElement(tag);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      docListeners.set(type, (docListeners.get(type) || []).filter((f) => f !== fn));
    }
  };

  try {
    const root = new FakeElement('div');
    const savedRecords = [];
    const settings = { ...BREATHING_DEFAULT_SETTINGS, voiceGuidance: false, ambientPreset: 'none' };
    const player = createBreathingPlayer({
      root,
      runAction: (fn) => fn(),
      getSettings: () => settings,
      onSessionCompleted: (record) => savedRecords.push(record)
    });

    player.start({
      id: 'box-breathing',
      name: 'Caja',
      type: 'default',
      softColor: '#dbeafe',
      strongColor: '#1d4ed8',
      isApneaTest: false,
      phases: [
        { id: 'inhale', label: 'Inhala', seconds: 4 },
        { id: 'holdIn', label: 'Mantén', seconds: 4 },
        { id: 'exhale', label: 'Exhala', seconds: 4 },
        { id: 'holdOut', label: 'Vacío', seconds: 4 }
      ],
      targetMode: 'cycles',
      targetValue: 2,
      ambientEnabled: false
    });

    const panel = root.children[0];
    const orbBefore = panel.querySelector('.breath-orb');
    now += 2000;
    rafCallback?.();
    const orbAfter = panel.querySelector('.breath-orb');
    assert.strictEqual(orbBefore, orbAfter, 'El orbe no debe destruirse ni reconstruirse en cada frame');

    // Al ocultar la pestaña se pausa automáticamente
    globalThis.document.hidden = true;
    (docListeners.get('visibilitychange') || []).forEach((fn) => fn());
    assert.ok(panel.querySelector('.breath-phase').textContent.includes('Pausado'));
    globalThis.document.hidden = false;

    // Prueba de contención (apnea): debe permitir guardar la marca
    player.start({
      id: 'breath-holding-test',
      name: 'Prueba de Contención',
      type: 'default',
      softColor: '#e2e8f0',
      strongColor: '#334155',
      isApneaTest: true,
      phases: [],
      targetMode: 'none',
      targetValue: 0,
      ambientEnabled: false
    });
    now += 15_000;
    rafCallback?.();
    const finishBtn = panel.querySelector('[data-player-action="finish"]');
    assert.equal(finishBtn.disabled, false);
    panel.dispatchEvent({ type: 'click', target: finishBtn });

    assert.equal(savedRecords.length, 1);
    assert.equal(savedRecords[0].techniqueId, 'breath-holding-test');
    assert.equal(savedRecords[0].apneaSeconds, 15);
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
