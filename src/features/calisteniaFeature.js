import {
  EXERCISE_BLOCKS,
  PARK_EQUIPMENT,
  PRESET_ROUTINES,
  PRESET_WORKOUTS,
  SAFETY_PROTOCOLS,
  SCAPULA_GUIDE,
  WARMUP_PROTOCOL,
  exerciseFitsEquipment
} from './calistenia/calisteniaData.js';
import { createCalisteniaTrainer } from './calistenia/calisteniaTrainer.js';
import { createElement } from '../ui/dom.js';
import { normalizeText } from '../domain/text.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { readCalisteniaData, saveCalisteniaAdaptationDay, saveCalisteniaPhoto, saveCalisteniaSession } from '../services/calisteniaRepository.js';
import { loadTrainingData } from '../services/trainingRepository.js';

async function compressExercisePhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Selecciona un archivo de imagen.');
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la foto.'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const element = new Image(); element.onload = () => resolve(element); element.onerror = () => reject(new Error('La imagen no es válida.')); element.src = source;
  });
  const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.naturalWidth * scale); canvas.height = Math.round(image.naturalHeight * scale);
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.78);
}

function normalizeExerciseName(value) {
  return normalizeText(value)
    .replace(/^\d+\s*x\s*\d+\s*/g, '')
    .replace(/^(emom|reto)\s*:\s*/g, '')
    .replace(/^\d+\s+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Resuelve imagen o vídeo de referencia desde fotos de Calistenia y el catálogo general. */
export function resolveCalisteniaExerciseMedia(exerciseOrName, database = {}) {
  const exerciseId = typeof exerciseOrName === 'object' ? exerciseOrName?.id : '';
  const name = typeof exerciseOrName === 'object' ? exerciseOrName?.nombre : exerciseOrName;
  const calisteniaPhotos = readCalisteniaData(database).fotos;
  if (exerciseId && calisteniaPhotos?.[exerciseId]) {
    return { img1: calisteniaPhotos[exerciseId], img2: '' };
  }
  if (typeof exerciseOrName === 'object' && (exerciseOrName?.img1 || exerciseOrName?.img2)) {
    return { img1: exerciseOrName.img1 || '', img2: exerciseOrName.img2 || '' };
  }
  const target = normalizeExerciseName(name);
  if (!target) return null;

  const calisteniaWithPhotos = EXERCISE_BLOCKS
    .flatMap((block) => block.ejercicios)
    .filter((exercise) => Boolean(calisteniaPhotos?.[exercise.id]));
  const exactOwn = calisteniaWithPhotos.find((exercise) => normalizeExerciseName(exercise.nombre) === target);
  if (exactOwn) return { img1: calisteniaPhotos[exactOwn.id], img2: '' };
  const similarOwn = calisteniaWithPhotos.find((exercise) => {
    const candidate = normalizeExerciseName(exercise.nombre);
    return candidate && (candidate.includes(target) || target.includes(candidate));
  });
  if (similarOwn) return { img1: calisteniaPhotos[similarOwn.id], img2: '' };

  let catalog = [];
  try {
    catalog = loadTrainingData(database).exercises;
  } catch {
    catalog = Array.isArray(database?.catalogoEjercicios) ? database.catalogoEjercicios : [];
  }
  const available = catalog.filter((exercise) => exercise && (exercise.img1 || exercise.img2));
  const exact = available.find((exercise) => normalizeExerciseName(exercise.nombre) === target);
  if (exact) return { img1: exact.img1 || '', img2: exact.img2 || '' };
  const similar = available.find((exercise) => {
    const candidate = normalizeExerciseName(exercise.nombre);
    return candidate && (candidate.includes(target) || target.includes(candidate));
  });
  return similar ? { img1: similar.img1 || '', img2: similar.img2 || '' } : null;
}

export function createCalisteniaFeature({
  getDatabase, savePark, selectPark, toggleChallengeDay, setAdaptation, runAction,
  saveAdaptationDay = saveCalisteniaAdaptationDay, saveSession = saveCalisteniaSession, savePhoto = saveCalisteniaPhoto
}) {
  const root = document.getElementById('view-calistenia');
  const equipment = document.getElementById('calistenia-equipment');
  const parkName = document.getElementById('calistenia-park-name');
  const parkSelect = document.getElementById('calistenia-park-select');
  const exercises = document.getElementById('calistenia-exercises');
  const challengeDays = document.getElementById('calistenia-challenge-days');
  const adaptationProgress = document.getElementById('calistenia-adaptation-progress');
  const routines = document.getElementById('calistenia-routines');
  const scapula = document.getElementById('calistenia-scapula');
  const timerLabel = document.getElementById('calistenia-timer-label');
  const timerClock = document.getElementById('calistenia-timer-clock');
  const historyRoutines = createElement('div', 'card mt-1 calistenia-history');
  const historyProgressions = createElement('div', 'card mt-1 calistenia-history');
  root.querySelector('[data-calistenia-panel="routines"]').append(historyRoutines);
  root.querySelector('[data-calistenia-panel="progressions"]').append(historyProgressions);
  const dayDialog = document.createElement('dialog');
  dayDialog.className = 'editor-dialog calistenia-day-dialog';
  dayDialog.setAttribute('aria-labelledby', 'calistenia-day-title');
  dayDialog.innerHTML = `
    <form>
      <h3 id="calistenia-day-title"></h3>
      <label>Fecha<input type="date" name="fecha" required></label>
      <label>Ejercicio o rutina<input type="text" name="actividad" maxlength="200" required></label>
      <label>Nota opcional<textarea name="nota" maxlength="1000" rows="3"></textarea></label>
      <div class="calistenia-day-actions">
        <button class="btn-primary-full" type="submit">Guardar día</button>
        <button class="btn-outline-full" type="button" data-calistenia-action="remove-day">Desmarcar</button>
        <button class="btn-ghost-sm" type="button" data-calistenia-action="close-day">Cancelar</button>
      </div>
    </form>`;
  root.append(dayDialog);
  let database = getDatabase?.() ?? {};
  let activeTab = 'park';
  let selectedDay = null;
  let timerSeconds = 0;
  let timerRunning = false;
  const ticker = createIntervalTicker(() => {
    if (!timerRunning) return;
    timerSeconds = Math.max(0, timerSeconds - 1);
    timerClock.textContent = `${String(Math.floor(timerSeconds / 60)).padStart(2,'0')}:${String(timerSeconds % 60).padStart(2,'0')}`;
    if (timerSeconds === 0) {
      timerRunning = false;
      ticker.stop();
      timerLabel.textContent = 'Temporizador terminado';
    }
  });
  const trainer = createCalisteniaTrainer({
    root, saveSession, runAction,
    resolveExerciseMedia: (exerciseOrName) => resolveCalisteniaExerciseMedia(exerciseOrName, database),
    onSaved() { database = getDatabase(); renderHistory(); }
  });

  equipment.className = 'calistenia-equipment';
  equipment.replaceChildren();
  PARK_EQUIPMENT.forEach((item) => {
    const label = createElement('label', 'calistenia-equipment-option');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.equipment = item.id;
    label.append(checkbox, createElement('span', '', `${item.icon} ${item.label}`));
    equipment.append(label);
  });

  function state() {
    return readCalisteniaData(database);
  }

  function setTab(tab) {
    activeTab = tab;
    trainer.setTab(tab);
    root.querySelectorAll('[data-calistenia-panel]').forEach((panel) => { panel.hidden = panel.dataset.calisteniaPanel !== tab; });
    root.querySelectorAll('[data-calistenia-tab]').forEach((button) => {
      const selected = button.dataset.calisteniaTab === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function renderParks() {
    const current = state();
    parkSelect.replaceChildren();
    const none = new Option('Selecciona un parque', '');
    parkSelect.append(none);
    current.parques.forEach((park) => parkSelect.append(new Option(park.name, park.id)));
    parkSelect.value = current.parqueActivo || '';
    const selected = current.parques.find((park) => park.id === parkSelect.value);
    const allowed = selected ? new Set(selected.equipment) : null;
    parkName.value = selected?.name || '';
    equipment.querySelectorAll('[data-equipment]').forEach((checkbox) => {
      checkbox.checked = selected ? allowed.has(checkbox.dataset.equipment) : false;
    });
  }

  function renderExercises() {
    const current = state();
    const selected = current.parques.find((park) => park.id === current.parqueActivo);
    const allowed = selected ? new Set(selected.equipment) : null;
    exercises.replaceChildren();
    exercises.append(createElement('p', 'muted', 'Pulsa “Realizar” para registrar series; puedes añadir una foto de referencia a cada ejercicio.'));
    let exerciseCount = 0;
    EXERCISE_BLOCKS.forEach((block) => {
      const card = createElement('article', 'card mt-1 calistenia-progression');
      card.append(createElement('h3', '', block.titulo));
      const available = block.ejercicios.filter((exercise) => !allowed || exerciseFitsEquipment(exercise, allowed));
      available.forEach((exercise) => {
          exerciseCount += 1;
          const item = createElement('div', 'calistenia-exercise-item');
          const row = createElement('button', 'calistenia-exercise');
          row.type = 'button';
          row.dataset.calisteniaAction = 'start-exercise';
          row.dataset.exerciseId = exercise.id;
          row.append(
            createElement('strong', '', exercise.nombre),
            createElement('small', 'muted', `Nivel ${exercise.nivel} · ${exercise.equipo.map((item) => PARK_EQUIPMENT.find((x) => x.id === item)?.label || item).join(', ')}`),
            createElement('small', 'muted', `${exercise.musculos} · Escápulas: ${exercise.escapula}`),
            createElement('span', 'calistenia-start-label', '▶ Realizar')
          );
          item.append(row);
          const photo = current.fotos?.[exercise.id];
          if (photo) {
            const image = createElement('img', 'calistenia-exercise-photo');
            image.src = photo;
            image.alt = `Foto de referencia: ${exercise.nombre}`;
            item.append(image);
          }
          const photoLabel = createElement('label', 'calistenia-photo-label', photo ? 'Cambiar foto' : 'Añadir foto');
          const photoInput = document.createElement('input');
          photoInput.type = 'file'; photoInput.accept = 'image/*'; photoInput.dataset.exercisePhoto = exercise.id;
          photoLabel.append(photoInput); item.append(photoLabel);
          card.append(item);
        });
      if (available.length) exercises.append(card);
    });
    if (!exerciseCount) exercises.append(createElement('p', 'muted', 'No hay ejercicios con el material seleccionado.'));
  }

  function renderWarmup() {
    const rootWarmup = document.getElementById('calistenia-warmup');
    rootWarmup.replaceChildren();
    const addList = (title, items) => {
      rootWarmup.append(createElement('h3', 'mt-1', title));
      const list = createElement('ul', '');
      items.forEach((item) => list.append(createElement('li', '', item)));
      rootWarmup.append(list);
    };
    addList('Movilidad', WARMUP_PROTOCOL.movilidad);
    addList('Estiramientos cortos', WARMUP_PROTOCOL.estiramientoCorto.zonas.map((zone) => `${zone}: 2 series × 6 s`));
    addList('Activación principiante', WARMUP_PROTOCOL.activacion.principiante);
    addList('Enfriamiento', [`${WARMUP_PROTOCOL.enfriamiento.series} series × ${WARMUP_PROTOCOL.enfriamiento.segundos} s`, WARMUP_PROTOCOL.enfriamiento.nota]);
  }

  function renderChallenge() {
    const challenge = state().challenge;
    const reps = [10, 15, 20, 25];
    document.getElementById('calistenia-challenge-week').textContent = `Semana ${challenge.semana} · ${reps[challenge.semana - 1]} repeticiones`;
    challengeDays.replaceChildren();
    for (let day = 1; day <= 28; day += 1) {
      const button = createElement('button', `seg-btn${challenge.completados.includes(day) ? ' active' : ''}`, `Día ${day}`);
      button.type = 'button';
      button.dataset.calisteniaAction = 'challenge';
      button.dataset.challengeDay = String(day);
      button.setAttribute('aria-pressed', String(challenge.completados.includes(day)));
      challengeDays.append(button);
    }
  }

  function renderAdaptations() {
    const stateValue = state();
    adaptationProgress.replaceChildren();
    SAFETY_PROTOCOLS.objetivos.forEach((objective) => {
      const saved = stateValue.adaptations[objective.id];
      const days = saved?.days ?? {};
      if (!days || typeof days !== 'object' || Array.isArray(days)) throw new Error('Los días de adaptación no tienen un formato válido.');
      const completed = Object.keys(days).filter((day) => Number.isInteger(Number(day)) && Number(day) >= 1 && Number(day) <= objective.dias && days[day]).length;
      const percent = Math.round((completed / objective.dias) * 100);
      const card = createElement('article', 'card mt-1 calistenia-adaptation');
      card.append(createElement('h3', '', objective.nombre), createElement('p', 'muted', objective.fases));
      const progress = document.createElement('progress');
      progress.max = objective.dias; progress.value = completed;
      progress.setAttribute('aria-label', `Días completados de ${objective.nombre}`);
      card.append(progress, createElement('p', '', `${completed} / ${objective.dias} días · ${percent}%`));
      const date = document.createElement('input');
      date.type = 'date';
      date.value = saved?.startDate || '';
      date.dataset.adaptationId = objective.id;
      const dateLabel = createElement('label', 'muted', 'Fecha de inicio');
      dateLabel.append(date);
      card.append(dateLabel);
      const grid = createElement('div', 'calistenia-day-grid');
      grid.setAttribute('aria-label', `Días de ${objective.nombre}`);
      for (let day = 1; day <= objective.dias; day += 1) {
        const record = days[day];
        const dayButton = createElement('button', `calistenia-day${record ? ' is-complete' : ''}`, String(day));
        dayButton.type = 'button';
        dayButton.dataset.calisteniaAction = 'open-day';
        dayButton.dataset.objective = objective.id;
        dayButton.dataset.day = String(day);
        dayButton.setAttribute('aria-pressed', String(Boolean(record)));
        dayButton.setAttribute('aria-label', record ? `Día ${day}, completado: ${record.actividad}, ${record.fecha}` : `Día ${day}, pendiente`);
        grid.append(dayButton);
      }
      card.append(grid);
      adaptationProgress.append(card);
    });
  }

  function renderRoutinesAndScapula() {
    routines.replaceChildren();
    PRESET_ROUTINES.forEach((routine) => {
      const card = createElement('button', 'calistenia-routine-card');
      card.type = 'button';
      card.dataset.calisteniaAction = 'start-routine';
      card.dataset.routineId = routine.id;
      card.setAttribute('aria-label', `Entrenar ${routine.nombre}`);
      card.append(
        createElement('strong', '', routine.nombre),
        createElement('small', 'muted', `${routine.fuente} · Descanso ${routine.descanso}`),
        createElement('span', '', routine.descripcion),
        createElement('span', 'muted', routine.ejercicios.join(' · ')),
        createElement('span', 'calistenia-start-label', '▶ Entrenar')
      );
      routines.append(card);
    });
    scapula.replaceChildren();
    SCAPULA_GUIDE.forEach((guide) => {
      const row = createElement('article', 'item-row');
      row.append(
        createElement('strong', '', guide.ejercicio),
        createElement('p', 'muted', `Estirado: ${guide.estirados} · Flexionado: ${guide.flexionados}`)
      );
      scapula.append(row);
    });
  }

  function populateHistoryBox(container) {
    container.replaceChildren(createElement('h3', '', 'Sesiones de Calistenia'));
    const sessions = state().sesiones;
    if (!sessions.length) {
      container.append(createElement('p', 'muted', 'Todavía no hay sesiones guardadas.'));
      return;
    }
    sessions.slice(0, 20).forEach((item) => {
      const row = createElement('details', 'calistenia-history-row');
      row.append(createElement('summary', '', `${item.nombre} · ${item.fecha} ${item.hora}`));
      const list = createElement('ul');
      item.ejercicios.forEach((exercise) => {
        const done = exercise.series
          .map((set, index) => set.completada ? `serie ${index + 1}: ${set.modo === 'tiempo' ? `${set.segundos} s` : `${set.repeticiones} reps`}` : '')
          .filter(Boolean);
        if (done.length) list.append(createElement('li', '', `${exercise.nombre} · ${done.join(' · ')}`));
      });
      row.append(list);
      container.append(row);
    });
  }

  function renderHistory() {
    populateHistoryBox(historyRoutines);
    populateHistoryBox(historyProgressions);
  }

  function openDay(id, day) {
    const objective = SAFETY_PROTOCOLS.objetivos.find((item) => item.id === id);
    if (!objective || !Number.isInteger(day) || day < 1 || day > objective.dias) throw new Error('El día de adaptación no es válido.');
    selectedDay = { id, day };
    const record = state().adaptations[id]?.days?.[day];
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    dayDialog.querySelector('#calistenia-day-title').textContent = `${objective.nombre} · Día ${day}`;
    dayDialog.querySelector('[name="fecha"]').value = record?.fecha || today;
    dayDialog.querySelector('[name="actividad"]').value = record?.actividad || '';
    dayDialog.querySelector('[name="nota"]').value = record?.nota || '';
    dayDialog.querySelector('[data-calistenia-action="remove-day"]').hidden = !record;
    dayDialog.showModal();
  }

  function render() {
    database = getDatabase?.() ?? database;
    renderParks();
    renderExercises();
    renderWarmup();
    renderChallenge();
    renderAdaptations();
    renderRoutinesAndScapula();
    renderHistory();
  }

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest('[data-calistenia-tab]');
    if (tab) { setTab(tab.dataset.calisteniaTab); return; }
    const action = event.target.closest('[data-calistenia-action]');
    if (!action) return;
    runAction(() => {
      if (action.dataset.calisteniaAction === 'save-park') {
        const selected = [...equipment.querySelectorAll('[data-equipment]:checked')].map((item) => item.dataset.equipment);
        const previous = state().parques.find((park) => park.id === parkSelect.value);
        savePark({ id: previous && previous.name === parkName.value.trim() ? previous.id : undefined, name: parkName.value, equipment: selected });
        database = getDatabase();
        render();
        setTab('progressions');
      }
      if (action.dataset.calisteniaAction === 'start-exercise') {
        const exercise = EXERCISE_BLOCKS.flatMap((block) => block.ejercicios).find((item) => item.id === action.dataset.exerciseId);
        if (!exercise) throw new Error('No se encontró el ejercicio de Calistenia.');
        trainer.start({ nombre: exercise.nombre, tipo: 'ejercicio', origin: 'progressions', ejercicios: [{ id: exercise.id, nombre: exercise.nombre, series: 1, repeticiones: 10 }] });
      }
      if (action.dataset.calisteniaAction === 'start-routine') {
        const routine = PRESET_ROUTINES.find((item) => item.id === action.dataset.routineId);
        const workout = PRESET_WORKOUTS[action.dataset.routineId];
        if (!routine || !workout) throw new Error('No se encontró la rutina de Calistenia.');
        trainer.start({ nombre: routine.nombre, tipo: 'rutina', rutinaId: routine.id, origin: 'routines', ejercicios: workout });
      }
      if (action.dataset.calisteniaAction === 'open-day') openDay(action.dataset.objective, Number(action.dataset.day));
      if (action.dataset.calisteniaAction === 'close-day') dayDialog.close();
      if (action.dataset.calisteniaAction === 'remove-day') {
        if (!selectedDay) throw new Error('Selecciona un día de adaptación.');
        saveAdaptationDay({ ...selectedDay, completed: false });
        database = getDatabase();
        dayDialog.close();
        renderAdaptations();
      }
      if (action.dataset.calisteniaAction === 'timer') {
        timerSeconds = Number(action.dataset.seconds || 30);
        timerRunning = true;
        timerLabel.textContent = action.dataset.label || 'Temporizador';
        timerClock.textContent = `${String(Math.floor(timerSeconds / 60)).padStart(2,'0')}:${String(timerSeconds % 60).padStart(2,'0')}`;
        ticker.start();
      }
      if (action.dataset.calisteniaAction === 'stop-timer') {
        ticker.stop(); timerRunning = false; timerSeconds = 0; timerClock.textContent = '00:00';
        timerLabel.textContent = 'Temporizador detenido';
      }
      if (action.dataset.calisteniaAction === 'challenge') {
        toggleChallengeDay(Number(action.dataset.challengeDay));
        database = getDatabase(); renderChallenge();
      }
    });
  });

  root.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !input.matches('[data-exercise-photo]') || !input.files?.[0]) return;
    const file = input.files[0];
    runAction(async () => {
      const dataUrl = await compressExercisePhoto(file);
      savePhoto(input.dataset.exercisePhoto, dataUrl);
      database = getDatabase(); renderExercises();
    });
  });

  parkSelect.addEventListener('change', () => runAction(() => {
    selectPark(parkSelect.value);
    database = getDatabase();
    renderParks(); renderExercises();
  }));
  adaptationProgress.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement) || !event.target.matches('[data-adaptation-id]')) return;
    runAction(() => {
      setAdaptation({ id: event.target.dataset.adaptationId, startDate: event.target.value });
      database = getDatabase(); renderAdaptations();
    });
  });
  dayDialog.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => {
      if (!selectedDay) throw new Error('Selecciona un día de adaptación.');
      saveAdaptationDay({
        ...selectedDay,
        date: dayDialog.querySelector('[name="fecha"]').value,
        activity: dayDialog.querySelector('[name="actividad"]').value,
        note: dayDialog.querySelector('[name="nota"]').value
      });
      database = getDatabase();
      dayDialog.close();
      renderAdaptations();
    });
  });

  setTab(activeTab);
  render();
  return { render };
}
