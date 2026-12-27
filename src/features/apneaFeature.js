import { createApneaTable } from '../domain/apnea.js';
import { createApneaEducacionView } from '../modules/apnea/educacion/apneaEducacionView.js';
import { createEditableIntervalConfig, mountIntervalSequenceWidget } from '../services/intervalSequenceEngine.js';
import { createIntervalTicker } from '../services/intervalTicker.js';
import { createVoiceCoach, syncVoiceToggleButton } from '../services/voiceCoach.js';
import { breathingGuideProgress, drawBreathingGuide } from '../ui/breathingGuide.js';
import { showToast } from '../ui/toast.js';

function format(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function createApneaFeature({ saveSession, savePersonalBest, getDatabase, runAction }) {
  const root = document.getElementById('mente-apnea-panel');
  const pbInput = document.getElementById('apnea-pb');
  const intensityInput = document.getElementById('apnea-intensity');
  const intensityValue = document.getElementById('apnea-intensity-value');
  const preparationInput = document.getElementById('apnea-preparation');
  const preparationSecondsInput = document.getElementById('apnea-preparation-seconds');
  const inhaleInput = document.getElementById('apnea-inhale');
  const exhaleInput = document.getElementById('apnea-exhale');
  const canvas = document.getElementById('apnea-canvas');
  const resumeButton = root.querySelector('[data-apnea-action="resume"]');
  const phase = document.getElementById('apnea-phase');
  const clock = document.getElementById('apnea-clock');
  const next = document.getElementById('apnea-next');
  const runner = document.getElementById('apnea-runner');
  const marks = document.getElementById('apnea-marks');
  const intervalContainer = document.getElementById('apnea-interval-engine');
  const voiceCoach = createVoiceCoach();
  let intervalWidget = null;
  let educacionView = null;
  let apneaMode = 'practice'; // 'practice' | 'education'
  let table = null;
  let step = 0;
  let rest = false;
  let remaining = 0;
  let elapsed = 0;
  let startedAt = 0;
  let deadline = 0;
  let lastSpokenPhase = '';
  let completedRounds = 0;
  let breathMarks = [];
  let running = false;
  let voiceInUse = false;

  const ticker = createIntervalTicker(tick, 250);

  function speak(text) {
    if (!voiceCoach.enabled) return;
    voiceCoach.announcePhase(text);
    voiceInUse = true;
  }

  function stopVoice() {
    if (!voiceInUse) return;
    voiceCoach.stop();
    voiceInUse = false;
  }

  function renderGuidedBreath(position, rhythm) {
    const [inhale, exhale] = rhythm.split('-').map(Number);
    const cyclePosition = position % (inhale + exhale);
    const inhalePhase = cyclePosition < inhale;
    const guidePhase = inhalePhase ? 'inhale' : 'exhale';
    const fraction = inhalePhase ? cyclePosition / inhale : (cyclePosition - inhale) / exhale;
    drawBreathingGuide(canvas, breathingGuideProgress(guidePhase, fraction));
    if (running && guidePhase !== lastSpokenPhase) {
      speak(inhalePhase ? 'Inhala' : 'Exhala');
      lastSpokenPhase = guidePhase;
    }
    return inhalePhase ? 'INHALA' : 'EXHALA';
  }

  function render() {
    clock.textContent = format(remaining);
    resumeButton.hidden = !table || running || completedRounds >= table.rounds.length;
    canvas.hidden = !table;
    if (!table) {
      phase.textContent = 'Configura tu tabla y pulsa comenzar';
      next.textContent = 'La tabla se adapta a tu marca personal.';
      return;
    }
    if (step === 0) {
      const breathingPhase = renderGuidedBreath(table.preparationSeconds - remaining, table.preparation);
      phase.textContent = `Preparación diafragmática · ${breathingPhase}${running ? '' : ' · PAUSADA'}`;
      next.textContent = `Ritmo ${table.preparation} · Después comienza Tabla ${table.type}`;
      return;
    }
    const round = step - 1;
    const item = table.rounds[round];
    if (!item) return;
    let phaseText = 'APNEA';
    if (rest) {
      phaseText = `DESCANSO · ${renderGuidedBreath(item.restSeconds - remaining, '4-6')}`;
    } else {
      drawBreathingGuide(canvas, breathingGuideProgress('holdIn', 1 - remaining / item.holdSeconds));
    }
    phase.textContent = `Tabla ${table.type} · Ronda ${step}/6 · ${phaseText}${running ? '' : ' · PAUSADA'}`;
    next.textContent = rest
      ? `Respira con comodidad, sin forzar · Siguiente apnea: ${format(item.holdSeconds)}`
      : `Descanso siguiente: ${format(table.rounds[Math.min(round + 1, 5)].restSeconds)}`;
  }

  function advance() {
    if (step === 0) {
      if (table.rounds.length) {
        step = 1;
        rest = true;
        remaining = table.rounds[0].restSeconds;
        deadline = Date.now() + remaining * 1000;
        lastSpokenPhase = '';
      }
      render();
      return;
    }
    if (rest) {
      rest = false;
      remaining = table.rounds[step - 1].holdSeconds;
      speak('Retén el aire');
    } else {
      completedRounds += 1;
      if (step >= table.rounds.length) {
        pause();
        resumeButton.hidden = true;
        phase.textContent = 'Tabla completada · respira con normalidad';
        voiceCoach.announceFinish('Tabla completada. Respira con normalidad');
        voiceInUse = true;
        return;
      }
      step += 1;
      rest = true;
      remaining = table.rounds[step - 1].restSeconds;
      lastSpokenPhase = '';
    }
    deadline = Date.now() + remaining * 1000;
    render();
  }

  function tick() {
    if (!running) return;
    const now = Date.now();
    remaining = Math.max(0, (deadline - now) / 1000);
    if (remaining <= 0) {
      advance();
      return;
    }
    if (step > 0 && !rest) {
      const holdSeconds = table.rounds[step - 1]?.holdSeconds ?? 0;
      const cue = voiceCoach.onTimerTick({
        durationSeconds: holdSeconds,
        remainingSeconds: remaining,
        enableMotivation: false,
        countdownFrom: 10,
        minCountdownDuration: 10,
        excludeInitialSecond: true
      });
      if (cue.type) voiceInUse = true;
    }
    render();
  }

  function pauseIntervalWidget() {
    if (intervalWidget?.engine.getState().estado === 'running') {
      intervalWidget.engine.pausar();
    }
  }

  function start(type) {
    pauseIntervalWidget();
    const preparation = preparationInput.value === 'custom'
      ? `${inhaleInput.value}-${exhaleInput.value}`
      : preparationInput.value;
    const nextTable = createApneaTable({
      type,
      personalBestSeconds: pbInput.value,
      intensity: intensityInput.value,
      preparation,
      preparationSeconds: preparationSecondsInput.value
    });
    if (!pbInput.checkValidity() || !Number.isInteger(Number(pbInput.value))) throw new Error('Introduce una marca personal válida.');
    savePersonalBest(pbInput.value);
    table = nextTable;
    step = table.preparationSeconds > 0 ? 0 : 1;
    rest = step === 1;
    remaining = step === 0 ? table.preparationSeconds : table.rounds[0].restSeconds;
    elapsed = 0;
    startedAt = Date.now();
    deadline = startedAt + remaining * 1000;
    completedRounds = 0;
    lastSpokenPhase = '';
    breathMarks = [];
    marks.textContent = '';
    running = true;
    runner.hidden = false;
    voiceCoach.unlockVoice({ silentSpeech: false });
    voiceCoach.resetTimerCues();
    ticker.start();
    render();
  }

  function pause() {
    stopVoice();
    if (!running) return;
    remaining = Math.max(0, (deadline - Date.now()) / 1000);
    elapsed += Math.max(0, (Date.now() - startedAt) / 1000);
    running = false;
    ticker.stop();
    if (step > 0 && !rest) {
      rest = true;
      remaining = table.rounds[step - 1].restSeconds;
    }
    render();
  }

  function resume() {
    if (!table || running || completedRounds >= table.rounds.length) return;
    pauseIntervalWidget();
    startedAt = Date.now();
    deadline = startedAt + remaining * 1000;
    lastSpokenPhase = '';
    running = true;
    voiceCoach.unlockVoice({ silentSpeech: false });
    voiceCoach.resetTimerCues();
    ticker.start();
    render();
  }

  intensityInput?.addEventListener('input', () => {
    intensityValue.textContent = `${intensityInput.value}%`;
  });
  pbInput.addEventListener('change', () => runAction(() => savePersonalBest(pbInput.value)));

  root.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('[data-apnea-action]');
    if (!(button instanceof HTMLButtonElement)) return;
    runAction(() => {
      if (button.dataset.apneaAction === 'start-co2') start('CO2');
      if (button.dataset.apneaAction === 'start-o2') start('O2');
      if (button.dataset.apneaAction === 'stop') {
        pause();
        phase.textContent = 'Detenida · respira con normalidad';
      }
      if (button.dataset.apneaAction === 'resume') resume();
      if (button.dataset.apneaAction === 'toggle-voice') {
        voiceCoach.toggleEnabled();
        if (!voiceCoach.enabled) voiceInUse = false;
        syncVoiceToggleButton(button, voiceCoach.enabled);
      }
      if (button.dataset.apneaAction === 'test-voice') {
        voiceCoach.testSound();
        voiceInUse = true;
      }
      if (button.dataset.apneaAction === 'save') {
        pause();
        if (!table || elapsed < 1) throw new Error('Inicia una sesión antes de guardarla.');
        saveSession({
          type: table.type,
          elapsedSeconds: Math.floor(elapsed),
          roundsCompleted: completedRounds,
          personalBestSeconds: table.personalBestSeconds,
          preparation: table.preparation
        });
        table = null;
        runner.hidden = true;
      }
      if (button.dataset.apneaAction === 'mark-breath') {
        if (!running) throw new Error('Inicia la tabla antes de marcar las ganas de respirar.');
        breathMarks.push(format(remaining));
        marks.textContent = `Ganas de respirar: ${breathMarks.map((item, index) => `${index + 1} (${item})`).join(', ')}`;
      }
    });
  });

  if (intervalContainer) {
    intervalWidget = mountIntervalSequenceWidget(intervalContainer, {
      titulo: '⏱️ Temporizador de intervalos por fases',
      descripcion: 'Configura libremente repeticiones de preparación, fases A–D y rondas con guía por voz.',
      config: createEditableIntervalConfig({
        repeticionesPreparacion: 4,
        rondas: 4,
        fasesPreparacion: [
          { etiqueta: 'Inhala', duracionSegundos: 4, color: '#0ea5e9', avisoVoz: 'Inhala' },
          { etiqueta: 'Exhala', duracionSegundos: 6, color: '#6366f1', avisoVoz: 'Exhala' }
        ],
        fases: [
          { etiqueta: 'Mantén / Pausa', duracionSegundos: 30, color: '#f59e0b', avisoVoz: 'Mantén' },
          { etiqueta: 'Recupera', duracionSegundos: 30, color: '#10b981', avisoVoz: 'Recupera' }
        ]
      }),
      onStart: () => {
        if (running) pause();
      }
    });
  }

  if (typeof document.createElement === 'function' && typeof root.append === 'function') {
    const practiceCard = root.querySelector('.apnea-card');
    const modeBar = document.createElement('div');
    modeBar.className = 'btn-row-2 mt-1';
    modeBar.setAttribute('role', 'tablist');
    modeBar.setAttribute('aria-label', 'Secciones de Apnea');

    const practiceTabBtn = document.createElement('button');
    practiceTabBtn.type = 'button';
    practiceTabBtn.className = 'btn-primary-full';
    practiceTabBtn.textContent = '🌊 Práctica (Tablas)';
    practiceTabBtn.setAttribute('role', 'tab');

    const eduTabBtn = document.createElement('button');
    eduTabBtn.type = 'button';
    eduTabBtn.className = 'btn-outline-full';
    eduTabBtn.textContent = '🎓 Academia y Guía';
    eduTabBtn.setAttribute('role', 'tab');

    modeBar.append(practiceTabBtn, eduTabBtn);

    const eduContainer = document.createElement('div');
    eduContainer.id = 'apnea-educacion-container';
    eduContainer.className = 'mt-1';
    eduContainer.hidden = true;

    if (practiceCard && typeof root.insertBefore === 'function') {
      root.insertBefore(modeBar, practiceCard);
    } else {
      root.append(modeBar);
    }
    root.append(eduContainer);

    const setApneaMode = (nextMode) => {
      apneaMode = nextMode === 'education' ? 'education' : 'practice';
      const isEdu = apneaMode === 'education';
      if (isEdu) {
        pause();
        pauseIntervalWidget();
      } else {
        educacionView?.stopVoice();
      }
      if (practiceCard) practiceCard.hidden = isEdu;
      if (intervalContainer) intervalContainer.hidden = isEdu;
      eduContainer.hidden = !isEdu;

      practiceTabBtn.className = isEdu ? 'btn-outline-full' : 'btn-primary-full';
      eduTabBtn.className = isEdu ? 'btn-primary-full' : 'btn-outline-full';
      practiceTabBtn.setAttribute('aria-selected', String(!isEdu));
      eduTabBtn.setAttribute('aria-selected', String(isEdu));
      if (isEdu) educacionView?.render();
    };

    practiceTabBtn.addEventListener('click', () => setApneaMode('practice'));
    eduTabBtn.addEventListener('click', () => setApneaMode('education'));

    educacionView = createApneaEducacionView({
      container: eduContainer,
      getPersonalBest: () => Number(pbInput?.value) || Number(getDatabase?.()?.apneaPB) || 90,
      onBackToPractice: () => setApneaMode('practice'),
      onLaunchPractice: (preset = {}) => {
        if (preset.pb && pbInput) {
          pbInput.value = String(Math.max(15, Math.min(600, Math.round(Number(preset.pb)))));
        }
        if (preset.intensity && intensityInput) {
          const val = Math.max(30, Math.min(80, Math.round(Number(preset.intensity))));
          intensityInput.value = String(val);
          if (intensityValue) intensityValue.textContent = `${val}%`;
        }
        if (preset.preparation && preparationInput) {
          preparationInput.value = preset.preparation;
        }
        if (Number.isFinite(Number(preset.preparationSeconds)) && preparationSecondsInput) {
          preparationSecondsInput.value = String(Math.max(0, Math.min(600, Math.round(Number(preset.preparationSeconds)))));
        }
        setApneaMode('practice');
        const label = preset.type === 'O2' ? 'Tabla O₂' : 'Tabla CO₂';
        showToast(`✓ ${label} preparada en el reproductor · pulsa Iniciar cuando estés cómodo`);
        practiceCard?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      },
      runAction
    });
    setApneaMode('practice');
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const wasRunning = running;
      pause();
      pauseIntervalWidget();
      educacionView?.stopVoice();
      if (wasRunning) next.textContent = 'Pausada al salir de la aplicación. Respira con normalidad.';
    }
  });
  const visibilityObserver = new MutationObserver(() => {
    if (root.hidden || !document.getElementById('view-mente').classList.contains('active')) {
      const wasRunning = running;
      pause();
      pauseIntervalWidget();
      educacionView?.stopVoice();
      if (wasRunning) next.textContent = 'Pausada al salir de la sección. Respira con normalidad.';
    }
  });
  visibilityObserver.observe(root, { attributes: true, attributeFilter: ['hidden'] });
  visibilityObserver.observe(document.getElementById('view-mente'), { attributes: true, attributeFilter: ['class'] });

  function restorePersonalBest() {
    if (running || table) return;
    const database = getDatabase?.();
    const savedPb = Number(database?.apneaPB);
    if (Number.isInteger(savedPb) && savedPb >= 15 && savedPb <= 600) {
      pbInput.value = String(savedPb);
    }
  }

  restorePersonalBest();
  return { render };
}
