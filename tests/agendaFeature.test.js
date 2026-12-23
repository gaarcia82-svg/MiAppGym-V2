import assert from 'node:assert/strict';
import test from 'node:test';
import { createAgendaFeature } from '../src/features/agenda/agendaFeature.js';

class ElementStub {
  constructor() {
    this.listeners = {};
    this.dataset = {};
    this.value = '';
    this.children = [];
    this.classList = { toggle() {} };
  }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  dispatch(type, event = {}) { for (const listener of this.listeners[type] ?? []) listener(event); }
  setAttribute(name, value) {
    if (name.startsWith('data-')) {
      const key = name.slice(5).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      this.dataset[key] = value;
    }
  }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  querySelectorAll() { return []; }
  closest() { return this; }
}

function setup() {
  const originals = { document: globalThis.document, window: globalThis.window, Element: globalThis.Element, HTMLButtonElement: globalThis.HTMLButtonElement };
  const elements = new Map();
  const get = (id) => {
    if (!elements.has(id)) elements.set(id, new ElementStub());
    return elements.get(id);
  };
  const dialog = get('live-confirm-dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.addEventListener = (_type, listener) => { dialog.onClose = listener; };
  dialog.close = (value) => { dialog.open = false; dialog.returnValue = value; dialog.onClose(); };
  globalThis.document = { querySelector: () => get('root'), getElementById: get, createElement: () => new ElementStub() };
  globalThis.window = { setTimeout: () => {} };
  globalThis.Element = ElementStub;
  globalThis.HTMLButtonElement = ElementStub;
  const deleted = [];
  const savedPages = [];
  const feature = createAgendaFeature({
    addNote() {}, addReminder() {}, deleteNote: (index) => deleted.push(['note', index]),
    copyTaskToPage() {}, deletePage() {}, dictate() {}, moveTask() {}, notify() {},
    savePage(input) { savedPages.push(input); return { id: 'page-1', titulo: input.title, texto: input.text }; },
    deleteReminder: (index) => deleted.push(['reminder', index]), toggleReminder() {}, showScreen() {},
    runAction: (action) => action()
  });

  return {
    get, dialog, feature, deleted, savedPages,
    restore() {
      for (const [key, value] of Object.entries(originals)) {
        if (value === undefined) delete globalThis[key];
        else globalThis[key] = value;
      }
    }
  };
}

test('guarda hojas sin depender de haber creado notas y sin duplicar guardados', () => {
  const { get, feature, savedPages, restore } = setup();
  try {
    feature.render({});
    get('agenda-page-title').value = 'Ideas';
    get('agenda-page-text').value = 'Contenido';
    get('agenda-page-form').dispatch('submit', { preventDefault() {} });
    assert.equal(savedPages.length, 1);
    get('agenda-note-form').dispatch('submit', { preventDefault() {} });
    get('agenda-note-form').dispatch('submit', { preventDefault() {} });
    get('agenda-page-form').dispatch('submit', { preventDefault() {} });
    assert.equal(savedPages.length, 2);
  } finally {
    restore();
  }
});

test('muestra numeradas y tachadas las tareas completadas del día', () => {
  const { get, feature, restore } = setup();
  try {
    const date = new Date();
    const iso = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
    feature.render({ agenda: [
      { fecha: iso, texto: 'Completada', tipo: 'tarea', hecho: true },
      { fecha: iso, texto: 'Pendiente', tipo: 'tarea', hecho: false }
    ] });
    const rows = get('agenda-reminder-list').children;
    assert.equal(rows.length, 2);
    assert.match(rows[0].className, /agenda-reminder-done/);
    assert.equal(rows[0].children[0].textContent, '1.');
    assert.equal(rows[1].children[0].textContent, '2.');
  } finally {
    restore();
  }
});

test('desliza el calendario antes y después de guardar notas sin duplicar gestos', () => {
  const { get, feature, restore } = setup();
  try {
    feature.render({});
    const grid = get('agenda-calendar-grid');
    const selected = () => get('agenda-done-date').value;
    const month = (date) => Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7));
    const swipe = (x, y) => {
      grid.dispatch('pointerdown', { pointerType: 'touch', isPrimary: true, pointerId: 1, clientX: 200, clientY: 100 });
      grid.dispatch('pointerup', { pointerId: 1, clientX: 200 + x, clientY: 100 + y });
    };
    const start = selected();
    swipe(-100, 0);
    const next = selected();
    assert.equal(month(next), month(start) + 1);
    swipe(0, 100);
    assert.equal(selected(), next);
    get('agenda-note-form').dispatch('submit', { preventDefault() {} });
    get('agenda-note-form').dispatch('submit', { preventDefault() {} });
    swipe(-100, 0);
    assert.equal(month(selected()), month(next) + 1);
  } finally {
    restore();
  }
});

test('permite confirmar borrados tras reordenar propiedades, pero no tras cambiar el registro', () => {
  const { get, dialog, feature, deleted, restore } = setup();
  try {
    const record = { fecha: '2026-03-10', texto: 'Cita', tipo: 'cita', fechasHechas: { b: false, a: true } };
    feature.render({ agenda: [record] });
    const button = new ElementStub();
    button.dataset = { agendaAction: 'delete-reminder', index: '0' };
    get('root').dispatch('click', { target: button });
    feature.render({ agenda: [{ tipo: 'cita', fechasHechas: { a: true, b: false }, texto: 'Cita', fecha: '2026-03-10' }] });
    dialog.close('confirm');
    assert.deepEqual(deleted, [['reminder', 0]]);

    feature.render({ agenda: [record] });
    get('root').dispatch('click', { target: button });
    feature.render({ agenda: [{ ...record, texto: 'Otra cita' }] });
    assert.throws(() => dialog.close('confirm'), /cambió/);
    assert.equal(deleted.length, 1);
  } finally {
    restore();
  }
});
