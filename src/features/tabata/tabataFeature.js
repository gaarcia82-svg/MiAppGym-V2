/**
 * Módulo principal de Temporizador Tábata / HIIT.
 * Encapsula configuración interactiva, vista previa cronológica, catálogo de rutinas,
 * reproductor inmersivo, audio de fondo y persistencia local + sincronizada.
 */
import {
  TABATA_DEFAULT_CONFIG,
  TABATA_DEFAULT_SETTINGS,
  TABATA_STORAGE_KEYS,
  cloneTabataConfig,
  createSavedRoutine,
  createTabataGeneralSession,
  formatTabataStepDuration,
  loadTabataStorage,
  normalizeHistoryRecord,
  normalizeTabataConfig,
  normalizeTabataSettings,
  saveTabataStorage,
  summarizeTabataConfig
} from './TabataData.js';
import { createTabataLayout, ensureTabataStyles } from './TabataModule.js';
import { createIntervalTimelineModal } from './IntervalTimelineModal.js';
import {
  createTabataHistoryDialog,
  createTabataRoutineListDialog,
  createTabataSettingsDialog
} from './TabataRoutineList.js';
import { createTabataBeatEngine, createTabataPlayer } from './TabataPlayer.js';
import { createAudioAmbientService } from '../../services/audioAmbientService.js';
import { loadDatabase, saveDatabase } from '../../services/localDatabase.js';
import { showToast } from '../../ui/toast.js';

