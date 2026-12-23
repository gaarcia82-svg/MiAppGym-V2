import assert from 'node:assert/strict';
import test from 'node:test';
import { createHomeNavigationFeature } from '../src/features/dashboard/homeNavigationFeature.js';

function setup() {
  const listeners = new Map();
  const root = {
    addEventListener(type, listener, capture = false) {
      const entries = listeners.get(type) ?? [];
      entries.push({ listener, capture });
      listeners.set(type, entries);
    }
  };
  const navigation = [];
  createHomeNavigationFeature({
    root,
    showScreen: (destination) => navigation.push(destination),
    selectMentePanel: (panel) => navigation.push(panel),
    selectAgendaPanel: (panel) => navigation.push(panel)
  });
  const classes = new Set();
  const row = {
    scrollLeft: 100,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name)
    },
    setPointerCapture(id) { this.captured = id; }
  };
  class Card {
    constructor() { this.dataset = { homeDestination: 'mente', homePanel: 'breathing' }; }
    closest(selector) {
      if (selector === '.home-carousel') return row;
      if (selector === '[data-home-destination]') return this;
      return null;
    }
  }
  const card = new Card();
  function dispatch(type, options = {}) {
    const event = {
      target: card, pointerId: 1, pointerType: 'touch', button: 0, clientX: 100,
      preventDefault() { this.defaultPrevented = true; },
      stopPropagation() { this.stopped = true; },
      ...options
    };
    const entries = listeners.get(type) ?? [];
    for (const { listener } of [...entries].sort((a, b) => Number(b.capture) - Number(a.capture))) {
      listener(event);
      if (event.stopped) break;
    }
    return event;
  }
  return { root, row, card, classes, navigation, dispatch, Card };
}

test('deja los gestos táctiles al navegador y conserva la apertura de tarjetas', () => {
  const { root, row, classes, navigation, dispatch, Card } = setup();
  assert.match(root.innerHTML, /touch-action:pan-x pan-y/);
  dispatch('pointerdown');
  dispatch('pointermove', { clientX: 40 });
  dispatch('pointercancel');
  assert.equal(row.scrollLeft, 100);
  assert.equal(row.captured, undefined);
  assert.equal(classes.has('is-dragging'), false);

  const previousElement = globalThis.Element;
  globalThis.Element = Card;
  try {
    dispatch('pointerdown');
    dispatch('pointerup');
    assert.equal(dispatch('click').defaultPrevented, undefined);
    assert.deepEqual(navigation, ['breathing', 'mente']);
  } finally {
    if (previousElement === undefined) delete globalThis.Element;
    else globalThis.Element = previousElement;
  }
});

test('mantiene el arrastre con ratón sin convertirlo en clic y limpia una cancelación', () => {
  const { row, classes, dispatch } = setup();
  dispatch('pointerdown', { pointerType: 'mouse' });
  dispatch('pointermove', { pointerType: 'mouse', clientX: 60 });
  assert.equal(row.scrollLeft, 140);
  assert.equal(row.captured, 1);
  dispatch('pointerup', { pointerType: 'mouse' });
  assert.equal(classes.has('is-dragging'), false);
  assert.equal(dispatch('click').defaultPrevented, true);

  dispatch('pointerdown', { pointerType: 'mouse' });
  dispatch('pointermove', { pointerType: 'mouse', clientX: 50 });
  dispatch('pointercancel', { pointerType: 'mouse' });
  assert.equal(classes.has('is-dragging'), false);
  const previousElement = globalThis.Element;
  globalThis.Element = class {};
  try {
    assert.equal(dispatch('click').defaultPrevented, undefined);
  } finally {
    if (previousElement === undefined) delete globalThis.Element;
    else globalThis.Element = previousElement;
  }
});

test('ofrece acceso a Yoga desde la portada y abre su panel', () => {
  const { root, card, navigation, dispatch, Card } = setup();
  assert.match(root.innerHTML, /data-home-destination="mente" data-home-panel="yoga"/);
  card.dataset.homePanel = 'yoga';
  const previousElement = globalThis.Element;
  globalThis.Element = Card;
  try {
    dispatch('click');
    assert.deepEqual(navigation, ['yoga', 'mente']);
  } finally {
    if (previousElement === undefined) delete globalThis.Element;
    else globalThis.Element = previousElement;
  }
});

test('la sección de organización muestra solo Agenda y Diario', () => {
  const { root } = setup();
  const section = root.innerHTML.match(/<section class="home-category" aria-labelledby="home-organize-title">([\s\S]*?)<\/section>/);
  assert.ok(section);
  const panels = [...section[1].matchAll(/data-home-destination="agenda" data-home-panel="([^"]+)"/g)]
    .map((match) => match[1]);
  assert.deepEqual(panels, ['agenda', 'diary']);
  assert.equal((section[1].match(/class="visual-card /g) ?? []).length, 2);
});
