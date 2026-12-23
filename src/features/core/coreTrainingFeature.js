/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra core (entrenamiento), segun el nombre del modulo.
 */
import { readCoreLibraryData } from '../../domain/core.js';
import {
  generateCoreRoutine,
  readCoreRoutines
} from '../../domain/coreTraining.js';
import { createIntervalTicker } from '../../services/intervalTicker.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../../services/voiceCoach.js';
import { createButton, createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

/** Encapsula las rutinas de Core y su entrenador por intervalos. */
export function createCoreTrainingFeature({ saveRoutine, deleteRoutine, saveSession, runAction }) {
  const root = document.getElementById('core-panel-rutinas');
  const routineList = document.getElementById('core-routine-list');
  const builderForm = document.getElementById('core-routine-form');
  const builderExercises = document.getElementById('core-routine-exercises');
  const routineFeedback = document.getElementById('core-routine-feedback');
  const generatorFocus = document.getElementById('core-generator-focus');
  const generatorLevel = document.getElementById('core-generator-level');
  const trainerPanel = document.getElementById('core-trainer-panel');
  const trainerTitle = document.getElementById('core-trainer-title');
  const trainerStatus = document.getElementById('core-trainer-status');
  const trainerClock = document.getElementById('core-trainer-clock');
  const trainerProgress = document.getElementById('core-trainer-progress');
  const trainerStep = document.getElementById('core-trainer-step');
  const trainerSteps = document.getElementById('core-trainer-steps');
  const trainerWork = document.getElementById('core-trainer-work');
  const trainerRest = document.getElementById('core-trainer-rest');
  const trainerRounds = document.getElementById('core-trainer-rounds');
  const trainerNotes = document.getElementById('core-trainer-notes');
  const trainerToggle = document.getElementById('core-trainer-toggle');
  const trainerSave = document.getElementById('core-trainer-save');
  const trainerVoice = document.getElementById('core-trainer-voice');
  const voiceCoach = createVoiceCoach();
  let database = {};
  let exercises = [];
  let routines = [];
  let activeRoutine = null;
  let steps = [];
  let stepIndex = 0;
  let currentRound = 1;
  let phase = 'idle';
  let secondsRemaining = 0;
  let phaseDuration = 0;
  let phaseDeadline = 0;
  let lastTickAt = 0;
  let elapsedMs = 0;
  let elapsedSeconds = 0;
  let running = false;

  /** Ejecuta un paso del temporizador basado en reloj real sin deriva en móvil. */
  function tick() {
    if (!running || !activeRoutine) return;
    const now = Date.now();
    if (phase === 'work') {
      elapsedMs += Math.max(0, Math.min(now, phaseDeadline) - lastTickAt);
      elapsedSeconds = Math.floor(elapsedMs / 1000);
    }
    lastTickAt = now;
    const nextRemaining = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
    if (nextRemaining === secondsRemaining && nextRemaining > 0) return;
    secondsRemaining = nextRemaining;

    if (secondsRemaining === 0) {
      if (phase === 'work') {
        phase = 'rest';
        phaseDuration = activeRoutine.descansoSeg;
        secondsRemaining = phaseDuration;
        phaseDeadline = now + phaseDuration * 1000;
        lastTickAt = now;
        voiceCoach.announcePhase('Descansa');
      } else {
        advanceStep(true);
        return;
      }
    } else {
      voiceCoach.onTimerTick({
        durationSeconds: phaseDuration,
        remainingSeconds: secondsRemaining,
        enableMotivation: phase === 'work',
        countdownFrom: 10,
        minCountdownDuration: 10,
        excludeInitialSecond: true
      });
    }
    renderTrainerStatus();
  }

  const ticker = createIntervalTicker(tick, 250);

  /** Crea un botón con el espacio de nombres propio de las acciones de Core. */
  function makeButton(label, action, className = 'btn-ghost-sm', attributes = {}) {
    return createButton(label, className, {
      ...attributes,
      'data-core-training-action': action
    });
  }

  /** Dibuja las rutinas base y propias usando texto seguro del catálogo. */
  function renderRoutineList() {
    routineList.replaceChildren();
    routines.forEach((routine) => {
      const card = createElement('article', 'card core-routine-card');
      const heading = createElement('div', 'flex-between core-library-heading');
      const details = createElement('div');
      details.append(
        createElement('h4', '', routine.nombre),
        createElement(
          'small',
          'muted',
          `${routine.enfoque} · ${routine.nivel} · ${routine.rondas} rondas · ${routine.trabajoSeg}s trabajo / ${routine.descansoSeg}s descanso`
        )
      );
      const actions = createElement('div', 'core-routine-actions');
      actions.append(makeButton('▶ Entrenar', 'start-routine', 'btn-pill', {
        'data-routine-id': routine.id
      }));
      if (routine.id.startsWith('cr-custom-')) {
        actions.append(makeButton('Eliminar', 'delete-routine', 'btn-ghost-sm', {
          'data-routine-id': routine.id,
          'aria-label': `Eliminar ${routine.nombre}`
        }));
      }
      heading.append(details, actions);
      card.append(
        heading,
        createElement('p', 'muted', routine.desc || ''),
        createElement('small', 'muted', `${routine.ejercicios.length} ejercicios`)
      );
      routineList.append(card);
    });
  }

  /** Dibuja casillas de selección para el creador de rutinas propias. */
  function renderBuilderExercises() {
    builderExercises.replaceChildren();
    exercises.forEach((exercise) => {
      const label = createElement('label', 'core-quiz-opt');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.value = exercise.id;
      input.dataset.coreRoutineExercise = 'true';
      label.append(
        input,
        createElement('span', '', `${exercise.nombre} (${exercise.zona} · ${exercise.nivel})`)
      );
      builderExercises.append(label);
    });
  }

  /** Muestra el ejercicio y el lado correspondientes al bloque activo. */
  function renderTrainerStep() {
    trainerSteps.replaceChildren();
    steps.forEach((item, index) => {
      const label = `${index + 1}. ${item.exercise.nombre}${item.side ? ` (${item.side})` : ''}`;
      const button = makeButton(label, 'select-step', index === stepIndex ? 'quick-chip active' : 'quick-chip', {
        'data-step-index': String(index),
        'aria-pressed': String(index === stepIndex)
      });
      trainerSteps.append(button);
    });

    const current = steps[stepIndex];
    if (!current) {
      trainerStep.replaceChildren(createElement('p', 'muted', 'Selecciona una rutina para empezar.'));
      return;
    }
    const exercise = current.exercise;
    const content = [
      createElement('span', 'badge-blue', `${exercise.zona} · ${exercise.funcion}`),
      createElement('h4', '', `${exercise.nombre}${current.side ? ` (${current.side})` : ''}`),
      createElement('p', '', exercise.comoHacerlo)
    ];
    if (exercise.respiracion) {
      const breathingTip = /apnea|retener|aguantar|mantener el aire/i.test(exercise.respiracion)
        ? 'Respira con comodidad; no fuerces ni retengas el aire.'
        : exercise.respiracion;
      content.push(createElement('p', 'muted', `Respiración: ${breathingTip}`));
    }
    const photo = [exercise.img1, exercise.img2]
      .find((source) => source && !source.startsWith('./assets/core/'));
    if (photo) {
      const image = document.createElement('img');
      image.className = 'core-library-image';
      image.src = photo;
      image.alt = `Imagen de ${exercise.nombre}`;
      image.loading = 'lazy';
      image.addEventListener('error', () => image.remove());
      content.splice(1, 0, image);
    }
    trainerStep.replaceChildren(...content);
  }

  /** Actualiza la fase, el reloj, el progreso y el estado de los controles. */
  function renderTrainerStatus() {
    trainerStatus.textContent = phase === 'work'
      ? '🔥 TRABAJO · MANTÉN EL CONTROL'
      : phase === 'rest'
        ? '😮‍💨 DESCANSO Y PREPÁRATE'
        : phase === 'complete'
          ? '🏆 Rutina completada'
          : running
            ? 'Entrenamiento en marcha'
            : 'Preparado para empezar';
    trainerClock.textContent = `${secondsRemaining}s`;
    trainerProgress.textContent = activeRoutine
      ? `Ronda ${currentRound}/${activeRoutine.rondas} · Bloque ${stepIndex + 1}/${steps.length} · Transcurrido ${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, '0')}`
      : '';
    trainerToggle.textContent = running ? '⏸ Pausar' : phase === 'complete' ? '✓ Completada' : '▶ Iniciar circuito';
    trainerToggle.disabled = phase === 'complete';
    trainerSave.disabled = elapsedSeconds < 1;
  }

  /** Renderiza la tarjeta activa y los controles de ajuste de la rutina. */
  function renderTrainer() {
    trainerPanel.hidden = !activeRoutine;
    if (!activeRoutine) return;
    trainerTitle.textContent = activeRoutine.nombre;
    trainerWork.value = String(activeRoutine.trabajoSeg);
    trainerRest.value = String(activeRoutine.descansoSeg);
    trainerRounds.value = String(activeRoutine.rondas);
    renderTrainerStep();
    renderTrainerStatus();
  }

  /** Prepara la rutina y desdobla los ejercicios unilaterales por cada lado. */
  function startRoutine(routine) {
    ticker.stop();
    const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const queue = routine.ejercicios.flatMap((id) => {
      const exercise = exerciseById.get(id);
      if (!exercise) throw new Error(`No se encontró el ejercicio "${id}" de la rutina.`);
      return exercise.modo === 'unilateral'
        ? [{ exercise, side: 'Izq.' }, { exercise, side: 'Der.' }]
        : [{ exercise, side: '' }];
    });
    if (!queue.length) throw new Error('La rutina no contiene ejercicios para entrenar.');

    activeRoutine = { ...routine };
    steps = queue;
    stepIndex = 0;
    currentRound = 1;
    phase = 'idle';
    secondsRemaining = routine.trabajoSeg;
    elapsedSeconds = 0;
    running = false;
    renderTrainer();
    trainerPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /** Avanza al siguiente bloque o ronda y finaliza el circuito cuando corresponde. */
  function advanceStep(fromTimer = false) {
    if (!activeRoutine) return;
    if (stepIndex < steps.length - 1) {
      stepIndex += 1;
    } else if (currentRound < activeRoutine.rondas) {
      currentRound += 1;
      stepIndex = 0;
    } else {
      ticker.stop();
      running = false;
      phase = 'complete';
      secondsRemaining = 0;
      voiceCoach.announceFinish('Circuito de Core completado');
      renderTrainer();
      return;
    }
    phase = fromTimer ? 'work' : 'idle';
    phaseDuration = activeRoutine.trabajoSeg;
    secondsRemaining = phaseDuration;
    renderTrainerStep();
    renderTrainerStatus();
    if (fromTimer) {
      const now = Date.now();
      phaseDeadline = now + phaseDuration * 1000;
      lastTickAt = now;
      voiceCoach.announcePhase(`Siguiente: ${steps[stepIndex].exercise.nombre} ${steps[stepIndex].side}`.trim());
    }
    else {
      ticker.stop();
      voiceCoach.stop();
      running = false;
    }
  }

  function pauseTimer({ silent = false } = {}) {
    if (!running) return;
    const now = Date.now();
    if (phase === 'work') {
      elapsedMs += Math.max(0, Math.min(now, phaseDeadline) - lastTickAt);
      elapsedSeconds = Math.floor(elapsedMs / 1000);
    }
    secondsRemaining = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
    ticker.stop();
    running = false;
    voiceCoach.stop();
    if (!silent) renderTrainerStatus();
  }

  /** Inicia, pausa o reanuda el temporizador del bloque activo. */
  function toggleTimer() {
    if (!activeRoutine || phase === 'complete') return;
    if (running) {
      pauseTimer();
      return;
    }
    const startingIdle = phase === 'idle';
    voiceCoach.unlockVoice({ silentSpeech: !startingIdle });
    if (startingIdle) {
      phase = 'work';
      phaseDuration = activeRoutine.trabajoSeg;
      secondsRemaining = phaseDuration;
      voiceCoach.announcePhase(`Empieza ${steps[stepIndex].exercise.nombre} ${steps[stepIndex].side}`.trim());
    }
    const now = Date.now();
    lastTickAt = now;
    phaseDeadline = now + secondsRemaining * 1000;
    running = true;
    ticker.start();
    renderTrainerStatus();
  }

  /** Aplica límites seguros a los tiempos y rondas durante la sesión actual. */
  function applyTrainerSettings() {
    if (!activeRoutine || running) return;
    const workSeconds = Number(trainerWork.value);
    const restSeconds = Number(trainerRest.value);
    const rounds = Number(trainerRounds.value);
    if (!Number.isInteger(workSeconds) || workSeconds < 10 || workSeconds > 300) {
      throw new Error('El tiempo de trabajo debe estar entre 10 y 300 segundos.');
    }
    if (!Number.isInteger(restSeconds) || restSeconds < 5 || restSeconds > 300) {
      throw new Error('El descanso debe estar entre 5 y 300 segundos.');
    }
    if (!Number.isInteger(rounds) || rounds < 1 || rounds > 10) {
      throw new Error('Las rondas deben ser un número entre 1 y 10.');
    }
    activeRoutine = { ...activeRoutine, trabajoSeg: workSeconds, descansoSeg: restSeconds, rondas: rounds };
    if (phase === 'idle') secondsRemaining = workSeconds;
    currentRound = Math.min(currentRound, rounds);
    renderTrainerStatus();
  }

  /** Reinicia la rutina activa sin descartar sus ajustes. */
  function resetTrainer() {
    if (!activeRoutine) return;
    ticker.stop();
    voiceCoach.stop();
    running = false;
    phase = 'idle';
    stepIndex = 0;
    currentRound = 1;
    elapsedMs = 0;
    elapsedSeconds = 0;
    phaseDuration = activeRoutine.trabajoSeg;
    secondsRemaining = phaseDuration;
    renderTrainerStep();
    renderTrainerStatus();
  }

  /** Cierra el entrenador y vuelve a la lista sin guardar una sesión. */
  function closeTrainer() {
    ticker.stop();
    voiceCoach.stop();
    running = false;
    activeRoutine = null;
    steps = [];
    phase = 'idle';
    elapsedMs = 0;
    elapsedSeconds = 0;
    renderTrainer();
  }

  /** Guarda una rutina propia con los ejercicios marcados en el formulario. */
  function handleRoutineSubmit(event) {
    event.preventDefault();
    const formData = new FormData(builderForm);
    const selectedExercises = [...builderExercises.querySelectorAll('[data-core-routine-exercise]:checked')]
      .map((input) => input.value);
    runAction(() => {
      const routine = saveRoutine({
        nombre: formData.get('nombre'),
        enfoque: formData.get('enfoque'),
        nivel: 'Personalizada',
        desc: 'Rutina creada por ti.',
        trabajoSeg: Number(formData.get('trabajoSeg')),
        descansoSeg: Number(formData.get('descansoSeg')),
        rondas: Number(formData.get('rondas')),
        ejercicios: selectedExercises
      });
      builderForm.reset();
      routineFeedback.textContent = `Se guardó la rutina "${routine.nombre}".`;
    });
  }

  /** Gestiona las acciones de rutina, el entrenador y el guardado del historial. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-core-training-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    const action = button.dataset.coreTrainingAction;
    if (action === 'generate-routine') {
      runAction(() => startRoutine(generateCoreRoutine(
        database,
        generatorFocus.value,
        generatorLevel.value
      )));
      return;
    }
    if (action === 'start-routine') {
      const routine = routines.find((item) => item.id === button.dataset.routineId);
      if (!routine) {
        runAction(() => { throw new Error('La rutina seleccionada ya no existe.'); });
        return;
      }
      runAction(() => startRoutine(routine));
      return;
    }
    if (action === 'delete-routine') {
      confirmAction('¿Eliminar esta rutina propia de Core?', () => {
        deleteRoutine(button.dataset.routineId);
        routineFeedback.textContent = 'Se eliminó la rutina propia.';
      }, runAction);
      return;
    }
    if (action === 'toggle-timer') {
      runAction(toggleTimer);
      return;
    }
    if (action === 'next-step') {
      runAction(() => advanceStep(false));
      return;
    }
    if (action === 'select-step') {
      runAction(() => {
        const index = Number(button.dataset.stepIndex);
        if (!Number.isInteger(index) || !steps[index]) throw new Error('El bloque seleccionado no existe.');
        stepIndex = index;
        phase = 'idle';
        secondsRemaining = activeRoutine.trabajoSeg;
        ticker.stop();
        running = false;
        renderTrainerStep();
        renderTrainerStatus();
      });
      return;
    }
    if (action === 'reset-trainer') {
      runAction(resetTrainer);
      return;
    }
    if (action === 'close-trainer') {
      if (running || elapsedSeconds > 0) {
        confirmAction('¿Salir del entrenador y descartar esta sesión?', closeTrainer, runAction);
      } else {
        closeTrainer();
      }
      return;
    }
    if (action === 'toggle-voice') {
      voiceCoach.toggleEnabled();
      syncVoiceToggleButton(trainerVoice, voiceCoach.enabled);
      return;
    }
    if (action === 'save-session') {
      runAction(() => {
        if (!activeRoutine) throw new Error('No hay una rutina activa para guardar.');
        const session = saveSession({
          routine: activeRoutine,
          elapsedSeconds,
          notes: trainerNotes.value
        });
        routineFeedback.textContent = `Sesión de "${session.nombre}" guardada en el historial.`;
        trainerNotes.value = '';
        closeTrainer();
      });
    }
  }

  /** Actualiza los límites y la cuenta atrás al cambiar los ajustes manuales. */
  function handleSettingsChange() {
    runAction(applyTrainerSettings);
  }

  /** Carga y presenta rutinas, ejercicios y estado de entrenamiento local. */
  function render(nextDatabase) {
    database = nextDatabase ?? {};
    exercises = readCoreLibraryData(database);
    routines = readCoreRoutines(database);
    renderRoutineList();
    renderBuilderExercises();
    renderTrainer();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) pauseTimer();
  });

  root.addEventListener('click', handleClick);
  builderForm.addEventListener('submit', handleRoutineSubmit);
  [trainerWork, trainerRest, trainerRounds].forEach((input) => {
    input.addEventListener('change', handleSettingsChange);
  });

  return {
    render,
    onHide() {
      if (running) pauseTimer();
      else voiceCoach.stop();
    }
  };
}
