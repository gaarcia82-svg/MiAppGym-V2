/**
 * Modal de vista previa interactiva de la secuencia completa de intervalos Tábata / HIIT.
 */
import { buildTabataSequence, formatTabataClock, formatTabataStepDuration } from './TabataData.js';
import { createElement } from '../../ui/dom.js';

export function createIntervalTimelineModal({ root, onStart }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog tb-modal';
  dialog.setAttribute('aria-labelledby', 'tabata-timeline-title');

  const head = createElement('div', 'flex-between');
  const title = createElement('h3', '', 'Secuencia de intervalos');
  title.id = 'tabata-timeline-title';
  const closeBtn = createElement('button', 'btn-ghost-sm', 'Cerrar ✕');
  closeBtn.type = 'button';
  closeBtn.addEventListener('click', () => dialog.close());
  head.append(title, closeBtn);

  const summary = createElement('div', 'tb-modal-summary', '');
  const list = createElement('div', 'tb-timeline-list');

  const footer = createElement('div', 'btn-row-2 mt-1');
  const startNowBtn = createElement('button', 'btn-primary-full', '▶ Iniciar entrenamiento');
  startNowBtn.type = 'button';
  startNowBtn.addEventListener('click', () => {
    dialog.close();
    onStart?.();
  });
  const backBtn = createElement('button', 'btn-outline-full', 'Volver');
  backBtn.type = 'button';
  backBtn.addEventListener('click', () => dialog.close());
  footer.append(startNowBtn, backBtn);

  dialog.append(head, summary, list, footer);
  root.append(dialog);

  function renderTimeline(config) {
    const seq = buildTabataSequence(config);
    title.textContent = `Secuencia · ${seq.config.name}`;
    summary.textContent = `Número de series: ${seq.totalSets} | Total: ${formatTabataClock(seq.totalSeconds)} • ${seq.totalIntervals} intervalos`;
    list.replaceChildren();

    let lastSet = 0;
    let lastCycle = 0;

    seq.steps.forEach((step) => {
      if (step.type === 'prepare' || step.type === 'work' || step.type === 'rest') {
        if (step.setIndex !== lastSet) {
          lastSet = step.setIndex;
          lastCycle = 0;
          list.append(createElement('p', 'tb-timeline-group-title', `Serie ${step.setIndex}`));
        }
        if (step.cycleIndex !== lastCycle) {
          lastCycle = step.cycleIndex;
          list.append(createElement('p', 'tb-timeline-cycle-title', `Ciclo ${step.cycleIndex}`));
        }
      }

      const row = createElement('div', 'tb-timeline-step');
      row.style.setProperty('--step-color', step.color);
      row.style.setProperty('--step-soft', step.softColor);
      row.style.setProperty('--step-text', step.textColor);

      const left = createElement(
        'span',
        '',
        `${step.stepNumber}. ${step.label}: ${formatTabataStepDuration(step.durationSeconds)}`
      );
      const right = createElement('span', '', formatTabataClock(step.remainingAtStartSeconds));
      row.append(left, right);
      list.append(row);
    });

    list.append(createElement('div', 'tb-timeline-end', '🏁 Fin • 00:00'));
  }

  return {
    open(config) {
      renderTimeline(config);
      dialog.showModal();
    },
    destroy() {
      dialog.remove();
    }
  };
}