export function createTabataFeature({ runAction }) {
  const root = document.getElementById('view-tabata');
  if (!root) {
    return { render() {}, onHide() {}, destroy() {} };
  }

  ensureTabataStyles();
  const layout = createTabataLayout(root);

  const previewRain = createAudioAmbientService();
  const previewBeat = createTabataBeatEngine();
  let previewPlaying = false;

  function loadInitialState() {
    let dbSection = null;
    try {
      const db = loadDatabase();
      if (db?.tabataData && typeof db.tabataData === 'object') {
        dbSection = db.tabataData;
      }
    } catch {
      dbSection = null;
    }

    const rawCurrent = dbSection?.current ?? loadTabataStorage(TABATA_STORAGE_KEYS.current, TABATA_DEFAULT_CONFIG);
    const rawRoutines = Array.isArray(dbSection?.routines)
      ? dbSection.routines
      : loadTabataStorage(TABATA_STORAGE_KEYS.routines, []);
    const rawSettings = dbSection?.settings ?? loadTabataStorage(TABATA_STORAGE_KEYS.settings, TABATA_DEFAULT_SETTINGS);
    const rawHistory = Array.isArray(dbSection?.history)
      ? dbSection.history
      : loadTabataStorage(TABATA_STORAGE_KEYS.history, []);

    return {
      current: normalizeTabataConfig(rawCurrent),
      routines: Array.isArray(rawRoutines) ? rawRoutines.map((r) => ({ ...normalizeTabataConfig(r), savedAt: r.savedAt || Date.now() })) : [],
      settings: normalizeTabataSettings(rawSettings),
      history: Array.isArray(rawHistory) ? rawHistory.map((h) => normalizeHistoryRecord(h)) : []
    };
  }

  const state = loadInitialState();

  function stopPreviewAudio() {
    previewRain.stop({ fadeOutMs: 120 });
    previewBeat.stop();
    previewPlaying = false;
    layout.previewBtn.textContent = '▶';
  }

  function startPreviewAudio() {
    stopPreviewAudio();
    const sound = state.settings.backgroundSound;
    if (sound === 'none') {
      showToast('Elige Metrónomo, Lluvia o Ritmo deportivo para probar el sonido');
      return;
    }
    if (sound === 'rain') {
      previewRain.unlock();
      void previewRain.start({ preset: 'forest-rain', initialVolume: state.settings.backgroundVolume });
    } else {
      previewBeat.start({
        nextMode: sound,
        nextVolume: state.settings.backgroundVolume,
        nextIntensity: 'work'
      });
    }
    previewPlaying = true;
    layout.previewBtn.textContent = '⏸';
  }

  function persistState({ syncDb = true, appendSession = null } = {}) {
    saveTabataStorage(TABATA_STORAGE_KEYS.current, state.current);
    saveTabataStorage(TABATA_STORAGE_KEYS.routines, state.routines);
    saveTabataStorage(TABATA_STORAGE_KEYS.settings, state.settings);
    saveTabataStorage(TABATA_STORAGE_KEYS.history, state.history);
    if (!syncDb) return;
    try {
      const db = loadDatabase() ?? {};
      const nextDb = {
        ...db,
        tabataData: {
          current: state.current,
          routines: state.routines,
          settings: state.settings,
          history: state.history
        }
      };
      if (appendSession) {
        const existingSessions = Array.isArray(db.sesiones) ? db.sesiones : [];
        nextDb.sesiones = [appendSession, ...existingSessions];
      }
      saveDatabase(nextDb);
    } catch {
      // Mantiene persistencia local dedicada aunque la base principal no esté disponible.
    }
  }

  function updateSetting(key, value, { syncDb = true } = {}) {
    state.settings = normalizeTabataSettings({ ...state.settings, [key]: value });
    if (key === 'backgroundVolume') {
      previewRain.setVolume(state.settings.backgroundVolume);
      previewBeat.setVolume(state.settings.backgroundVolume);
    }
    if (key === 'backgroundSound') {
      if (state.settings.backgroundSound === 'none') {
        stopPreviewAudio();
      } else if (previewPlaying) {
        startPreviewAudio();
      }
    }
    persistState({ syncDb });
    renderAudioControls();
  }

  const player = createTabataPlayer({
    root,
    runAction,
    getSettings: () => state.settings,
    onUpdateSetting(key, value, options) {
      updateSetting(key, value, options);
    },
    onCompleted(record) {
      const normalized = normalizeHistoryRecord(record);
      state.history = [normalized, ...state.history].slice(0, 200);
      const generalSession = normalized.completed ? createTabataGeneralSession(normalized) : null;
      persistState({ syncDb: true, appendSession: generalSession });
      showToast(normalized.completed ? '✓ Entrenamiento Tábata registrado' : '⏱️ Sesión parcial guardada en el historial');
    }
  });

  const timelineModal = createIntervalTimelineModal({
    root,
    onStart() {
      stopPreviewAudio();
      player.start(cloneTabataConfig(state.current));
    }
  });

  const routineListDialog = createTabataRoutineListDialog({
    root,
    runAction,
    getSavedRoutines: () => state.routines,
    onSelectRoutine(routine) {
      // Clona la plantilla para que futuras ediciones nunca alteren la rutina guardada.
      state.current = cloneTabataConfig(routine);
      persistState({ syncDb: true });
      renderConfig();
      showToast(`✓ Rutina "${state.current.name}" cargada`);
    },
    onStartRoutine(routine) {
      stopPreviewAudio();
      state.current = cloneTabataConfig(routine);
      persistState({ syncDb: true });
      renderConfig();
      player.start(cloneTabataConfig(routine));
    },
    onDeleteRoutine(id) {
      state.routines = state.routines.filter((item) => item.id !== id);
      persistState({ syncDb: true });
      showToast('🗑️ Rutina eliminada');
    }
  });

  const historyDialog = createTabataHistoryDialog({
    root,
    runAction,
    getHistory: () => state.history,
    onClearHistory() {
      state.history = [];
      persistState({ syncDb: true });
      showToast('✓ Historial de Tábata borrado');
    }
  });

  const settingsDialog = createTabataSettingsDialog({
    root,
    runAction,
    getSettings: () => state.settings,
    onChangeSetting(key, value) {
      updateSetting(key, value, { syncDb: true });
    },
    onTestSound() {
      return player.testSound();
    }
  });

  function renderAudioControls() {
    layout.voiceCheckbox.checked = Boolean(state.settings.voiceEnabled);
    layout.soundSelect.value = state.settings.backgroundSound;
    layout.volumeSlider.value = String(Math.round(state.settings.backgroundVolume * 100));
  }

  function renderConfig() {
    const summary = summarizeTabataConfig(state.current);
    layout.summaryStrip.textContent = summary.summaryLine;
    if (document.activeElement !== layout.nameInput) {
      layout.nameInput.value = state.current.name;
    }
    if (document.activeElement !== layout.exerciseInput) {
      layout.exerciseInput.value = state.current.exerciseNote;
    }
    layout.valueEls.prepareSeconds.textContent = formatTabataStepDuration(state.current.prepareSeconds);
    layout.valueEls.workSeconds.textContent = formatTabataStepDuration(state.current.workSeconds);
    layout.valueEls.restSeconds.textContent = formatTabataStepDuration(state.current.restSeconds);
    layout.valueEls.cycles.textContent = String(state.current.cycles);
    layout.valueEls.sets.textContent = String(state.current.sets);
    layout.valueEls.restBetweenSetsSeconds.textContent = formatTabataStepDuration(state.current.restBetweenSetsSeconds);
    layout.valueEls.cooldownSeconds.textContent = formatTabataStepDuration(state.current.cooldownSeconds);
    renderAudioControls();
  }

  function syncFromDatabase() {
    try {
      const db = loadDatabase();
      if (db?.tabataData && typeof db.tabataData === 'object') {
        if (db.tabataData.current) state.current = normalizeTabataConfig(db.tabataData.current);
        if (Array.isArray(db.tabataData.routines)) state.routines = db.tabataData.routines;
        if (db.tabataData.settings) state.settings = normalizeTabataSettings(db.tabataData.settings);
        if (Array.isArray(db.tabataData.history)) {
          state.history = db.tabataData.history.map((item) => normalizeHistoryRecord(item));
        }
      }
    } catch {
      // Mantiene estado en memoria si falla lectura local.
    }
  }

  function render() {
    if (!player.isRunning()) {
      syncFromDatabase();
      renderConfig();
    }
  }

  layout.shell.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;

    const stepBtn = event.target.closest('[data-tabata-step-key]');
    if (stepBtn) {
      runAction(() => {
        const key = stepBtn.dataset.tabataStepKey;
        const delta = Number(stepBtn.dataset.tabataDelta) || 0;
        const nextValue = (Number(state.current[key]) || 0) + delta;
        state.current = normalizeTabataConfig({ ...state.current, [key]: nextValue });
        persistState({ syncDb: true });
        renderConfig();
      });
      return;
    }

    const action = event.target.closest('[data-tabata-action]')?.dataset.tabataAction;
    if (!action) return;

    runAction(() => {
      if (action === 'open-timeline') timelineModal.open(state.current);
      if (action === 'open-history') historyDialog.open();
      if (action === 'open-settings') settingsDialog.open();
      if (action === 'open-routines') routineListDialog.open();
      if (action === 'focus-name') {
        layout.nameInput.focus();
        layout.nameInput.select();
      }
      if (action === 'toggle-sound-preview') {
        if (previewPlaying) stopPreviewAudio();
        else startPreviewAudio();
      }
      if (action === 'save-routine') {
        const saved = createSavedRoutine(state.current);
        state.routines = [saved, ...state.routines].slice(0, 80);
        persistState({ syncDb: true });
        showToast(`✓ Rutina "${saved.name}" guardada`);
      }
      if (action === 'start-workout') {
        stopPreviewAudio();
        player.start(cloneTabataConfig(state.current));
      }
    });
  });

  layout.shell.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    if (target.dataset.tabataField) {
      const field = target.dataset.tabataField;
      state.current = { ...state.current, [field]: target.value };
      if (field === 'name' && !target.value.trim()) return;
      persistState({ syncDb: false });
      return;
    }
    if (target.dataset.tabataAudio === 'backgroundVolume') {
      const nextVol = Math.min(1, Math.max(0, Number(target.value) / 100));
      updateSetting('backgroundVolume', nextVol, { syncDb: false });
    }
  });

  layout.shell.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
    runAction(() => {
      if (target.dataset.tabataField) {
        state.current = normalizeTabataConfig({ ...state.current, [target.dataset.tabataField]: target.value });
        persistState({ syncDb: true });
        renderConfig();
        return;
      }
      if (target.dataset.tabataAudio === 'voiceEnabled' && target instanceof HTMLInputElement) {
        updateSetting('voiceEnabled', target.checked, { syncDb: true });
      } else if (target.dataset.tabataAudio === 'backgroundSound') {
        updateSetting('backgroundSound', target.value, { syncDb: true });
      } else if (target.dataset.tabataAudio === 'backgroundVolume') {
        const nextVol = Math.min(1, Math.max(0, Number(target.value) / 100));
        updateSetting('backgroundVolume', nextVol, { syncDb: true });
      }
    });
  });

  renderConfig();

  return {
    render,
    onHide() {
      stopPreviewAudio();
      player.stop();
    },
    destroy() {
      stopPreviewAudio();
      previewRain.destroy();
      previewBeat.destroy();
      player.destroy();
      timelineModal.destroy();
      routineListDialog.destroy();
      historyDialog.destroy();
      settingsDialog.destroy();
    }
  };
}
