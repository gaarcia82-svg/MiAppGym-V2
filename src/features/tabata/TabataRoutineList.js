/**
 * Modales de catálogo de rutinas guardadas/predefinidas, historial y ajustes rápidos de Tábata.
 */
import {
  TABATA_PRESET_ROUTINES,
  formatTabataClock,
  summarizeTabataConfig
} from './TabataData.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

export function createTabataRoutineListDialog({
  root,
  runAction,
  getSavedRoutines,
  onSelectRoutine,
  onStartRoutine,
  onDeleteRoutine
}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog tb-modal';
  dialog.setAttribute('aria-labelledby', 'tabata-routines-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Rutinas Tábata / HIIT');
  title.id = 'tabata-routines-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const body = createElement('div', 'list-stack mt-1');
  body.style.maxHeight = '64vh';
  body.style.overflowY = 'auto';

  dialog.append(head, body);
  root.append(dialog);

  function buildRoutineCard(routine, { saved = false } = {}) {
    const info = summarizeTabataConfig(routine);
    const card = createElement('article', 'tb-routine-item');
    const top = createElement('div', 'flex-between');
    top.append(
      createElement('strong', '', routine.name),
      createElement('span', 'muted', formatTabataClock(info.totalSeconds))
    );
    const details = createElement(
      'small',
      'muted',
      `${routine.workSeconds}s trabajo / ${routine.restSeconds}s descanso · ${routine.cycles} ciclos × ${routine.sets} ${routine.sets === 1 ? 'serie' : 'series'} · ${info.totalIntervals} intervalos`
    );
    card.append(top, details);
    if (routine.description) {
      card.append(createElement('small', '', routine.description));
    }
    if (routine.exerciseNote) {
      card.append(createElement('small', 'muted', `Ejercicios: ${routine.exerciseNote}`));
    }

    const actions = createElement('div', 'tb-routine-actions');
    const loadBtn = createElement('button', 'btn-outline-full', 'Cargar en editor');
    loadBtn.type = 'button';
    loadBtn.style.flex = '1';
    loadBtn.addEventListener('click', () => runAction(() => {
      dialog.close();
      onSelectRoutine(routine);
    }));

    const startBtn = createElement('button', 'btn-primary-full', '▶ Iniciar');
    startBtn.type = 'button';
    startBtn.style.flex = '1';
    startBtn.addEventListener('click', () => runAction(() => {
      dialog.close();
      onStartRoutine(routine);
    }));

    actions.append(loadBtn, startBtn);

    if (saved) {
      const delBtn = createElement('button', 'btn-ghost-sm', '🗑️');
      delBtn.type = 'button';
      delBtn.setAttribute('aria-label', `Eliminar rutina ${routine.name}`);
      delBtn.addEventListener('click', () => {
        confirmAction(`¿Eliminar la rutina guardada "${routine.name}"?`, () => {
          onDeleteRoutine(routine.id);
          renderList();
        }, runAction);
      });
      actions.append(delBtn);
    }

    card.append(actions);
    return card;
  }

  function renderList() {
    body.replaceChildren();
    const saved = getSavedRoutines();

    body.append(createElement('p', 'tb-timeline-group-title', `Mis rutinas guardadas (${saved.length})`));
    if (!saved.length) {
      body.append(createElement('p', 'muted', 'Aún no has guardado rutinas propias. Pulsa "+ Guardar" para conservar tu configuración actual.'));
    } else {
      saved.forEach((routine) => body.append(buildRoutineCard(routine, { saved: true })));
    }

    body.append(createElement('p', 'tb-timeline-group-title', 'Plantillas predefinidas'));
    TABATA_PRESET_ROUTINES.forEach((routine) => body.append(buildRoutineCard(routine, { saved: false })));
  }

  return {
    open() {
      renderList();
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}

export function createTabataHistoryDialog({ root, runAction, getHistory, onClearHistory }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog tb-modal';
  dialog.setAttribute('aria-labelledby', 'tabata-history-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Historial Tábata / HIIT');
  title.id = 'tabata-history-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const summary = createElement('div', 'tb-modal-summary', '');
  const list = createElement('div', 'list-stack');
  list.style.maxHeight = '54vh';
  list.style.overflowY = 'auto';

  const clearBtn = createElement('button', 'btn-outline-full mt-1', '🗑️ Borrar historial');
  clearBtn.type = 'button';
  clearBtn.addEventListener('click', () => {
    confirmAction('¿Borrar el historial local del temporizador Tábata?', () => {
      onClearHistory();
      renderHistory();
    }, runAction);
  });

  dialog.append(head, summary, list, clearBtn);
  root.append(dialog);

  function renderHistory() {
    const items = getHistory();
    const totalSeconds = items.reduce((acc, item) => acc + item.durationSeconds, 0);
    summary.textContent = `${items.length} ${items.length === 1 ? 'sesión' : 'sesiones'} · Tiempo acumulado: ${formatTabataClock(totalSeconds)}`;
    clearBtn.hidden = items.length === 0;
    list.replaceChildren();

    if (!items.length) {
      list.append(createElement('p', 'muted', 'Todavía no has completado ninguna sesión de Tábata.'));
      return;
    }

    items.slice(0, 60).forEach((item) => {
      const row = createElement('article', 'tb-routine-item');
      const top = createElement('div', 'flex-between');
      top.append(
        createElement('strong', '', `${item.completed ? '✅' : '⏱️'} ${item.name}`),
        createElement('span', 'muted', `${item.fecha} ${item.hora}`)
      );
      row.append(
        top,
        createElement(
          'small',
          'muted',
          `Duración: ${formatTabataClock(item.durationSeconds)} · ${item.completedIntervals}/${item.totalIntervals} intervalos · ${item.sets} ${item.sets === 1 ? 'serie' : 'series'}`
        )
      );
      list.append(row);
    });
  }

  return {
    open() {
      renderHistory();
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}

export function createTabataSettingsDialog({
  root,
  runAction,
  getSettings,
  onChangeSetting,
  onTestSound
}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog tb-modal';
  dialog.setAttribute('aria-labelledby', 'tabata-settings-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Ajustes de Tábata');
  title.id = 'tabata-settings-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const fields = createElement('div', 'mt-1');
  const checkboxes = {};

  [
    ['voiceEnabled', 'Voz de entrenador en español'],
    ['lastTenCountdown', 'Cuenta atrás últimos 10 segundos'],
    ['transitionBeeps', 'Pitidos de transición 3-2-1 y arranque'],
    ['motivation30s', 'Motivación cada 30 s en fases largas'],
    ['vibration', 'Vibración al cambiar de intervalo']
  ].forEach(([key, labelText]) => {
    const row = createElement('label', 'tb-setting-row');
    row.append(createElement('span', '', labelText));
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.addEventListener('change', () => runAction(() => onChangeSetting(key, input.checked)));
    checkboxes[key] = input;
    row.append(input);
    fields.append(row);
  });

  const testBtn = createElement('button', 'btn-outline-full mt-1', '🔔 Probar voz y sonido');
  testBtn.type = 'button';
  testBtn.addEventListener('click', () => runAction(() => onTestSound()));

  dialog.append(head, fields, testBtn);
  root.append(dialog);

  return {
    open() {
      const current = getSettings();
      Object.entries(checkboxes).forEach(([key, input]) => {
        input.checked = Boolean(current[key]);
      });
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}
