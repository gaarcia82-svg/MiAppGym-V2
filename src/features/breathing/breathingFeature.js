/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra breathing, segun el nombre del modulo.
 */
import {
  BREATHING_CATEGORIES,
  BREATHING_TECHNIQUES,
  formatBreathingClock,
  getBreathingPhase,
  normalizeBreathingTiming
} from '../../domain/breathing.js';
import { announceEnglishCountdown, createSoundCueService, createSpeechService } from '../../services/speech.js';
import { createButton, createElement } from '../../ui/dom.js';

const PHASE_LABELS = {
  inhale: '⬆️ INHALA',
  holdIn: '➡️ MANTÉN EL AIRE',
  exhale: '⬇️ EXHALA',
  holdOut: '➡️ PAUSA SIN AIRE'
};

const PHASE_VOICE = {
  inhale: 'Inhala',
  holdIn: 'Mantén',
  exhale: 'Exhala',
  holdOut: 'Pausa'
};

const CATEGORY_TIPS = {
  calma: 'Recomendación: haz 3 a 5 minutos exhalando suave y sin forzar. Ideal antes de dormir o tras un turno intenso.',
  foco: 'Recomendación: haz 2 a 4 minutos con la espalda recta antes de estudiar o entrenar.',
  energia: 'Recomendación: haz 1 a 3 minutos sentado con comodidad; si notas mareo, vuelve a respirar normal.'
};

/** Crea botones con un espacio de nombres propio para las acciones respiratorias. */
function createBreathingButton(label, action, className, attributes = {}) {
  return createButton(label, className, {
    ...attributes,
    'data-breathing-action': action
  });
}

/** Calcula la fase exacta y la cuenta atrás usando segundos con decimales para evitar saltos. */
function getContinuousPhase(elapsedSeconds, currentTiming) {
  const order = ['inhale', 'holdIn', 'exhale', 'holdOut'];
  const total = order.reduce((sum, key) => sum + (Number(currentTiming[key]) || 0), 0);
  if (total <= 0) {
    return { id: 'inhale', progress: 0, remainingInPhase: 0 };
  }

  let position = elapsedSeconds % total;
  for (let index = 0; index < order.length; index += 1) {
    const id = order[index];
    const duration = Number(currentTiming[id]) || 0;
    if (duration <= 0) continue;
    if (position < duration) {
      const localProgress = position / duration;
      const segmentProgress = (index + localProgress) / 4;
      return {
        id,
        progress: segmentProgress,
        remainingInPhase: Math.ceil(duration - position)
      };
    }
    position -= duration;
  }

  return getBreathingPhase(Math.floor(elapsedSeconds), currentTiming);
}

