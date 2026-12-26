/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra workout, segun el nombre del modulo.
 */
import {
  createWorkoutRecord,
  formatWorkoutClock,
  getPreviousSet,
  getPreviousWorkout,
  isTimedExercise,
  isUnilateralExercise
} from '../../domain/workout.js';
import { normalizeText } from '../../domain/text.js';
import { createIntervalTicker } from '../../services/intervalTicker.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../../services/voiceCoach.js';
import { createButton } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';
import { imageSourceForApp } from '../catalog/exerciseMedia.js';
import { resolverFotoApp } from '../../services/appMediaAndSync.js';
import {
  estimateOneRepMax,
  formatExerciseTitleWithEquipment,
  getHistoricalExerciseStats,
  getInitials
} from '../hypertrophy/hypertrophyDomain.js';
import { createRoutineEntries, moveRoutineGroup, setRoutineEntriesMode } from '../routines/routineWorkout.js';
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
  const voiceCoach = createVoiceCoach();
  const voiceToggleButton = root.querySelector('[data-live-action="toggle-voice"]');
  let workout = null;
  let rest = null;
  let timedSet = null;
  let drag = null;
  let nextRoutineGroupId = 0;
  let autoRestEnabled = true;
  const openMediaGroups = new Set();

  function bestLive1RM(exercisesForGroup) {
    let best = 0;
    exercisesForGroup.forEach((entry) => {
      if (isTimedExercise(entry)) return;
      (entry.sets || []).forEach((s) => {
        const val = estimateOneRepMax(s.peso, s.reps);
        if (val > best) best = val;
      });
    });
    return best;
  }

  function buildThumbNode(meta) {
    const thumb = document.createElement('div');
    thumb.className = 'hy-live-thumb';
    const src = imageSourceForApp(meta?.img1 || meta?.img2 || '');
    if (src) {
      const isVideo = /\.(mp4|webm|mov)(?:[?#]|$)/i.test(src);
      const media = document.createElement(isVideo ? 'video' : 'img');
      media.src = src;
      if (isVideo) {
        media.muted = true;
        media.loop = true;
        media.playsInline = true;
      } else {
        media.alt = meta?.name || meta?.nombre || 'Ejercicio';
      }
      media.addEventListener('error', () => {
        thumb.replaceChildren(document.createTextNode(getInitials(meta?.name || meta?.nombre, 'EJ')));
      }, { once: true });
      thumb.append(media);
    } else {
      thumb.textContent = getInitials(meta?.name || meta?.nombre, 'EJ');
    }
    return thumb;
  }

  const stopwatchTicker = createIntervalTicker(() => {
    if (!workout) return;
    workout.elapsedSeconds = Math.max(0, Math.floor((Date.now() - workout.startedAt) / 1000));
    stopwatch.textContent = formatWorkoutClock(workout.elapsedSeconds);
  });
  const countdownTicker = createIntervalTicker(tickCountdown, 250);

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

  function renderExerciseMedia(exercise, solo) {
    const media = document.createElement('div');
    media.className = solo ? 'solo-exercise-media' : 'routine-workout-media';
    const name = exercise.nombre || exercise.name || 'Ejercicio';
    const currentDb = getTrainingData?.()?.database;
    const exerciseId = exercise.catalogExerciseId || exercise.id || '';
    const sources = ['img1', 'img2'].map((slot) => {
      const raw = String(exercise[slot] || '').trim();
      const fixed = raw && !raw.startsWith('data:image/') ? imageSourceForApp(raw) : '';
      const legacy = raw.startsWith('data:image/') ? raw : '';
      return exerciseId
        ? resolverFotoApp({ database: currentDb, modulo: 'ejercicios', id: exerciseId, slot, fotoFija: fixed, fotoLegada: legacy })
        : (fixed || legacy);
    }).filter(Boolean);
    if (!sources.length) {
      if (!solo) return null;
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
        element.setAttribute('aria-label', `${name}, vídeo ${index + 1}`);
      } else {
        element.alt = `${name}, imagen ${index + 1}`;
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

  function stopTimerSpeech() {
    voiceCoach.stop();
  }

  function routineGroupSnapshot(group) {
    return JSON.stringify(workout.exercises.filter((exercise) => exercise.routineGroup === group)
      .map((exercise) => exercise.sets));
  }

  function renderRest() {
    restBar.hidden = !rest;
    if (!rest) return;
    const statusText = rest.finished
      ? 'Descanso terminado'
      : (rest.paused ? 'Descanso pausado' : 'Descanso');
    restLabel.textContent = `${statusText} · Voz: 30 s / 10 s`;
    restClock.textContent = formatWorkoutClock(rest.secondsLeft);
    const pauseBtn = restBar.querySelector('[data-live-action="toggle-rest-pause"]');
    if (pauseBtn) {
      pauseBtn.textContent = rest.paused ? 'Reanudar' : 'Pausar';
    }
  }

  function renderTimedSetButtons() {
    root.querySelectorAll('[data-live-action="toggle-set-timer"]').forEach((button) => {
      const exerciseIndex = Number(button.dataset.exerciseIndex);
      const setIndex = Number(button.dataset.setIndex);
      const set = getSet(exerciseIndex, setIndex);
      if (!set) return;
      const active = sameTimedSet(exerciseIndex, setIndex);
      const row = button.closest('.workout-set-row');
      const input = row?.querySelector('[data-set-field="reps"]');
      if (input) input.disabled = active;
      row?.parentElement?.querySelectorAll(`[data-live-action="adjust-duration"][data-exercise-index="${exerciseIndex}"][data-set-index="${setIndex}"]`)
        .forEach((control) => { control.disabled = active; });

      if (active) {
        const label = timedSet.paused ? '▶ Reanudar' : (timedSet.phase === 'prep' ? 'Preparación' : '⏱');
        button.textContent = `${label} ${formatWorkoutClock(timedSet.secondsLeft)}`;
        button.setAttribute('aria-label', `${timedSet.paused ? 'Reanudar' : 'Pausar'} temporizador, quedan ${timedSet.secondsLeft} segundos`);
      } else {
        const duration = Math.max(1, Math.floor(numberOr(set.reps, 40)));
        button.textContent = `▶ ${duration} s`;
        button.setAttribute('aria-label', `Iniciar temporizador de la serie ${setIndex + 1}`);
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
    const uniqueGroups = [...new Set(workout.exercises.map((e) => e.routineGroup || e))];
    const activeGroupPos = Math.max(1, uniqueGroups.findIndex((g) => {
      const entries = workout.exercises.filter((e) => (e.routineGroup || e) === g);
      return entries.some((e) => e.sets.some((s) => !s.done));
    }) + 1);
    document.getElementById('live-progress-label').textContent =
      `Sesión en vivo · Ejercicio ${activeGroupPos} de ${uniqueGroups.length} · ${completed}/${sets.length} series`;

    const allSessions = workout.allSessions || [];
    const routineCards = new Map();
    workout.exercises.forEach((exercise, exerciseIndex) => {
      const group = workout.solo ? null : exercise.routineGroup;
      let card = group && routineCards.get(group);
      const newCard = !card;
      if (newCard) {
        card = document.createElement('article');
        card.className = 'card live-exercise-card';
        if (group) {
          card.dataset.routineGroup = String(group.id);
          routineCards.set(group, card);
        }
      }

      const groupEntries = group
        ? workout.exercises.filter((entry) => entry.routineGroup === group)
        : [exercise];

      if (newCard) {
        const displayName = formatExerciseTitleWithEquipment({
          nombre: group?.name || exercise.nombre || 'Ejercicio',
          equipo: group?.equipo || exercise.equipo
        });
        const restSeconds = Math.max(0, Number(group?.descansoSeg ?? exercise.descansoSeg ?? 90));

        const heading = document.createElement('div');
        heading.className = 'hy-live-head';
        if (group) {
          heading.append(makeButton('⠿', 'drag-exercise', 'live-drag-handle', {
            'data-exercise-index': String(exerciseIndex),
            'aria-label': `Arrastrar ${group.name} para reordenar`
          }));
        } else {
          heading.append(document.createElement('span'));
        }

        heading.append(buildThumbNode(group || exercise));

        const titleWrap = document.createElement('div');
        titleWrap.className = 'live-exercise-title';
        const nameEl = document.createElement('h3');
        nameEl.style.margin = '0';
        nameEl.style.fontSize = '1rem';
        nameEl.textContent = displayName;
        const subRow = document.createElement('div');
        subRow.style.display = 'flex';
        subRow.style.alignItems = 'center';
        subRow.style.gap = '0.35rem';
        subRow.style.flexWrap = 'wrap';
        const muscleEl = document.createElement('small');
        muscleEl.className = 'muted';
        muscleEl.textContent = `${exercise.musculo || 'General'} ·`;
        const restChip = makeButton(`Descanso ${restSeconds} s`, 'cycle-exercise-rest', 'btn-ghost-sm', {
          'data-exercise-index': String(exerciseIndex),
          'aria-label': `Ajustar descanso de ${displayName}`,
          title: 'Pulsa para cambiar el descanso de este ejercicio'
        });
        restChip.style.padding = '0.1rem 0.42rem';
        restChip.style.fontSize = '0.78rem';
        const helpBtn = makeButton('?', 'toggle-media', 'btn-ghost-sm', {
          'data-exercise-index': String(exerciseIndex),
          'aria-label': `Ver técnica y referencia de ${displayName}`,
          title: 'Ver técnica / imagen'
        });
        helpBtn.style.padding = '0.08rem 0.42rem';
        subRow.append(muscleEl, restChip, helpBtn);
        titleWrap.append(nameEl, subRow);
        heading.append(titleWrap);

        if (!workout.solo) {
          heading.append(makeButton('Borrar series', 'remove-exercise', 'hy-live-clear-btn', {
            'data-exercise-index': String(exerciseIndex),
            'aria-label': `Borrar series y quitar ${displayName} de esta sesión`
          }));
        } else {
          heading.append(document.createElement('span'));
        }
        card.append(heading);

        // Fila de modo Repeticiones / Por tiempo + 1RM estimado + PR
        const modeRow = document.createElement('div');
        modeRow.className = 'hy-live-mode-row';
        const timedNow = isTimedExercise(exercise);
        if (group) {
          const seg = document.createElement('div');
          seg.className = 'hy-mode-segmented';
          const repsBtn = makeButton('Repeticiones', 'set-mode-reps', `hy-mode-btn${!timedNow ? ' active' : ''}`, {
            'data-exercise-index': String(exerciseIndex),
            'aria-pressed': String(!timedNow)
          });
          const timeBtn = makeButton('Por tiempo', 'set-mode-time', `hy-mode-btn${timedNow ? ' active' : ''}`, {
            'data-exercise-index': String(exerciseIndex),
            'aria-pressed': String(timedNow)
          });
          seg.append(repsBtn, timeBtn);
          modeRow.append(seg);
        }

        if (group && exercise.lado) {
          const biBadge = document.createElement('span');
          biBadge.className = 'hy-1rm-badge';
          biBadge.textContent = 'Bilateral';
          modeRow.append(biBadge);
        }

        if (!timedNow) {
          const live1RM = bestLive1RM(groupEntries);
          const hist = getHistoricalExerciseStats(allSessions, group?.name || exercise.nombre);
          const metricsWrap = document.createElement('div');
          metricsWrap.style.display = 'inline-flex';
          metricsWrap.style.gap = '0.35rem';
          metricsWrap.style.alignItems = 'center';
          const rmBadge = document.createElement('span');
          rmBadge.className = 'hy-1rm-badge';
          rmBadge.textContent = `1RM: ${live1RM > 0 ? `${live1RM} kg` : '—'}`;
          metricsWrap.append(rmBadge);
          if (live1RM > 0 && hist.best1RM > 0 && live1RM > hist.best1RM) {
            const prBadge = document.createElement('span');
            prBadge.className = 'hy-pr-badge';
            prBadge.textContent = '🏆 PR';
            metricsWrap.append(prBadge);
          }
          modeRow.append(metricsWrap);
        }
        card.append(modeRow);

        // Referencia visual / técnica desplegable (siempre visible en solo o al tocar ?)
        const groupKey = group ? String(group.id) : `solo-${exerciseIndex}`;
        if (workout.solo || openMediaGroups.has(groupKey)) {
          const media = renderExerciseMedia(group || exercise, Boolean(workout.solo));
          if (media) card.append(media);
          if (group?.notas || exercise.notas) {
            const tip = document.createElement('p');
            tip.className = 'muted';
            tip.style.margin = '0.35rem 0';
            tip.textContent = group?.notas || exercise.notas;
            card.append(tip);
          }
          card.append(makeButton('🦴 Ver anatomía', 'show-anatomy', 'btn-ghost-sm', {
            'data-exercise-index': String(exerciseIndex),
            'aria-label': `Ver anatomía relacionada con ${exercise.musculo || 'General'}`
          }));
        }

        exercisesContainer.append(card);
      }

      const sideContainer = document.createElement('div');
      if (group && exercise.lado) {
        sideContainer.className = 'routine-workout-side';
        const sideHeading = document.createElement('h4');
        sideHeading.style.margin = '0.45rem 0 0.25rem';
        sideHeading.textContent = exercise.lado === 'izquierdo' ? 'Izquierda' : 'Derecha';
        sideContainer.append(sideHeading);
      }

      const timed = isTimedExercise(exercise);
      const tableHead = document.createElement('div');
      tableHead.className = 'hy-set-table-head';
      if (timed) {
        tableHead.style.gridTemplateColumns = '28px minmax(58px, 0.8fr) 1fr auto 36px';
        ['Serie', 'Anterior', 'Tiempo (s)', 'Cronómetro', '✓'].forEach((col) => {
          const span = document.createElement('span');
          span.textContent = col;
          tableHead.append(span);
        });
      } else {
        ['Serie', 'Anterior', 'Peso (kg)', 'Reps', '✓'].forEach((col) => {
          const span = document.createElement('span');
          span.textContent = col;
          tableHead.append(span);
        });
      }
      sideContainer.append(tableHead);

      const setList = document.createElement('div');
      setList.className = 'live-set-list';
      exercise.sets.forEach((set, setIndex) => {
        const row = document.createElement('div');
        row.className = `hy-set-row workout-set-row${set.done ? ' workout-set-done' : ''}${timed ? ' workout-set-timed' : ''}`;
        row.dataset.exerciseIndex = String(exerciseIndex);
        row.dataset.setIndex = String(setIndex);

        const number = document.createElement('span');
        number.className = 'live-set-number';
        number.style.textAlign = 'center';
        number.style.fontWeight = '800';
        number.textContent = String(setIndex + 1);

        const previous = getPreviousSet(workout.previousWorkout, exercise, setIndex);
        const prevCell = document.createElement('span');
        prevCell.className = 'muted';
        prevCell.style.textAlign = 'center';
        prevCell.style.fontSize = '0.78rem';
        prevCell.textContent = previous
          ? (timed ? `${previous.reps} s` : `${previous.peso} × ${previous.reps}`)
          : '—';

        const done = makeButton(set.done ? '✓' : '', 'toggle-set', 'hy-set-check', {
          'data-exercise-index': String(exerciseIndex),
          'data-set-index': String(setIndex),
          'aria-label': set.done ? 'Marcar serie como pendiente' : 'Marcar serie como completada',
          'aria-pressed': String(Boolean(set.done))
        });

        if (timed) {
          const durStepper = document.createElement('div');
          durStepper.className = 'hy-stepper-pill';
          const minusDur = makeButton('−', 'adjust-duration', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '-5',
            'aria-label': `Restar 5 segundos serie ${setIndex + 1}`,
            disabled: sameTimedSet(exerciseIndex, setIndex)
          });
          const durInput = makeSetInput(set.reps, `${exercise.nombre} serie ${setIndex + 1}, segundos`, 'reps', sameTimedSet(exerciseIndex, setIndex));
          const plusDur = makeButton('+', 'adjust-duration', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '5',
            'aria-label': `Sumar 5 segundos serie ${setIndex + 1}`,
            disabled: sameTimedSet(exerciseIndex, setIndex)
          });
          durStepper.append(minusDur, durInput, plusDur);

          const timerBtn = makeButton(`▶ ${formatWorkoutClock(timedDuration(set.reps))}`, 'toggle-set-timer', 'live-timer-button', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'aria-label': `Iniciar temporizador serie ${setIndex + 1}`
          });
          row.append(number, prevCell, durStepper, timerBtn, done);
        } else {
          const weightStepper = document.createElement('div');
          weightStepper.className = 'hy-stepper-pill';
          const minusW = makeButton('−', 'adjust-weight', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '-2.5',
            'aria-label': `Reducir peso serie ${setIndex + 1}`
          });
          const weightInput = makeSetInput(set.peso, `${exercise.nombre} serie ${setIndex + 1}, kg`, 'peso', false);
          const plusW = makeButton('+', 'adjust-weight', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '2.5',
            'aria-label': `Aumentar peso serie ${setIndex + 1}`
          });
          weightStepper.append(minusW, weightInput, plusW);

          const repsStepper = document.createElement('div');
          repsStepper.className = 'hy-stepper-pill';
          const minusR = makeButton('−', 'adjust-reps', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '-1',
            'aria-label': `Reducir repeticiones serie ${setIndex + 1}`
          });
          const repsInput = makeSetInput(set.reps, `${exercise.nombre} serie ${setIndex + 1}, repeticiones`, 'reps', false);
          const plusR = makeButton('+', 'adjust-reps', '', {
            'data-exercise-index': String(exerciseIndex),
            'data-set-index': String(setIndex),
            'data-delta': '1',
            'aria-label': `Aumentar repeticiones serie ${setIndex + 1}`
          });
          repsStepper.append(minusR, repsInput, plusR);

          row.append(number, prevCell, weightStepper, repsStepper, done);
        }
        setList.append(row);

        if (sameTimedSet(exerciseIndex, setIndex)) {
          setList.append(makeButton('Cancelar temporizador', 'cancel-set-timer', 'btn-ghost-sm'));
        }
      });

      const footerControls = document.createElement('div');
      footerControls.className = 'hy-live-card-footer';
      const setAdjustWrap = document.createElement('div');
      setAdjustWrap.style.display = 'inline-flex';
      setAdjustWrap.style.gap = '0.4rem';
      setAdjustWrap.style.alignItems = 'center';
      const addSetBtn = makeButton('＋ Añadir serie', 'add-set', 'hy-1rm-badge', {
        'data-exercise-index': String(exerciseIndex)
      });
      addSetBtn.style.border = '0';
      addSetBtn.style.cursor = 'pointer';
      const removeLastSetBtn = makeButton('− Quitar serie', 'remove-last-set', 'btn-ghost-sm', {
        'data-exercise-index': String(exerciseIndex),
        'aria-label': `Quitar última serie de ${exercise.nombre || 'ejercicio'}`,
        disabled: exercise.sets.length <= 1
      });
      removeLastSetBtn.style.color = 'var(--hy-danger)';
      removeLastSetBtn.style.fontWeight = '700';
      setAdjustWrap.append(addSetBtn, removeLastSetBtn);
      const completeAllBtn = makeButton('Completar todas', 'complete-exercise-sets', 'btn-ghost-sm', {
        'data-exercise-index': String(exerciseIndex)
      });
      completeAllBtn.style.color = 'var(--hy-blue)';
      completeAllBtn.style.fontWeight = '700';
      footerControls.append(setAdjustWrap, completeAllBtn);
      sideContainer.append(setList, footerControls);
      card.append(sideContainer);

      // Nota rápida al pie de la tarjeta (solo una vez por tarjeta/grupo)
      const isLastEntryInGroup = groupEntries[groupEntries.length - 1] === exercise;
      if (isLastEntryInGroup) {
        const noteInput = document.createElement('input');
        noteInput.type = 'text';
        noteInput.className = 'hy-note-input';
        noteInput.maxLength = 220;
        noteInput.placeholder = 'Nota rápida de sensaciones (ej. subir 2,5 kg si sale cómoda)';
        noteInput.value = group ? (group.note || '') : (exercise.nota || '');
        noteInput.dataset.liveNoteIndex = String(exerciseIndex);
        noteInput.setAttribute('aria-label', `Nota para ${group?.name || exercise.nombre}`);
        card.append(noteInput);
      }
    });

    renderRest();
    renderTimedSetButtons();
  }

  function tickCountdown() {
    if (rest && !rest.finished && !rest.paused) {
      const previous = rest.secondsLeft;
      rest.secondsLeft = Math.max(0, Math.ceil((rest.deadline - performance.now()) / 1000));
      if (rest.secondsLeft === previous) return;
      if (rest.secondsLeft === 0) {
        rest.finished = true;
        countdownTicker.stop();
        voiceCoach.announceFinish('Descanso terminado');
      } else {
        voiceCoach.onTimerTick({
          durationSeconds: rest.duration,
          remainingSeconds: rest.secondsLeft,
          excludeInitialSecond: true
        });
      }
      renderRest();
      return;
    }

    if (!timedSet || timedSet.paused) return;
    updateTimedSet();
  }

  function clearRest() {
    if (rest) voiceCoach.stop();
    rest = null;
    renderRest();
  }

  function clearTimedSet() {
    if (!timedSet) return;
    stopTimerSpeech();
    timedSet = null;
    countdownTicker.stop();
  }

  function updateTimedSet() {
    const previous = timedSet.secondsLeft;
    const remaining = Math.max(0, Math.ceil((timedSet.deadline - performance.now()) / 1000));
    if (remaining === previous) return;
    timedSet.secondsLeft = remaining;
    if (remaining === 0) {
      const set = getSet(timedSet.exerciseIndex, timedSet.setIndex);
      if (set) set.done = true;
      timedSet = null;
      countdownTicker.stop();
      voiceCoach.announceFinish('Tiempo terminado');
      render();
      return;
    }
    voiceCoach.onTimerTick({
      durationSeconds: timedSet.duration,
      remainingSeconds: remaining,
      enableMotivation: soloTimerCues(timedSet.duration, previous, remaining).motivation !== null
    });
    renderTimedSetButtons();
  }

  function startRest(seconds) {
    if (!workout) return;
    if (workout.solo && timedSet) {
      throw new Error('Cancela o termina el temporizador del ejercicio antes de iniciar un descanso.');
    }
    const safeSeconds = Math.max(5, Math.round(numberOr(seconds, 60)));
    clearTimedSet();
    voiceCoach.stop();
    voiceCoach.unlockVoice({ silentSpeech: false });
    rest = {
      secondsLeft: safeSeconds,
      duration: safeSeconds,
      deadline: performance.now() + safeSeconds * 1000,
      remainingMs: safeSeconds * 1000,
      paused: false,
      finished: false
    };
    voiceCoach.announcePhase(`Descanso de ${safeSeconds} segundos`);
    countdownTicker.start();
    renderRest();
  }

  function toggleRestPause() {
    if (!rest || rest.finished) return;
    if (rest.paused) {
      rest.paused = false;
      rest.deadline = performance.now() + Math.max(1000, rest.remainingMs || rest.secondsLeft * 1000);
      voiceCoach.unlockVoice({ silentSpeech: true });
      countdownTicker.start();
    } else {
      rest.remainingMs = Math.max(0, rest.deadline - performance.now());
      rest.secondsLeft = Math.max(1, Math.ceil(rest.remainingMs / 1000));
      rest.paused = true;
      countdownTicker.stop();
      voiceCoach.stop();
    }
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
      if (!timedSet.paused) {
        updateTimedSet();
        if (!timedSet) return;
        timedSet.remainingMs = Math.max(0, timedSet.deadline - performance.now());
        stopTimerSpeech();
      }
      timedSet.paused = !timedSet.paused;
      if (timedSet.paused) countdownTicker.stop();
      else {
        voiceCoach.unlockVoice({ silentSpeech: true });
        timedSet.deadline = performance.now() + timedSet.remainingMs;
        countdownTicker.start();
      }
    } else {
      countdownTicker.stop();
      clearTimedSet();
      clearRest();
      const duration = Math.max(1, Math.floor(numberOr(set.reps, 40)));
      voiceCoach.stop();
      voiceCoach.unlockVoice({ silentSpeech: duration > 10 });
      timedSet = {
        exerciseIndex,
        setIndex,
        phase: 'work',
        secondsLeft: duration,
        duration,
        paused: false
      };
      timedSet.deadline = performance.now() + duration * 1000;
      if (duration <= 10) {
        voiceCoach.onTimerTick({ durationSeconds: duration, remainingSeconds: duration });
      }
      countdownTicker.start();
    }
    render();
  }

  function setDone(exerciseIndex, setIndex, done) {
    const exercise = workout?.exercises[exerciseIndex];
    const set = getSet(exerciseIndex, setIndex);
    if (!set) return;
    if (sameTimedSet(exerciseIndex, setIndex)) clearTimedSet();
    set.done = done;
    if (done && autoRestEnabled && !workout.solo) {
      const restSec = Math.max(0, Number(exercise?.routineGroup?.descansoSeg ?? exercise?.descansoSeg ?? 90));
      if (restSec >= 5) startRest(restSec);
    }
    render();
  }

  function completeExerciseSets(exerciseIndex) {
    const exercise = workout?.exercises[exerciseIndex];
    if (!exercise) return;
    const group = exercise.routineGroup;
    const targets = group
      ? workout.exercises.filter((item) => item.routineGroup === group)
      : [exercise];
    targets.forEach((entry) => {
      entry.sets.forEach((set) => { set.done = true; });
    });
    if (timedSet && targets.includes(workout.exercises[timedSet.exerciseIndex])) clearTimedSet();
    render();
  }

  function markNextSet(exerciseIndex = null) {
    const exercises = exerciseIndex === null
      ? workout.exercises
      : [workout.exercises[exerciseIndex]].filter(Boolean);
    for (const exercise of exercises) {
      const set = exercise.sets.find((item) => !item.done);
      if (set) {
        if (timedSet && getSet(timedSet.exerciseIndex, timedSet.setIndex) === set) clearTimedSet();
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

  function removeLastSet(exerciseIndex) {
    const exercise = workout.exercises[exerciseIndex];
    if (!exercise || exercise.sets.length <= 1) {
      throw new Error('Un ejercicio debe conservar al menos una serie.');
    }
    const lastIndex = exercise.sets.length - 1;
    if (sameTimedSet(exerciseIndex, lastIndex)) clearTimedSet();
    exercise.sets.pop();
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
    const group = exercise.routineGroup;
    confirmAction(`¿Quitar "${group?.name || exercise.nombre}" y todas sus series solo de esta sesión? La rutina original no cambiará.`, () => {
      clearTimedSet();
      if (group) workout.exercises = workout.exercises.filter((item) => item.routineGroup !== group);
      else workout.exercises.splice(exerciseIndex, 1);
      render();
    }, runAction);
  }

  function reorderGroup(group, target, placement) {
    const activeExercise = timedSet ? workout.exercises[timedSet.exerciseIndex] : null;
    workout.exercises = moveRoutineGroup(workout.exercises, group, target, placement);
    if (activeExercise) timedSet.exerciseIndex = workout.exercises.indexOf(activeExercise);
    render();
  }

  function moveGroupByStep(exerciseIndex, direction) {
    const group = workout?.exercises[exerciseIndex]?.routineGroup;
    if (!group) return;
    const groups = [...new Set(workout.exercises.map((exercise) => exercise.routineGroup))];
    const target = groups[groups.indexOf(group) + direction];
    if (target) reorderGroup(group, target, direction < 0 ? 'before' : 'after');
  }

  function changeRoutineMode(exerciseIndex, timed) {
    const group = workout?.exercises[exerciseIndex]?.routineGroup;
    if (!group) return;
    const entries = workout.exercises.filter((item) => item.routineGroup === group);
    if (isTimedExercise(entries[0]) === timed) return;
    const apply = () => {
      if (timedSet && workout.exercises[timedSet.exerciseIndex]?.routineGroup === group) clearTimedSet();
      setRoutineEntriesMode(entries, timed);
      group.baseline = routineGroupSnapshot(group);
      render();
    };
    if (routineGroupSnapshot(group) !== group.baseline || (timedSet && workout.exercises[timedSet.exerciseIndex]?.routineGroup === group)) {
      render();
      confirmAction('Cambiar el modo reiniciará las series registradas de este ejercicio. ¿Continuar?', apply, runAction);
    } else {
      apply();
    }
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
    workout.exercises.push(...createRoutineEntries(selectedExercise, count, reps, weight, data.exercises, ++nextRoutineGroupId));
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
    workout.elapsedSeconds = Math.max(workout.elapsedSeconds, Math.floor((Date.now() - workout.startedAt) / 1000));
    stopTimerSpeech();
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
    voiceCoach.stop();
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
      voiceCoach.stop();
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
      allSessions: Array.isArray(data.database?.sesiones) ? data.database.sesiones : [],
      name: routine.nombre || 'Entreno',
      startedAt: Date.now(),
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
        return createRoutineEntries(selectedExercise, count, reps, weight, data.exercises, ++nextRoutineGroupId);
      })
    };

    openMediaGroups.clear();
    document.getElementById('live-routine-name').textContent = workout.name;
    stopwatch.textContent = '00:00';
    document.body.classList.add('workout-active');
    bottomNav.hidden = true;
    voiceCoach.setEnabled(true);
    syncVoiceToggleButton(voiceToggleButton, voiceCoach.enabled);
    render();
    showScreen('entreno-vivo');
    stopwatchTicker.start();
  }

  /** Inicia un plan predefinido de Hipertrofia directamente sin modificar las rutinas guardadas. */
  function startPlan(plan) {
    if (!plan || !Array.isArray(plan.ejercicios)) throw new Error('El plan seleccionado no es válido.');
    if (workout) throw new Error('Ya hay un entrenamiento en curso.');
    const data = getTrainingData();
    workout = {
      routineId: null,
      previousWorkout: null,
      allSessions: Array.isArray(data.database?.sesiones) ? data.database.sesiones : [],
      name: plan.nombre || 'Plan de Hipertrofia',
      startedAt: Date.now(),
      elapsedSeconds: 0,
      exercises: plan.ejercicios.flatMap((exercise) => {
        const timed = isTimedExercise(exercise);
        const count = Math.max(1, Math.min(20, Math.floor(numberOr(exercise.series, 3))));
        const reps = Math.max(1, numberOr(exercise.reps, timed ? 40 : 10));
        const weight = timed ? 0 : Math.max(0, numberOr(exercise.peso, 0));
        const selectedExercise = {
          ...exercise,
          modo: isUnilateralExercise(exercise) ? 'unilateral' : (timed ? 'tiempo' : 'bilateral'),
          tipo: timed ? 'tiempo' : 'reps'
        };
        return createRoutineEntries(selectedExercise, count, reps, weight, data.exercises, ++nextRoutineGroupId);
      })
    };
    openMediaGroups.clear();
    document.getElementById('live-routine-name').textContent = workout.name;
    stopwatch.textContent = '00:00';
    document.body.classList.add('workout-active');
    bottomNav.hidden = true;
    voiceCoach.setEnabled(true);
    syncVoiceToggleButton(voiceToggleButton, voiceCoach.enabled);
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
      startedAt: Date.now(),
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
    voiceCoach.setEnabled(true);
    syncVoiceToggleButton(voiceToggleButton, voiceCoach.enabled);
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
      if (action === 'toggle-rest-pause') toggleRestPause();
      if (action === 'toggle-auto-rest') {
        autoRestEnabled = !autoRestEnabled;
        button.textContent = autoRestEnabled ? '⏱️ Descanso auto: Sí' : '⏱️ Descanso auto: No';
        button.setAttribute('aria-pressed', String(autoRestEnabled));
      }
      if (action === 'cycle-exercise-rest') {
        const exercise = workout?.exercises[exerciseIndex];
        if (!exercise) return;
        const steps = [45, 60, 90, 120, 180];
        const cur = Number(exercise.routineGroup?.descansoSeg ?? exercise.descansoSeg ?? 90);
        const next = steps[(steps.indexOf(cur) + 1) % steps.length];
        if (exercise.routineGroup) exercise.routineGroup.descansoSeg = next;
        exercise.descansoSeg = next;
        render();
      }
      if (action === 'toggle-media') {
        const exercise = workout?.exercises[exerciseIndex];
        if (!exercise) return;
        const key = exercise.routineGroup ? String(exercise.routineGroup.id) : `solo-${exerciseIndex}`;
        if (openMediaGroups.has(key)) openMediaGroups.delete(key);
        else openMediaGroups.add(key);
        render();
      }
      if (action === 'set-mode-reps') changeRoutineMode(exerciseIndex, false);
      if (action === 'set-mode-time') changeRoutineMode(exerciseIndex, true);
      if (action === 'complete-exercise-sets') completeExerciseSets(exerciseIndex);
      if (action === 'stop-rest') {
        countdownTicker.stop();
        stopTimerSpeech();
        clearRest();
      }
      if (action === 'adjust-rest' && rest && !rest.finished) {
        const remainingMs = rest.paused
          ? Math.max(0, rest.remainingMs || rest.secondsLeft * 1000)
          : Math.max(0, rest.deadline - performance.now());
        const newRemainingMs = Math.max(1000, remainingMs + Number(button.dataset.delta) * 1000);
        rest.duration += Math.ceil(newRemainingMs / 1000) - Math.ceil(remainingMs / 1000);
        rest.remainingMs = newRemainingMs;
        rest.deadline = performance.now() + newRemainingMs;
        rest.secondsLeft = Math.ceil(newRemainingMs / 1000);
        renderRest();
      }
      if (action === 'toggle-set') setDone(exerciseIndex, setIndex, !getSet(exerciseIndex, setIndex)?.done);
      if (action === 'adjust-weight') {
        const set = getSet(exerciseIndex, setIndex);
        if (!set) throw new Error('No se encontró la serie seleccionada.');
        set.peso = Math.max(0, numberOr(set.peso, 0) + Number(button.dataset.delta));
        render();
      }
      if (action === 'adjust-reps') {
        const set = getSet(exerciseIndex, setIndex);
        if (!set) throw new Error('No se encontró la serie seleccionada.');
        set.reps = Math.max(1, Math.floor(numberOr(set.reps, 1)) + Number(button.dataset.delta));
        render();
      }
      if (action === 'adjust-duration' && !workout.solo) {
        const set = getSet(exerciseIndex, setIndex);
        if (!set || sameTimedSet(exerciseIndex, setIndex)) throw new Error('Detén el temporizador antes de cambiar su duración.');
        set.reps = Math.max(1, Math.floor(numberOr(set.reps, 40)) + Number(button.dataset.delta));
        render();
      }
      if (action === 'toggle-set-timer') toggleSetTimer(exerciseIndex, setIndex);
      if (action === 'cancel-set-timer') {
        clearTimedSet();
        render();
      }
      if (action === 'add-set') addSet(exerciseIndex);
      if (action === 'remove-last-set') removeLastSet(exerciseIndex);
      if (action === 'remove-set') removeSet(exerciseIndex, setIndex);
      if (action === 'remove-exercise') removeExercise(exerciseIndex);
      if (action === 'move-up') moveGroupByStep(exerciseIndex, -1);
      if (action === 'move-down') moveGroupByStep(exerciseIndex, 1);
      if (action === 'mark-next-set') markNextSet(exerciseIndex);
      if (action === 'mark-next') markNextSet();
      if (action === 'mark-all') markAllSets();
      if (action === 'show-anatomy') {
        const exercise = workout?.exercises[exerciseIndex];
        if (!exercise) throw new Error('No se encontró el ejercicio para consultar su anatomía.');
        showAnatomy(exercise.musculo || 'General');
      }
      if (action === 'toggle-voice') {
        voiceCoach.toggleEnabled();
        syncVoiceToggleButton(button, voiceCoach.enabled);
      }
      if (action === 'test-voice') {
        voiceCoach.testSound();
      }
    });
  });

  root.addEventListener('change', (event) => {
    if (workout && !workout.solo && event.target instanceof HTMLInputElement && event.target.matches('[data-routine-mode]')) {
      const exerciseIndex = Number(event.target.dataset.routineMode);
      const timed = event.target.checked;
      runAction(() => changeRoutineMode(exerciseIndex, timed));
      return;
    }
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
    const value = event.target.dataset.setField === 'reps'
      && (workout.solo || isTimedExercise(workout.exercises[exerciseIndex])) ? Math.floor(number) : number;
    set[event.target.dataset.setField] = Math.max(event.target.dataset.setField === 'peso' ? 0 : 1, value);
    if (workout.solo && !isTimedExercise(workout.exercises[exerciseIndex]) && event.target.dataset.setField === 'reps') {
      set.done = true;
      render();
      return;
    }
    event.target.value = String(set[event.target.dataset.setField]);
  });

  root.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.liveNoteIndex) return;
    const exercise = workout?.exercises[Number(target.dataset.liveNoteIndex)];
    if (!exercise) return;
    if (exercise.routineGroup) exercise.routineGroup.note = target.value;
    else exercise.nota = target.value;
  });

  addForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(addCatalogExercise);
  });

  function stopOnExerciseChange(event) {
    if (!workout || workout.solo || !timedSet || !(event.target instanceof Element)) return;
    if (event.target.closest('[data-live-action="drag-exercise"], [data-live-action="move-up"], [data-live-action="move-down"]')) return;
    const card = event.target.closest('.live-exercise-card[data-routine-group]');
    const group = workout.exercises[timedSet.exerciseIndex]?.routineGroup;
    if (!card || !group || card.dataset.routineGroup === String(group.id)) return;
    clearTimedSet();
    root.querySelectorAll('[data-live-action="cancel-set-timer"]').forEach((button) => button.remove());
    renderTimedSetButtons();
  }
  root.addEventListener('pointerdown', stopOnExerciseChange, true);
  root.addEventListener('focusin', stopOnExerciseChange);

  function updateDragTarget() {
    if (!drag?.active) return;
    exercisesContainer.querySelectorAll('.live-drop-before, .live-drop-after').forEach((card) => {
      card.classList.remove('live-drop-before', 'live-drop-after');
    });
    drag.target = null;
    for (const card of exercisesContainer.querySelectorAll('.live-exercise-card[data-routine-group]')) {
      if (card === drag.card) continue;
      const bounds = card.getBoundingClientRect();
      if (drag.y >= bounds.top && drag.y <= bounds.bottom) {
        const exercise = workout.exercises.find((entry) => String(entry.routineGroup?.id) === card.dataset.routineGroup);
        if (!exercise) return;
        drag.target = exercise.routineGroup;
        drag.placement = drag.y < (bounds.top + bounds.bottom) / 2 ? 'before' : 'after';
        card.classList.add(drag.placement === 'before' ? 'live-drop-before' : 'live-drop-after');
        break;
      }
    }
  }

  function dragScroll() {
    if (!drag?.active) return;
    const edge = 90;
    const speed = drag.y < edge ? -12 : (drag.y > window.innerHeight - edge ? 12 : 0);
    if (speed) {
      window.scrollBy(0, speed);
      updateDragTarget();
    }
    drag.frame = window.requestAnimationFrame(dragScroll);
  }

  function finishDrag(commit) {
    if (!drag) return;
    const current = drag;
    drag = null;
    if (current.frame) window.cancelAnimationFrame(current.frame);
    current.card.classList.remove('live-dragging');
    exercisesContainer.querySelectorAll('.live-drop-before, .live-drop-after').forEach((card) => {
      card.classList.remove('live-drop-before', 'live-drop-after');
    });
    if (current.handle.hasPointerCapture(current.pointerId)) current.handle.releasePointerCapture(current.pointerId);
    if (commit && current.active && current.target) {
      runAction(() => reorderGroup(current.group, current.target, current.placement));
    }
  }

  exercisesContainer.addEventListener('pointerdown', (event) => {
    if (drag || !workout || workout.solo || !event.isPrimary || event.button !== 0 || !(event.target instanceof Element)) return;
    const handle = event.target.closest('[data-live-action="drag-exercise"]');
    const card = handle?.closest('.live-exercise-card');
    const group = workout.exercises[Number(handle?.dataset.exerciseIndex)]?.routineGroup;
    if (!handle || !card || !group) return;
    drag = { handle, card, group, pointerId: event.pointerId, startY: event.clientY, y: event.clientY, active: false, target: null, frame: 0 };
    handle.setPointerCapture(event.pointerId);
  });
  exercisesContainer.addEventListener('pointermove', (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.y = event.clientY;
    if (!drag.active && Math.abs(drag.y - drag.startY) >= 6) {
      drag.active = true;
      drag.card.classList.add('live-dragging');
      drag.frame = window.requestAnimationFrame(dragScroll);
    }
    updateDragTarget();
  });
  exercisesContainer.addEventListener('pointerup', (event) => {
    if (drag?.pointerId === event.pointerId) finishDrag(true);
  });
  exercisesContainer.addEventListener('pointercancel', (event) => {
    if (drag?.pointerId === event.pointerId) finishDrag(false);
  });
  exercisesContainer.addEventListener('lostpointercapture', (event) => {
    if (drag?.pointerId === event.pointerId) finishDrag(false);
  });

  return { start, startSolo, startPlan };
}
