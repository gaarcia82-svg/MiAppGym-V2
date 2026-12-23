import { normalizeText } from '../domain/text.js';
import { isTimedExercise, isUnilateralExercise } from '../domain/workout.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { loadTrainingData } from '../services/trainingRepository.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../services/voiceCoach.js';

function formatPillClock(seconds) {
  const safe = Math.max(0, Math.ceil(Number.isFinite(seconds) ? seconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function filterCatalogExercises(exercises, query = '') {
  const list = Array.isArray(exercises) ? exercises : [];
  const normalized = normalizeText(query);
  if (!normalized) return list;
  const terms = normalized.split(/\s+/).filter(Boolean);
  return list.filter((exercise) => {
    const haystack = normalizeText(`${exercise?.nombre ?? ''} ${exercise?.musculo ?? ''} ${exercise?.disciplina ?? ''}`);
    return terms.every((term) => haystack.includes(term));
  });
}

export function submitPill(input, savePill) {
  const name = String(input.name ?? '').trim();
  if (!name) throw new Error('Escribe el nombre del ejercicio.');

  if (input.timed) {
    const hasElapsed = input.elapsedSeconds !== undefined && input.elapsedSeconds !== null && String(input.elapsedSeconds).trim() !== '';
    const elapsedSeconds = hasElapsed ? Math.round(Number(input.elapsedSeconds)) : 0;

    if (hasElapsed && Number.isInteger(elapsedSeconds) && elapsedSeconds >= 1 && elapsedSeconds <= 10800) {
      return savePill({
        name,
        repetitions: 0,
        minutes: Math.max(1, Math.round(elapsedSeconds / 60)),
        seconds: elapsedSeconds
      });
    }

    const raw = String(input.seconds ?? '').trim();
    const seconds = Number(raw);
    if (!raw || !Number.isInteger(seconds) || seconds < 1 || seconds > 10800) {
      throw new Error('Introduce una duración entera entre 1 y 10800 segundos.');
    }
    if (!input.completed) {
      throw new Error('Inicia o completa el temporizador antes de registrar la píldora.');
    }
    return savePill({
      name,
      repetitions: 0,
      minutes: Math.max(1, Math.round(seconds / 60)),
      seconds
    });
  }

  const repetitions = Number(input.repetitions);
  if (!Number.isInteger(repetitions) || repetitions < 1 || repetitions > 9999) {
    throw new Error('Introduce repeticiones válidas.');
  }

  const rawMinutes = input.minutes === undefined || input.minutes === null ? '' : String(input.minutes).trim();
  let minutes = 0;
  if (rawMinutes !== '') {
    minutes = Number(rawMinutes);
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
      throw new Error('Introduce minutos válidos entre 1 y 180, o déjalo vacío.');
    }
  }

  if (input.bilateral) {
    return savePill({
      name: `${name} (izq. y der.)`,
      repetitions,
      minutes,
      seconds: 0,
      bilateral: true
    });
  }

  return savePill({ name, repetitions, minutes, seconds: 0 });
}

/** Encapsula el registro de ejercicios breves realizados durante descansos. */
export function createPillsFeature({ savePill, runAction, getExercises }) {
  const dialog = document.getElementById('pill-dialog');
  const form = document.getElementById('pill-form');
  const searchInput = document.getElementById('pill-exercise-search');
  const exerciseSelect = document.getElementById('pill-exercise-select');
  const name = document.getElementById('pill-name');
  const repetitions = document.getElementById('pill-reps');
  const minutes = document.getElementById('pill-minutes');
  const bilateralInput = document.getElementById('pill-bilateral');
  const repetitionsFields = document.getElementById('pill-reps-fields');
  const timerFields = document.getElementById('pill-timer-fields');
  const secondsInput = document.getElementById('pill-seconds');
  const clock = document.getElementById('pill-clock');
  const status = document.getElementById('pill-timer-status');
  const progress = document.getElementById('pill-progress');
  const submitButton = document.getElementById('pill-submit');
  const timerHint = document.getElementById('pill-timer-hint');
  const feedback = document.getElementById('pill-feedback');
  const toggle = dialog.querySelector('[data-action="toggle-pill-timer"]');
  const voiceToggle = dialog.querySelector('[data-action="toggle-pill-voice"]');
  const modeButtons = Array.from(dialog.querySelectorAll?.('[data-action="set-pill-mode"]') ?? []);
  const adjustButtons = Array.from(dialog.querySelectorAll?.('[data-action="adjust-pill-seconds"]') ?? []);

  const voiceCoach = createVoiceCoach();
  let mode = 'reps'; // 'reps' | 'timed'
  let catalogExercises = [];
  let duration = Math.max(1, Number(secondsInput.value) || 60);
  let remaining = duration;
  let elapsedMs = 0;
  let runStartedAt = 0;
  let deadline = 0;
  let completed = false;

  const ticker = createIntervalTicker(tickTimer, 250);

  syncVoiceToggleButton(voiceToggle, voiceCoach.enabled);

  function loadCatalogList() {
    try {
      const list = typeof getExercises === 'function'
        ? getExercises()
        : loadTrainingData().exercises;
      catalogExercises = Array.isArray(list) ? list : [];
    } catch {
      catalogExercises = [];
    }
  }

  function renderCatalogOptions(selectedId = '') {
    if (!exerciseSelect) return;
    const filtered = filterCatalogExercises(catalogExercises, searchInput?.value ?? '');
    const previousValue = selectedId || exerciseSelect.value || '';
    exerciseSelect.replaceChildren();

    const manualOption = document.createElement('option');
    manualOption.value = '';
    manualOption.textContent = filtered.length
      ? '— Escribir manualmente —'
      : '— Sin coincidencias (escribe manualmente) —';
    exerciseSelect.append(manualOption);

    filtered.forEach((exercise) => {
      const option = document.createElement('option');
      option.value = String(exercise.id ?? exercise.nombre ?? '');
      option.textContent = exercise.musculo
        ? `${exercise.nombre} · ${exercise.musculo}`
        : String(exercise.nombre ?? '');
      exerciseSelect.append(option);
    });

    const stillAvailable = filtered.some((exercise) => String(exercise.id ?? exercise.nombre ?? '') === previousValue);
    exerciseSelect.value = stillAvailable ? previousValue : '';
  }

  function currentElapsedSeconds() {
    const activeMs = ticker.isRunning ? Math.max(0, Date.now() - runStartedAt) : 0;
    return Math.min(duration, Math.floor((elapsedMs + activeMs) / 1000));
  }

  function renderTimer() {
    const isRunning = ticker.isRunning;
    const total = Math.max(0, Math.ceil(remaining));
    const doneSeconds = completed ? Math.max(1, Math.round(elapsedMs / 1000) || duration) : currentElapsedSeconds();
    clock.textContent = formatPillClock(total);

    if (completed) {
      status.textContent = `Tiempo completado · ${doneSeconds} s`;
    } else if (isRunning) {
      status.textContent = doneSeconds > 0 ? `En curso · ${doneSeconds} s realizados` : 'En curso';
    } else if (doneSeconds > 0) {
      status.textContent = `Pausado · ${doneSeconds} s realizados`;
    } else {
      status.textContent = 'Listo';
    }

    if (progress) {
      progress.max = Math.max(1, duration);
      progress.value = Math.min(duration, Math.max(0, duration - remaining));
    }

    toggle.textContent = isRunning ? '⏸ Pausar' : (doneSeconds > 0 && !completed ? '▶ Reanudar' : '▶ Iniciar');
    toggle.disabled = completed;
    const lockDuration = mode !== 'timed' || isRunning || doneSeconds > 0;
    secondsInput.disabled = lockDuration;
    adjustButtons.forEach((button) => { button.disabled = lockDuration; });

    if (submitButton) {
      submitButton.textContent = mode === 'timed' && doneSeconds > 0
        ? `Registrar píldora (${doneSeconds} s)`
        : 'Registrar píldora';
      submitButton.disabled = mode === 'timed' && doneSeconds === 0;
    }
    if (timerHint) timerHint.hidden = mode !== 'timed' || doneSeconds > 0;
  }

  function stopTimer({ resetSpeech = true } = {}) {
    if (ticker.isRunning) {
      const now = Date.now();
      elapsedMs += Math.max(0, now - runStartedAt);
      remaining = Math.max(0, (deadline - now) / 1000);
      ticker.stop();
    }
    if (resetSpeech) voiceCoach.stop();
    renderTimer();
  }

  function resetTimer() {
    stopTimer();
    completed = false;
    elapsedMs = 0;
    runStartedAt = 0;
    const raw = secondsInput.value.trim();
    const seconds = Number(raw);
    if (!raw || !Number.isInteger(seconds) || seconds < 1 || seconds > 10800) {
      renderTimer();
      status.textContent = 'Introduce una duración entera válida.';
      return;
    }
    duration = seconds;
    remaining = seconds;
    renderTimer();
  }

  function tickTimer() {
    const now = Date.now();
    elapsedMs += Math.max(0, now - runStartedAt);
    runStartedAt = now;
    remaining = Math.max(0, (deadline - now) / 1000);
    if (remaining <= 0) {
      ticker.stop();
      elapsedMs = Math.max(elapsedMs, duration * 1000);
      remaining = 0;
      completed = true;
      voiceCoach.announceFinish('Tiempo terminado');
    } else {
      voiceCoach.onTimerTick({
        durationSeconds: duration,
        remainingSeconds: remaining
      });
    }
    renderTimer();
  }

  function toggleTimer() {
    if (ticker.isRunning) {
      stopTimer();
      return;
    }
    if (!secondsInput.reportValidity()) return;
    const isFreshStart = elapsedMs === 0;
    if (isFreshStart) {
      const parsed = Number(secondsInput.value.trim());
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 10800) {
        duration = parsed;
        remaining = parsed;
      }
      voiceCoach.resetTimerCues();
    }
    voiceCoach.unlockVoice({ silentSpeech: remaining > 10 });
    if (isFreshStart && remaining <= 10 && remaining > 0) {
      voiceCoach.onTimerTick({ durationSeconds: duration, remainingSeconds: remaining });
    }
    runStartedAt = Date.now();
    deadline = runStartedAt + remaining * 1000;
    ticker.start();
    renderTimer();
  }

  function adjustDuration(delta) {
    if (ticker.isRunning || elapsedMs > 0) return;
    const current = Number(secondsInput.value) || duration || 60;
    const next = Math.min(10800, Math.max(5, Math.round(current + delta)));
    secondsInput.value = String(next);
    resetTimer();
  }

  function setMode(nextMode) {
    const normalized = nextMode === 'timed' ? 'timed' : 'reps';
    if (normalized !== mode) {
      resetTimer();
      mode = normalized;
    }
    const timed = mode === 'timed';
    repetitionsFields.hidden = timed;
    repetitions.disabled = timed;
    minutes.disabled = timed;
    if (bilateralInput) bilateralInput.disabled = timed;
    timerFields.hidden = !timed;
    secondsInput.disabled = !timed;

    modeButtons.forEach((button) => {
      const active = button.dataset.mode === mode;
      button.classList?.toggle?.('active', active);
      button.setAttribute('aria-selected', String(active));
    });

    renderTimer();
  }

  function openDialog() {
    if (feedback) {
      feedback.textContent = '';
      feedback.hidden = true;
    }
    loadCatalogList();
    if (searchInput) searchInput.value = '';
    renderCatalogOptions();
    renderTimer();
    dialog.showModal();
  }

  searchInput?.addEventListener('input', () => {
    renderCatalogOptions();
  });

  exerciseSelect?.addEventListener('change', () => {
    const selectedId = exerciseSelect.value;
    if (!selectedId) return;
    const selected = catalogExercises.find((exercise) => String(exercise.id ?? exercise.nombre ?? '') === selectedId);
    if (!selected) return;
    name.value = String(selected.nombre ?? '');
    if (bilateralInput) {
      bilateralInput.checked = isUnilateralExercise(selected);
    }
    if (!ticker.isRunning && elapsedMs === 0) {
      setMode(isTimedExercise(selected) ? 'timed' : 'reps');
    }
  });

  name.addEventListener('input', () => {
    if (!exerciseSelect || !exerciseSelect.value) return;
    const selected = catalogExercises.find((exercise) => String(exercise.id ?? exercise.nombre ?? '') === exerciseSelect.value);
    if (!selected || String(selected.nombre ?? '') !== name.value) {
      exerciseSelect.value = '';
    }
  });

  secondsInput.addEventListener('change', resetTimer);
  dialog.addEventListener('cancel', () => stopTimer());
  dialog.addEventListener('close', () => stopTimer());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && ticker.isRunning) {
      stopTimer();
    }
  });

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const target = event.target.closest('[data-action]');
    const action = target?.dataset.action;
    if (!action) return;
    if (action === 'open-pill') openDialog();
    if (action === 'close-pill') { stopTimer(); dialog.close(); }
    if (action === 'set-pill-mode') setMode(target.dataset.mode);
    if (action === 'adjust-pill-seconds') adjustDuration(Number(target.dataset.delta));
    if (action === 'toggle-pill-timer') toggleTimer();
    if (action === 'reset-pill-timer') resetTimer();
    if (action === 'toggle-pill-voice') {
      voiceCoach.toggleEnabled();
      syncVoiceToggleButton(voiceToggle, voiceCoach.enabled);
    }
    if (action === 'test-pill-voice') {
      voiceCoach.testSound();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    runAction(() => {
      try {
        if (mode === 'timed' && ticker.isRunning) {
          stopTimer();
        }
        const realSeconds = completed
          ? Math.max(1, Math.round(elapsedMs / 1000) || duration)
          : Math.floor(elapsedMs / 1000);
        submitPill({
          name: name.value,
          timed: mode === 'timed',
          repetitions: repetitions.value,
          minutes: minutes.value,
          bilateral: Boolean(bilateralInput?.checked),
          seconds: secondsInput.value,
          elapsedSeconds: mode === 'timed' && realSeconds > 0 ? realSeconds : undefined,
          completed
        }, savePill);
        if (feedback) {
          feedback.textContent = '';
          feedback.hidden = true;
        }
        resetTimer();
        dialog.close();
      } catch (error) {
        if (feedback) {
          feedback.textContent = error instanceof Error ? error.message : String(error);
          feedback.hidden = false;
        }
        throw error;
      }
    });
  });

  setMode('reps');
}
