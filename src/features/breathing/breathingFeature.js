/**
 * Módulo de Respiración V2: catálogo guiado, patrones personalizados, reproductor inmersivo y progreso sincronizado.
 */
import {
  BREATHING_CYCLE_OPTIONS,
  BREATHING_DEFAULT_EXERCISES,
  BREATHING_DEFAULT_SETTINGS,
  BREATHING_DURATION_OPTIONS_MIN,
  BREATHING_STORAGE_KEYS,
  BREATHING_TABS,
  findExerciseById,
  loadFromStorage,
  normalizeProgressList,
  normalizeSessionRecord,
  normalizeSettings,
  saveToStorage,
  summarizeTechnique
} from './BreathingData.js';
import { createBreathingLayout, ensureBreathingStyles } from './BreathingModule.js';
import { createBreathingPlayer } from './BreathingPlayer.js';
import { createCustomBreathingCreator } from './CustomBreathingCreator.js';
import { createBreathingProgress } from './BreathingProgress.js';
import { createBreathingSettings } from './BreathingSettings.js';
import { loadDatabase, saveDatabase } from '../../services/localDatabase.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

export function createBreathingFeature({ saveSession, runAction }) {
  const root = document.getElementById('view-mente');
  const panel = document.getElementById('mente-breathing-panel');

  ensureBreathingStyles();
  const shell = createBreathingLayout(panel);

  function loadInitialState() {
    let dbSection = null;
    try {
      const db = loadDatabase();
      if (db?.breathingV2 && typeof db.breathingV2 === 'object') {
        dbSection = db.breathingV2;
      }
    } catch {
      dbSection = null;
    }

    const rawSettings = dbSection?.settings ?? loadFromStorage(BREATHING_STORAGE_KEYS.settings, BREATHING_DEFAULT_SETTINGS);
    const rawCustom = Array.isArray(dbSection?.customPatterns)
      ? dbSection.customPatterns
      : loadFromStorage(BREATHING_STORAGE_KEYS.customPatterns, []);
    const rawProgress = Array.isArray(dbSection?.progress)
      ? dbSection.progress
      : loadFromStorage(BREATHING_STORAGE_KEYS.progress, []);

    return {
      tab: BREATHING_TABS.defaults,
      settings: normalizeSettings(rawSettings),
      customPatterns: Array.isArray(rawCustom) ? rawCustom : [],
      progress: normalizeProgressList(rawProgress)
    };
  }

  const state = loadInitialState();

  const defaultsPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.defaults}"]`);
  const customPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.custom}"]`);
  const progressPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.progress}"]`);
  const ambientLabel = shell.querySelector('[data-breathing-ambient-label]');
  const globalVolume = shell.querySelector('[data-breathing-global-volume]');

  const infoDialog = document.createElement('dialog');
  infoDialog.className = 'editor-dialog breath-info-modal';
  const infoTitle = createElement('h3', '', '');
  const infoBody = createElement('p', '', '');
  const infoPattern = createElement('p', 'muted', '');
  const infoClose = createElement('button', 'btn-primary-full mt-1', 'Entendido');
  infoClose.type = 'button';
  infoClose.addEventListener('click', () => infoDialog.close());
  infoDialog.append(infoTitle, infoPattern, infoBody, infoClose);
  root.append(infoDialog);

  const progressView = createBreathingProgress({
    runAction,
    getSessions() {
      return state.progress;
    }
  });

  function persistAll({ syncDb = true } = {}) {
    saveToStorage(BREATHING_STORAGE_KEYS.settings, state.settings);
    saveToStorage(BREATHING_STORAGE_KEYS.customPatterns, state.customPatterns);
    saveToStorage(BREATHING_STORAGE_KEYS.progress, state.progress);
    if (!syncDb) return;
    try {
      const current = loadDatabase() ?? {};
      saveDatabase({
        ...current,
        breathingV2: {
          settings: state.settings,
          customPatterns: state.customPatterns,
          progress: state.progress
        }
      });
    } catch {
      // Mantiene persistencia local en claves de respaldo si falla la base principal.
    }
  }

  function addProgress(record) {
    state.progress = [normalizeSessionRecord(record), ...state.progress].slice(0, 500);
    persistAll();
  }

  function timingFromExercise(exercise) {
    const map = { inhale: 0, holdIn: 0, exhale: 0, holdOut: 0 };
    (exercise.phases || []).forEach((phase) => {
      const id = String(phase.id || '').toLowerCase();
      if (id.includes('holdout') || id.includes('hold-out')) map.holdOut += phase.seconds;
      else if (id.includes('inhale')) map.inhale += phase.seconds;
      else if (id.includes('exhale')) map.exhale += phase.seconds;
      else map.holdIn += phase.seconds;
    });
    map.inhale = Math.max(1, map.inhale || 1);
    map.exhale = Math.max(1, map.exhale || 1);
    return map;
  }

  function legacyCategoryForExercise(id) {
    if (['box-breathing', 'nadi-shodhana'].includes(id)) return 'foco';
    if (['wolf-breathing'].includes(id)) return 'energia';
    return 'calma';
  }

  function updateSetting(key, value, { syncDb = true } = {}) {
    if (key === 'ambientVolume') {
      state.settings.ambientVolume = Math.min(1, Math.max(0, Number(value)));
      player.setAmbientVolume(state.settings.ambientVolume);
    } else if (key === 'ambientPreset') {
      state.settings.ambientPreset = value;
      player.setAmbientPreset(value);
    } else {
      state.settings[key] = value;
    }
    persistAll({ syncDb });
    renderTopBar();
  }

  const player = createBreathingPlayer({
    root,
    runAction,
    getSettings: () => state.settings,
    onUpdateSettings(key, value, options) {
      updateSetting(key, value, options);
    },
    onSessionCompleted(record) {
      addProgress(record);
      const exercise = findExerciseById(record.techniqueId, state.customPatterns);
      if (exercise?.legacyTechniqueId) {
        try {
          saveSession({
            category: legacyCategoryForExercise(exercise.id),
            techniqueId: exercise.legacyTechniqueId,
            timing: timingFromExercise(exercise),
            elapsedSeconds: record.durationSeconds
          });
        } catch {
          // El progreso propio ya quedó guardado.
        }
      }
      render();
    }
  });

  const customCreator = createCustomBreathingCreator({
    root,
    runAction,
    onSave(pattern) {
      state.customPatterns = [pattern, ...state.customPatterns].slice(0, 120);
      persistAll();
      render();
    }
  });

  const settings = createBreathingSettings({
    root,
    runAction,
    getSettings() {
      return state.settings;
    },
    onChange(key, value) {
      updateSetting(key, value);
    },
    onTestSound() {
      player.testSound();
    },
    onClearProgress() {
      state.progress = [];
      persistAll();
      render();
    },
    onRestoreDefaults() {
      state.settings = { ...BREATHING_DEFAULT_SETTINGS };
      state.customPatterns = [];
      state.progress = [];
      persistAll();
      render();
    }
  });

  function renderTopBar() {
    const label = {
      'forest-rain': 'Lluvia en el bosque',
      'rain-woods': 'Bosque lluvioso',
      none: 'Ninguno'
    }[state.settings.ambientPreset] || 'Lluvia en el bosque';
    ambientLabel.textContent = label;
    globalVolume.value = String(Math.round(state.settings.ambientVolume * 100));
  }

  function buildStartConfig(exercise, card) {
    if (exercise.apneaTest) {
      return {
        id: exercise.id,
        name: exercise.shortName,
        type: exercise.custom ? 'custom' : 'default',
        softColor: exercise.color.soft,
        strongColor: exercise.color.strong,
        isApneaTest: true,
        phases: [],
        targetMode: 'none',
        targetValue: 0,
        ambientEnabled: state.settings.ambientEnabledByDefault
      };
    }
    const mode = card.querySelector('[data-target-mode]')?.value || exercise.target?.mode || 'minutes';
    const value = Number(card.querySelector('[data-target-value]')?.value || exercise.target?.value || 5);
    return {
      id: exercise.id,
      name: exercise.shortName,
      type: exercise.custom ? 'custom' : 'default',
      softColor: exercise.color.soft,
      strongColor: exercise.color.strong,
      isApneaTest: false,
      phases: exercise.phases,
      targetMode: mode,
      targetValue: Math.max(1, value),
      ambientEnabled: exercise.custom ? exercise.ambientEnabled : state.settings.ambientEnabledByDefault
    };
  }

  function createExerciseCard(exercise, { custom = false } = {}) {
    const card = createElement('article', 'breath-card');
    card.dataset.exerciseId = exercise.id;
    card.style.borderLeft = `5px solid ${exercise.color?.strong || '#2563eb'}`;

    const head = createElement('div', 'breath-card-head');
    const symbolBox = createElement('div', 'breath-symbol', exercise.symbol || '🌿');
    symbolBox.style.background = exercise.color?.soft || '#dbeafe';
    symbolBox.style.color = exercise.color?.strong || '#1d4ed8';

    const info = createElement('div', 'breath-card-info');
    info.append(
      createElement('h4', '', exercise.shortName || exercise.name),
      createElement('p', 'muted', summarizeTechnique(exercise)),
      createElement('p', '', exercise.description || '')
    );

    const sideBtn = createElement('button', 'btn-ghost-sm', custom ? '🗑️' : 'ⓘ');
    sideBtn.type = 'button';
    if (custom) {
      sideBtn.dataset.breathingDeleteCustom = exercise.id;
      sideBtn.setAttribute('aria-label', `Eliminar ${exercise.shortName}`);
    } else {
      sideBtn.dataset.breathingInfo = exercise.id;
      sideBtn.setAttribute('aria-label', `Información sobre ${exercise.shortName}`);
    }

    head.append(symbolBox, info, sideBtn);

    const actions = createElement('div', 'breath-card-actions');
    const startBtn = createElement('button', 'btn-primary-full', exercise.apneaTest ? '▶ Iniciar prueba' : '▶ Iniciar');
    startBtn.type = 'button';
    startBtn.dataset.breathingStart = exercise.id;
    actions.append(startBtn);

    if (!exercise.apneaTest) {
      const modeSelect = document.createElement('select');
      modeSelect.dataset.targetMode = 'true';
      modeSelect.setAttribute('aria-label', `Modo de duración para ${exercise.shortName}`);
      const initialMode = custom ? (exercise.target?.mode || 'cycles') : 'minutes';
      modeSelect.append(new Option('Por minutos', 'minutes'), new Option('Por ciclos', 'cycles'));
      modeSelect.value = initialMode;

      if (custom) {
        const valueInput = document.createElement('input');
        valueInput.type = 'number';
        valueInput.min = '1';
        valueInput.max = '120';
        valueInput.value = String(exercise.target?.value || 10);
        valueInput.dataset.targetValue = 'true';
        valueInput.setAttribute('aria-label', `Objetivo para ${exercise.shortName}`);
        actions.append(modeSelect, valueInput);
      } else {
        const valueSelect = document.createElement('select');
        valueSelect.dataset.targetValue = 'true';
        valueSelect.setAttribute('aria-label', `Objetivo para ${exercise.shortName}`);
        const populateOptions = (isCycles) => {
          const opts = isCycles ? BREATHING_CYCLE_OPTIONS : BREATHING_DURATION_OPTIONS_MIN;
          valueSelect.replaceChildren(...opts.map((v) => new Option(isCycles ? `${v} ciclos` : `${v} min`, String(v))));
        };
        populateOptions(false);
        modeSelect.addEventListener('change', () => populateOptions(modeSelect.value === 'cycles'));
        actions.append(modeSelect, valueSelect);
      }
    }

    card.append(head, actions);
    return card;
  }

  function renderDefaults() {
    defaultsPanel.replaceChildren();
    BREATHING_DEFAULT_EXERCISES.forEach((exercise) => {
      defaultsPanel.append(createExerciseCard(exercise, { custom: false }));
    });
  }

  function renderCustom() {
    customPanel.replaceChildren();
    const addCard = createElement('button', 'breath-custom-add', '＋ Toca aquí para crear un patrón de respiración personalizado');
    addCard.type = 'button';
    addCard.dataset.breathingAction = 'open-custom-creator';
    customPanel.append(addCard);

    if (!state.customPatterns.length) {
      customPanel.append(createElement('p', 'muted', 'Aún no has creado patrones personalizados.'));
      return;
    }

    state.customPatterns.forEach((exercise) => {
      customPanel.append(createExerciseCard(exercise, { custom: true }));
    });
  }

  function renderProgress() {
    progressView.render(progressPanel);
  }

  function switchTab(tab) {
    state.tab = tab;
    shell.querySelectorAll('[data-breathing-panel]').forEach((node) => {
      node.hidden = node.dataset.breathingPanel !== tab;
    });
    shell.querySelectorAll('[data-breathing-tab]').forEach((button) => {
      const selected = button.dataset.breathingTab === tab;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }

  function syncFromDatabase() {
    try {
      const db = loadDatabase();
      if (db?.breathingV2 && typeof db.breathingV2 === 'object') {
        if (db.breathingV2.settings) state.settings = normalizeSettings(db.breathingV2.settings);
        if (Array.isArray(db.breathingV2.customPatterns)) state.customPatterns = db.breathingV2.customPatterns;
        if (Array.isArray(db.breathingV2.progress)) state.progress = normalizeProgressList(db.breathingV2.progress);
      }
    } catch {
      // Mantiene estado en memoria si la base local no está disponible.
    }
  }

  function render() {
    syncFromDatabase();
    renderTopBar();
    renderDefaults();
    renderCustom();
    renderProgress();
    switchTab(state.tab);
  }

  shell.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const tab = event.target.closest('[data-breathing-tab]');
    if (tab) {
      runAction(() => switchTab(tab.dataset.breathingTab));
      return;
    }

    const button = event.target.closest('[data-breathing-action]');
    if (button?.dataset.breathingAction === 'open-custom-creator') {
      runAction(() => customCreator.open());
      return;
    }
    if (button?.dataset.breathingAction === 'open-settings') {
      runAction(() => settings.open());
      return;
    }

    const info = event.target.closest('[data-breathing-info]');
    if (info) {
      runAction(() => {
        const exercise = findExerciseById(info.dataset.breathingInfo, state.customPatterns);
        if (exercise) {
          infoTitle.textContent = exercise.name || exercise.shortName;
          infoPattern.textContent = summarizeTechnique(exercise);
          infoBody.textContent = exercise.description || '';
          infoDialog.showModal();
        }
      });
      return;
    }

    const removeCustom = event.target.closest('[data-breathing-delete-custom]');
    if (removeCustom) {
      const targetId = removeCustom.dataset.breathingDeleteCustom;
      const exercise = findExerciseById(targetId, state.customPatterns);
      confirmAction(`¿Eliminar el patrón "${exercise?.shortName || 'personalizado'}"?`, () => {
        state.customPatterns = state.customPatterns.filter((item) => item.id !== targetId);
        persistAll();
        render();
      }, runAction);
      return;
    }

    const start = event.target.closest('[data-breathing-start]');
    if (start) {
      runAction(() => {
        const exercise = findExerciseById(start.dataset.breathingStart, state.customPatterns);
        if (!exercise) throw new Error('No se encontró el ejercicio de respiración.');
        const card = start.closest('.breath-card');
        player.start(buildStartConfig(exercise, card));
      });
    }
  });

  shell.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('[data-breathing-global-volume]')) {
      runAction(() => {
        const nextVolume = Math.min(1, Math.max(0, Number(target.value) / 100));
        state.settings.ambientVolume = nextVolume;
        player.setAmbientVolume(nextVolume);
        persistAll({ syncDb: false });
      });
    }
  });

  shell.addEventListener('change', (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.matches('[data-breathing-global-volume]')) {
      runAction(() => {
        persistAll({ syncDb: true });
      });
    }
  });

  render();

  return {
    render,
    onHide() {
      player.stop();
    },
    destroy() {
      player.destroy();
      customCreator.destroy();
      settings.destroy();
      infoDialog.remove();
    }
  };
}
