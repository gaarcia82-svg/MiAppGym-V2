/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra workout, segun el nombre del modulo.
 */
import {
  createWorkoutRecord,
  expandUnilateralExercise,
  formatWorkoutClock,
  getPreviousSet,
  getPreviousWorkout,
  isTimedExercise,
  isUnilateralExercise
} from '../../domain/workout.js';
import { normalizeText } from '../../domain/text.js';
import { createIntervalTicker } from '../../services/intervalTicker.js';
import { announceEnglishCountdown, createSoundCueService, createSpeechService } from '../../services/speech.js';
import { createButton } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { imageSourceForApp } from '../catalog/exerciseMedia.js';
import { createSoloExercises, soloTimerCues } from './soloWorkout.js';

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function timedDuration(value) {
  return Math.max(3, Math.floor(numberOr(value, 40)));
}

/** Construye el entrenamiento en vivo, incluidos sus ejercicios, descansos y finalización de sesión. */
export function createWorkoutFeature({ getTrainingData, saveWorkout, showAnatomy, showScreen, runAction }) {
  const root = document.querySelector('[data-screen="entreno-vivo"]');
  const exercisesContainer = document.getElementById('live-exercises-container');
  const restBar = document.getElementById('live-rest-bar');
  const restLabel = document.getElementById('live-rest-label');
  const restClock = document.getElementById('live-rest-clock');
  const stopwatch = document.getElementById('live-stopwatch');
  const bottomNav = document.querySelector('.bottom-nav');
  const addDialog = document.getElementById('live-add-exercise-dialog');
  const addForm = document.getElementById('live-add-exercise-form');
  const soloConfig = document.createElement('div');
  soloConfig.className = 'card solo-exercise-config';
  soloConfig.hidden = true;
  exercisesContainer.before(soloConfig);
  const speech = createSpeechService();
  const sound = createSoundCueService();
  let workout = null;
  let rest = null;
  let timedSet = null;

  const stopwatchTicker = createIntervalTicker(() => {
    if (!workout) return;
    workout.elapsedSeconds += 1;
    stopwatch.textContent = formatWorkoutClock(workout.elapsedSeconds);
  });
  const countdownTicker = createIntervalTicker(tickCountdown);

  /** Añade al botón el espacio de nombres propio de las acciones en vivo. */
  function makeButton(text, action, className = 'btn-ghost-sm', attributes = {}) {
    return createButton(text, className, {
      ...attributes,
      'data-live-action': action
    });
  }

  function makeSetInput(value, label, field, disabled = false) {
    const input = document.createElement('input');
    input.type = 'number';
    input.inputMode = 'decimal';
    input.min = field === 'peso' ? '0' : '1';
    input.step = field === 'peso' ? '0.5' : '1';
    input.value = String(value);
    input.disabled = disabled;
    input.setAttribute('aria-label', label);
    input.dataset.setField = field;
    return input;
  }

  function getSet(exerciseIndex, setIndex) {
    return workout?.exercises[exerciseIndex]?.sets[setIndex] || null;
  }

  function sameTimedSet(exerciseIndex, setIndex) {
    return timedSet?.exerciseIndex === exerciseIndex && timedSet?.setIndex === setIndex;
  }

  function soloProgressSnapshot() {
    return JSON.stringify(workout.exercises.map(({ lado, tipo, sets }) => ({ lado, tipo, sets })));
  }

  function renderSoloConfig() {
    soloConfig.hidden = !workout?.solo;
    if (!workout?.solo) {
      soloConfig.replaceChildren();
      return;
    }
    soloConfig.innerHTML = `
      <label for="solo-exercise-mode">Modo de realización</label>
      <select id="solo-exercise-mode" data-solo-config="mode">
        <option value="reps">Por repeticiones</option>
        <option value="tiempo">Por tiempo</option>
      </select>
      <label class="solo-exercise-side-option">
        <input type="checkbox" data-solo-config="bySide">
        Trabajar por lados (izquierdo y derecho)
      </label>
      <small class="muted">Marca cada serie al terminarla. Si trabajas por lados, registra cada uno por separado.</small>`;
    soloConfig.querySelector('[data-solo-config="mode"]').value = workout.solo.mode;
    soloConfig.querySelector('[data-solo-config="bySide"]').checked = workout.solo.bySide;
  }

  function renderSoloMedia(exercise) {
    const media = document.createElement('div');
    media.className = 'solo-exercise-media';
    const sources = [exercise.img1, exercise.img2].map(imageSourceForApp).filter(Boolean);
    if (!sources.length) {
      media.textContent = '🏋️ Sin imagen de referencia';
      return media;
    }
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
        element.setAttribute('aria-label', `${exercise.nombre}, vídeo ${index + 1}`);
      } else {
        element.alt = `${exercise.nombre}, imagen ${index + 1}`;
      }
      element.addEventListener('error', () => {
        const message = document.createElement('span');
        message.textContent = 'No se pudo cargar la referencia visual.';
        element.replaceWith(message);
      }, { once: true });
      media.append(element);
    });
    return media;
  }

  function stopSoloSpeech() {
    if (!workout?.solo || !speech.enabled) return;
    speech.setEnabled(false);
    speech.setEnabled(true);
  }

  function renderRest() {
    restBar.hidden = !rest;
    if (!rest) return;
    restLabel.textContent = rest.finished ? 'Descanso terminado' : 'Descansando';
    restClock.textContent = formatWorkoutClock(rest.secondsLeft);
  }

  function renderTimedSetButtons() {
    root.querySelectorAll('[data-live-action="toggle-set-timer"]').forEach((button) => {
      const exerciseIndex = Number(button.dataset.exerciseIndex);
      const setIndex = Number(button.dataset.setIndex);
      const set = getSet(exerciseIndex, setIndex);
      if (!set) return;

      if (sameTimedSet(exerciseIndex, setIndex)) {
        const label = timedSet.paused ? '▶ Reanudar' : (timedSet.phase === 'prep' ? 'Preparación' : '⏱');
        button.textContent = `${label} ${formatWorkoutClock(timedSet.secondsLeft)}`;
        if (workout.solo) button.setAttribute('aria-label', `${timedSet.paused ? 'Reanudar' : 'Pausar'} temporizador, quedan ${timedSet.secondsLeft} segundos`);
      } else {
        const duration = workout.solo ? Math.max(1, Math.floor(numberOr(set.reps, 40))) : timedDuration(set.reps);
        button.textContent = `▶ ${duration} s`;
      }
    });
  }

  function render() {
    if (!workout) return;
    renderSoloConfig();
    exercisesContainer.replaceChildren();
    const sets = workout.exercises.flatMap((exercise) => exercise.sets);
    const completed = sets.filter((set) => set.done).length;
    const progress = document.getElementById('live-progress');
    progress.max = Math.max(1, sets.length);
    progress.value = completed;
    document.getElementById('live-progress-label').textContent = `${completed} de ${sets.length} series completadas`;

    workout.exercises.forEach((exercise, exerciseIndex) => {
      const card = document.createElement('article');
      card.className = 'card live-exercise-card';

      const heading = document.createElement('div');
      heading.className = 'flex-between live-exercise-heading';
      const title = document.createElement('div');
      title.className = 'live-exercise-title';
      const name = document.createElement('h3');
      name.textContent = `${exerciseIndex + 1}. ${exercise.nombre || 'Ejercicio'}`;
      const details = document.createElement('small');
      details.className = 'muted';
      const exerciseType = isTimedExercise(exercise) ? 'Por tiempo' : 'Por repeticiones';
      const side = exercise.lado
        ? `Lado ${exercise.lado}`
        : (isUnilateralExercise(exercise) ? 'Por lado' : 'Bilateral');
      details.textContent = `${exercise.musculo || 'General'} · ${exerciseType} · ${side}`;
      title.append(name, details);

      const actions = document.createElement('div');
      actions.className = 'live-exercise-actions';
      actions.append(
        makeButton('60 s', 'start-rest', 'btn-ghost-sm', { 'data-seconds': '60', 'aria-label': 'Descansar 60 segundos' }),
        makeButton('90 s', 'start-rest', 'btn-ghost-sm', { 'data-seconds': '90', 'aria-label': 'Descansar 90 segundos' })
      );
      if (!workout.solo) {
        actions.append(makeButton('✕', 'remove-exercise', 'btn-ghost-sm', {
          'data-exercise-index': String(exerciseIndex),
          'aria-label': `Quitar ${exercise.nombre || 'ejercicio'} del entrenamiento`
        }));
      }
      heading.append(title, actions);

      const anatomyLink = makeButton('🦴 Ver anatomía', 'show-anatomy', 'btn-ghost-sm', {
        'data-exercise-index': String(exerciseIndex),
        'aria-label': `Ver anatomía relacionada con ${exercise.musculo || 'General'}`
      });
      const setList = document.createElement('div');
      setList.className = 'list-stack live-set-list';
      exercise.sets.forEach((set, setIndex) => {
        const timed = isTimedExercise(exercise);
        const row = document.createElement('div');
        row.className = `item-row workout-set-row${set.done ? ' workout-set-done' : ''}${timed ? ' workout-set-timed' : ''}`;
        row.dataset.exerciseIndex = String(exerciseIndex);
        row.dataset.setIndex = String(setIndex);

        const number = document.createElement('span');
        number.className = 'live-set-number';
        number.textContent = String(setIndex + 1);
        const done = makeButton(set.done ? '✓' : '○', 'toggle-set', 'live-set-done', {
          'data-exercise-index': String(exerciseIndex),
          'data-set-index': String(setIndex),
          'aria-label': set.done ? 'Marcar serie como pendiente' : 'Marcar serie como completada',
          'aria-pressed': String(Boolean(set.done))
        });
        const weight = makeSetInput(set.peso, `${exercise.nombre || 'Ejercicio'} serie ${setIndex + 1}, kilogramos`, 'peso', timed);
        const reps = makeSetInput(
          set.reps,
          `${exercise.nombre || 'Ejercicio'} serie ${setIndex + 1}, ${timed ? 'segundos' : 'repeticiones'}`,
          'reps',
          timed && sameTimedSet(exerciseIndex, setIndex)
        );
        const timer = timed
          ? makeButton(`▶ ${timedDuration(set.reps)} s`, 'toggle-set-timer', 'live-timer-button', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'aria-label': `Iniciar temporizador de la serie ${setIndex + 1}`
          })
          : makeButton('✕', 'remove-set', 'btn-ghost-sm', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'aria-label': `Quitar serie ${setIndex + 1}`
          });
        let weightControls = null;
        if (timed) {
          timer.textContent = `${numberOr(set.reps, 40)} s`;
          timer.dataset.liveAction = 'toggle-set-timer';
          timer.dataset.exerciseIndex = String(exerciseIndex);
          timer.dataset.setIndex = String(setIndex);
          timer.setAttribute('aria-label', `Iniciar temporizador de la serie ${setIndex + 1}`);
          row.append(number, done, reps, timer);
        } else {
          weightControls = document.createElement('div');
          weightControls.className = 'live-set-controls';
          weightControls.append(
            makeButton('−2,5 kg', 'adjust-weight', 'btn-ghost-sm', { 'data-exercise-index': String(exerciseIndex), 'data-set-index': String(setIndex), 'data-delta': '-2.5', 'aria-label': `Reducir peso de la serie ${setIndex + 1} en 2,5 kg` }),
            makeButton('+2,5 kg', 'adjust-weight', 'btn-ghost-sm', { 'data-exercise-index': String(exerciseIndex), 'data-set-index': String(setIndex), 'data-delta': '2.5', 'aria-label': `Aumentar peso de la serie ${setIndex + 1} en 2,5 kg` })
          );
          row.append(number, done, weight, reps, timer);
        }
        setList.append(row);
        if (workout.solo && sameTimedSet(exerciseIndex, setIndex)) {
          setList.append(makeButton('Cancelar temporizador', 'cancel-set-timer', 'btn-ghost-sm'));
        }
        const previous = getPreviousSet(workout.previousWorkout, exercise, setIndex);
        if (previous) {
          const reference = document.createElement('small');
          reference.className = 'muted';
          reference.textContent = timed ? `Última: ${previous.reps} s` : `Última: ${previous.peso} kg × ${previous.reps}`;
          setList.append(reference);
        }
        if (weightControls) setList.append(weightControls);
      });

      const controls = document.createElement('div');
      controls.className = 'live-set-controls';
      controls.append(
        makeButton('+ Añadir serie', 'add-set', 'btn-outline-full', {
          'data-exercise-index': String(exerciseIndex)
        }),
        makeButton('Marcar siguiente', 'mark-next-set', 'btn-ghost-sm', {
          'data-exercise-index': String(exerciseIndex)
        })
      );
      card.append(heading);
      if (workout.solo) card.append(renderSoloMedia(exercise));
      card.append(anatomyLink, setList, controls);
      exercisesContainer.append(card);
    });

    renderRest();
    renderTimedSetButtons();
  }

  function tickCountdown() {
    if (rest && !rest.finished) {
      rest.secondsLeft = Math.max(0, rest.secondsLeft - 1);
      if (rest.secondsLeft > 0 && rest.secondsLeft <= 5) {
        announceEnglishCountdown(speech, rest.secondsLeft);
        sound.beep(rest.secondsLeft === 1 ? 'finish' : 'transition');
      }
      if (rest.secondsLeft === 0) {
        rest.finished = true;
        countdownTicker.stop();
        speech.speak('Descanso terminado');
        sound.beep('finish');
      }
      renderRest();
      return;
    }

    if (!timedSet || timedSet.paused) return;
    if (workout?.solo) {
      updateSoloTimer();
      return;
    }
    timedSet.secondsLeft = Math.max(0, timedSet.secondsLeft - 1);
    if (timedSet.phase === 'prep') {
      if (timedSet.secondsLeft > 0) {
        announceEnglishCountdown(speech, timedSet.secondsLeft);
        sound.beep(timedSet.secondsLeft === 1 ? 'finish' : 'transition');
      } else {
        timedSet.phase = 'work';
        timedSet.secondsLeft = timedSet.duration;
        speech.speak('Ya');
        sound.beep('transition');
      }
    } else if (timedSet.secondsLeft > 0 && timedSet.secondsLeft <= 5) {
      announceEnglishCountdown(speech, timedSet.secondsLeft);
      sound.beep(timedSet.secondsLeft === 1 ? 'finish' : 'transition');
    } else if (timedSet.secondsLeft === 0) {
      const set = getSet(timedSet.exerciseIndex, timedSet.setIndex);
      if (set) set.done = true;
      timedSet = null;
      countdownTicker.stop();
      speech.speak('Descansa. Serie terminada');
      sound.beep('finish');
      render();
      return;
    }
    renderTimedSetButtons();
  }

  function clearRest() {
    rest = null;
    renderRest();
  }

  function clearTimedSet() {
    if (!timedSet) return;
    stopSoloSpeech();
    timedSet = null;
    countdownTicker.stop();
  }

  function updateSoloTimer() {
    const previous = timedSet.secondsLeft;
    const remaining = Math.max(0, Math.ceil((timedSet.deadline - performance.now()) / 1000));
    if (remaining === previous) return;
    timedSet.secondsLeft = remaining;
    const cues = soloTimerCues(timedSet.duration, previous, remaining);
    if (remaining === 0) {
      const set = getSet(timedSet.exerciseIndex, timedSet.setIndex);
      if (set) set.done = true;
      timedSet = null;
      countdownTicker.stop();
      speech.speak('Tiempo terminado');
      sound.beep('finish');
      render();
      return;
    }
    if (cues.motivation !== null) {
      speech.speak(`Vas bien, aguanta, te quedan ${cues.motivation} segundos`);
    } else if (cues.countdown !== null) {
      speech.speak(String(cues.countdown));
    }
    renderTimedSetButtons();
  }

  function startRest(seconds) {
    if (!workout) return;
    if (workout.solo && timedSet) {
      throw new Error('Cancela o termina el temporizador del ejercicio antes de iniciar un descanso.');
    }
    clearTimedSet();
    rest = { secondsLeft: seconds, finished: false };
    speech.speak(`Descanso de ${seconds} segundos`);
    sound.beep('transition');
    countdownTicker.start();
    renderRest();
  }

  function toggleSetTimer(exerciseIndex, setIndex) {
    const exercise = workout?.exercises[exerciseIndex];
    const set = getSet(exerciseIndex, setIndex);
    if (!exercise || !set) return;
    if (workout.solo && timedSet && !sameTimedSet(exerciseIndex, setIndex)) {
      throw new Error('Cancela o termina el temporizador actual antes de iniciar otro lado o serie.');
    }

    if (sameTimedSet(exerciseIndex, setIndex)) {
      if (workout.solo && !timedSet.paused) {
        updateSoloTimer();
        if (!timedSet) return;
        timedSet.remainingMs = Math.max(0, timedSet.deadline - performance.now());
        stopSoloSpeech();
      }
      timedSet.paused = !timedSet.paused;
      if (timedSet.paused) countdownTicker.stop();
      else {
        if (workout.solo) timedSet.deadline = performance.now() + timedSet.remainingMs;
        countdownTicker.start();
      }
    } else {
      countdownTicker.stop();
      clearTimedSet();
      clearRest();
      const duration = workout.solo ? Math.max(1, Math.floor(numberOr(set.reps, 40))) : timedDuration(set.reps);
      timedSet = {
        exerciseIndex,
        setIndex,
        phase: workout.solo ? 'work' : 'prep',
        secondsLeft: workout.solo ? duration : 5,
        duration,
        paused: false
      };
      if (workout.solo) {
        timedSet.deadline = performance.now() + duration * 1000;
        if (duration <= 10) speech.speak(String(duration));
      } else {
        speech.speak('Preparados');
        announceEnglishCountdown(speech, 5);
      }
      sound.beep('transition');
      countdownTicker.start();
    }
    if (workout.solo) render();
    else renderTimedSetButtons();
  }

  function setDone(exerciseIndex, setIndex, done) {
    const set = getSet(exerciseIndex, setIndex);
    if (!set) return;
    if (sameTimedSet(exerciseIndex, setIndex)) clearTimedSet();
    set.done = done;
    render();
  }

  function markNextSet(exerciseIndex = null) {
    const exercises = exerciseIndex === null
      ? workout.exercises
      : [workout.exercises[exerciseIndex]].filter(Boolean);
    for (const exercise of exercises) {
      const set = exercise.sets.find((item) => !item.done);
      if (set) {
        if (workout.solo && timedSet && getSet(timedSet.exerciseIndex, timedSet.setIndex) === set) clearTimedSet();
        set.done = true;
        render();
        return;
      }
    }
  }

  function markAllSets() {
    workout.exercises.forEach((exercise) => {
      exercise.sets.forEach((set) => { set.done = true; });
    });
    clearTimedSet();
    render();
  }

  function addSet(exerciseIndex) {
    const exercise = workout.exercises[exerciseIndex];
    if (!exercise) return;
    const previous = exercise.sets[exercise.sets.length - 1] || { done: false, peso: 0, reps: 10 };
    exercise.sets.push({ done: false, peso: previous.peso, reps: previous.reps });
    render();
  }

  function removeSet(exerciseIndex, setIndex) {
    const exercise = workout.exercises[exerciseIndex];
    if (!exercise || exercise.sets.length <= 1) {
      throw new Error('Un ejercicio debe conservar al menos una serie.');
    }
    confirmAction('¿Quitar esta serie del entrenamiento?', () => {
      if (timedSet?.exerciseIndex === exerciseIndex) clearTimedSet();
      exercise.sets.splice(setIndex, 1);
      render();
    }, runAction);
  }

  function removeExercise(exerciseIndex) {
    const exercise = workout.exercises[exerciseIndex];
    if (!exercise) return;
    confirmAction(`¿Quitar "${exercise.nombre}" de este entrenamiento?`, () => {
      clearTimedSet();
      workout.exercises.splice(exerciseIndex, 1);
      render();
    }, runAction);
  }

  function renderExerciseChoices() {
    const select = document.getElementById('live-add-exercise-select');
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecciona un ejercicio';
    select.append(placeholder);

    getTrainingData().exercises.forEach((exercise) => {
      const option = document.createElement('option');
      option.value = exercise.id;
      option.textContent = `${exercise.nombre} · ${exercise.musculo || 'General'}`;
      select.append(option);
    });
  }

  function addCatalogExercise() {
    const data = getTrainingData();
    const id = document.getElementById('live-add-exercise-select').value;
    const exercise = data.exercises.find((item) => item.id === id);
    if (!exercise) throw new Error('Selecciona un ejercicio del catálogo.');

    const normalizedName = normalizeText(exercise.nombre);
    const previous = data.routines
      .flatMap((routine) => routine.ejercicios || [])
      .find((item) => normalizeText(item.nombre) === normalizedName);
    const timed = isTimedExercise(exercise);
    const count = Math.max(1, Math.min(20, Math.floor(numberOr(previous?.series, 3))));
    const reps = timed ? 40 : Math.max(1, numberOr(previous?.reps, 10));
    const weight = timed ? 0 : Math.max(0, numberOr(previous?.peso, 0));
    const selectedExercise = {
      ...exercise,
      modo: isUnilateralExercise(exercise) ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
      tipo: timed ? 'tiempo' : 'reps'
    };
    workout.exercises.push(...expandUnilateralExercise(selectedExercise).map((item) => ({
      ...item,
      sets: Array.from({ length: count }, () => ({ done: false, peso: weight, reps }))
    })));
    addDialog.close();
    render();
  }

  /** Guarda la sesión y reactiva el cronómetro si la persistencia falla. */
  function finishWorkout() {
    if (!workout) return;
    if (workout.solo && !workout.exercises.some((exercise) => exercise.sets.some((set) => set.done))) {
      throw new Error('Marca o completa al menos una serie antes de guardar el ejercicio.');
    }
    stopwatchTicker.stop();
    stopSoloSpeech();
    countdownTicker.stop();
    rest = null;
    timedSet = null;
    renderRest();

    const session = createWorkoutRecord(workout);
    const previousVolume = workout.previousWorkout?.volumen;
    const completedSets = workout.exercises.reduce((total, exercise) => total + exercise.sets.filter((set) => set.done).length, 0);
    try {
      saveWorkout({ routineId: workout.routineId, session });
    } catch (error) {
      render();
      stopwatchTicker.start();
      throw error;
    }

    workout = null;
    renderSoloConfig();
    root.classList.remove('solo-workout');
    speech.setEnabled(false);
    document.body.classList.remove('workout-active');
    bottomNav.hidden = false;
    exercisesContainer.replaceChildren();
    showScreen('rutinas');
    document.getElementById('live-summary-title').textContent = '¡Entrenamiento completado!';
    document.getElementById('live-summary-details').textContent =
      `${formatWorkoutClock(session.segundos)} · ${completedSets} ${completedSets === 1 ? 'serie completada' : 'series completadas'} · ${session.volumen} kg de volumen`
      + (Number.isFinite(previousVolume) ? ` · ${session.volumen - previousVolume >= 0 ? '+' : ''}${session.volumen - previousVolume} kg respecto a esta rutina anterior` : '');
    document.getElementById('live-summary-dialog').showModal();
  }

  function cancelWorkout() {
    if (!workout) return;
    confirmAction('¿Cancelar el entrenamiento? Se descartará la sesión actual.', () => {
      stopwatchTicker.stop();
      countdownTicker.stop();
      workout = null;
      renderSoloConfig();
      root.classList.remove('solo-workout');
      rest = null;
      timedSet = null;
      speech.setEnabled(false);
      document.body.classList.remove('workout-active');
      bottomNav.hidden = false;
      exercisesContainer.replaceChildren();
      renderRest();
      showScreen('rutinas');
    }, runAction);
  }

  function start(routineId) {
    if (workout) throw new Error('Ya hay un entrenamiento en curso.');
    const data = getTrainingData();
    const routine = data.routines.find((item) => item.id === routineId);
    if (!routine) throw new Error('No se encontró la rutina que quieres iniciar.');

    workout = {
      routineId,
      previousWorkout: getPreviousWorkout(data.database, routineId),
      name: routine.nombre || 'Entreno',
      elapsedSeconds: 0,
      exercises: (Array.isArray(routine.ejercicios) ? routine.ejercicios : []).flatMap((exercise) => {
        const timed = isTimedExercise(exercise);
        const count = Math.max(1, Math.min(20, Math.floor(numberOr(exercise.series, 3))));
        const reps = Math.max(1, numberOr(exercise.reps, timed ? 40 : 10));
        const weight = timed ? 0 : Math.max(0, numberOr(exercise.peso, 0));
        const selectedExercise = {
          ...exercise,
          modo: isUnilateralExercise(exercise) ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
          tipo: timed ? 'tiempo' : 'reps'
        };
        return expandUnilateralExercise(selectedExercise).map((item) => ({
          ...item,
          sets: Array.from({ length: count }, () => ({ done: false, peso: weight, reps }))
        }));
      })
    };

    document.getElementById('live-routine-name').textContent = workout.name;
    stopwatch.textContent = '00:00';
    document.body.classList.add('workout-active');
    bottomNav.hidden = true;
    speech.setEnabled(true);
    render();
    showScreen('entreno-vivo');
    stopwatchTicker.start();
  }

  /** Inicia una sesión aislada desde el catálogo, en modo de repeticiones o tiempo. */
  function startSolo(exerciseId, mode = 'reps') {
    const exercise = getTrainingData().exercises.find((item) => item.id === exerciseId);
    if (!exercise) throw new Error('No se encontró el ejercicio seleccionado.');
    if (workout) throw new Error('Ya hay un entrenamiento en curso.');
    const soloMode = mode === 'tiempo' ? 'tiempo' : 'reps';
    const bySide = isUnilateralExercise(exercise);
    workout = {
      routineId: null,
      name: `${exercise.nombre || 'Ejercicio'} · ejercicio suelto`,
      elapsedSeconds: 0,
      solo: { exercise, mode: soloMode, bySide },
      exercises: createSoloExercises(exercise, soloMode, bySide)
    };
    workout.solo.baseline = soloProgressSnapshot();
    document.getElementById('live-routine-name').textContent = workout.name;
    stopwatch.textContent = '00:00';
    root.classList.add('solo-workout');
    document.body.classList.add('workout-active');
    bottomNav.hidden = true;
    speech.setEnabled(true);
    render();
    showScreen('entreno-vivo');
    stopwatchTicker.start();
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-live-action]');
    if (!(button instanceof HTMLButtonElement)) return;

    runAction(() => {
      const action = button.dataset.liveAction;
      const exerciseIndex = Number(button.dataset.exerciseIndex);
      const setIndex = Number(button.dataset.setIndex);
      if (action === 'cancel') cancelWorkout();
      if (action === 'finish') finishWorkout();
      if (action === 'open-add') {
        renderExerciseChoices();
        addDialog.showModal();
      }
      if (action === 'close-add') addDialog.close();
      if (action === 'start-rest') startRest(Number(button.dataset.seconds));
      if (action === 'stop-rest') {
        countdownTicker.stop();
        clearRest();
      }
      if (action === 'adjust-rest' && rest && !rest.finished) {
        rest.secondsLeft = Math.max(1, rest.secondsLeft + Number(button.dataset.delta));
        renderRest();
      }
      if (action === 'toggle-set') setDone(exerciseIndex, setIndex, !getSet(exerciseIndex, setIndex)?.done);
      if (action === 'adjust-weight') {
        const set = getSet(exerciseIndex, setIndex);
        if (!set) throw new Error('No se encontró la serie seleccionada.');
        set.peso = Math.max(0, numberOr(set.peso, 0) + Number(button.dataset.delta));
        render();
      }
      if (action === 'toggle-set-timer') toggleSetTimer(exerciseIndex, setIndex);
      if (action === 'cancel-set-timer' && workout?.solo) {
        clearTimedSet();
        render();
      }
      if (action === 'add-set') addSet(exerciseIndex);
      if (action === 'remove-set') removeSet(exerciseIndex, setIndex);
      if (action === 'remove-exercise') removeExercise(exerciseIndex);
      if (action === 'mark-next-set') markNextSet(exerciseIndex);
      if (action === 'mark-next') markNextSet();
      if (action === 'mark-all') markAllSets();
      if (action === 'show-anatomy') {
        const exercise = workout?.exercises[exerciseIndex];
        if (!exercise) throw new Error('No se encontró el ejercicio para consultar su anatomía.');
        showAnatomy(exercise.musculo || 'General');
      }
      if (action === 'toggle-voice') {
        speech.setEnabled(!speech.enabled);
        button.textContent = speech.enabled ? '🔊 Voz activada' : '🔇 Voz desactivada';
        button.setAttribute('aria-pressed', String(speech.enabled));
      }
    });
  });

  root.addEventListener('change', (event) => {
    if (workout?.solo && event.target instanceof Element && event.target.matches('[data-solo-config]')) {
      const mode = event.target.dataset.soloConfig === 'mode' ? event.target.value : workout.solo.mode;
      const bySide = event.target.dataset.soloConfig === 'bySide' ? event.target.checked : workout.solo.bySide;
      if (mode === workout.solo.mode && bySide === workout.solo.bySide) return;
      const applyConfig = () => {
        clearTimedSet();
        countdownTicker.stop();
        clearRest();
        workout.solo.mode = mode;
        workout.solo.bySide = bySide;
        workout.exercises = createSoloExercises(workout.solo.exercise, mode, bySide);
        workout.solo.baseline = soloProgressSnapshot();
        render();
      };
      if (timedSet || soloProgressSnapshot() !== workout.solo.baseline) {
        renderSoloConfig();
        confirmAction('Cambiar el modo o los lados reiniciará las series de este ejercicio. ¿Continuar?', applyConfig, runAction);
      } else {
        applyConfig();
      }
      return;
    }
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-set-field]')) return;
    const row = event.target.closest('.workout-set-row');
    const exerciseIndex = Number(row?.dataset.exerciseIndex);
    const setIndex = Number(row?.dataset.setIndex);
    const set = getSet(exerciseIndex, setIndex);
    if (!set) return;

    const number = event.target.valueAsNumber;
    if (!Number.isFinite(number)) {
      event.target.value = String(set[event.target.dataset.setField]);
      return;
    }
    const value = workout.solo && event.target.dataset.setField === 'reps' ? Math.floor(number) : number;
    set[event.target.dataset.setField] = Math.max(event.target.dataset.setField === 'peso' ? 0 : 1, value);
    if (workout.solo && !isTimedExercise(workout.exercises[exerciseIndex]) && event.target.dataset.setField === 'reps') {
      set.done = true;
      render();
      return;
    }
    event.target.value = String(set[event.target.dataset.setField]);
  });

  addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(addCatalogExercise);
  });

  return { start, startSolo };
}
