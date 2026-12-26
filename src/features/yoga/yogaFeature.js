import { YOGA_CATEGORIES, YOGA_POSTURES, normalizeYogaPostures } from '../../domain/yoga.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../../services/voiceCoach.js';
import { createIntervalTicker } from '../../services/intervalTicker.js';
import { crearControlesFotoApp, resolverFotoApp } from '../../services/appMediaAndSync.js';
import { createButton, createElement } from '../../ui/dom.js';

function createYogaButton(label, action, className = 'quick-chip', attributes = {}) {
  return createButton(label, className, { ...attributes, 'data-yoga-action': action });
}

export function createYogaFeature({ showScreen, selectMentePanel, getDatabase, runAction }) {
  const root = document.getElementById('mente-yoga-panel');
  const categoryList = document.getElementById('yoga-categories');
  const searchInput = document.getElementById('yoga-search');
  const grid = document.getElementById('yoga-posture-grid');
  const detail = document.getElementById('yoga-posture-detail');
  const voiceCoach = createVoiceCoach();

  let postures = normalizeYogaPostures();
  let category = 'Todas';
  let selectedId = postures[0].id;
  let duration = 60;
  let remaining = duration;
  let deadline = 0;
  let running = false;
  let bilateral = false;
  let side = 'Derecha';

  const ticker = createIntervalTicker(tick, 250);

  function formatClock(seconds) {
    const value = Math.max(0, Math.ceil(seconds));
    return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
  }

  function tick() {
    if (!running) return;
    remaining = Math.max(0, (deadline - Date.now()) / 1000);
    const clock = document.getElementById('yoga-timer-clock');
    if (clock) clock.textContent = formatClock(remaining);
    if (remaining <= 0) {
      finishTimer();
      return;
    }
    voiceCoach.onTimerTick({
      durationSeconds: duration,
      remainingSeconds: remaining,
      excludeInitialSecond: true
    });
  }

  function stopTimer() {
    if (running) {
      remaining = Math.max(0, (deadline - Date.now()) / 1000);
    }
    ticker.stop();
    running = false;
    voiceCoach.stop();
  }

  function resetTimer() {
    stopTimer();
    remaining = duration;
    side = 'Derecha';
    renderDetail();
  }

  function startTimer() {
    if (running) {
      stopTimer();
      renderDetail();
      return;
    }
    const posture = postures.find((item) => item.id === selectedId);
    const startingFresh = remaining <= 0 || remaining >= duration;
    if (remaining <= 0) remaining = duration;
    running = true;
    deadline = Date.now() + remaining * 1000;
    voiceCoach.unlockVoice({ silentSpeech: !startingFresh });
    if (startingFresh) {
      voiceCoach.announcePhase(`${posture.nombre}. Mantén la postura${bilateral ? ` por el lado ${side.toLowerCase()}` : ''}.`);
    }
    ticker.start();
    renderDetail();
  }

  function finishTimer() {
    ticker.stop();
    running = false;
    if (bilateral && side === 'Derecha') {
      side = 'Izquierda';
      remaining = duration;
      voiceCoach.announcePhase('Tiempo terminado. Cambia al lado izquierdo.');
      renderDetail();
      return;
    }
    remaining = 0;
    voiceCoach.announceFinish('Tiempo terminado');
    renderDetail();
  }

  function getVisiblePostures() {
    const query = searchInput.value.trim().toLocaleLowerCase('es');
    return postures.filter((posture) => (
      (category === 'Todas' || posture.categoria === category)
      && (!query || `${posture.nombre} ${posture.sanscrito}`.toLocaleLowerCase('es').includes(query))
    ));
  }

  function renderCategories() {
    categoryList.replaceChildren();
    ['Todas', ...YOGA_CATEGORIES].forEach((item) => {
      const button = createYogaButton(item, 'select-category', 'quick-chip', {
        'data-yoga-category': item,
        'aria-pressed': String(item === category)
      });
      button.classList.toggle('active', item === category);
      categoryList.append(button);
    });
  }

  function renderGrid() {
    grid.replaceChildren();
    const visible = getVisiblePostures();
    document.getElementById('yoga-count').textContent = `${visible.length} posturas`;
    if (!visible.length) {
      grid.append(createElement('p', 'muted', 'No hay posturas que coincidan.'));
      return;
    }
    visible.forEach((posture) => {
      const button = createYogaButton('', 'open-posture', 'yoga-posture-card', {
        'data-yoga-id': posture.id,
        'aria-pressed': String(posture.id === selectedId)
      });
      button.classList.toggle('active', posture.id === selectedId);
      button.append(
        createElement('span', 'yoga-image-placeholder', '🧘'),
        createElement('strong', '', posture.nombre),
        createElement('em', 'muted', posture.sanscrito),
        createElement('small', 'badge-blue', posture.categoria)
      );
      const photo = resolverFotoApp({ database: getDatabase?.(), modulo: 'yoga', id: posture.id, fotoFija: posture.img1 || posture.imagen || '' });
      if (photo) {
        const image = document.createElement('img');
        image.className = 'yoga-posture-image';
        image.src = photo;
        image.alt = `Foto de ${posture.nombre}`;
        image.loading = 'lazy';
        button.firstElementChild?.replaceWith(image);
      }
      grid.append(button);
    });
  }

  function renderDetail() {
    detail.replaceChildren();
    const posture = postures.find((item) => item.id === selectedId) || postures[0];
    const article = createElement('article', 'card yoga-detail-card');
    article.append(
      createElement('span', 'badge-blue', posture.categoria),
      createElement('h3', '', posture.nombre),
      createElement('em', 'muted', posture.sanscrito),
      createElement('div', 'yoga-detail-image', '🧘'),
      createElement('p', 'yoga-alignment', posture.alineacion)
    );

    const currentDatabase = getDatabase?.();
    const photo = resolverFotoApp({ database: currentDatabase, modulo: 'yoga', id: posture.id, fotoFija: posture.img1 || posture.imagen || '' });
    if (photo) {
      const image = document.createElement('img');
      image.className = 'yoga-detail-image';
      image.src = photo;
      image.alt = `Foto de ${posture.nombre}`;
      article.querySelector('.yoga-detail-image')?.replaceWith(image);
    }
    article.append(crearControlesFotoApp({
      modulo: 'yoga', id: posture.id, database: currentDatabase,
      fotoFija: posture.img1 || posture.imagen || '', alt: `Foto de ${posture.nombre}`,
      mostrarVistaPrevia: false,
      runAction, onChange: render
    }));

    const timer = createElement('div', 'yoga-timer');
    const clock = createElement('div', 'yoga-timer-clock', formatClock(remaining));
    clock.id = 'yoga-timer-clock';
    clock.setAttribute('aria-live', 'polite');
    timer.append(clock);

    const durationRow = createElement('div', 'yoga-duration-row');
    durationRow.append(
      createYogaButton('−', 'duration-minus', 'btn-outline-full'),
      createElement('strong', '', `${duration} s`),
      createYogaButton('+', 'duration-plus', 'btn-outline-full')
    );
    const bilateralLabel = document.createElement('label');
    bilateralLabel.className = 'yoga-bilateral';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = bilateral;
    checkbox.dataset.yogaAction = 'toggle-bilateral';
    bilateralLabel.append(checkbox, document.createTextNode(' Postura bilateral'));
    if (bilateral) timer.append(createElement('span', 'badge-blue', `Lado actual: ${side}`));
    timer.append(durationRow, bilateralLabel);

    const controls = createElement('div', 'btn-row-2 mt-1');
    controls.append(
      createYogaButton(running ? 'Pausar' : 'Iniciar', 'toggle-timer', 'btn-primary-full'),
      createYogaButton('Reiniciar', 'reset-timer', 'btn-outline-full')
    );
    const voiceControls = createElement('div', 'btn-row-2 mt-1');
    const voiceToggle = createYogaButton('', 'toggle-voice', 'btn-ghost-sm');
    syncVoiceToggleButton(voiceToggle, voiceCoach.enabled);
    voiceControls.append(
      voiceToggle,
      createYogaButton('🔔 Probar sonido', 'test-voice', 'btn-ghost-sm')
    );
    timer.append(controls, voiceControls);
    article.append(timer);
    detail.append(article);
  }

  function render() {
    renderCategories();
    renderGrid();
    renderDetail();
  }

  function handleClick(event) {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-yoga-action]');
    if (!(button instanceof HTMLElement)) return;
    const action = button.dataset.yogaAction;
    if (action === 'select-category') {
      category = button.dataset.yogaCategory;
      render();
    }
    if (action === 'open-posture') {
      selectedId = button.dataset.yogaId;
      resetTimer();
      render();
    }
    if (action === 'duration-minus') {
      duration = Math.max(10, duration - 10);
      resetTimer();
    }
    if (action === 'duration-plus') {
      duration = Math.min(300, duration + 10);
      resetTimer();
    }
    if (action === 'toggle-timer') startTimer();
    if (action === 'reset-timer') resetTimer();
    if (action === 'toggle-voice') {
      voiceCoach.toggleEnabled();
      syncVoiceToggleButton(button, voiceCoach.enabled);
    }
    if (action === 'test-voice') voiceCoach.testSound();
  }

  function handleChange(event) {
    if (!(event.target instanceof HTMLInputElement) || event.target.dataset.yogaAction !== 'toggle-bilateral') return;
    bilateral = event.target.checked;
    side = 'Derecha';
    resetTimer();
  }

  root.addEventListener('click', handleClick);
  root.addEventListener('change', handleChange);
  searchInput.addEventListener('input', () => { renderGrid(); });

  document.getElementById('yoga-back-home')?.addEventListener('click', () => {
    stopTimer();
    showScreen('inicio');
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && running) {
      stopTimer();
      renderDetail();
    }
  });
  const menteView = document.getElementById('view-mente');
  if (typeof MutationObserver === 'function' && menteView) {
    const observer = new MutationObserver(() => {
      if ((root.hidden || !menteView.classList.contains('active')) && running) {
        stopTimer();
        renderDetail();
      }
    });
    observer.observe(root, { attributes: true, attributeFilter: ['hidden'] });
    observer.observe(menteView, { attributes: true, attributeFilter: ['class'] });
  }

  return {
    render,
    selectPosture(id) {
      if (postures.some((posture) => posture.id === id)) selectedId = id;
      resetTimer();
      render();
      selectMentePanel('yoga');
    }
  };
}
