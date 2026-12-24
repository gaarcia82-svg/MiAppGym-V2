/**
 * Módulo de Respiración V2: catálogo guiado, patrones personalizados, reproductor inmersivo y progreso local.
 */
import {
  BREATHING_CYCLE_OPTIONS,
  BREATHING_DEFAULT_EXERCISES,
  BREATHING_DEFAULT_SETTINGS,
  BREATHING_DURATION_OPTIONS_MIN,
  BREATHING_STORAGE_KEYS,
  BREATHING_TABS,
  findExerciseById,
  formatClock,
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

export function createBreathingFeature({ saveSession, runAction }) {
  const root = document.getElementById('view-mente');
  const panel = document.getElementById('mente-breathing-panel');

  ensureBreathingStyles();
  const shell = createBreathingLayout(panel);

  const state = {
    tab: BREATHING_TABS.defaults,
    settings: normalizeSettings(loadFromStorage(BREATHING_STORAGE_KEYS.settings, BREATHING_DEFAULT_SETTINGS)),
    customPatterns: loadFromStorage(BREATHING_STORAGE_KEYS.customPatterns, []),
    progress: normalizeProgressList(loadFromStorage(BREATHING_STORAGE_KEYS.progress, []))
  };

  const defaultsPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.defaults}"]`);
  const customPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.custom}"]`);
  const progressPanel = shell.querySelector(`[data-breathing-panel="${BREATHING_TABS.progress}"]`);
  const ambientLabel = shell.querySelector('[data-breathing-ambient-label]');
  const globalVolume = shell.querySelector('[data-breathing-global-volume]');

  const progressView = createBreathingProgress({
    runAction,
    getSessions() {
      return state.progress;
    }
  });

  function persistProgress() {
    saveToStorage(BREATHING_STORAGE_KEYS.progress, state.progress);
  }

  function persistSettings() {
    saveToStorage(BREATHING_STORAGE_KEYS.settings, state.settings);
  }

  function persistCustomPatterns() {
    saveToStorage(BREATHING_STORAGE_KEYS.customPatterns, state.customPatterns);
  }

  function addProgress(record) {
    state.progress = [normalizeSessionRecord(record), ...state.progress].slice(0, 500);
    persistProgress();
  }

  const player = createBreathingPlayer({
    root,
    runAction,
    getSettings: () => state.settings,
    onSessionCompleted(record) {
      addProgress(record);
      if (record.type === 'default') {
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
            // Si la sesión legacy no se puede guardar, se conserva el historial local.
          }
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
      persistCustomPatterns();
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
      if (key === 'ambientVolume') state.settings.ambientVolume = Number(value);
      else state.settings[key] = value;
      persistSettings();
      renderTopBar();
    },
    onClearProgress() {
      state.progress = [];
      persistProgress();
      render();
    },
    onRestoreDefaults() {
      state.settings = { ...BREATHING_DEFAULT_SETTINGS };
      state.customPatterns = [];
      state.progress = [];
      persistSettings();
      persistCustomPatterns();
      persistProgress();
      render();
    }
  });

  function timingFromExercise(exercise) {
    const map = { inhale: 0, holdIn: 0, exhale: 0, holdOut: 0 };
    (exercise.phases || []).forEach((phase) => {
      if (phase.id.includes('inhale')) map.inhale += phase.seconds;
      else if (phase.id.includes('holdIn') || phase.id.includes('prep') || phase.id.includes('switch')) map.holdIn += phase.seconds;
      else if (phase.id.includes('exhale')) map.exhale += phase.seconds;
      else map.holdOut += phase.seconds;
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
        ambientEnabled: true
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
      ambientEnabled: exercise.custom ? exercise.ambientEnabled : true
    };
  }

  function renderDefaults() {
    defaultsPanel.replaceChildren();
    BREATHING_DEFAULT_EXERCISES.forEach((exercise) => {
      const card = document.createElement('article');
      card.className = 'breath-card';
      card.dataset.exerciseId = exercise.id;
      card.style.background = `linear-gradient(135deg, ${exercise.color.soft}, #ffffff)`;
      const valueOptions = exercise.apneaTest
        ? '<option value="1">Libre</option>'
        : BREATHING_DURATION_OPTIONS_MIN.map((value) => `<option value="${value}">${value} min</option>`).join('');

      card.innerHTML = `
        <div class="breath-card-head">
          <div class="breath-symbol" style="background:${exercise.color.soft}; color:${exercise.color.strong}">${exercise.symbol}</div>
          <div>
            <h4>${exercise.shortName}</h4>
            <p class="muted">${summarizeTechnique(exercise)}</p>
            <p>${exercise.description}</p>
          </div>
          <button type="button" class="btn-ghost-sm" data-breathing-info="${exercise.id}">i</button>
        </div>
        <div class="breath-card-actions">
          <button type="button" class="btn-primary-full" data-breathing-start="${exercise.id}">${exercise.apneaTest ? 'Iniciar prueba' : 'Iniciar'}</button>
          ${exercise.apneaTest ? '' : `
          <select data-target-mode>
            <option value="minutes">Por minutos</option>
            <option value="cycles">Por ciclos</option>
          </select>
          <select data-target-value>${valueOptions}</select>`}
        </div>`;

      const modeSelect = card.querySelector('[data-target-mode]');
      const valueSelect = card.querySelector('[data-target-value]');
      if (modeSelect && valueSelect) {
        modeSelect.addEventListener('change', () => {
          const isCycles = modeSelect.value === 'cycles';
          valueSelect.replaceChildren(...(isCycles ? BREATHING_CYCLE_OPTIONS : BREATHING_DURATION_OPTIONS_MIN)
            .map((value) => new Option(isCycles ? `${value} ciclos` : `${value} min`, String(value))));
        });
      }
      defaultsPanel.append(card);
    });
  }

  function renderCustom() {
    customPanel.replaceChildren();
    const addCard = document.createElement('button');
    addCard.type = 'button';
    addCard.className = 'breath-custom-add';
    addCard.dataset.breathingAction = 'open-custom-creator';
    addCard.textContent = '+ Toca aquí para crear un patrón de respiración personalizado';
    customPanel.append(addCard);

    if (!state.customPatterns.length) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'Aún no has creado patrones personalizados.';
      customPanel.append(empty);
      return;
    }

    state.customPatterns.forEach((exercise) => {
      const card = document.createElement('article');
      card.className = 'breath-card';
      card.dataset.exerciseId = exercise.id;
      card.style.background = `linear-gradient(135deg, ${exercise.color.soft}, #ffffff)`;
      const targetMode = exercise.target?.mode || 'cycles';
      const targetValue = exercise.target?.value || 10;
      card.innerHTML = `
        <div class="breath-card-head">
          <div class="breath-symbol" style="background:${exercise.color.soft}; color:${exercise.color.strong}">${exercise.symbol}</div>
          <div>
            <h4>${exercise.shortName}</h4>
            <p class="muted">${summarizeTechnique(exercise)}</p>
            <p>${exercise.description}</p>
          </div>
          <button type="button" class="btn-ghost-sm" data-breathing-delete-custom="${exercise.id}">???</button>
        </div>
        <div class="breath-card-actions">
          <button type="button" class="btn-primary-full" data-breathing-start="${exercise.id}">Iniciar</button>
          <select data-target-mode>
            <option value="minutes" ${targetMode === 'minutes' ? 'selected' : ''}>Por minutos</option>
            <option value="cycles" ${targetMode === 'cycles' ? 'selected' : ''}>Por ciclos</option>
          </select>
          <input type="number" min="1" max="120" value="${targetValue}" data-target-value>
        </div>`;
      customPanel.append(card);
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

  function render() {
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
        if (exercise) window.alert(`${exercise.shortName}\n\n${exercise.description}`);
      });
      return;
    }

    const removeCustom = event.target.closest('[data-breathing-delete-custom]');
    if (removeCustom) {
      runAction(() => {
        state.customPatterns = state.customPatterns.filter((item) => item.id !== removeCustom.dataset.breathingDeleteCustom);
        persistCustomPatterns();
        render();
      });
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
        state.settings.ambientVolume = Math.min(1, Math.max(0, Number(target.value) / 100));
        persistSettings();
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
    }
  };
}

