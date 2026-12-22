/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra study, segun el nombre del modulo.
 */
import { formatStudyClock, readStudyHistory, STUDY_PRESETS } from '../../domain/study.js';
import { createIntervalTicker } from '../../services/intervalTicker.js';
import { createButton, createElement } from '../../ui/dom.js';

/** Crea botones con un espacio de nombres propio para las acciones de Estudio. */
function createStudyButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-study-action': action
  });
}

/** Formatea una fecha ISO del historial en la zona horaria local. */
function formatStudyDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('es-ES');
}

/** Encapsula el temporizador de estudio, Active Recall y la consulta del historial. */
export function createStudyFeature({ saveBlock, runAction }) {
  const root = document.getElementById('view-mente');
  const workInput = document.getElementById('study-work-minutes');
  const breakInput = document.getElementById('study-break-minutes');
  const phaseLabel = document.getElementById('study-phase-label');
  const clockLabel = document.getElementById('study-clock');
  const toggleButton = document.getElementById('study-toggle-timer');
  const finishButton = document.getElementById('study-finish-block');
  const historyList = document.getElementById('study-history');
  const recallDialog = document.getElementById('study-recall-dialog');
  const recallForm = document.getElementById('study-recall-form');
  const presetButtons = [...root.querySelectorAll('[data-study-preset]')];
  const ticker = createIntervalTicker(handleTick);
  let workMinutes = 25;
  let breakMinutes = 5;
  let phase = 'work';
  let status = 'idle';
  let remainingSeconds = workMinutes * 60;
  let deadline = 0;
  let notice = 'Bloque de estudio listo';

  /** Actualiza el temporizador y los controles según la fase y el estado actual. */
  function renderTimer() {
    clockLabel.textContent = formatStudyClock(remainingSeconds);
    if (status === 'running') {
      phaseLabel.textContent = phase === 'work' ? '📚 ESTUDIANDO EN FOCO' : '☕ DESCANSO ACTIVO';
      toggleButton.textContent = '⏸ Pausar';
    } else if (status === 'paused') {
      phaseLabel.textContent = phase === 'work' ? 'Estudio pausado' : 'Descanso pausado';
      toggleButton.textContent = '▶ Reanudar';
    } else {
      phaseLabel.textContent = notice;
      toggleButton.textContent = phase === 'work' ? '▶ Iniciar estudio' : '▶ Iniciar descanso';
    }
    finishButton.disabled = phase !== 'work';
  }

  /** Inicia el intervalo de trabajo o descanso desde los segundos restantes. */
  function startTimer() {
    if (remainingSeconds <= 0) {
      if (phase === 'work') openRecallDialog();
      else resetTimer();
      return;
    }
    deadline = Date.now() + remainingSeconds * 1000;
    status = 'running';
    ticker.start();
    renderTimer();
  }

  /** Pausa el temporizador calculando el tiempo restante desde una marca monotónica. */
  function pauseTimer() {
    if (status !== 'running') return;
    remainingSeconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    ticker.stop();
    status = 'paused';
    renderTimer();
  }

  function notifyStudyCompletion(title, body) {
    if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(title, { body });
    }
  }

  function requestNotifications() {
    if (!('Notification' in window)) {
      notice = 'Este navegador no admite notificaciones.';
      renderTimer();
      return;
    }
    window.Notification.requestPermission().then((permission) => {
      notice = permission === 'granted'
        ? 'Avisos activados para este dispositivo.'
        : 'No se concedió permiso para mostrar avisos.';
      renderTimer();
    }).catch((error) => runAction(() => { throw error; }));
  }

  /** Actualiza el contador y abre Active Recall o reinicia el bloque tras el descanso. */
  function handleTick() {
    remainingSeconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    if (remainingSeconds > 0) {
      renderTimer();
      return;
    }

    ticker.stop();
    status = 'idle';
    if (phase === 'work') {
      notice = 'Bloque terminado · completa Active Recall';
      notifyStudyCompletion('Pomodoro terminado', 'El bloque de estudio está listo para Active Recall.');
      renderTimer();
      openRecallDialog();
      return;
    }

    notifyStudyCompletion('Descanso terminado', 'Ya puedes empezar otro bloque de estudio.');
    phase = 'work';
    remainingSeconds = workMinutes * 60;
    notice = 'Descanso terminado · listo para otro bloque';
    renderTimer();
  }

  /** Restablece el ciclo al inicio del bloque de trabajo configurado. */
  function resetTimer() {
    ticker.stop();
    phase = 'work';
    status = 'idle';
    remainingSeconds = workMinutes * 60;
    notice = 'Bloque de estudio listo';
    renderTimer();
  }

  /** Abre el formulario de Active Recall y pausa el contador si se termina manualmente. */
  function openRecallDialog() {
    if (status === 'running') pauseTimer();
    document.getElementById('study-idea-1').value = '';
    document.getElementById('study-idea-2').value = '';
    document.getElementById('study-idea-3').value = '';
    document.getElementById('study-rating').value = '4';
    if (!recallDialog.open) recallDialog.showModal();
  }

  /** Guarda el bloque con o sin ideas y prepara el temporizador de descanso. */
  function handleRecallSubmit(event) {
    event.preventDefault();
    const skipped = event.submitter?.value === 'skip';
    runAction(() => {
      saveBlock({
        subject: document.getElementById('study-subject').value,
        objective: document.getElementById('study-objective').value,
        minutes: workMinutes,
        ideas: [
          document.getElementById('study-idea-1').value,
          document.getElementById('study-idea-2').value,
          document.getElementById('study-idea-3').value
        ],
        rating: Number(document.getElementById('study-rating').value),
        skipped
      });
      recallDialog.close();
      phase = 'break';
      status = 'idle';
      remainingSeconds = breakMinutes * 60;
      notice = `Bloque guardado · descanso de ${breakMinutes} min`;
      renderTimer();
    });
  }

  /** Actualiza la configuración de trabajo y descanso validando ambos valores. */
  function handleDurationChange() {
    runAction(() => {
      const nextWork = Number(workInput.value);
      const nextBreak = Number(breakInput.value);
      if (!Number.isInteger(nextWork) || nextWork < 1 || nextWork > 240) {
        throw new Error('El bloque de estudio debe durar entre 1 y 240 minutos.');
      }
      if (!Number.isInteger(nextBreak) || nextBreak < 1 || nextBreak > 60) {
        throw new Error('El descanso debe durar entre 1 y 60 minutos.');
      }
      workMinutes = nextWork;
      breakMinutes = nextBreak;
      presetButtons.forEach((button) => button.classList.remove('active'));
      if (status === 'idle' && phase === 'work') resetTimer();
      else if (status === 'idle' && phase === 'break') {
        remainingSeconds = breakMinutes * 60;
        notice = `Descanso de ${breakMinutes} min`;
        renderTimer();
      }
    });
  }

  /** Aplica una configuración rápida de Pomodoro, estudio profundo o ultradiano. */
  function applyPreset(button) {
    const preset = STUDY_PRESETS.find((item) => item.id === button.dataset.studyPreset);
    if (!preset) throw new Error('La configuración rápida de estudio no es válida.');
    workInput.value = String(preset.workMinutes);
    breakInput.value = String(preset.breakMinutes);
    workMinutes = preset.workMinutes;
    breakMinutes = preset.breakMinutes;
    presetButtons.forEach((item) => item.classList.toggle('active', item === button));
    resetTimer();
  }

  /** Gestiona las acciones delegadas de temporizador, configuración y Active Recall. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-study-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    if (button.dataset.studyAction === 'enable-notifications') {
      requestNotifications();
      return;
    }
    runAction(() => {
      if (button.dataset.studyAction === 'toggle-timer') {
        if (status === 'running') pauseTimer();
        else startTimer();
      }
      if (button.dataset.studyAction === 'reset-timer') resetTimer();
      if (button.dataset.studyAction === 'finish-block' && phase === 'work') openRecallDialog();
      if (button.dataset.studyAction === 'apply-preset') applyPreset(button);
    });
  }

  /** Renderiza los bloques recientes mediante contenido de texto seguro. */
  function render(database) {
    const history = readStudyHistory(database);
    historyList.replaceChildren();
    if (!history.length) {
      historyList.append(createElement('p', 'muted', 'Aún no hay bloques de estudio registrados.'));
      return;
    }

    history.slice(0, 10).forEach((entry) => {
      const card = createElement('article', 'card study-history-card');
      const heading = createElement('div', 'flex-between');
      heading.append(
        createElement('strong', '', `📚 ${entry.asignatura} · ${entry.minutos} min`),
        createElement('span', 'muted', `${formatStudyDate(entry.fecha)} · ${entry.hora}`)
      );
      card.append(heading);
      if (entry.estrellas > 0) {
        card.append(createElement('div', 'study-rating', '⭐'.repeat(entry.estrellas)));
      }
      if (entry.ideas.length) {
        const ideas = createElement('ul', 'study-ideas');
        entry.ideas.forEach((idea) => ideas.append(createElement('li', '', idea)));
        card.append(ideas);
      }
      historyList.append(card);
    });
  }

  /** Valida cambios manuales de duración y ajusta la cuenta cuando está detenida. */
  function handleDurationInput(event) {
    if (event.target === workInput || event.target === breakInput) handleDurationChange();
  }

  /** Impide cerrar el formulario de Active Recall sin guardar o descartar el bloque. */
  function handleRecallCancel(event) {
    event.preventDefault();
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handleDurationInput);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && status === 'running') handleTick();
  });
  recallForm.addEventListener('submit', handleRecallSubmit);
  recallDialog.addEventListener('cancel', handleRecallCancel);
  renderTimer();

  return { render };
}
