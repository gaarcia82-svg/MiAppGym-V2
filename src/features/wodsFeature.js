/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra wods, segun el nombre del modulo.
 */
import { WODS_CATALOGO_DEFECTO, WODS_EJERCICIOS_BASE, WODS_GLOSARIO } from '../data/wods.js';
import {
  WOD_FORMATS,
  WOD_MODALITIES,
  formatWodDuration,
  getAllWods,
  getBestWodResult,
  getComparableWodAttempt,
  getWodsData,
  normalizeWodConfig
} from '../domain/wods.js';
import { matchesSearch } from '../domain/text.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { createVoiceCoach } from '../services/voiceCoach.js';
import { createButton, createElement } from '../ui/dom.js';
import { confirmAction } from '../ui/confirmAction.js';

/** Encapsula el catálogo, temporizador, marcas y enciclopedia de WODs. */
export function createWodsFeature({
  saveCustomWod,
  saveAttempt,
  deleteAttempt,
  saveExercisePhoto,
  runAction,
  showScreen
}) {
  const root = document.getElementById('view-wods');
  const feedback = document.getElementById('wods-feedback');
  const search = document.getElementById('wods-search');
  const wodList = document.getElementById('wods-list');
  const workspace = document.getElementById('wods-workspace');
  const exerciseSearch = document.getElementById('wods-exercise-search');
  const exerciseZone = document.getElementById('wods-exercise-zone');
  const exerciseCount = document.getElementById('wods-exercise-count');
  const exerciseList = document.getElementById('wods-exercise-list');
  const glossaryList = document.getElementById('wods-glossary-list');
  const createDialog = document.getElementById('wods-create-dialog');
  const createForm = document.getElementById('wods-create-form');
  const createExercises = document.getElementById('wods-create-exercises');
  let database = {};
  let activeTab = 'wods';
  let activeGroup = 'Todos';
  let selectedWodId = 'wod-fran';
  let config = null;
  let configWodId = '';
  const voiceCoach = createVoiceCoach();
  let timerPhase = 'idle';
  let timerSeconds = 0;
  let prepSeconds = 0;
  let restSeconds = 0;
  let emomMinute = 1;
  let phaseDeadline = 0;
  let workStartedAt = 0;
  let workElapsedMs = 0;
  let workDurationSeconds = 0;
  let timerStarted = false;
  let timerFinished = false;
  let rounds = 0;
  let extraReps = 0;
  let sessionNotes = '';

  /** Construye un botón delegado a las acciones encapsuladas del módulo. */
  function actionButton(label, action, className = 'btn-ghost-sm', attributes = {}) {
    return createButton(label, className, { ...attributes, 'data-wods-action': action });
  }

  /** Devuelve los WODs válidos asociados a la fotografía local actual. */
  function getWods() {
    return getAllWods(database);
  }

  /** Inicializa el ajuste temporal desde la configuración base o personalizada. */
  function setWodConfig(wod) {
    selectedWodId = wod.id;
    configWodId = wod.id;
    config = normalizeWodConfig(wod, {
      modalidad: wod.rxDefecto || 'Rx',
      pesoKg: wod.pesoDefecto || 0,
      chalecoKg: wod.chalecoDefecto || 0
    });
    clearTimer(false);
    timerFinished = false;
    rounds = 0;
    extraReps = 0;
    sessionNotes = '';
    timerSeconds = /AMRAP|EMOM/i.test(config.formato) ? config.minutos * 60 : 0;
    emomMinute = 1;
  }

  /** Renderiza la visibilidad de las pestañas principales de WODs. */
  function renderTabs() {
    root.querySelectorAll('[data-wods-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.wodsPanel !== activeTab;
    });
    root.querySelectorAll('[data-wods-tab]').forEach((button) => {
      const selected = button.dataset.wodsTab === activeTab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  /** Filtra y muestra el catálogo con el grupo, búsqueda y mejor marca. */
  function renderWodList() {
    const query = search.value.trim();
    const attempts = getWodsData(database).historial;
    const matches = getWods().filter((wod) => (
      (activeGroup === 'Todos' || wod.grupo === activeGroup)
      && matchesSearch(`${wod.nombre} ${wod.grupo} ${wod.formato} ${wod.prescripcion}`, query)
    ));
    wodList.replaceChildren();
    if (!matches.length) {
      wodList.append(createElement('p', 'muted', 'No hay WODs que coincidan con el filtro.'));
      return;
    }
    matches.forEach((wod) => {
      const button = actionButton(
        `${wod.nombre} · ${wod.grupo} · ${wod.formato}`,
        'select-wod',
        `wod-list-chip${wod.id === selectedWodId ? ' active' : ''}`,
        { 'data-wod-id': wod.id }
      );
      const count = attempts.filter((attempt) => attempt.wodId === wod.id).length;
      button.append(createElement('small', 'muted', `${wod.minutos} min · ${count} marcas`));
      wodList.append(button);
    });
  }

  /** Crea un campo de texto numérico reutilizable para los ajustes del WOD. */
  function createNumberField(labelText, name, value, min, max, step = '1') {
    const label = createElement('label', '', labelText);
    const input = document.createElement('input');
    input.type = 'number';
    input.name = name;
    input.min = String(min);
    input.max = String(max);
    input.step = step;
    input.value = String(value);
    label.append(input);
    return label;
  }

  /** Crea un selector tipado para el formato o modalidad del WOD. */
  function createSelectField(labelText, name, options, selected) {
    const label = createElement('label', '', labelText);
    const select = document.createElement('select');
    select.name = name;
    options.forEach((option) => {
      const item = document.createElement('option');
      item.value = option;
      item.textContent = option;
      select.append(item);
    });
    select.value = selected;
    label.append(select);
    return label;
  }

  /** Construye el formulario local con ajustes que no alteran el catálogo base. */
  function createSettingsForm() {
    const form = createElement('form', 'card');
    form.dataset.wodsForm = 'settings';
    form.append(createElement('h3', '', '⚙️ Ajustar este WOD para hoy'));
    const fields = createElement('div', 'form-grid');
    fields.append(
      createSelectField('Formato', 'formato', WOD_FORMATS, config.formato),
      createNumberField('Tiempo / Cap (min)', 'minutos', config.minutos, 1, 600),
      createNumberField('Rondas objetivo (0 = libre)', 'rondas', config.rondas, 0, 999),
      createNumberField('Descanso por ronda (seg)', 'descansoSeg', config.descansoSeg, 0, 7200, '15'),
      createNumberField('Peso principal (kg)', 'pesoKg', config.pesoKg, 0, 1000, '0.5'),
      createNumberField('Chaleco (kg)', 'chalecoKg', config.chalecoKg, 0, 1000, '0.5'),
      createSelectField('Modalidad', 'modalidad', WOD_MODALITIES, config.modalidad)
    );
    const prescriptionLabel = createElement('label', '', 'Prescripción editable para hoy');
    const prescription = document.createElement('textarea');
    prescription.name = 'prescripcion';
    prescription.rows = 3;
    prescription.maxLength = 4000;
    prescription.value = config.prescripcion;
    prescriptionLabel.append(prescription);
    form.append(fields, prescriptionLabel, createButton('Aplicar ajustes', 'btn-outline-full mt-1', { type: 'submit' }));
    return form;
  }

  /** Renderiza ejercicios vinculados con un WOD sin insertar HTML no confiable. */
  function renderWodExercises() {
    const strip = createElement('div', 'wods-exercise-strip');
    const exerciseMap = new Map(WODS_EJERCICIOS_BASE.map((exercise) => [exercise.id, exercise]));
    config.ejercicios.forEach((id) => {
      const exercise = exerciseMap.get(id);
      if (!exercise) return;
      const card = createElement('article', 'card');
      card.append(
        createElement('strong', '', exercise.nombre),
        createElement('p', 'muted', `${exercise.zona} · ${exercise.nivel}`),
        createElement('p', '', exercise.comoHacerlo),
        createElement('p', 'muted', `Escalado: ${exercise.escalado}`)
      );
      strip.append(card);
    });
    return strip;
  }

  /** Renderiza las últimas marcas y la mejor marca del WOD seleccionado. */
  function renderHistory(attempts) {
    const historyList = createElement('div', 'list-stack');
    const matching = attempts.filter((attempt) => attempt.wodId === config.id).slice(0, 8);
    const best = getBestWodResult(matching, config.formato);
    if (best) historyList.append(createElement('p', 'badge-blue', `🏆 Mejor marca: ${best}`));
    if (!matching.length) {
      historyList.append(createElement('p', 'muted', 'Aún no tienes marcas guardadas en este WOD.'));
      return historyList;
    }
    matching.forEach((attempt) => {
      const row = createElement('article', 'item-row');
      const details = createElement('div');
      details.append(
        createElement('strong', '', `${attempt.fecha} · ${attempt.modalidad}`),
        createElement('p', 'muted', `${attempt.rondas} rondas${attempt.repsExtra ? ` + ${attempt.repsExtra} reps` : ''} · ${formatWodDuration(attempt.segundos)}${attempt.pesoKg ? ` · ${attempt.pesoKg} kg` : ''}`)
      );
      if (attempt.notas) details.append(createElement('small', 'muted', attempt.notas));
      row.append(details, actionButton('Eliminar', 'delete-attempt', 'btn-ghost-sm', { 'data-record-id': attempt.id }));
      historyList.append(row);
    });
    return historyList;
  }

  /** Renderiza el WOD seleccionado, sus ajustes, cronómetro y marcas. */
  function renderWorkspace() {
    const wod = getWods().find((item) => item.id === selectedWodId);
    if (!wod) {
      workspace.replaceChildren(createElement('p', 'muted', 'Selecciona un WOD para comenzar.'));
      return;
    }
    if (!config || configWodId !== wod.id) setWodConfig(wod);
    const attempts = getWodsData(database).historial;
    const card = createElement('article', 'card');
    const header = createElement('div', 'flex-between');
    header.append(
      createElement('h3', '', config.nombre),
      createElement('span', 'badge-blue', `${config.grupo} · ${config.formato}`)
    );
    const prescription = createElement('pre', 'wods-prescription', config.prescripcion);
    const exerciseHeading = createElement('strong', 'mt-1', 'Ejercicios vinculados');
    const timerCard = createElement('section', 'interval-display mt-1');
    timerCard.append(
      createElement('span', '', timerPhase === 'idle' ? 'Listo' : timerPhase === 'prep' ? 'Prepárate' : timerPhase === 'rest' ? 'Descanso' : 'WOD en marcha'),
      createElement('strong', 'wods-clock', timerPhase === 'prep' ? `00:0${prepSeconds}` : timerPhase === 'rest' ? formatWodDuration(restSeconds) : formatWodDuration(timerSeconds)),
      createElement('small', 'muted', /EMOM/i.test(config.formato) ? `Minuto ${emomMinute} de ${config.minutos}` : /AMRAP/i.test(config.formato) ? `Cuenta atrás · ${config.minutos} min` : `Cap · ${config.minutos} min`)
    );
    const timerControls = createElement('div', 'btn-row-2 mt-1');
    timerControls.append(
      actionButton(timerPhase === 'idle' ? (timerStarted ? '▶ Reanudar' : '▶ Iniciar WOD') : '⏸ Pausar', 'toggle-timer', 'btn-primary-full'),
      actionButton('↺ Reiniciar', 'reset-timer', 'btn-outline-full')
    );
    timerCard.append(timerControls);
    if (config.descansoSeg > 0) timerCard.append(actionButton(`😮‍💨 Descanso (${formatWodDuration(config.descansoSeg)})`, 'start-rest', 'btn-ghost-sm mt-1'));

    const roundCounter = createElement('div', 'wod-rondas-panel mt-1');
    roundCounter.append(
      actionButton('−', 'round-down', 'wod-btn-rnd'),
      createElement('strong', 'wods-round-count', String(rounds)),
      actionButton('+', 'round-up', 'wod-btn-rnd plus')
    );
    timerCard.append(roundCounter);

    const resultFields = createElement('div', 'form-grid mt-1');
    resultFields.append(
      createNumberField('Reps extra', 'repsExtra', extraReps, 0, 9999),
      createTextField('Sensaciones / notas', 'sessionNotes', sessionNotes, 1000)
    );
    timerCard.append(resultFields, actionButton('💾 Guardar resultado del WOD', 'save-attempt', 'btn-primary-full mt-1'));

    card.append(
      header,
      prescription,
      exerciseHeading,
      renderWodExercises(),
      createSettingsForm(),
      timerCard,
      createElement('h3', 'mt-1', '📜 Tus marcas en este WOD'),
      renderHistory(attempts)
    );
    workspace.replaceChildren(card);
  }

  /** Crea un campo de texto reutilizable para las notas de una sesión. */
  function createTextField(labelText, name, value, maximum) {
    const label = createElement('label', '', labelText);
    const input = document.createElement('input');
    input.type = 'text';
    input.name = name;
    input.maxLength = maximum;
    input.value = value;
    label.append(input);
    return label;
  }

  /** Renderiza la enciclopedia de ejercicios con búsqueda, zona y fotos guardadas. */
  function renderExercises() {
    const query = exerciseSearch.value.trim();
    const zone = exerciseZone.value;
    const photos = getWodsData(database).fotos;
    const matches = WODS_EJERCICIOS_BASE.filter((exercise) => (
      (!zone || exercise.zona === zone)
      && matchesSearch(
        `${exercise.nombre} ${exercise.zona} ${exercise.comoHacerlo} ${exercise.errores} ${exercise.escalado}`,
        query
      )
    ));
    exerciseCount.textContent = `Mostrando ${matches.length} de ${WODS_EJERCICIOS_BASE.length} ejercicios`;
    exerciseList.replaceChildren();
    matches.forEach((exercise) => {
      const card = createElement('article', 'card');
      card.append(
        createElement('strong', '', exercise.nombre),
        createElement('small', 'muted', `${exercise.zona} · ${exercise.nivel}`)
      );
      const photoData = photos[exercise.id] ?? {};
      ['img1', 'img2'].forEach((slot) => {
        if (!/^(data:image\/|https?:\/\/|\.{0,2}\/)/i.test(photoData[slot] ?? '')) return;
        const image = document.createElement('img');
        image.className = 'wods-exercise-photo';
        image.src = photoData[slot];
        image.alt = `${exercise.nombre} · ${slot === 'img1' ? 'foto 1' : 'foto 2'}`;
        image.addEventListener('error', () => image.remove(), { once: true });
        card.append(image);
      });
      card.append(
        createElement('p', '', `Cómo hacerlo: ${exercise.comoHacerlo}`),
        createElement('p', 'muted', `Errores a evitar: ${exercise.errores}`),
        createElement('p', 'muted', `Escalado: ${exercise.escalado}`),
        createElement('p', 'muted', `Respiración: ${exercise.respiracion}`)
      );
      ['img1', 'img2'].forEach((slot) => {
        const label = createElement('label', 'btn-outline-full wods-photo-picker', `Añadir foto ${slot === 'img1' ? '1' : '2'}`);
        const picker = document.createElement('input');
        picker.type = 'file';
        picker.accept = 'image/*';
        picker.dataset.wodsPhotoId = exercise.id;
        picker.dataset.wodsPhotoSlot = slot;
        label.append(picker);
        card.append(label);
      });
      exerciseList.append(card);
    });
    if (!matches.length) exerciseList.append(createElement('p', 'muted', 'No hay ejercicios con esa búsqueda.'));
  }

  /** Renderiza el glosario técnico con texto insertado de forma segura. */
  function renderGlossary() {
    glossaryList.replaceChildren();
    WODS_GLOSARIO.forEach((term) => {
      const card = createElement('article', 'card');
      card.append(
        createElement('span', 'badge-blue', term.sigla),
        createElement('strong', '', term.titulo),
        createElement('p', '', term.desc)
      );
      glossaryList.append(card);
    });
  }

  /** Renderiza todos los paneles a partir de una sola lectura local. */
  function render() {
    renderTabs();
    renderWodList();
    renderWorkspace();
    renderExercises();
    renderGlossary();
  }

  /** Aplica el formato y los filtros seleccionados en el formulario de ajustes. */
  function handleSettingsSubmit(form) {
    const values = Object.fromEntries(new FormData(form).entries());
    runAction(() => {
      config = normalizeWodConfig(config, values);
      configWodId = config.id;
      clearTimer(false);
      timerFinished = false;
      timerSeconds = /AMRAP|EMOM/i.test(config.formato) ? config.minutos * 60 : 0;
      rounds = 0;
      emomMinute = 1;
      renderWorkspace();
    });
  }

  /** Guarda un WOD propio junto con sus ejercicios seleccionados. */
  function handleCreateWodSubmit(event) {
    event.preventDefault();
    const formData = new FormData(createForm);
    const exerciseIds = [...createExercises.querySelectorAll('input[type="checkbox"]:checked')]
      .map((input) => input.value);
    runAction(() => {
      const wod = saveCustomWod({
        nombre: formData.get('nombre'),
        formato: formData.get('formato'),
        minutos: formData.get('minutos'),
        rondas: formData.get('rondas'),
        descansoSeg: formData.get('descansoSeg'),
        pesoKg: formData.get('pesoKg'),
        modalidad: 'Rx',
        ejercicios: exerciseIds,
        prescripcion: formData.get('prescripcion')
      });
      selectedWodId = wod.id;
      const currentData = getWodsData(database);
      database = {
        ...database,
        wodsData: {
          ...currentData,
          customWods: currentData.customWods.some((item) => item.id === wod.id)
            ? currentData.customWods
            : [wod, ...currentData.customWods]
        }
      };
      config = null;
      activeGroup = 'Todos';
      createDialog.close();
      createForm.reset();
      feedback.textContent = 'WOD personalizado guardado.';
      render();
    });
  }

  /** Inicia o pausa el temporizador sin reiniciar el resultado acumulado. */
  function toggleTimer() {
    if (timerFinished) return;
    if (timerPhase !== 'idle') {
      syncElapsedBeforePause();
      clearTimer(true);
      updateTimerDisplay();
      return;
    }
    const firstStart = !timerStarted;
    timerStarted = true;
    voiceCoach.unlockVoice({ silentSpeech: false });
    const now = Date.now();
    if (firstStart) {
      prepSeconds = 3;
      timerPhase = 'prep';
      phaseDeadline = now + prepSeconds * 1000;
      voiceCoach.announcePhase('Preparados');
    } else {
      timerPhase = 'work';
      if (/AMRAP|EMOM/i.test(config.formato)) {
        workDurationSeconds = config.minutos * 60;
        phaseDeadline = now + timerSeconds * 1000;
      } else {
        workStartedAt = now;
      }
      voiceCoach.resetTimerCues();
    }
    startTimerInterval();
    updateTimerDisplay();
  }

  function syncElapsedBeforePause() {
    const now = Date.now();
    if (timerPhase === 'prep') {
      prepSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
    } else if (timerPhase === 'rest') {
      restSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
    } else if (timerPhase === 'work') {
      if (/AMRAP|EMOM/i.test(config.formato)) {
        timerSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
      } else if (workStartedAt > 0) {
        workElapsedMs += Math.max(0, now - workStartedAt);
        timerSeconds = Math.floor(workElapsedMs / 1000);
      }
    }
  }

  function tickWodTimer() {
    if (timerPhase === 'idle') return;
    const now = Date.now();
    if (timerPhase === 'prep') {
      prepSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
      if (prepSeconds <= 0) {
        timerPhase = 'work';
        if (/AMRAP|EMOM/i.test(config.formato)) {
          workDurationSeconds = config.minutos * 60;
          phaseDeadline = now + timerSeconds * 1000;
        } else {
          workStartedAt = now;
        }
        voiceCoach.announcePhase('¡Empieza!');
      } else {
        voiceCoach.onTimerTick({ durationSeconds: 3, remainingSeconds: prepSeconds, enableMotivation: false, countdownFrom: 3 });
      }
    } else if (timerPhase === 'rest') {
      restSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
      if (restSeconds <= 0) {
        timerPhase = 'work';
        if (/AMRAP|EMOM/i.test(config.formato)) {
          phaseDeadline = now + timerSeconds * 1000;
        } else {
          workStartedAt = now;
        }
        voiceCoach.announcePhase('Fin del descanso');
      } else {
        voiceCoach.onTimerTick({ durationSeconds: config.descansoSeg || restSeconds, remainingSeconds: restSeconds, enableMotivation: false, countdownFrom: 10, minCountdownDuration: 10, excludeInitialSecond: true });
      }
    } else if (/AMRAP|EMOM/i.test(config.formato)) {
      const totalDuration = workDurationSeconds || config.minutos * 60;
      timerSeconds = Math.max(0, Math.ceil((phaseDeadline - now) / 1000));
      if (/EMOM/i.test(config.formato) && timerSeconds > 0) {
        const currentMinute = Math.min(config.minutos, Math.floor((totalDuration - timerSeconds) / 60) + 1);
        if (currentMinute > emomMinute) {
          rounds += currentMinute - emomMinute;
          emomMinute = currentMinute;
          voiceCoach.announcePhase(`Minuto ${emomMinute}`);
        }
      }
      if (timerSeconds === 0) {
        clearTimer(true);
        timerFinished = true;
        voiceCoach.announceFinish('Tiempo terminado');
      } else {
        voiceCoach.onTimerTick({ durationSeconds: totalDuration, remainingSeconds: timerSeconds, excludeInitialSecond: true });
      }
    } else {
      timerSeconds = Math.floor((workElapsedMs + Math.max(0, now - workStartedAt)) / 1000);
    }
    updateTimerDisplay();
  }

  const wodTicker = createIntervalTicker(tickWodTimer, 250);

  /** Crea el intervalo del reloj si aún no existe y avanza sus fases. */
  function startTimerInterval() {
    wodTicker.start();
  }

  /** Limpia el intervalo y actualiza si el siguiente inicio debe reanudar. */
  function clearTimer(paused) {
    wodTicker.stop();
    voiceCoach.stop();
    timerPhase = 'idle';
    workStartedAt = 0;
    if (!paused) timerStarted = false;
  }

  /** Reinicia tiempo, rondas y fases al estado inicial del WOD actual. */
  function resetTimer() {
    clearTimer(false);
    timerFinished = false;
    rounds = 0;
    emomMinute = 1;
    workElapsedMs = 0;
    phaseDeadline = 0;
    timerSeconds = /AMRAP|EMOM/i.test(config.formato) ? config.minutos * 60 : 0;
    workDurationSeconds = timerSeconds;
    updateTimerDisplay();
  }

  /** Inicia el descanso configurado y suma una ronda completada. */
  function startRoundRest() {
    if (!config.descansoSeg) return;
    syncElapsedBeforePause();
    rounds += 1;
    restSeconds = config.descansoSeg;
    timerPhase = 'rest';
    timerStarted = true;
    phaseDeadline = Date.now() + restSeconds * 1000;
    voiceCoach.unlockVoice({ silentSpeech: false });
    voiceCoach.announcePhase(`Descanso de ${restSeconds} segundos`);
    startTimerInterval();
    updateTimerDisplay();
  }

  /** Actualiza el reloj, las rondas y el estado del temporizador en la vista. */
  function updateTimerDisplay() {
    const status = workspace.querySelector('.interval-display > span');
    const clock = workspace.querySelector('.wods-clock');
    const minuteInfo = workspace.querySelector('.interval-display > small');
    const roundCount = workspace.querySelector('.wods-round-count');
    const playButton = workspace.querySelector('[data-wods-action="toggle-timer"]');
    if (status) {
      status.textContent = timerPhase === 'prep' ? `Prepárate · ${prepSeconds}`
        : timerPhase === 'rest' ? 'Descanso'
          : timerPhase === 'work' ? 'WOD en marcha'
            : timerFinished ? 'WOD finalizado'
              : timerStarted ? 'Pausado' : 'Listo';
    }
    if (clock) {
      clock.textContent = timerPhase === 'prep' ? `00:0${prepSeconds}`
        : timerPhase === 'rest' ? formatWodDuration(restSeconds)
          : formatWodDuration(timerSeconds);
    }
    if (minuteInfo && /EMOM/i.test(config.formato)) minuteInfo.textContent = `Minuto ${emomMinute} de ${config.minutos}`;
    if (roundCount) roundCount.textContent = String(rounds);
    if (playButton) {
      playButton.textContent = timerFinished ? '✅ WOD finalizado'
        : timerPhase === 'idle' ? (timerStarted ? '▶ Reanudar' : '▶ Iniciar WOD')
          : '⏸ Pausar';
      playButton.disabled = timerFinished;
    }
  }

  /** Persiste el resultado WOD con sus ajustes, tiempo, rondas y notas. */
  function handleSaveAttempt() {
    clearTimer(false);
    const seconds = /AMRAP|EMOM/i.test(config.formato)
      ? Math.max(60, (config.minutos * 60) - timerSeconds)
      : Math.max(1, timerSeconds);
    runAction(() => {
      const previous = getComparableWodAttempt(getWodsData(database).historial, config);
      const result = saveAttempt({
        wodId: config.id,
        ...config,
        segundos: seconds,
        rondas: rounds,
        repsExtra: extraReps,
        notas: sessionNotes
      });
      extraReps = 0;
      sessionNotes = '';
      feedback.textContent = 'Resultado guardado en el historial, Agenda e Informe.';
      renderWorkspace();
      document.getElementById('live-summary-title').textContent = '¡WOD registrado!';
      document.getElementById('live-summary-details').textContent =
        `${result.nombre} · ${formatWodDuration(result.segundos)} · ${result.rondas} rondas${result.repsExtra ? ` + ${result.repsExtra} repeticiones` : ''}${result.pesoKg ? ` · ${result.pesoKg} kg` : ''}`
        + (previous ? ` · Anterior: ${formatWodDuration(previous.segundos)}, ${previous.rondas} rondas${previous.repsExtra ? ` + ${previous.repsExtra} repeticiones` : ''}` : '');
      document.getElementById('live-summary-dialog').showModal();
    });
  }

  /** Prepara la lista de ejercicios que se pueden incluir en un WOD propio. */
  function renderCreateExerciseChoices() {
    createExercises.replaceChildren();
    WODS_EJERCICIOS_BASE.forEach((exercise) => {
      const label = createElement('label', 'checklist-picker-item');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = exercise.id;
      label.append(checkbox, createElement('span', '', exercise.nombre));
      createExercises.append(label);
    });
  }

  /** Maneja pestañas, filtros, selección, timer y eliminación de marcas. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-wods-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    const action = button.dataset.wodsAction;
    if (action === 'go-home') {
      showScreen('inicio');
    } else if (action === 'select-tab') {
      activeTab = button.dataset.wodsTab;
      renderTabs();
    } else if (action === 'filter-group') {
      activeGroup = button.dataset.group;
      root.querySelectorAll('[data-wods-action="filter-group"]').forEach((chip) => {
        chip.classList.toggle('active', chip === button);
      });
      renderWodList();
    } else if (action === 'select-wod') {
      const wod = getWods().find((item) => item.id === button.dataset.wodId);
      if (wod) {
        setWodConfig(wod);
        renderWodList();
        renderWorkspace();
      }
    } else if (action === 'new-wod') {
      createForm.reset();
      createDialog.showModal();
    } else if (action === 'close-create') {
      createDialog.close();
    } else if (action === 'toggle-timer') {
      toggleTimer();
    } else if (action === 'reset-timer') {
      resetTimer();
    } else if (action === 'start-rest') {
      startRoundRest();
    } else if (action === 'round-up' || action === 'round-down') {
      rounds = Math.max(0, rounds + (action === 'round-up' ? 1 : -1));
      updateTimerDisplay();
    } else if (action === 'save-attempt') {
      handleSaveAttempt();
    } else if (action === 'delete-attempt') {
      confirmAction('¿Borrar esta marca del historial WOD?', () => deleteAttempt(button.dataset.recordId), runAction);
    }
  }

  /** Persiste ajustes del WOD y prepara la creación de registros propios. */
  function handleSubmit(event) {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.matches('[data-wods-form="settings"]')) {
      event.preventDefault();
      handleSettingsSubmit(form);
    } else if (form === createForm) {
      handleCreateWodSubmit(event);
    }
  }

  /** Actualiza búsqueda de WODs, biblioteca o notas de resultado. */
  function handleInput(event) {
    const input = event.target;
    if (input === search) renderWodList();
    if (input === exerciseSearch || input === exerciseZone) renderExercises();
    if (input instanceof HTMLInputElement && input.name === 'repsExtra') {
      extraReps = Math.max(0, Number(input.value) || 0);
    }
    if (input instanceof HTMLInputElement && input.name === 'sessionNotes') sessionNotes = input.value;
  }

  /** Lee y comprime una foto antes de guardarla en la biblioteca local. */
  async function handlePhotoChange(input) {
    const file = input.files?.[0];
    if (!file) return;
    input.value = '';
    try {
      if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen.');
      const source = await preparePhoto(file);
      runAction(() => saveExercisePhoto(input.dataset.wodsPhotoId, input.dataset.wodsPhotoSlot, source));
    } catch (error) {
      runAction(() => { throw error; });
    }
  }

  /** Convierte fotos grandes a JPEG reducido y conserva GIFs ligeros animados. */
  async function preparePhoto(file) {
    const dataUrl = await readFileAsDataUrl(file);
    if (file.type === 'image/gif' && file.size <= 350000) return dataUrl;
    const image = new Image();
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
      image.src = dataUrl;
    });
    const scale = Math.min(1, 640 / image.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('El navegador no pudo preparar la imagen.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.78);
  }

  /** Lee una imagen local como Data URL y comunica explícitamente fallos. */
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
      reader.readAsDataURL(file);
    });
  }

  /** Renderiza al inicializar y vincula eventos delegados una sola vez. */
  function initialize() {
    renderCreateExerciseChoices();
    root.addEventListener('click', handleClick);
    root.addEventListener('submit', handleSubmit);
    root.addEventListener('input', handleInput);
    root.addEventListener('change', (event) => {
      const input = event.target;
      if (input instanceof HTMLInputElement && input.matches('[data-wods-photo-id]')) {
        void handlePhotoChange(input);
      }
      if (input instanceof HTMLInputElement && input.name === 'repsExtra') {
        extraReps = Math.max(0, Number(input.value) || 0);
      }
      if (input instanceof HTMLInputElement && input.name === 'sessionNotes') sessionNotes = input.value;
    });
  }

  initialize();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timerPhase !== 'idle') {
      syncElapsedBeforePause();
      clearTimer(true);
      updateTimerDisplay();
    }
  });

  return {
    /** Renderiza el módulo desde la fotografía local actual de la aplicación. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      const selected = getWods().find((wod) => wod.id === selectedWodId) ?? WODS_CATALOGO_DEFECTO[0];
      if (!config || configWodId !== selected.id) setWodConfig(selected);
      render();
    },
    onHide() {
      if (timerPhase !== 'idle') {
        syncElapsedBeforePause();
        clearTimer(true);
        updateTimerDisplay();
      } else {
        voiceCoach.stop();
      }
    }
  };
}
