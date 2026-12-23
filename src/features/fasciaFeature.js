/**
 * Interfaz, eventos y flujos de cada modulo; se conectan con dominio y servicios mediante dependencias inyectadas. Este archivo concentra fascia, segun el nombre del modulo.
 */
import {
  FASCIA_CADENAS,
  FASCIA_PRACTICAS,
  FASCIA_SESIONES
} from '../data/fasciaCatalog.js';
import { recommendFasciaSession } from '../domain/fascia.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { createVoiceCoach } from '../services/voiceCoach.js';
import { confirmAction } from '../ui/confirmAction.js';
import { createButton, createElement } from '../ui/dom.js';

const ABDOMINAL_REGIONS = [
  ['Hipocondrio derecho', 'Parte superior derecha, bajo las costillas.', 'gom-18', 'Plancha lateral con rodillas apoyadas sobre el lado derecho: eleva suavemente la cadera y respira con normalidad; repite también al otro lado.'],
  ['Epigastrio', 'Parte superior central, entre las costillas.', 'gom-18', 'Plancha de antebrazos con rodillas apoyadas: mantén hombros, tronco y caderas alineados sin contener la respiración.'],
  ['Hipocondrio izquierdo', 'Parte superior izquierda, bajo las costillas.', 'gom-18', 'Plancha lateral con rodillas apoyadas sobre el lado izquierdo: eleva suavemente la cadera y respira con normalidad; repite también al otro lado.'],
  ['Costado derecho', 'Zona lateral derecha, a la altura de la cintura.', 'gom-02', 'Paseo con una carga ligera en la mano derecha: camina erguido sin inclinarte; cambia después de mano.'],
  ['Región umbilical', 'Zona central alrededor del ombligo.', 'gom-10', 'Dead bug sencillo: boca arriba con rodillas flexionadas, baja un talón hacia el suelo y vuelve sin arquear la espalda; alterna las piernas.'],
  ['Costado izquierdo', 'Zona lateral izquierda, a la altura de la cintura.', 'gom-02', 'Paseo con una carga ligera en la mano izquierda: camina erguido sin inclinarte; cambia después de mano.'],
  ['Fosa ilíaca derecha', 'Parte inferior derecha, próxima a la pelvis.', 'gom-08', 'Bird dog: a cuatro apoyos, estira suavemente la pierna derecha hacia atrás sin girar la pelvis; vuelve y cambia de pierna.'],
  ['Hipogastrio', 'Parte inferior central, sobre el pubis.', 'gom-10', 'Puente de glúteos: boca arriba con rodillas dobladas, eleva y baja la pelvis de forma controlada mientras respiras.'],
  ['Fosa ilíaca izquierda', 'Parte inferior izquierda, próxima a la pelvis.', 'gom-08', 'Bird dog: a cuatro apoyos, estira suavemente la pierna izquierda hacia atrás sin girar la pelvis; vuelve y cambia de pierna.']
];

function formatPracticeClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

