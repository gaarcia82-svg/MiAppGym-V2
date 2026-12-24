import { normalizeCustomPattern } from './BreathingData.js';

export function createCustomBreathingCreator({ root, runAction, onSave }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog breath-custom-modal';
  dialog.innerHTML = `
    <form class="breath-custom-form" method="dialog">
      <div class="flex-between">
        <h3>Nuevo patrón personalizado</h3>
        <button type="button" class="btn-ghost-sm" data-custom-action="cancel">Cerrar ✕</button>
      </div>
      <label>Nombre del ejercicio
        <input name="name" type="text" maxlength="80" placeholder="Ej. Calma nocturna" required>
      </label>
      <label>Descripción breve
        <textarea name="description" maxlength="180" rows="2" placeholder="Para qué te sirve este ritmo"></textarea>
      </label>

      <div class="breath-grid-2">
        <label>Inhalar (s)
          <input name="inhaleSeconds" type="number" min="1" max="60" value="4" required>
        </label>
        <label>Retener lleno (s)
          <input name="holdInSeconds" type="number" min="0" max="60" value="0" required>
        </label>
        <label>Exhalar (s)
          <input name="exhaleSeconds" type="number" min="1" max="60" value="4" required>
        </label>
        <label>Retener vacío (s)
          <input name="holdOutSeconds" type="number" min="0" max="60" value="0" required>
        </label>
      </div>

      <div class="breath-grid-2">
        <label>Ciclos
          <input name="cycles" type="number" min="0" max="120" value="10">
        </label>
        <label>Duración total (min)
          <input name="durationMinutes" type="number" min="0" max="120" value="0">
        </label>
        <label>Símbolo
          <input name="symbol" type="text" maxlength="4" value="✨">
        </label>
        <label>Color principal
          <input name="strongColor" type="color" value="#335C8A">
        </label>
        <label>Color suave
          <input name="softColor" type="color" value="#E5ECF8">
        </label>
      </div>

      <label class="inline-check"><input name="ambientEnabled" type="checkbox" checked> Sonido de fondo activo por defecto</label>

      <div class="breath-settings-actions">
        <button type="submit" class="btn-primary-full">Guardar patrón</button>
        <button type="button" class="btn-outline-full" data-custom-action="cancel">Cancelar</button>
      </div>
      <p class="muted" data-custom-feedback aria-live="polite"></p>
    </form>`;
  root.append(dialog);

  const form = dialog.querySelector('form');
  const feedback = dialog.querySelector('[data-custom-feedback]');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      const payload = Object.fromEntries(new FormData(form).entries());
      payload.ambientEnabled = form.elements.ambientEnabled.checked;
      try {
        const normalized = normalizeCustomPattern(payload);
        onSave(normalized);
        feedback.textContent = 'Patrón guardado.';
        dialog.close();
      } catch (error) {
        feedback.textContent = error instanceof Error ? error.message : 'No se pudo guardar el patrón.';
      }
    });
  });

  dialog.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest('[data-custom-action="cancel"]')) {
      dialog.close();
    }
  });

  return {
    open() {
      feedback.textContent = '';
      form.reset();
      form.elements.inhaleSeconds.value = '4';
      form.elements.holdInSeconds.value = '0';
      form.elements.exhaleSeconds.value = '4';
      form.elements.holdOutSeconds.value = '0';
      form.elements.cycles.value = '10';
      form.elements.durationMinutes.value = '0';
      form.elements.symbol.value = '✨';
      form.elements.softColor.value = '#E5ECF8';
      form.elements.strongColor.value = '#335C8A';
      form.elements.ambientEnabled.checked = true;
      dialog.showModal();
    },
    destroy() {
      dialog.close();
      dialog.remove();
    }
  };
}