/** Encapsula la selección de técnicas, el cronómetro visual fluido, voz y registro local. */
export function createBreathingFeature({ saveSession, runAction }) {
  const root = document.getElementById('view-mente');
  const categoryList = document.getElementById('breathing-categories');
  const techniqueList = document.getElementById('breathing-techniques');
  const title = document.getElementById('breathing-technique-title');
  const badge = document.getElementById('breathing-category-badge');
  const description = document.getElementById('breathing-description');
  const phaseLabel = document.getElementById('breathing-phase-label');
  const clockLabel = document.getElementById('breathing-clock');
  const targetLabel = document.getElementById('breathing-target-label');
  const targetInput = document.getElementById('breathing-target-minutes');
  const voiceButton = document.getElementById('breathing-voice-toggle');
  const canvas = document.getElementById('breathing-canvas');
  const toggleButton = document.getElementById('breathing-toggle');
  const saveButton = document.getElementById('breathing-save');
  const timingInputs = {
    inhale: document.getElementById('breathing-inhale'),
    holdIn: document.getElementById('breathing-hold-in'),
    exhale: document.getElementById('breathing-exhale'),
    holdOut: document.getElementById('breathing-hold-out')
  };

  const speech = createSpeechService();
  const sound = createSoundCueService();
  speech.setEnabled(true);

  let activeCategory = 'calma';
  let selectedTechnique = BREATHING_TECHNIQUES[0];
  let timing = normalizeBreathingTiming(selectedTechnique);
  let elapsedMilliseconds = 0;
  let startedAt = 0;
  let animationFrame = null;
  let running = false;
  let lastSpokenPhase = '';
  let lastSpokenCountdown = '';
  let notice = 'Pulsa Comenzar para seguir el ritmo';

  /** Dibuja el recorrido del ciclo y desliza el indicador de forma continua. */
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

  /** Obtiene la duración objetivo en segundos (0 si es libre). */
  function getTargetSeconds() {
    if (!targetInput) return 0;
    const minutes = Number(targetInput.value);
    if (!Number.isFinite(minutes) || minutes <= 0) return 0;
    return Math.min(60, minutes) * 60;
  }

  /** Actualiza la fase con cuenta atrás, el reloj, el progreso y la guía continua. */
  function renderTimer(exactSeconds = getElapsedMilliseconds() / 1000) {
    const wholeSeconds = Math.floor(exactSeconds);
    const targetSeconds = getTargetSeconds();
    const phase = getContinuousPhase(exactSeconds, timing);

    if (running) {
      const countdown = phase.remainingInPhase > 0 ? ` · ${phase.remainingInPhase} s` : '';
      phaseLabel.textContent = `${PHASE_LABELS[phase.id]}${countdown}`;
      if (phase.id !== lastSpokenPhase) {
        lastSpokenPhase = phase.id;
        lastSpokenCountdown = '';
        speech.speak(PHASE_VOICE[phase.id]);
        sound.beep('transition');
      }
      const sessionRemaining = targetSeconds > 0 ? Math.max(0, Math.ceil(targetSeconds - exactSeconds)) : 0;
      const countdownRemaining = sessionRemaining > 0 && sessionRemaining <= 5
        ? sessionRemaining
        : phase.remainingInPhase > 0 && phase.remainingInPhase <= 5
          ? phase.remainingInPhase
          : 0;
      const countdownScope = sessionRemaining > 0 && sessionRemaining <= 5 ? 'session' : `phase-${phase.id}`;
      const countdownKey = countdownRemaining ? `${countdownScope}-${countdownRemaining}` : '';
      if (countdownKey && countdownKey !== lastSpokenCountdown) {
        lastSpokenCountdown = countdownKey;
        announceEnglishCountdown(speech, countdownRemaining);
        sound.beep(countdownRemaining === 1 ? 'finish' : 'transition');
      } else if (!countdownKey) {
        lastSpokenCountdown = '';
      }
    } else {
      phaseLabel.textContent = notice;
    }

    clockLabel.textContent = formatBreathingClock(wholeSeconds);
    if (targetLabel) {
      if (targetSeconds > 0) {
        const remaining = Math.max(0, Math.ceil(targetSeconds - exactSeconds));
        targetLabel.textContent = `Objetivo: ${formatBreathingClock(targetSeconds)} · Quedan ${formatBreathingClock(remaining)}`;
      } else {
        targetLabel.textContent = 'Duración libre';
      }
    }

    toggleButton.textContent = running ? '⏸ Pausar' : elapsedMilliseconds > 0 ? '▶ Reanudar' : '▶ Comenzar';
    saveButton.disabled = wholeSeconds < 1;
    drawGuide(phase.progress);
  }

  /** Actualiza la animación de forma fluida usando milisegundos reales. */
  function updateFrame(now) {
    if (!running) return;
    const exactSeconds = getElapsedMilliseconds(now) / 1000;
    const targetSeconds = getTargetSeconds();

    if (targetSeconds > 0 && exactSeconds >= targetSeconds) {
      elapsedMilliseconds = targetSeconds * 1000;
      running = false;
      window.cancelAnimationFrame(animationFrame);
      notice = '¡Sesión completada! Pulsa Guardar sesión si quieres registrarla.';
      speech.speak('Descansa. Sesión completada');
      sound.beep('finish');
      renderTimer(targetSeconds);
      return;
    }

    renderTimer(exactSeconds);
    animationFrame = window.requestAnimationFrame(updateFrame);
  }

  /** Inicia el ritmo desde el tiempo acumulado y solicita el siguiente fotograma. */
  function startTimer() {
    startedAt = performance.now();
    running = true;
    lastSpokenPhase = '';
    lastSpokenCountdown = '';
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
    lastSpokenPhase = '';
    lastSpokenCountdown = '';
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

  /** Actualiza los datos descriptivos, recomendaciones y el ritmo de la técnica seleccionada. */
  function selectTechnique(technique) {
    selectedTechnique = technique;
    activeCategory = technique.category;
    title.textContent = technique.name;
    badge.textContent = BREATHING_CATEGORIES.find((item) => item.id === technique.category).label;
    const tip = CATEGORY_TIPS[technique.category] || 'Respira con comodidad y detente si notas malestar.';
    description.replaceChildren(
      createElement('p', '', technique.what),
      createElement('p', '', technique.why),
      createElement('p', '', technique.benefit),
      createElement('p', 'muted', tip)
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

  /** Gestiona cambios de categoría, técnica, voz y controles del temporizador. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-breathing-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      const action = button.dataset.breathingAction;
      if (action === 'select-category') {
        const category = button.dataset.breathingCategory;
        const firstTechnique = BREATHING_TECHNIQUES.find((item) => item.category === category);
        if (!firstTechnique) throw new Error('La categoría de respiración seleccionada no es válida.');
        selectTechnique(firstTechnique);
      }
      if (action === 'select-technique') {
        const technique = BREATHING_TECHNIQUES.find((item) => item.id === button.dataset.breathingTechnique);
        if (!technique) throw new Error('La técnica de respiración seleccionada no existe.');
        selectTechnique(technique);
      }
      if (action === 'toggle-timer') {
        if (running) pauseTimer();
        else startTimer();
      }
      if (action === 'toggle-voice') {
        speech.setEnabled(!speech.enabled);
        if (voiceButton) {
          voiceButton.textContent = speech.enabled ? '🔊 Voz activada' : '🔇 Silenciado';
          voiceButton.setAttribute('aria-pressed', String(speech.enabled));
        }
      }
      if (action === 'reset-timer') resetTimer();
      if (action === 'save-session') {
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
  if (targetInput) targetInput.addEventListener('change', () => renderTimer());
  selectTechnique(selectedTechnique);

  return { render };
}
