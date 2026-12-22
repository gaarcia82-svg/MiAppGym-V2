import assert from 'node:assert/strict';
import test from 'node:test';
import { confirmAction } from '../src/ui/confirmAction.js';

test('solo ejecuta la acción confirmada y rechaza confirmaciones simultáneas', () => {
  const original = globalThis.document;
  const message = {};
  let onClose;
  const dialog = {
    open: false,
    returnValue: '',
    showModal() { this.open = true; },
    addEventListener(_type, listener) { onClose = listener; },
    close(value) { this.returnValue = value; this.open = false; onClose(); }
  };
  globalThis.document = { getElementById: (id) => id === 'live-confirm-dialog' ? dialog : message };
  let calls = 0;
  const runAction = (action) => action();
  try {
    confirmAction('¿Continuar?', () => { calls += 1; }, runAction);
    assert.equal(message.textContent, '¿Continuar?');
    assert.throws(() => confirmAction('Otra', () => {}, runAction), /pendiente/);
    dialog.close('cancel');
    assert.equal(calls, 0);
    confirmAction('¿Continuar?', () => { calls += 1; }, runAction);
    dialog.close('confirm');
    assert.equal(calls, 1);
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});
