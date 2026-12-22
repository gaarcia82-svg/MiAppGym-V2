/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra diary, seg?n el nombre del modulo.
 */
import { readDiaryEntries } from '../../domain/diary.js';
import { createElement } from '../../ui/dom.js';

/** Presenta fechas ISO del diario de acuerdo con la zona local del dispositivo. */
function formatDiaryDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return String(value || '');
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-ES');
}

/** Encapsula la escritura y consulta del diario nocturno local. */
export function createDiaryFeature({ saveEntry, dictate, runAction }) {
  const panel = document.getElementById('agenda-diary-panel');
  const form = document.getElementById('diary-entry-form');
  const healthInput = document.getElementById('diary-health');
  const healthValue = document.getElementById('diary-health-value');
  const list = document.getElementById('diary-entry-list');

  /** Renderiza las entradas más recientes conservando texto como contenido seguro. */
  function render(database) {
    const entries = readDiaryEntries(database);
    list.replaceChildren();
    if (!entries.length) {
      list.append(createElement('p', 'muted', 'Aún no hay entradas nocturnas.'));
      return;
    }

    entries.forEach((entry) => {
      const row = createElement('article', 'item-row diary-entry-row');
      const details = createElement('div', 'diary-entry-details');
      details.append(
        createElement('strong', '', `${formatDiaryDate(entry.fecha)} · Salud ${entry.salud || '—'}/5`)
      );
      if (entry.buenas) {
        details.append(createElement('p', '', `3 cosas buenas: ${entry.buenas}`));
      }
      if (entry.mejora) {
        details.append(createElement('p', 'muted', `A mejorar: ${entry.mejora}`));
      }
      row.append(details);
      list.append(row);
    });
  }

  /** Mantiene sincronizado el valor visible con el selector de salud. */
  function handleHealthInput() {
    healthValue.textContent = healthInput.value;
  }

  /** Guarda el registro del día y limpia solo los campos de texto. */
  function handleSubmit(event) {
    event.preventDefault();
    runAction(() => {
      saveEntry({
        health: healthInput.value,
        positives: document.getElementById('diary-positives').value,
        improvement: document.getElementById('diary-improvement').value
      });
      document.getElementById('diary-positives').value = '';
      document.getElementById('diary-improvement').value = '';
    });
  }

  /** Inicia el dictado en el campo asociado al botón de micrófono. */
  function handleDictation(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-diary-action="dictate"]');
    if (!(button instanceof HTMLButtonElement)) return;
    runAction(() => {
      const input = document.getElementById(button.dataset.target);
      if (!(input instanceof HTMLTextAreaElement)) {
        throw new Error('No se encontró el campo de texto para el dictado.');
      }
      dictate(input);
    });
  }

  healthInput.addEventListener('input', handleHealthInput);
  form.addEventListener('submit', handleSubmit);
  panel.addEventListener('click', handleDictation);
  handleHealthInput();

  return { render };
}
