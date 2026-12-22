import {
  EXERCISE_BLOCKS,
  PARK_EQUIPMENT,
  PRESET_ROUTINES,
  SAFETY_PROTOCOLS,
  SCAPULA_GUIDE,
  WARMUP_PROTOCOL
} from './calistenia/calisteniaData.js';
import { createElement } from '../ui/dom.js';
import { createIntervalTicker } from '../services/intervalTicker.js';

export function createCalisteniaFeature({ getDatabase, savePark, selectPark, toggleChallengeDay, setAdaptation, runAction }) {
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
  let database = getDatabase?.() ?? {};
  let activeTab = 'park';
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

  function state() {
    return database?.calisteniaData ?? { parques: [], parqueActivo: '', challenge: { semana: 1, completados: [] }, adaptations: {} };
  }

  function setTab(tab) {
    activeTab = tab;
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
    equipment.querySelectorAll('[data-equipment]').forEach((checkbox) => {
      checkbox.checked = selected ? allowed.has(checkbox.dataset.equipment) : checkbox.checked;
    });
  }

  function renderExercises() {
    const current = state();
    const selected = current.parques.find((park) => park.id === current.parqueActivo);
    const allowed = selected ? new Set(selected.equipment) : null;
    exercises.replaceChildren();
    EXERCISE_BLOCKS.forEach((block) => {
      const card = createElement('article', 'card mt-1');
      card.append(createElement('h3', '', block.titulo));
      block.ejercicios
        .filter((exercise) => !allowed || exercise.equipo.some((item) => allowed.has(item)))
        .forEach((exercise) => {
          const row = createElement('div', 'item-row');
          row.append(
            createElement('div', '', ''),
            createElement('strong', '', exercise.nombre),
            createElement('small', 'muted', `Nivel ${exercise.nivel} · ${exercise.equipo.map((item) => PARK_EQUIPMENT.find((x) => x.id === item)?.label || item).join(', ')}`),
            createElement('p', 'muted', `${exercise.musculos} · Escápulas: ${exercise.escapula}`)
          );
          card.append(row);
        });
      if (allowed && !block.ejercicios.some((exercise) => exercise.equipo.some((item) => allowed.has(item)))) card.hidden = true;
      exercises.append(card);
    });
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
      let elapsed = 0;
      if (saved?.startDate) {
        const start = new Date(`${saved.startDate}T00:00:00`);
        elapsed = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
      }

      const percent = Math.min(100, Math.round((elapsed / objective.dias) * 100));
      const card = createElement('article', 'card mt-1');
      card.append(createElement('h3', '', objective.nombre), createElement('p', 'muted', objective.fases));
      const progress = document.createElement('progress');
      progress.max = 100; progress.value = percent;
      card.append(progress, createElement('p', '', `${elapsed} / ${objective.dias} días · ${percent}%`));
      const date = document.createElement('input');
      date.type = 'date';
      date.value = saved?.startDate || '';
      date.dataset.adaptationId = objective.id;
      card.append(createElement('small', 'muted', 'Fecha de inicio'), date);
      adaptationProgress.append(card);
    });
  }

  function renderRoutinesAndScapula() {
    routines.replaceChildren();
    PRESET_ROUTINES.forEach((routine) => {
      const card = createElement('article', 'item-row');
      card.append(
        createElement('strong', '', routine.nombre),
        createElement('small', 'muted', `${routine.fuente} · Descanso ${routine.descanso}`),
        createElement('p', '', routine.descripcion),
        createElement('p', 'muted', routine.ejercicios.join(' · '))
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

  function render() {
    database = getDatabase?.() ?? database;
    renderParks();
    renderExercises();
    renderWarmup();
    renderChallenge();
    renderAdaptations();
    renderRoutinesAndScapula();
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
        savePark({ name: parkName.value, equipment: selected });
        database = getDatabase();
        render();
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

  parkSelect.addEventListener('change', () => runAction(() => {
    selectPark(parkSelect.value);
    database = getDatabase();
    renderParks(); renderExercises();
  }));
  adaptationProgress.addEventListener('change', (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    runAction(() => {
      setAdaptation({ id: event.target.dataset.adaptationId, startDate: event.target.value });
      database = getDatabase(); renderAdaptations();
    });
  });
  challengeDays.addEventListener('click', (event) => {
    const button = event.target.closest('[data-challenge-day]');
    if (!button) return;
  });

  setTab(activeTab);
  render();
  return { render };
}
