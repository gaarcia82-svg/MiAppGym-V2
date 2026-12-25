import { createIntervalTicker } from '../../services/intervalTicker.js';
import { createVoiceCoach } from '../../services/voiceCoach.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { showToast } from '../../ui/toast.js';
import { imageSourceForApp } from '../catalog/exerciseMedia.js';

export function createCalisteniaTrainer({ root, saveSession, onSaved, runAction, resolveExerciseMedia = () => null }) {
  const dialog = document.createElement('dialog');
  dialog.className = 'editor-dialog calistenia-trainer-dialog';
  dialog.setAttribute('aria-label', 'Entrenador de Calistenia');
  const panel = createElement('section', 'calistenia-trainer');
  dialog.append(panel);
  root.append(dialog);

  const voiceCoach = createVoiceCoach();
  let session = null;
  let timer = null;
  let feedbackText = '';

  function openDialog() {
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.hidden = false;
    }
  }

  function closeDialog() {
    if (typeof dialog.close === 'function') {
      if (dialog.open) dialog.close();
    } else {
      dialog.hidden = true;
    }
  }

  function clock(seconds) {
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function updateClock() {
    if (!timer) return;
    const remaining = timer.paused ? timer.remainingMs : Math.max(0, timer.deadline - performance.now());
    const seconds = Math.ceil(remaining / 1000);
    const display = panel.querySelector('[data-trainer-clock]');
    if (display) display.textContent = `${timer.kind === 'rest' ? 'Descanso' : 'Ejercicio'}${timer.paused ? ' pausado' : ''}: ${clock(seconds)}`;
    if (seconds === 0 && !timer.paused) {
      const wasRest = timer.kind === 'rest';
      if (!wasRest) session.ejercicios[timer.stepIndex].series[timer.setIndex].completada = true;
      timer = null;
      ticker.stop();
      voiceCoach.announceFinish(wasRest ? 'Descanso terminado' : 'Tiempo terminado');
      render();
    } else if (!timer.paused && seconds > 0) {
      voiceCoach.onTimerTick({
        durationSeconds: timer.durationSeconds,
        remainingSeconds: seconds,
        enableMotivation: true,
        countdownFrom: 10,
        minCountdownDuration: 10,
        excludeInitialSecond: true
      });
    }
  }

  const ticker = createIntervalTicker(updateClock, 250);

  function pauseTimer() {
    if (!timer || timer.paused) return;
    updateClock();
    if (!timer) return;
    timer.remainingMs = Math.max(0, timer.deadline - performance.now());
    timer.paused = true;
    ticker.stop();
    voiceCoach.stop();
    render();
  }

  function clearTimer() {
    ticker.stop();
    voiceCoach.stop();
    timer = null;
  }

  function button(text, action, attributes = {}) {
    return createButton(text, 'btn-ghost-sm', { ...attributes, 'data-calistenia-trainer': action });
  }

  function renderExerciseMedia(exercise) {
    const sources = [exercise.img1, exercise.img2].map(imageSourceForApp).filter(Boolean);
    if (!sources.length) return null;
    const media = createElement('div', 'calistenia-trainer-media');
    const name = exercise.nombre || 'Ejercicio';
    sources.forEach((source, index) => {
      const video = /\.(mp4|webm|mov)(?:[?#]|$)/i.test(source);
      const element = document.createElement(video ? 'video' : 'img');
      element.src = source;
      if (video) {
        element.controls = true;
        element.loop = true;
        element.muted = true;
        element.playsInline = true;
        element.autoplay = true;
        element.setAttribute('aria-label', `${name}, vídeo ${index + 1}`);
      } else {
        element.alt = `${name}, imagen ${index + 1}`;
      }
      element.addEventListener('error', () => {
        const message = createElement('span', 'muted', 'No se pudo cargar la referencia visual.');
        element.replaceWith(message);
      }, { once: true });
      media.append(element);
    });
    return media;
  }

  function render() {
    if (!session) {
      panel.replaceChildren();
      closeDialog();
      return;
    }
    const exercise = session.ejercicios[session.index];
    panel.replaceChildren();

    const header = createElement('div', 'calistenia-trainer-header');
    header.append(createElement('h3', '', session.nombre), button('Cerrar ✕', 'cancel'));
    panel.append(header);

    if (session.ejercicios.length > 1) {
      panel.append(createElement('p', 'muted', `Ejercicio ${session.index + 1} de ${session.ejercicios.length}`));
    }
    if (session.aviso) panel.append(createElement('p', 'muted', session.aviso));
    if (feedbackText) {
      const alert = createElement('p', 'calistenia-trainer-feedback', feedbackText);
      alert.setAttribute('role', 'alert');
      panel.append(alert);
    }

    const progress = document.createElement('progress');
    const allSets = session.ejercicios.flatMap((item) => item.series);
    const completedCount = allSets.filter((set) => set.completada).length;
    progress.max = Math.max(1, allSets.length);
    progress.value = completedCount;
    progress.setAttribute('aria-label', 'Series completadas');
    panel.append(progress, createElement('h4', '', exercise.nombre));

    const media = renderExerciseMedia(exercise);
    if (media) panel.append(media);

    exercise.series.forEach((set, index) => {
      const row = createElement('div', `calistenia-trainer-set${set.completada ? ' is-done' : ''}`);
      row.append(createElement('strong', '', `Serie ${index + 1}`));

      const modeLabel = createElement('label', '', 'Modo');
      const mode = document.createElement('select');
      mode.dataset.trainerField = 'modo';
      mode.dataset.setIndex = String(index);
      mode.append(new Option('Repeticiones', 'reps'), new Option('Tiempo', 'tiempo'));
      mode.value = set.modo;
      mode.disabled = Boolean(timer && timer.kind === 'work' && timer.stepIndex === session.index && timer.setIndex === index);
      modeLabel.append(mode);

      const valueLabel = createElement('label', '', set.modo === 'tiempo' ? 'Segundos' : 'Repeticiones');
      const value = document.createElement('input');
      value.type = 'number';
      value.min = '1';
      value.max = '10800';
      value.step = '1';
      value.value = String(set.modo === 'tiempo' ? set.segundos : set.repeticiones);
      value.dataset.trainerField = set.modo === 'tiempo' ? 'segundos' : 'repeticiones';
      value.dataset.setIndex = String(index);
      value.disabled = mode.disabled;
      valueLabel.append(value);
      row.append(modeLabel, valueLabel);

      if (set.modo === 'tiempo') {
        const same = timer?.kind === 'work' && timer.stepIndex === session.index && timer.setIndex === index;
        row.append(button(same ? (timer.paused ? '▶ Reanudar' : '⏸ Pausar') : '▶ Temporizador', 'timer-work', {
          'data-set-index': String(index)
        }));
      }

      const toggleBtn = button(set.completada ? '✓ Completada' : 'Marcar completada', 'toggle-set', {
        'data-set-index': String(index),
        'aria-pressed': String(set.completada)
      });
      if (set.completada) toggleBtn.className = 'btn-pill';
      row.append(toggleBtn);
      panel.append(row);
    });

    const setButtons = createElement('div', 'calistenia-trainer-actions');
    setButtons.append(
      button('＋ Añadir serie', 'add-set'),
      button('− Quitar serie', 'remove-set', { disabled: exercise.series.length <= 1 })
    );
    panel.append(setButtons);

    if (session.ejercicios.length > 1) {
      const navigation = createElement('div', 'calistenia-trainer-actions');
      navigation.append(
        button('← Anterior', 'previous', { disabled: session.index === 0 }),
        button('Siguiente →', 'next', { disabled: session.index === session.ejercicios.length - 1 })
      );
      panel.append(navigation);
    }

    const rest = createElement('div', 'calistenia-trainer-rest');
    const restLabel = createElement('label', '', 'Descanso (segundos)');
    const restInput = document.createElement('input');
    restInput.type = 'number'; restInput.min = '1'; restInput.max = '10800'; restInput.step = '1';
    restInput.value = String(session.descansoSeg);
    restInput.dataset.trainerField = 'descanso';
    restInput.disabled = timer?.kind === 'rest';
    restLabel.append(restInput);
    rest.append(restLabel, button(timer?.kind === 'rest' ? (timer.paused ? '▶ Reanudar descanso' : '⏸ Pausar descanso') : '▶ Descansar', 'timer-rest'));
    panel.append(rest);

    const status = createElement('p', 'calistenia-trainer-clock', timer ? '' : 'Reloj detenido');
    status.dataset.trainerClock = 'true';
    status.setAttribute('aria-live', 'polite');
    panel.append(status);
    if (timer) panel.append(button('Cancelar reloj', 'clear-timer'));

    const saveLabel = completedCount > 0
      ? `💾 Guardar sesión (${completedCount} ${completedCount === 1 ? 'serie' : 'series'})`
      : '✓ Completar serie y guardar';
    const save = button(saveLabel, 'save');
    save.className = 'btn-primary-full mt-1';
    panel.append(save);
    openDialog();
    updateClock();
  }

  function startTimer(kind, setIndex) {
    const same = timer && timer.kind === kind && (kind === 'rest' || (timer.stepIndex === session.index && timer.setIndex === setIndex));
    if (same) {
      if (timer.paused) {
        timer.paused = false;
        timer.deadline = performance.now() + timer.remainingMs;
        voiceCoach.unlockVoice({ silentSpeech: true });
        ticker.start();
      } else {
        pauseTimer();
      }
    } else {
      if (timer) clearTimer();
      const seconds = kind === 'rest' ? session.descansoSeg : session.ejercicios[session.index].series[setIndex].segundos;
      voiceCoach.unlockVoice({ silentSpeech: true });
      voiceCoach.resetTimerCues();
      timer = { kind, stepIndex: session.index, setIndex, durationSeconds: seconds, remainingMs: seconds * 1000, deadline: performance.now() + seconds * 1000, paused: false };
      ticker.start();
    }
    render();
  }

  function hasAnyCompletedSet() {
    return Boolean(session?.ejercicios.some((ex) => ex.series.some((s) => s.completada)));
  }

  function discardSession() {
    clearTimer();
    session = null;
    feedbackText = '';
    render();
  }

  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (!session) return;
    if (!hasAnyCompletedSet()) {
      discardSession();
      return;
    }
    pauseTimer();
    confirmAction('¿Cancelar esta sesión de Calistenia? Se descartará el progreso.', () => discardSession(), runAction);
  });

  panel.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement || input instanceof HTMLSelectElement) || !input.dataset.trainerField) return;
    runAction(() => {
      feedbackText = '';
      const field = input.dataset.trainerField;
      if (field === 'modo') {
        if (!['reps', 'tiempo'].includes(input.value)) throw new Error('Elige un modo de serie válido.');
        const set = session.ejercicios[session.index].series[Number(input.dataset.setIndex)];
        if (set.completada && set.modo !== input.value) {
          input.value = set.modo;
          throw new Error('Desmarca la serie antes de cambiar su modo.');
        }
        set.modo = input.value;
        render();
        return;
      }
      const value = Math.round(Number(input.value));
      if (!Number.isInteger(value) || value < 1 || value > 10800) {
        input.value = String(field === 'descanso' ? session.descansoSeg : session.ejercicios[session.index].series[Number(input.dataset.setIndex)][field]);
        throw new Error('Indica un número entero entre 1 y 10800.');
      }
      if (field === 'descanso') session.descansoSeg = value;
      else session.ejercicios[session.index].series[Number(input.dataset.setIndex)][field] = value;
    });
  });

  panel.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-calistenia-trainer]');
    if (!action || !session) return;
    runAction(() => {
      feedbackText = '';
      const name = action.dataset.calisteniaTrainer;
      const index = Number(action.dataset.setIndex);
      const exercise = session.ejercicios[session.index];
      if (name === 'timer-work') startTimer('work', index);
      if (name === 'timer-rest') startTimer('rest');
      if (name === 'clear-timer') { clearTimer(); render(); }
      if (name === 'toggle-set') {
        if (timer?.kind === 'work' && timer.stepIndex === session.index && timer.setIndex === index) clearTimer();
        exercise.series[index].completada = !exercise.series[index].completada;
        render();
      }
      if (name === 'add-set') {
        if (exercise.series.length >= 20) throw new Error('Un ejercicio puede tener como máximo 20 series.');
        const previous = exercise.series[exercise.series.length - 1];
        exercise.series.push({ ...previous, completada: false });
        render();
      }
      if (name === 'remove-set') {
        if (exercise.series.length <= 1) return;
        const lastIndex = exercise.series.length - 1;
        if (timer?.kind === 'work' && timer.stepIndex === session.index && timer.setIndex === lastIndex) clearTimer();
        exercise.series.pop();
        render();
      }
      if (name === 'previous' || name === 'next') {
        session.aviso = timer ? 'El reloj se ha detenido al cambiar de ejercicio.' : '';
        clearTimer();
        session.index += name === 'next' ? 1 : -1;
        render();
      }
      if (name === 'cancel') {
        if (!hasAnyCompletedSet()) {
          discardSession();
          return;
        }
        pauseTimer();
        confirmAction('¿Cancelar esta sesión de Calistenia? Se descartará el progreso.', () => discardSession(), runAction);
      }
      if (name === 'save') {
        // Si el usuario modificó sus reps/tiempo y pulsa directamente Guardar sin marcar la casilla,
        // marcamos el ejercicio actual como completado para que nunca falle silenciosamente.
        if (!hasAnyCompletedSet()) {
          exercise.series.forEach((set) => { set.completada = true; });
        }
        const elapsed = Math.max(1, Math.floor((performance.now() - session.startedAt) / 1000));
        saveSession({
          nombre: session.nombre,
          tipo: session.tipo,
          rutinaId: session.rutinaId,
          duracionSeg: elapsed,
          ejercicios: session.ejercicios
        });
        clearTimer();
        const savedName = session.nombre;
        session = null;
        feedbackText = '';
        render();
        onSaved();
        showToast(`✓ Calistenia guardada: ${savedName}`);
      }
    });
  });

  function setTab() {
    if (session) pauseTimer();
  }

  function startNow({ nombre, tipo, rutinaId = '', ejercicios, origin }) {
    if (!Array.isArray(ejercicios) || !ejercicios.length) throw new Error('La rutina no contiene ejercicios.');
    clearTimer();
    feedbackText = '';
    session = {
      nombre,
      tipo,
      rutinaId,
      origin,
      index: 0,
      startedAt: performance.now(),
      descansoSeg: 90,
      ejercicios: ejercicios.map((exercise) => ({
        ...(resolveExerciseMedia(exercise) || {}),
        id: exercise.id || '',
        nombre: exercise.nombre,
        series: Array.from({ length: exercise.series || 1 }, () => ({
          modo: exercise.modo || 'reps',
          repeticiones: exercise.repeticiones || 10,
          segundos: exercise.segundos || 30,
          completada: false
        }))
      }))
    };
    render();
  }

  function start(config) {
    if (session && hasAnyCompletedSet()) {
      pauseTimer();
      confirmAction(
        `Ya tienes "${session.nombre}" con series completadas. ¿Descartarla e iniciar "${config.nombre}"?`,
        () => startNow(config),
        runAction
      );
      return;
    }
    startNow(config);
  }

  new MutationObserver(() => {
    if (!root.classList.contains('active')) pauseTimer();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  return {
    start,
    setTab,
    isOpen: () => Boolean(session)
  };
}
