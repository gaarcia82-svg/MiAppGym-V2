import { formatClock } from './BreathingData.js';
import { createAudioAmbientService } from '../../services/audioAmbientService.js';
import { createVoiceCoach } from '../../services/voiceCoach.js';
import { createElement } from '../../ui/dom.js';

/** Calcula la escala visual del orbe: inhalar expande, retén lleno mantiene alto, exhalar contrae, vacío mantiene bajo. */
export function breathingOrbScale(phaseId, progress) {
  const id = String(phaseId || '').toLowerCase();
  const clamped = Math.min(1, Math.max(0, Number(progress) || 0));
  if (id.includes('holdout') || id.includes('hold-out')) return 0.88;
  if (id.includes('inhale')) return 0.88 + 0.67 * clamped;
  if (id.includes('exhale')) return 1.55 - 0.67 * clamped;
  if (id.includes('hold') || id.includes('switch') || id.includes('prep')) return 1.55;
  return 1;
}

export function createBreathingPlayer({
  root,
  runAction,
  getSettings,
  onUpdateSettings = () => {},
  onSessionCompleted
}) {
  const ambient = createAudioAmbientService();
  const voiceCoach = createVoiceCoach();
  const panel = document.createElement('section');
  panel.className = 'breath-player';
  panel.hidden = true;
  root.append(panel);

  let session = null;
  let rafId = null;
  let ui = null;

  function buildPlayerDom(config, settings) {
    panel.replaceChildren();

    const header = createElement('header', 'breath-player-head');
    const closeBtn = createElement('button', 'btn-ghost-sm', '← Volver');
    closeBtn.type = 'button';
    closeBtn.dataset.playerAction = 'close';

    const totalEl = createElement('strong', '', '00:00');
    totalEl.hidden = Boolean(settings.hideTotalTimer);

    const cycleEl = createElement('span', 'muted', '');
    header.append(closeBtn, totalEl, cycleEl);

    const titleEl = createElement('h3', 'breath-player-title', config.name || 'Respiración');

    const orbShell = createElement('div', 'breath-orb-shell');
    const orbEl = createElement('div', 'breath-orb');
    orbEl.style.setProperty('--orb-scale', '1');
    orbEl.style.setProperty('--orb-soft', config.softColor || '#dbeafe');
    orbEl.style.setProperty('--orb-strong', config.strongColor || '#1d4ed8');
    const ring1 = createElement('div', 'breath-ring ring-1');
    const ring2 = createElement('div', 'breath-ring ring-2');
    const coreEl = createElement('div', 'breath-core', config.isApneaTest ? '00:00' : '');
    orbEl.append(ring1, ring2, coreEl);
    orbShell.append(orbEl);

    const phaseEl = createElement('p', 'breath-phase', config.isApneaTest ? 'Contén la respiración' : 'Preparando…');
    phaseEl.setAttribute('aria-live', 'polite');

    const controls = createElement('footer', 'breath-player-controls');
    const pauseBtn = createElement('button', 'btn-outline-full', '⏸ Pausar');
    pauseBtn.type = 'button';
    pauseBtn.dataset.playerAction = 'toggle-pause';

    const finishBtn = createElement(
      'button',
      'btn-primary-full',
      config.isApneaTest ? '💾 Guardar marca' : '✓ Guardar y salir'
    );
    finishBtn.type = 'button';
    finishBtn.dataset.playerAction = 'finish';
    finishBtn.disabled = true;

    controls.append(pauseBtn, finishBtn);

    const audioControls = createElement('div', 'breath-audio-controls');
    const volLabel = createElement('label', '', '🌧️ Sonido ambiente');
    const volInput = document.createElement('input');
    volInput.type = 'range';
    volInput.min = '0';
    volInput.max = '100';
    volInput.value = String(Math.round(settings.ambientVolume * 100));
    volInput.dataset.playerVolume = 'ambient';
    volLabel.append(volInput);

    const voiceLabel = createElement('label', '', '🗣️ Voz guiada');
    const voiceInput = document.createElement('input');
    voiceInput.type = 'checkbox';
    voiceInput.checked = Boolean(settings.voiceGuidance);
    voiceInput.dataset.playerVoice = 'true';
    voiceLabel.append(voiceInput);

    audioControls.append(volLabel, voiceLabel);

    panel.append(header, titleEl, orbShell, phaseEl, controls, audioControls);
    ui = { totalEl, cycleEl, orbEl, coreEl, phaseEl, pauseBtn, finishBtn, volInput, voiceInput };
  }

  function currentStep(exactElapsedSeconds) {
    if (!session || session.isApneaTest) return null;
    const cycle = session.phases.reduce((sum, phase) => sum + phase.seconds, 0);
    if (cycle <= 0) return null;
    let offset = exactElapsedSeconds % cycle;
    for (let index = 0; index < session.phases.length; index += 1) {
      const phase = session.phases[index];
      if (offset < phase.seconds) {
        return {
          phase,
          index,
          remaining: Math.max(1, Math.ceil(phase.seconds - offset)),
          progress: phase.seconds > 0 ? offset / phase.seconds : 0
        };
      }
      offset -= phase.seconds;
    }
    return null;
  }

  function getElapsedMs() {
    if (!session) return 0;
    return session.elapsedMs + (session.paused ? 0 : Math.max(0, Date.now() - session.startedAt));
  }

  function updateFrameDom() {
    if (!session || !ui) return;
    const settings = getSettings();
    voiceCoach.setEnabled(settings.voiceGuidance);

    const elapsedMs = getElapsedMs();
    const exactSeconds = elapsedMs / 1000;
    const elapsedSeconds = Math.floor(exactSeconds);
    const totalSeconds = session.targetMode === 'minutes' ? session.targetValue * 60 : 0;

    let cycleText = '';
    let centerText = formatClock(elapsedSeconds);
    let phaseLabel = session.isApneaTest ? 'Contén la respiración' : 'Preparando…';
    let scale = 1;

    if (!session.isApneaTest) {
      const step = currentStep(exactSeconds);
      if (step) {
        const cycleDuration = session.phases.reduce((sum, phase) => sum + phase.seconds, 0);
        const cyclesDone = Math.floor(exactSeconds / cycleDuration);
        const totalCycles = session.targetMode === 'cycles'
          ? session.targetValue
          : (totalSeconds > 0 ? Math.ceil(totalSeconds / cycleDuration) : 0);

        if (session.targetMode === 'cycles' && cyclesDone >= session.targetValue) {
          finishSession();
          return;
        }

        cycleText = `Ciclo ${Math.min(totalCycles || cyclesDone + 1, cyclesDone + 1)} de ${totalCycles || '∞'}`;
        centerText = settings.hideCountdown ? '•' : String(step.remaining);
        phaseLabel = session.paused ? `${step.phase.label} · Pausado` : step.phase.label;
        scale = breathingOrbScale(step.phase.id, step.progress);

        if (!session.paused) {
          const phaseKey = `${cyclesDone}-${step.index}`;
          if (session.lastPhaseKey !== phaseKey) {
            session.lastPhaseKey = phaseKey;
            if (settings.voiceGuidance) {
              voiceCoach.announcePhase(step.phase.voice || step.phase.label);
            }
            if (settings.vibration && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
              navigator.vibrate(45);
            }
          }

          if (
            settings.voiceCountdown
            && step.phase.seconds >= 4
            && step.remaining <= 3
            && step.remaining < step.phase.seconds
          ) {
            const countKey = `${phaseKey}-${step.remaining}`;
            if (session.lastCountdown !== countKey) {
              session.lastCountdown = countKey;
              if (settings.voiceGuidance) {
                voiceCoach.speak(String(step.remaining), { interrupt: false, fallbackBeep: 'countdown' });
              } else {
                voiceCoach.playBeep('countdown');
              }
            }
          }
        }
      }
    } else if (session.paused) {
      phaseLabel = 'Prueba pausada';
    }

    if (session.targetMode === 'minutes' && totalSeconds > 0 && elapsedSeconds >= totalSeconds) {
      finishSession();
      return;
    }

    ui.totalEl.hidden = Boolean(settings.hideTotalTimer);
    ui.totalEl.textContent = formatClock(elapsedSeconds);
    ui.cycleEl.textContent = cycleText;
    ui.orbEl.style.setProperty('--orb-scale', scale.toFixed(3));
    ui.coreEl.textContent = centerText;
    ui.phaseEl.textContent = phaseLabel;
    ui.pauseBtn.textContent = session.paused ? '▶ Reanudar' : '⏸ Pausar';
    ui.finishBtn.disabled = elapsedSeconds < 1;
  }

  function tick() {
    if (!session || session.paused) return;
    updateFrameDom();
    if (session && !session.paused) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function finishSession() {
    if (!session) return;
    const durationSeconds = Math.max(1, Math.floor(getElapsedMs() / 1000));
    const cycleDuration = session.phases.reduce((sum, phase) => sum + phase.seconds, 0);
    const cyclesCompleted = session.isApneaTest || cycleDuration <= 0
      ? 0
      : Math.max(0, Math.floor(durationSeconds / cycleDuration));

    const record = {
      id: globalThis.crypto?.randomUUID?.()
        ? `breath-${globalThis.crypto.randomUUID()}`
        : `breath-${Date.now()}`,
      type: session.type,
      techniqueId: session.id,
      name: session.name,
      durationSeconds,
      cyclesCompleted,
      apneaSeconds: session.isApneaTest ? durationSeconds : 0,
      timestamp: Date.now()
    };

    const settings = getSettings();
    if (settings.voiceGuidance) {
      voiceCoach.announceFinish('Sesión completada');
    } else {
      voiceCoach.playBeep('finish');
    }
    stop({ keepFinishVoice: true });
    onSessionCompleted(record);
  }

  function start(config) {
    stop();
    const settings = getSettings();
    voiceCoach.setEnabled(settings.voiceGuidance);
    voiceCoach.unlockVoice({ silentSpeech: settings.instantStart || Boolean(config.isApneaTest) });
    ambient.unlock();

    session = {
      ...config,
      paused: false,
      elapsedMs: 0,
      startedAt: Date.now(),
      lastPhaseKey: '',
      lastCountdown: ''
    };

    buildPlayerDom(config, settings);
    panel.hidden = false;

    if (settings.ambientPreset !== 'none' && (config.ambientEnabled ?? settings.ambientEnabledByDefault)) {
      void ambient.start({ preset: settings.ambientPreset, initialVolume: settings.ambientVolume });
    }
    if (!settings.instantStart && !session.isApneaTest && settings.voiceGuidance) {
      voiceCoach.announcePhase('Comienza');
    }

    updateFrameDom();
    rafId = requestAnimationFrame(tick);
  }

  function stop({ keepFinishVoice = false } = {}) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    ambient.stop();
    if (!keepFinishVoice) voiceCoach.stop();
    session = null;
    ui = null;
    panel.hidden = true;
    panel.replaceChildren();
  }

  function togglePause() {
    if (!session) return;
    if (session.paused) {
      session.paused = false;
      session.startedAt = Date.now();
      voiceCoach.unlockVoice({ silentSpeech: true });
      const settings = getSettings();
      if (settings.ambientPreset !== 'none' && (session.ambientEnabled ?? settings.ambientEnabledByDefault)) {
        void ambient.resume();
      }
      updateFrameDom();
      rafId = requestAnimationFrame(tick);
    } else {
      session.elapsedMs = getElapsedMs();
      session.paused = true;
      ambient.pause();
      voiceCoach.stop();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      updateFrameDom();
    }
  }

  function handleVisibilityChange() {
    if (document.hidden && session && !session.paused) {
      togglePause();
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  panel.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-player-action]')?.dataset.playerAction;
    if (!action) return;
    runAction(() => {
      if (action === 'toggle-pause') togglePause();
      if (action === 'finish') finishSession();
      if (action === 'close') stop();
    });
  });

  panel.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    runAction(() => {
      if (target.dataset.playerVolume === 'ambient') {
        const nextVolume = Math.min(1, Math.max(0, Number(target.value) / 100));
        ambient.setVolume(nextVolume);
        onUpdateSettings('ambientVolume', nextVolume, { syncDb: false });
      }
      if (target.matches('[data-player-voice]')) {
        voiceCoach.setEnabled(target.checked);
        onUpdateSettings('voiceGuidance', target.checked, { syncDb: true });
      }
    });
  });

  panel.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.dataset.playerVolume !== 'ambient') return;
    runAction(() => {
      const nextVolume = Math.min(1, Math.max(0, Number(target.value) / 100));
      ambient.setVolume(nextVolume);
      onUpdateSettings('ambientVolume', nextVolume, { syncDb: true });
    });
  });

  return {
    start,
    stop,
    setAmbientVolume(volume) {
      ambient.setVolume(volume);
      if (ui?.volInput) ui.volInput.value = String(Math.round(volume * 100));
    },
    setAmbientPreset(preset) {
      ambient.setPreset(preset);
    },
    testSound() {
      return voiceCoach.testSound();
    },
    isRunning() {
      return Boolean(session);
    },
    destroy() {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stop();
      ambient.destroy();
      voiceCoach.destroy();
      panel.remove();
    }
  };
}
