import { BREATHING_DEFAULT_SETTINGS } from './BreathingData.js';
import { confirmAction } from '../../ui/confirmAction.js';

export function createBreathingSettings({
  root,
  getSettings,
  onChange,
  onTestSound = () => {},
  onClearProgress,
  onRestoreDefaults,
  runAction
}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog breath-settings-modal';
  dialog.innerHTML = `
    <form class="breath-settings-form" method="dialog">
      <div class="flex-between">
        <h3>Ajustes de Respiración</h3>
        <button type="button" class="btn-ghost-sm" data-settings-action="close">Cerrar ✕</button>
      </div>
      <fieldset>
        <legend>Sonido y vibración</legend>
        <label class="inline-check"><input type="checkbox" data-setting="voiceGuidance"> Respiración guiada por voz</label>
        <label class="inline-check"><input type="checkbox" data-setting="voiceCountdown"> Cuenta atrás por voz (últimos 3 s)</label>
        <label>Sonido de naturaleza
          <select data-setting="ambientPreset">
            <option value="forest-rain">Lluvia en el bosque</option>
            <option value="rain-woods">Bosque lluvioso</option>
            <option value="none">Ninguno</option>
          </select>
        </label>
        <label class="inline-check"><input type="checkbox" data-setting="vibration"> Aviso con vibración</label>
        <button type="button" class="btn-ghost-sm" data-settings-action="test-sound">🔔 Probar voz y sonido</button>
      </fieldset>

      <fieldset>
        <legend>Ejercicio</legend>
        <label class="inline-check"><input type="checkbox" data-setting="instantStart"> Empezar instantáneamente</label>
        <label class="inline-check"><input type="checkbox" data-setting="hideCountdown"> Ocultar cuenta atrás</label>
        <label class="inline-check"><input type="checkbox" data-setting="hideTotalTimer"> Esconder temporizador total</label>
        <label class="inline-check"><input type="checkbox" data-setting="ambientEnabledByDefault"> Sonido ambiente activado por defecto</label>
      </fieldset>

      <fieldset>
        <legend>Datos</legend>
        <button type="button" class="btn-outline-full" data-settings-action="clear-progress">Borrar historial de sesiones</button>
        <button type="button" class="btn-ghost-sm" data-settings-action="restore-defaults">Restaurar datos por defecto</button>
      </fieldset>

      <div class="breath-settings-actions">
        <button type="button" class="btn-primary-full" data-settings-action="close">Listo</button>
      </div>
    </form>`;
  root.append(dialog);

  function fill() {
    const settings = { ...BREATHING_DEFAULT_SETTINGS, ...getSettings() };
    dialog.querySelectorAll('[data-setting]').forEach((input) => {
      const key = input.dataset.setting;
      if (input instanceof HTMLInputElement && input.type === 'checkbox') {
        input.checked = Boolean(settings[key]);
      }
      if (input instanceof HTMLSelectElement) {
        input.value = String(settings[key] ?? 'none');
      }
    });
  }

  dialog.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    const key = target.dataset.setting;
    if (!key) return;
    runAction(() => {
      const value = target instanceof HTMLInputElement && target.type === 'checkbox' ? target.checked : target.value;
      onChange(key, value);
    });
  });

  dialog.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-settings-action]')?.dataset.settingsAction;
    if (!action) return;
    runAction(() => {
      if (action === 'test-sound') {
        onTestSound();
      }
      if (action === 'clear-progress') {
        dialog.close();
        confirmAction('¿Borrar todo el historial local de sesiones de respiración?', () => {
          onClearProgress();
        }, runAction);
      }
      if (action === 'restore-defaults') {
        dialog.close();
        confirmAction('¿Restaurar ajustes, patrones personalizados e historial de respiración por defecto?', () => {
          onRestoreDefaults();
        }, runAction);
      }
      if (action === 'close') dialog.close();
    });
  });

  return {
    open() {
      fill();
      dialog.showModal();
    },
    destroy() {
      dialog.close();
      dialog.remove();
    }
  };
}
