import {
  BREATHING_CATEGORIES,
  BREATHING_TECHNIQUES,
  formatBreathingClock,
  getBreathingPhase,
  normalizeBreathingTiming
} from '../../domain/breathing.js';
import { createButton, createElement } from '../../ui/dom.js';

const PHASE_LABELS = {
  inhale: '⬆️ INHALA',
  holdIn: '➡️ MANTÉN EL AIRE',
  exhale: '⬇️ EXHALA',
  holdOut: '➡️ PAUSA SIN AIRE'
};

/** Crea botones con un espacio de nombres propio para las acciones respiratorias. */
function createBreathingButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-breathing-action': action
  });
}

/** Encapsula la selección de técnicas, el cronómetro visual y el registro local. */
export function createBreathingFeature({ saveSession, runAction }) {
  const root = document.getElementById('view-mente');
  const categoryList = document.getElementById('breathing-categories');
  const techniqueList = document.getElementById('breathing-techniques');
  const title = document.getElementById('breathing-technique-title');
  const badge = document.getElementById('breathing-category-badge');
  const description = document.getElementById('breathing-description');
  const phaseLabel = document.getElementById('breathing-phase-label');
  const clockLabel = document.getElementById('breathing-clock');
  const canvas = document.getElementById('breathing-canvas');
  const toggleButton = document.getElementById('breathing-toggle');
  const saveButton = document.getElementById('breathing-save');
  const timingInputs = {
    inhale: document.getElementById('breathing-inhale'),
    holdIn: document.getElementById('breathing-hold-in'),
    exhale: document.getElementById('breathing-exhale'),
    holdOut: document.getElementById('breathing-hold-out')
  };
  let activeCategory = 'calma';
  let selectedTechnique = BREATHING_TECHNIQUES[0];
  let timing = normalizeBreathingTiming(selectedTechnique);
  let elapsedMilliseconds = 0;
  let startedAt = 0;
  let animationFrame = null;
  let running = false;
  let notice = 'Pulsa Comenzar para seguir el ritmo';

  /** Dibuja el recorrido del ciclo y coloca el indicador en su progreso actual. */
  function drawGuide(progress) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    const points = [
      { x: 35, y: height - 32 },
      { x: width * 0.28, y: 32 },
      { x: width * 0.52, y: 32 },
      { x: width * 0.76, y: height - 32 },
      { x: width - 35, y: height - 32 }
    ];
    context.clearRect(0, 0, width, height);
    context.fillStyle = '#64748b';
    context.font = 'bold 12px sans-serif';
    context.fillText('INHALA', 50, height * 0.55);
    context.fillText('MANTÉN', width * 0.34, 22);
    context.fillText('EXHALA', width * 0.65, height * 0.55);
    context.fillText('PAUSA', width * 0.83, height - 12);
    context.strokeStyle = '#334155';
    context.lineWidth = 6;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    points.slice(1).forEach((point) => context.lineTo(point.x, point.y));
    context.stroke();

    const boundedProgress = Math.min(1, Math.max(0, progress));
    const segment = Math.min(3, Math.floor(boundedProgress * 4));
    const segmentProgress = boundedProgress >= 1 ? 1 : boundedProgress * 4 - segment;
    const start = points[segment];
    const end = points[segment + 1];
    const x = start.x + (end.x - start.x) * segmentProgress;
    const y = start.y + (end.y - start.y) * segmentProgress;
    context.shadowColor = '#38bdf8';
    context.shadowBlur = 16;
    context.fillStyle = '#38bdf8';
    context.beginPath();
    context.arc(x, y, 10, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;
  }

  /** Devuelve los milisegundos acumulados incluyendo el tramo que está en curso. */
  function getElapsedMilliseconds(now = performance.now()) {
    return elapsedMilliseconds + (running ? now - startedAt : 0);
  }

  /** Actualiza la fase, el cronómetro y el estado de los controles. */
  function renderTimer(elapsedSeconds = Math.floor(getElapsedMilliseconds() / 1000)) {
    const phase = getBreathingPhase(elapsedSeconds, timing);
    phaseLabel.textContent = running ? PHASE_LABELS[phase.id] : notice;
    clockLabel.textContent = formatBreathingClock(elapsedSeconds);
    toggleButton.textContent = running ? '⏸ Pausar' : elapsedMilliseconds > 0 ? '▶ Reanudar' : '▶ Comenzar';
    saveButton.disabled = elapsedSeconds < 1;
    drawGuide(phase.progress);
  }

  /** Actualiza la animación usando una marca temporal monotónica del navegador. */
  function updateFrame(now) {
    if (!running) return;
    renderTimer(Math.floor(getElapsedMilliseconds(now) / 1000));
    animationFrame = window.requestAnimationFrame(updateFrame);
  }

  /** Inicia el ritmo desde el tiempo acumulado y solicita el siguiente fotograma. */
  function startTimer() {
    startedAt = performance.now();
    running = true;
    notice = '';
    animationFrame = window.requestAnimationFrame(updateFrame);
    renderTimer();
  }

  /** Pausa la guía y conserva el tiempo acumulado para poder reanudarla. */
  function pauseTimer() {
    if (!running) return;
    elapsedMilliseconds = getElapsedMilliseconds();
    running = false;
    window.cancelAnimationFrame(animationFrame);
    notice = 'Respiración pausada';
    renderTimer();
  }

  /** Detiene el ejercicio, reinicia su duración y conserva seleccionada la técnica. */
  function resetTimer(message = 'Pulsa Comenzar para seguir el ritmo') {
    if (running) window.cancelAnimationFrame(animationFrame);
    running = false;
    elapsedMilliseconds = 0;
    startedAt = 0;
    notice = message;
    renderTimer(0);
  }

  /** Aplica el ritmo inicial de la técnica seleccionada a los controles numéricos. */
  function applyTechniqueTiming(technique) {
    timing = normalizeBreathingTiming(technique);
    Object.entries(timingInputs).forEach(([key, input]) => {
      input.value = String(timing[key]);
    });
  }

  /** Actualiza los datos descriptivos y el ritmo de la técnica seleccionada. */
  function selectTechnique(technique) {
    selectedTechnique = technique;
    activeCategory = technique.category;
    title.textContent = technique.name;
    badge.textContent = BREATHING_CATEGORIES.find((item) => item.id === technique.category).label;
    description.replaceChildren(
      createElement('p', '', technique.what),
      createElement('p', '', technique.why),
      createElement('p', '', technique.benefit)
    );
    applyTechniqueTiming(technique);
    resetTimer();
    render();
  }

  /** Renderiza las categorías y las técnicas disponibles sin inyectar HTML externo. */
  function renderLists() {
    categoryList.replaceChildren();
    BREATHING_CATEGORIES.forEach((category) => {
      const button = createBreathingButton(category.label, 'select-category', 'quick-chip', {
        'data-breathing-category': category.id,
        'aria-pressed': String(category.id === activeCategory)
      });
      button.classList.toggle('active', category.id === activeCategory);
      categoryList.append(button);
    });

    techniqueList.replaceChildren();
    BREATHING_TECHNIQUES
      .filter((technique) => technique.category === activeCategory)
      .forEach((technique) => {
        const button = createBreathingButton(
          `${technique.symbol} ${technique.name}`,
          'select-technique',
          'breathing-technique',
          {
            'data-breathing-technique': technique.id,
            'aria-pressed': String(technique.id === selectedTechnique.id)
          }
        );
        button.append(createElement('small', '', technique.subtitle));
        button.classList.toggle('active', technique.id === selectedTechnique.id);
        techniqueList.append(button);
      });
  }

  /** Gestiona cambios de pestaña, categoría, técnica y controles del temporizador. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-breathing-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      if (button.dataset.breathingAction === 'select-category') {
        const category = button.dataset.breathingCategory;
        const firstTechnique = BREATHING_TECHNIQUES.find((item) => item.category === category);
        if (!firstTechnique) throw new Error('La categoría de respiración seleccionada no es válida.');
        selectTechnique(firstTechnique);
      }
      if (button.dataset.breathingAction === 'select-technique') {
        const technique = BREATHING_TECHNIQUES.find((item) => item.id === button.dataset.breathingTechnique);
        if (!technique) throw new Error('La técnica de respiración seleccionada no existe.');
        selectTechnique(technique);
      }
      if (button.dataset.breathingAction === 'toggle-timer') {
        if (running) pauseTimer();
        else startTimer();
      }
      if (button.dataset.breathingAction === 'reset-timer') resetTimer();
      if (button.dataset.breathingAction === 'save-session') {
        if (running) pauseTimer();
        const currentTiming = normalizeBreathingTiming({
          inhale: timingInputs.inhale.value,
          holdIn: timingInputs.holdIn.value,
          exhale: timingInputs.exhale.value,
          holdOut: timingInputs.holdOut.value
        });
        const elapsedSeconds = Math.floor(getElapsedMilliseconds() / 1000);
        saveSession({
          category: selectedTechnique.category,
          techniqueId: selectedTechnique.id,
          timing: currentTiming,
          elapsedSeconds
        });
        resetTimer('Sesión guardada en Agenda e Informe');
      }
    });
  }

  /** Valida el ritmo manual y lo aplica al siguiente ciclo de la guía. */
  function handleTimingChange() {
    runAction(() => {
      timing = normalizeBreathingTiming({
        inhale: timingInputs.inhale.value,
        holdIn: timingInputs.holdIn.value,
        exhale: timingInputs.exhale.value,
        holdOut: timingInputs.holdOut.value
      });
      renderTimer();
    });
  }

  /** Renderiza las listas y el temporizador manteniendo la selección actual. */
  function render() {
    renderLists();
    renderTimer();
  }

  root.addEventListener('click', handleClick);
  Object.values(timingInputs).forEach((input) => input.addEventListener('change', handleTimingChange));
  render();

  return { render };
}