/** Encapsula el catálogo, favoritos y diario local de liberación miofascial. */
export function createFasciaFeature({ toggleFavorite, saveEntry, deleteEntry, runAction }) {
  const root = document.getElementById('view-mente');
  const fasciaPanel = document.getElementById('mente-fascia-panel');
  const search = document.getElementById('fascia-search');
  const favoritesOnly = document.getElementById('fascia-favorites-only');
  const practiceList = document.getElementById('fascia-practices');
  const targetSelect = document.getElementById('fascia-entry-target');
  const entryForm = document.getElementById('fascia-entry-form');
  const diary = document.getElementById('fascia-diary');
  const feedback = document.getElementById('fascia-feedback');
  const recommenderForm = document.getElementById('fascia-recommender-form');
  const recommendation = document.getElementById('fascia-recommendation');
  const chainList = document.getElementById('fascia-chains');
  const practiceDialog = document.getElementById('fascia-practice-dialog');
  const practiceTitle = document.getElementById('fascia-practice-title');
  const practiceDetails = document.getElementById('fascia-practice-details');
  const practiceSteps = document.getElementById('fascia-practice-steps');
  const bothSides = document.getElementById('fascia-practice-both-sides');
  const practiceDuration = document.getElementById('fascia-practice-duration');
  const practicePhase = document.getElementById('fascia-practice-phase');
  const practiceClock = document.getElementById('fascia-practice-clock');
  const practiceFeedback = document.getElementById('fascia-practice-feedback');
  const voiceCoach = createVoiceCoach();
  const practiceTicker = createIntervalTicker(tickPracticeTimer, 250);
  let database = {};
  let activeTab = 'practicas';
  let activePractice = null;
  let recommendedSequence = [];
  let recommendationSequences = [];
  let sequenceIndex = -1;
  let timer = null;
  let needsRender = true;

  function setTab(tab) {
    activeTab = tab;
    root.querySelectorAll('[data-fascia-tab]').forEach((button) => {
      const selected = button.dataset.fasciaTab === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
    root.querySelectorAll('[data-fascia-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.fasciaPanel !== tab;
    });
  }

  /** Rellena el selector con prácticas y sesiones provenientes del catálogo. */
  function renderTargets() {
    targetSelect.replaceChildren();
    targetSelect.append(createElement('option', '', '— Elige una práctica o sesión —'));
    const practices = createElement('optgroup');
    practices.label = 'Prácticas';
    FASCIA_PRACTICAS.forEach((practice) => {
      const option = createElement('option', '', practice.nombre);
      option.value = `practice:${practice.id}`;
      practices.append(option);
    });
    const sessions = createElement('optgroup');
    sessions.label = 'Sesiones guiadas';
    FASCIA_SESIONES.forEach((session) => {
      const option = createElement('option', '', session.titulo);
      option.value = `session:${session.id}`;
      sessions.append(option);
    });
    targetSelect.append(practices, sessions);
  }

  /** Crea una tarjeta segura con pasos, materiales y la acción de favorito. */
  function renderPracticeCard(practice, favorites) {
    const card = createElement('details', 'card');
    const summary = createElement('summary', '', practice.nombre);
    const favorite = createButton(
      favorites.has(practice.id) ? '★ Quitar de favoritos' : '☆ Añadir a favoritos',
      'btn-ghost-sm',
      { 'data-fascia-action': 'toggle-favorite', 'data-practice-id': practice.id }
    );
    const start = createButton('▶ Practicar con temporizador', 'btn-primary-full mt-1', {
      'data-fascia-action': 'start-practice',
      'data-practice-id': practice.id
    });
    const steps = createElement('ol');
    practice.pasos.forEach((step) => steps.append(createElement('li', '', step)));
    card.append(
      summary,
      createElement('p', 'muted', `${practice.zona} · ${practice.cadena} · ${practice.tipo}`),
      createElement('p', '', `Material: ${practice.material}. Tiempo recomendado: ${practice.duracionSeg} s${practice.unilateral ? ' por lado' : ''}.`),
      steps,
      createElement('p', 'muted', practice.respiracion || 'Respira con comodidad y sin forzar.'),
      favorite,
      start
    );
    return card;
  }

  /** Filtra el catálogo por texto y favoritos, y limita la interfaz a coincidencias. */
  function renderPractices() {
    const fasciaData = database.fasciaData ?? {};
    if (!fasciaData || typeof fasciaData !== 'object' || Array.isArray(fasciaData)) {
      throw new Error('El bloque local "fasciaData" no es válido.');
    }
    const favoriteList = fasciaData.favoritos ?? [];
    if (!Array.isArray(favoriteList)) throw new Error('La lista local de favoritos de Fascia no es válida.');
    const favorites = new Set(favoriteList);
    const query = search.value.trim().toLocaleLowerCase('es');
    const matches = FASCIA_PRACTICAS.filter((practice) => {
      const text = `${practice.nombre} ${practice.cadena} ${practice.zona} ${practice.material}`.toLocaleLowerCase('es');
      return text.includes(query) && (!favoritesOnly.checked || favorites.has(practice.id));
    });
    practiceList.replaceChildren();
    if (!matches.length) {
      practiceList.append(createElement('p', 'muted', 'No hay prácticas que coincidan con el filtro.'));
      return;
    }
    matches.forEach((practice) => practiceList.append(renderPracticeCard(practice, favorites)));
  }

  function renderChains() {
    chainList.replaceChildren();
    FASCIA_CADENAS.forEach((chain) => {
      const card = createElement('article', 'card fascia-chain-card');
      card.append(
        createElement('p', 'badge-blue', chain.modelo),
        createElement('h3', '', chain.nombre),
        createElement('p', '', `Músculos y tejidos: ${chain.musculos}`),
        createElement('p', 'muted', `Función propuesta: ${chain.funcion}`)
      );
      chainList.append(card);
    });
  }

  function renderAbdominalMap() {
    const map = document.getElementById('fascia-abdominal-map');
    const detail = document.getElementById('fascia-abdominal-detail');
    ABDOMINAL_REGIONS.forEach(([name, description, practiceId, strength], index) => {
      const button = createButton(`${index + 1}. ${name}`, 'btn-outline-full', {
        'aria-pressed': 'false'
      });
      button.addEventListener('click', () => {
        map.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
        const practice = FASCIA_PRACTICAS.find((item) => item.id === practiceId);
        if (!practice) throw new Error(`No se encontró la práctica ${practiceId}.`);
        detail.replaceChildren(
          createElement('h4', '', name),
          createElement('p', '', description),
          createElement('p', 'muted', 'Para relajarte, prueba la práctica con suavidad, sin presionar una zona dolorosa.'),
          createElement('p', '', `Fortalecimiento general: ${strength}`),
          createElement('p', 'muted', 'Estos movimientos trabajan varias zonas a la vez; no tratan ni diagnostican órganos. Detente si provocan dolor.'),
          createButton(`🌿 Relajar: ${practice.nombre}`, 'btn-outline-full', {
            'data-fascia-action': 'start-practice',
            'data-practice-id': practice.id
          }),
          createButton('💪 Explorar Core', 'btn-ghost-sm', { 'data-navigate': 'core' })
        );
      });
      map.append(button);
    });
  }

  function renderRecommendation(formData) {
    const result = recommendFasciaSession({
      momentoId: String(formData.get('momento') ?? ''),
      senalesIds: formData.getAll('senal').map(String),
      senalesDeAlarma: formData.has('senalesDeAlarma')
    });
    recommendation.replaceChildren();
    recommendedSequence = [];
    recommendationSequences = [];
    sequenceIndex = -1;
    if (result.requiereValoracion) {
      const warning = createElement('article', 'card fascia-safety-warning');
      warning.append(
        createElement('h3', '', 'Prioriza tu seguridad'),
        createElement('p', '', 'No uses esta rutina para tratar una señal preocupante. Evita la práctica y consulta a un profesional sanitario; si los síntomas son graves o repentinos, busca atención urgente.')
      );
      recommendation.append(warning);
      return;
    }

    const recommendations = [{ opcion: result.opcion, sesion: result.sesion }, ...result.alternativas];
    if (result.senales.length) {
      recommendation.append(createElement('p', 'muted', `Sensaciones seleccionadas: ${result.senales.map((item) => item.etiqueta).join(' · ')}`));
    }
    if (recommendations.length > 1) {
      recommendation.append(createElement('p', 'migration-note', 'Elige una de estas rutinas para la zona que quieras atender; no es necesario hacerlas todas.'));
    }
    recommendations.forEach(({ opcion, sesion }, recommendationIndex) => {
      const card = createElement('article', 'card fascia-recommendation-card');
      card.append(
        createElement('h3', '', sesion.titulo),
        createElement('p', 'muted', `${sesion.categoria} · ${sesion.duracionMin} min orientativos`),
        createElement('p', '', sesion.desc),
        createElement('p', 'migration-note', opcion.grupo === 'momento' && result.senales.length
          ? 'Ajusta el calentamiento a lo que toleres y detente si aparece dolor.'
          : opcion.consejo)
      );
      if (opcion.grupo === 'senal') {
        card.append(createElement('p', 'muted', `Para: ${opcion.etiqueta}`));
      }
      const sequence = sesion.pasos.map((practiceId) => {
        const practice = FASCIA_PRACTICAS.find((item) => item.id === practiceId);
        if (!practice) throw new Error(`La sesión "${sesion.id}" referencia una práctica inexistente: ${practiceId}.`);
        return practice;
      });
      recommendationSequences.push(sequence);
      const totalSeconds = sequence.reduce((total, practice) => total + practice.duracionSeg * (practice.unilateral ? 2 : 1), 0);
      card.querySelector('p').textContent = `${sesion.categoria} · ${Math.ceil(totalSeconds / 60)} min estimados`;
      card.append(createButton('▶ Empezar rutina', 'btn-primary-full mt-1', {
        'data-fascia-action': 'start-recommended',
        'data-recommendation-index': String(recommendationIndex)
      }));
      const steps = createElement('ol', 'fascia-recommended-steps');
      sequence.forEach((practice, index) => {
        const item = createElement('li', 'fascia-recommended-step');
        item.append(
          createElement('span', '', `${practice.nombre} · ${practice.duracionSeg} s${practice.unilateral ? ' por lado' : ''}`),
          createButton('Practicar', 'btn-ghost-sm', {
            'data-fascia-action': 'start-practice',
            'data-practice-id': practice.id,
            'data-recommendation-index': String(recommendationIndex),
            'data-sequence-index': String(index)
          })
        );
        steps.append(item);
      });
      card.append(steps);
      recommendation.append(card);
    });
  }

  function getCurrentSideLabel() {
    if (timer?.sideCount !== 2) return '';
    return timer.sideIndex === 0 ? 'lado izquierdo' : 'lado derecho';
  }

  function renderPracticeTimer() {
    if (!timer) return;
    practiceClock.textContent = formatPracticeClock(timer.remainingSeconds);
    const side = getCurrentSideLabel();
    if (timer.finished) practicePhase.textContent = 'Práctica completada';
    else if (timer.running) practicePhase.textContent = `En curso${side ? ` · ${side}` : ''}`;
    else if (timer.sideIndex > 0) practicePhase.textContent = `Siguiente: ${side}`;
    else practicePhase.textContent = `Listo${side ? ` · ${side}` : ''}`;

    const toggleButton = practiceDialog.querySelector('[data-fascia-action="toggle-practice-timer"]');
    toggleButton.textContent = timer.finished ? '✓ Completado' : (timer.running ? '⏸ Pausar' : '▶ Iniciar');
    toggleButton.disabled = timer.finished;
    bothSides.disabled = timer.running || timer.sideIndex > 0 || timer.finished;
    practiceDuration.disabled = timer.running || timer.sideIndex > 0;
  }

  function clearPracticeInterval() {
    practiceTicker.stop();
  }

  function announcePracticeComplete() {
    if (!document.hidden || !('Notification' in window) || window.Notification.permission !== 'granted') return;
    new window.Notification('Práctica de Fascia terminada', {
      body: `${activePractice.nombre} · temporizador completado`
    });
  }

  function tickPracticeTimer() {
    if (!timer?.running) return;
    timer.remainingSeconds = Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000));
    if (timer.remainingSeconds > 0) {
      if (!document.hidden) {
        voiceCoach.onTimerTick({
          durationSeconds: timer.durationSeconds,
          remainingSeconds: timer.remainingSeconds,
          enableMotivation: true,
          countdownFrom: 10,
          minCountdownDuration: 10,
          excludeInitialSecond: true
        });
      }
      renderPracticeTimer();
      return;
    }

    timer.running = false;
    clearPracticeInterval();
    if (!document.hidden) {
      if (timer.sideIndex + 1 < timer.sideCount) voiceCoach.announcePhase('Cambia de lado');
      else voiceCoach.announceFinish('Ejercicio terminado');
    }
    if (timer.sideIndex + 1 < timer.sideCount) {
      timer.sideIndex += 1;
      timer.remainingSeconds = timer.durationSeconds;
      practiceFeedback.textContent = 'Un lado completado. Cambia de lado y pulsa Iniciar para continuar.';
    } else {
      timer.finished = true;
      practiceFeedback.textContent = 'Tiempo completado. Si quieres, registra cómo te sientes en el diario.';
      announcePracticeComplete();
    }
    renderPracticeTimer();
  }

  function startPractice(practice) {
    activePractice = practice;
    clearPracticeInterval();
    voiceCoach.stop();
    practiceTitle.textContent = practice.nombre;
    practiceDetails.textContent = `${practice.zona} · ${practice.cadena} · ${practice.duracionSeg} segundos recomendados${practice.unilateral ? ' por lado' : ''}`;
    practiceSteps.replaceChildren();
    practice.pasos.forEach((step) => practiceSteps.append(createElement('li', '', step)));
    bothSides.checked = Boolean(practice.unilateral);
    practiceDuration.value = String(practice.duracionSeg);
    practiceFeedback.textContent = '';
    const durationSeconds = Math.max(1, Math.floor(Number(practice.duracionSeg) || 1));
    timer = {
      durationSeconds,
      remainingSeconds: durationSeconds,
      sideCount: bothSides.checked ? 2 : 1,
      sideIndex: 0,
      deadline: 0,
      running: false,
      finished: false
    };
    renderPracticeTimer();
    practiceDialog.querySelector('[data-fascia-action="next-practice"]').hidden =
      sequenceIndex < 0 || sequenceIndex >= recommendedSequence.length - 1;
    if (!practiceDialog.open) practiceDialog.showModal();
  }

  function resetPracticeTimer() {
    if (!activePractice) return;
    clearPracticeInterval();
    voiceCoach.stop();
    if (!practiceDuration.checkValidity() || !Number.isInteger(Number(practiceDuration.value))) {
      throw new Error('Introduce una duración entera entre 1 y 1800 segundos.');
    }
    const durationSeconds = Number(practiceDuration.value);
    timer = {
      durationSeconds,
      remainingSeconds: durationSeconds,
      sideCount: bothSides.checked ? 2 : 1,
      sideIndex: 0,
      deadline: 0,
      running: false,
      finished: false
    };
    practiceFeedback.textContent = '';
    renderPracticeTimer();
  }

  function togglePracticeTimer() {
    if (!timer || timer.finished) return;
    if (timer.running) {
      if (Date.now() >= timer.deadline) {
        tickPracticeTimer();
        return;
      }
      timer.remainingSeconds = Math.max(0, Math.ceil((timer.deadline - Date.now()) / 1000));
      timer.running = false;
      clearPracticeInterval();
      voiceCoach.stop();
      renderPracticeTimer();
      return;
    }
    timer.deadline = Date.now() + timer.remainingSeconds * 1000;
    timer.running = true;
    voiceCoach.unlockVoice({ silentSpeech: true });
    voiceCoach.resetTimerCues();
    practiceTicker.start();
    renderPracticeTimer();
  }

  function requestNotifications() {
    if (!('Notification' in window)) {
      practiceFeedback.textContent = 'Este navegador no admite notificaciones.';
      return;
    }
    window.Notification.requestPermission().then((permission) => {
      practiceFeedback.textContent = permission === 'granted'
        ? 'Aviso activado para esta app.'
        : 'No se concedió permiso para mostrar avisos.';
    }).catch((error) => runAction(() => { throw error; }));
  }

  /** Muestra las entradas recientes y permite borrar una nota concreta del diario. */
  function renderDiary() {
    const entries = database.fasciaData?.diario ?? [];
    if (!Array.isArray(entries)) throw new Error('El diario local de Fascia no contiene una lista válida.');
    diary.replaceChildren();
    if (!entries.length) {
      diary.append(createElement('p', 'muted', 'Todavía no hay prácticas registradas.'));
      return;
    }
    entries.slice(0, 20).forEach((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        throw new Error('Hay una entrada inválida en el diario local de Fascia.');
      }
      const row = createElement('article', 'item-row');
      row.append(
        createElement('strong', '', `${entry.fecha || 'Sin fecha'} · ${entry.tipoTrabajo || 'Práctica fascial'}`),
        createElement('p', 'muted', `${entry.zona || 'Sin zona'} · Tensión ${entry.pre ?? '—'} → ${entry.post ?? '—'}/10`),
        createElement('p', '', entry.notas || entry.sensacion || '')
      );
      row.append(createButton('Eliminar', 'btn-ghost-sm', {
        'data-fascia-action': 'delete-entry',
        'data-entry-id': entry.id
      }));
      diary.append(row);
    });
  }

  /** Refresca catálogo y diario tras cualquier cambio local del módulo. */
  function render() {
    renderPractices();
    renderDiary();
    needsRender = false;
  }

  /** Gestiona favoritos y borrado del diario en el espacio de nombres Fascia. */
  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest('[data-fascia-tab]');
    if (tab) {
      setTab(tab.dataset.fasciaTab);
      return;
    }

    const button = event.target.closest('[data-fascia-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    if (button.dataset.fasciaAction === 'enable-notifications') {
      requestNotifications();
      return;
    }
    if (button.dataset.fasciaAction === 'start-practice') {
      const practice = FASCIA_PRACTICAS.find((item) => item.id === button.dataset.practiceId);
      if (!practice) {
        runAction(() => { throw new Error('La práctica seleccionada ya no está disponible.'); });
        return;
      }
      if (button.dataset.recommendationIndex !== undefined) {
        recommendedSequence = recommendationSequences[Number(button.dataset.recommendationIndex)];
      }
      sequenceIndex = button.dataset.sequenceIndex === undefined ? -1 : Number(button.dataset.sequenceIndex);
      startPractice(practice);
      return;
    }
    if (button.dataset.fasciaAction === 'start-recommended') {
      recommendedSequence = recommendationSequences[Number(button.dataset.recommendationIndex)];
      if (!recommendedSequence.length) return;
      sequenceIndex = 0;
      startPractice(recommendedSequence[sequenceIndex]);
      return;
    }
    if (button.dataset.fasciaAction === 'next-practice') {
      if (sequenceIndex < 0 || sequenceIndex >= recommendedSequence.length - 1) return;
      sequenceIndex += 1;
      startPractice(recommendedSequence[sequenceIndex]);
      return;
    }

    if (button.dataset.fasciaAction === 'toggle-favorite') {
      runAction(() => {
        const favorites = toggleFavorite(button.dataset.practiceId);
        database = { ...database, fasciaData: { ...(database.fasciaData ?? {}), favoritos: favorites } };
        renderPractices();
      });
    }
    if (button.dataset.fasciaAction === 'delete-entry') {
      confirmAction('¿Eliminar esta entrada del diario de Fascia?', () => {
        deleteEntry(button.dataset.entryId);
        database = {
          ...database,
          fasciaData: {
            ...(database.fasciaData ?? {}),
            diario: (database.fasciaData?.diario ?? []).filter((entry) => entry.id !== button.dataset.entryId)
          }
        };
        renderDiary();
      }, runAction);
    }
    if (button.dataset.fasciaAction === 'toggle-practice-timer') togglePracticeTimer();
    if (button.dataset.fasciaAction === 'reset-practice-timer') runAction(resetPracticeTimer);
    if (button.dataset.fasciaAction === 'close-practice') {
      if (timer?.running) togglePracticeTimer();
      practiceDialog.close();
    }
    if (button.dataset.fasciaAction === 'log-practice' && activePractice) {
      if (timer?.running) togglePracticeTimer();
      targetSelect.value = `practice:${activePractice.id}`;
      document.getElementById('fascia-entry-sensation').value = 'Práctica realizada con temporizador';
      setTab('diario');
      document.getElementById('fascia-entry-details').open = true;
      practiceDialog.close();
      document.getElementById('fascia-entry-pre').focus();
    }
  }

  /** Valida el destino elegido y guarda la valoración personal de la sesión. */
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(entryForm);
    const [kind, id] = String(formData.get('target') ?? '').split(':');
    runAction(() => {
      const entry = saveEntry({
        practiceId: kind === 'practice' ? id : undefined,
        sessionId: kind === 'session' ? id : undefined,
        sensacion: formData.get('sensacion'),
        pre: formData.get('pre'),
        post: formData.get('post'),
        notas: formData.get('notas')
      });
      const currentEntries = database.fasciaData?.diario ?? [];
      database = {
        ...database,
        fasciaData: {
          ...(database.fasciaData ?? {}),
          diario: currentEntries.some((item) => item?.id === entry.id)
            ? currentEntries
            : [entry, ...currentEntries]
        }
      };
      feedback.textContent = 'Registro guardado en este dispositivo.';
      entryForm.reset();
      render();
    });
  }

  root.addEventListener('click', handleClick);
  search.addEventListener('input', renderPractices);
  favoritesOnly.addEventListener('change', renderPractices);
  bothSides.addEventListener('change', () => {
    if (!timer || timer.running || timer.sideIndex > 0) return;
    timer.sideCount = bothSides.checked ? 2 : 1;
    renderPracticeTimer();
  });
  practiceDuration.addEventListener('change', () => runAction(resetPracticeTimer));
  practiceDialog.addEventListener('cancel', () => {
    if (timer?.running) togglePracticeTimer();
  });
  recommenderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    runAction(() => renderRecommendation(new FormData(recommenderForm)));
  });
  entryForm.addEventListener('submit', handleSubmit);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && timer?.running) tickPracticeTimer();
  });
  const visibilityObserver = new MutationObserver(() => {
    if (!fasciaPanel.hidden && needsRender) runAction(render);
  });
  visibilityObserver.observe(fasciaPanel, { attributes: true, attributeFilter: ['hidden'] });
  renderTargets();
  renderChains();
  renderAbdominalMap();
  setTab(activeTab);

  return {
    /** Renderiza el catálogo filtrable y el diario preservando los datos locales. */
    render(nextDatabase) {
      database = nextDatabase ?? {};
      needsRender = true;
      if (!fasciaPanel.hidden) render();
    }
  };
}
