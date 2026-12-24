/**
 * Reproductor inmersivo a pantalla completa de Tábata / HIIT con anillo circular,
 * colores dinámicos por fase, entrenador de voz (voiceCoach) y audio de fondo offline.
 */
import {
  buildTabataSequence,
  formatTabataClock
} from './TabataData.js';
import { createAudioAmbientService } from '../../services/audioAmbientService.js';
import { createVoiceCoach } from '../../services/voiceCoach.js';
import { createElement } from '../../ui/dom.js';
import { confirmAction } from '../../ui/confirmAction.js';

const RING_RADIUS = 108;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Motor de ritmo procedural (metrónomo y ritmo deportivo) 100 % offline con Web Audio API. */
export function createTabataBeatEngine() {
  let ctx = null;
  let timerId = null;
  let mode = 'none';
  let volume = 0.45;
  let beatIndex = 0;
  let intensity = 'rest';

  function ensureCtx() {
    const host = typeof window !== 'undefined' ? window : globalThis;
    const AudioCtx = host?.AudioContext || host?.webkitAudioContext || null;
    if (typeof AudioCtx !== 'function') return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void Promise.resolve(ctx.resume()).catch(() => {});
    }
    return ctx;
  }

  function playPulse(accent = false) {
    const audio = ensureCtx();
    if (!audio || volume <= 0.001) return;
    try {
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      if (mode === 'sport-beat') {
        osc.type = accent ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(accent ? 150 : 95, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(accent ? 980 : 660, now);
      }
      const peak = Math.max(0.0001, volume * (accent ? 0.24 : 0.14));
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.095);
    } catch {
      // Ignora si el navegador bloquea el audio hasta interacción.
    }
  }

  function schedule() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    if (mode !== 'metronome' && mode !== 'sport-beat') return;
    const bpm = mode === 'sport-beat'
      ? (intensity === 'work' ? 128 : 88)
      : (intensity === 'work' ? 112 : 60);
    const intervalMs = Math.round(60000 / bpm);
    timerId = setInterval(() => {
      playPulse(beatIndex % 4 === 0);
      beatIndex += 1;
    }, intervalMs);
  }

  return {
    start({ nextMode, nextVolume, nextIntensity = 'rest' } = {}) {
      mode = nextMode || 'none';
      if (Number.isFinite(Number(nextVolume))) volume = Math.min(1, Math.max(0, Number(nextVolume)));
      intensity = nextIntensity;
      beatIndex = 0;
      if (mode === 'metronome' || mode === 'sport-beat') {
        ensureCtx();
        playPulse(true);
        beatIndex = 1;
        schedule();
      } else {
        this.stop();
      }
    },
    setIntensity(nextIntensity) {
      if (intensity === nextIntensity) return;
      intensity = nextIntensity;
      if (timerId) schedule();
    },
    setVolume(nextVolume) {
      const parsed = Number(nextVolume);
      if (Number.isFinite(parsed)) volume = Math.min(1, Math.max(0, parsed));
    },
    stop() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    },
    isRunning() {
      return Boolean(timerId);
    },
    destroy() {
      this.stop();
      if (ctx && typeof ctx.close === 'function') {
        void ctx.close().catch(() => {});
        ctx = null;
      }
    }
  };
}

/** Calcula el texto de anuncio hablado al iniciar una fase de Tábata. */
export function buildTabataPhaseAnnouncement(step, isFirstStep = false) {
  if (!step) return '';
  if (step.type === 'prepare') {
    return isFirstStep
      ? `Preparación: ${step.durationSeconds} segundos, prepárate`
      : `Preparación, ${step.durationSeconds} segundos`;
  }
  if (step.type === 'work') {
    return step.exercise ? `¡Trabajo! Haz ${step.exercise}` : '¡Trabajo!';
  }
  if (step.type === 'rest') {
    return 'Descanso';
  }
  if (step.type === 'restBetweenSets') {
    return `Serie ${step.setIndex} completada, descansa`;
  }
  if (step.type === 'cooldown') {
    return 'Enfriamiento, vuelve a la calma';
  }
  return step.label || '';
}

export function createTabataPlayer({
  root,
  runAction,
  getSettings,
  onUpdateSetting = () => {},
  onCompleted = () => {}
}) {
  const voiceCoach = createVoiceCoach();
  const rainAmbient = createAudioAmbientService();
  const beatEngine = createTabataBeatEngine();

  const panel = createElement('section', 'tb-player');
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Entrenamiento Tábata activo');
  root.append(panel);

  let session = null;
  let rafId = null;
  let ui = null;
  let tripleBeepTimers = [];

  function clearTripleBeeps() {
    tripleBeepTimers.forEach((id) => clearTimeout(id));
    tripleBeepTimers = [];
  }

  function playTripleStartBeep() {
    clearTripleBeeps();
    voiceCoach.playBeep('countdown');
    tripleBeepTimers.push(setTimeout(() => voiceCoach.playBeep('countdown'), 115));
    tripleBeepTimers.push(setTimeout(() => voiceCoach.playBeep('phase'), 230));
  }

  function stopBackgroundAudio() {
    rainAmbient.stop({ fadeOutMs: 120 });
    beatEngine.stop();
  }

  function startBackgroundAudio(stepType = 'prepare') {
    const settings = getSettings();
    const sound = settings.backgroundSound;
    const vol = settings.backgroundVolume;
    stopBackgroundAudio();
    if (sound === 'rain') {
      void rainAmbient.start({ preset: 'forest-rain', initialVolume: vol });
    } else if (sound === 'metronome' || sound === 'sport-beat') {
      beatEngine.start({
        nextMode: sound,
        nextVolume: vol,
        nextIntensity: stepType === 'work' ? 'work' : 'rest'
      });
    }
  }

  function buildPlayerDom(sequence, settings) {
    panel.replaceChildren();

    const top = createElement('div', 'tb-player-top');
    const barRow = createElement('div', 'tb-player-bar-row');
    const routineEl = createElement('span', '', sequence.config.name);
    const remainingTotalEl = createElement('span', '', `Restante: ${formatTabataClock(sequence.totalSeconds)}`);
    barRow.append(routineEl, remainingTotalEl);

    const track = createElement('div', 'tb-player-progress-track');
    const fill = createElement('div', 'tb-player-progress-fill');
    track.append(fill);
    top.append(barRow, track);

    const center = createElement('div', 'tb-player-center');
    const phaseEl = createElement('h3', 'tb-player-phase', 'PREPARACIÓN');
    phaseEl.setAttribute('aria-live', 'polite');

    const ringWrap = createElement('div', 'tb-ring-wrap');
    const svgNS = 'http://www.w3.org/2000/svg';
    let circleFg = null;
    if (typeof document.createElementNS === 'function') {
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', '0 0 240 240');
      svg.setAttribute('class', 'tb-ring-svg');
      const bgCircle = document.createElementNS(svgNS, 'circle');
      bgCircle.setAttribute('cx', '120');
      bgCircle.setAttribute('cy', '120');
      bgCircle.setAttribute('r', String(RING_RADIUS));
      bgCircle.setAttribute('class', 'tb-ring-bg');
      circleFg = document.createElementNS(svgNS, 'circle');
      circleFg.setAttribute('cx', '120');
      circleFg.setAttribute('cy', '120');
      circleFg.setAttribute('r', String(RING_RADIUS));
      circleFg.setAttribute('class', 'tb-ring-fg');
      circleFg.setAttribute('stroke-dasharray', String(RING_CIRCUMFERENCE));
      circleFg.setAttribute('stroke-dashoffset', '0');
      svg.append(bgCircle, circleFg);
      ringWrap.append(svg);
    }
    const countEl = createElement('div', 'tb-ring-count', '0');
    ringWrap.append(countEl);

    const metaEl = createElement('div', 'tb-player-meta', '');
    const nextEl = createElement('p', 'tb-player-next', '');
    center.append(phaseEl, ringWrap, metaEl, nextEl);

    const bottom = createElement('footer', 'tb-player-bottom');
    const controls = createElement('div', 'tb-player-controls');
    const pauseBtn = createElement('button', 'tb-player-btn tb-player-btn-primary', '⏸ PAUSAR');
    pauseBtn.type = 'button';
    pauseBtn.dataset.tabataPlayerAction = 'toggle-pause';

    const stopBtn = createElement('button', 'tb-player-btn tb-player-btn-ghost', '⏹ DETENER / SALIR');
    stopBtn.type = 'button';
    stopBtn.dataset.tabataPlayerAction = 'stop';
    controls.append(pauseBtn, stopBtn);

    const quickAudio = createElement('div', 'tb-player-quick-audio');
    const voiceToggleBtn = createElement(
      'button',
      '',
      settings.voiceEnabled ? '🔊 Voz activa' : '🔇 Voz silenciada'
    );
    voiceToggleBtn.type = 'button';
    voiceToggleBtn.dataset.tabataPlayerAction = 'toggle-voice';

    const soundToggleBtn = createElement(
      'button',
      '',
      settings.backgroundSound === 'none' ? '🎵 Fondo: Ninguno' : '🎵 Silenciar fondo'
    );
    soundToggleBtn.type = 'button';
    soundToggleBtn.dataset.tabataPlayerAction = 'toggle-bg-sound';

    const volInput = document.createElement('input');
    volInput.type = 'range';
    volInput.min = '0';
    volInput.max = '100';
    volInput.value = String(Math.round(settings.backgroundVolume * 100));
    volInput.className = 'tb-audio-slider';
    volInput.dataset.tabataPlayerVolume = 'true';
    volInput.setAttribute('aria-label', 'Volumen del sonido de fondo en entrenamiento');

    quickAudio.append(voiceToggleBtn, soundToggleBtn, volInput);
    bottom.append(controls, quickAudio);

    panel.append(top, center, bottom);
    ui = {
      remainingTotalEl,
      progressFill: fill,
      phaseEl,
      circleFg,
      countEl,
      metaEl,
      nextEl,
      pauseBtn,
      voiceToggleBtn,
      soundToggleBtn,
      volInput
    };
  }

  function getElapsedTotalMs() {
    if (!session) return 0;
    return session.elapsedMs + (session.paused ? 0 : Math.max(0, Date.now() - session.startedAt));
  }

  function resolveActiveStep(elapsedMs) {
    let cursorMs = elapsedMs;
    for (let index = 0; index < session.sequence.steps.length; index += 1) {
      const step = session.sequence.steps[index];
      const stepMs = step.durationSeconds * 1000;
      if (cursorMs < stepMs) {
        return {
          step,
          index,
          stepElapsedMs: cursorMs,
          stepRemainingMs: Math.max(0, stepMs - cursorMs)
        };
      }
      cursorMs -= stepMs;
    }
    return null;
  }

  function triggerPhaseAudio(step, index) {
    const settings = getSettings();
    voiceCoach.setEnabled(settings.voiceEnabled);

    if (step.type === 'work' && settings.transitionBeeps) {
      playTripleStartBeep();
    }

    const phrase = buildTabataPhaseAnnouncement(step, index === 0);
    if (settings.voiceEnabled && phrase) {
      voiceCoach.announcePhase(phrase);
    } else if (settings.transitionBeeps && step.type !== 'work') {
      voiceCoach.playBeep('phase');
    }

    if (settings.vibration && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(step.type === 'work' ? [80, 40, 80] : 50);
    }

    if (!session.bgMuted) {
      beatEngine.setIntensity(step.type === 'work' ? 'work' : 'rest');
    }
  }

  function handleSecondCues(step, index, remainingSeconds) {
    const settings = getSettings();
    const cueKey = `${index}-${remainingSeconds}`;
    if (session.lastSecondCueKey === cueKey) return;
    session.lastSecondCueKey = cueKey;

    const duration = step.durationSeconds;
    const elapsedInPhase = duration - remainingSeconds;

    if (
      settings.motivation30s
      && (step.type === 'work' || step.type === 'rest' || step.type === 'restBetweenSets')
      && duration >= 40
      && remainingSeconds > 10
    ) {
      const midpoint = Math.floor(duration / 2);
      if (elapsedInPhase === midpoint && elapsedInPhase >= 15) {
        if (settings.voiceEnabled) voiceCoach.speak('¡Mitad de tiempo!', { interrupt: false, fallbackBeep: null });
        return;
      }
      if (elapsedInPhase > 0 && elapsedInPhase % 30 === 0) {
        if (settings.voiceEnabled) {
          voiceCoach.speak('¡Vas muy bien, sigue así!', { interrupt: false, fallbackBeep: null });
        }
        return;
      }
    }

    const countdownThreshold = settings.lastTenCountdown && duration >= 10 ? 10 : 3;
    if (
      remainingSeconds >= 1
      && remainingSeconds <= countdownThreshold
      && remainingSeconds < duration
    ) {
      if (settings.voiceEnabled && (settings.lastTenCountdown || remainingSeconds <= 3)) {
        voiceCoach.speak(String(remainingSeconds), {
          interrupt: false,
          fallbackBeep: settings.transitionBeeps ? 'countdown' : null
        });
      } else if (settings.transitionBeeps) {
        voiceCoach.playBeep('countdown');
      }
    }
  }

  function finishWorkout({ completed = true } = {}) {
    if (!session) return;
    const elapsedSeconds = Math.max(1, Math.round(getElapsedTotalMs() / 1000));
    const completedIntervals = completed
      ? session.sequence.totalIntervals
      : Math.max(0, session.lastStepIndex + 1);
    const record = {
      id: globalThis.crypto?.randomUUID?.()
        ? `tabata-hist-${globalThis.crypto.randomUUID()}`
        : `tabata-hist-${Date.now()}`,
      name: session.sequence.config.name,
      durationSeconds: completed ? session.sequence.totalSeconds : elapsedSeconds,
      completedIntervals,
      totalIntervals: session.sequence.totalIntervals,
      sets: session.sequence.totalSets,
      completed,
      timestamp: Date.now()
    };

    const settings = getSettings();
    if (completed) {
      if (settings.voiceEnabled) {
        voiceCoach.announceFinish('Entrenamiento completado, buen trabajo');
      } else if (settings.transitionBeeps) {
        voiceCoach.playBeep('finish');
      }
    }

    stop({ keepFinishVoice: completed });
    if (completed || elapsedSeconds >= 10) {
      onCompleted(record);
    }
  }

  function updateFrameDom() {
    if (!session || !ui) return;
    const elapsedMs = getElapsedTotalMs();
    const totalMs = session.sequence.totalSeconds * 1000;
    if (elapsedMs >= totalMs) {
      finishWorkout({ completed: true });
      return;
    }

    const active = resolveActiveStep(elapsedMs);
    if (!active) {
      finishWorkout({ completed: true });
      return;
    }

    const { step, index, stepRemainingMs } = active;
    const stepMs = step.durationSeconds * 1000;
    const remainingSeconds = Math.max(1, Math.ceil(stepRemainingMs / 1000));
    const totalRemainingSeconds = Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
    const totalProgressPct = Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));
    const ringFraction = stepMs > 0 ? Math.min(1, Math.max(0, stepRemainingMs / stepMs)) : 0;

    if (session.lastStepIndex !== index) {
      session.lastStepIndex = index;
      session.lastSecondCueKey = '';
      panel.style.setProperty('--tb-phase-color', step.color);
      if (!session.paused) {
        triggerPhaseAudio(step, index);
      }
    }

    if (!session.paused) {
      handleSecondCues(step, index, remainingSeconds);
    }

    ui.remainingTotalEl.textContent = `Restante: ${formatTabataClock(totalRemainingSeconds)}`;
    ui.progressFill.style.width = `${totalProgressPct.toFixed(1)}%`;
    ui.phaseEl.textContent = session.paused ? `${step.banner} · PAUSADO` : step.banner;
    ui.countEl.textContent = String(remainingSeconds);
    if (ui.circleFg) {
      const offset = RING_CIRCUMFERENCE * (1 - ringFraction);
      ui.circleFg.setAttribute('stroke-dashoffset', offset.toFixed(2));
    }
    ui.metaEl.textContent = `Serie ${step.setIndex} de ${step.totalSets} • Ciclo ${step.cycleIndex} de ${step.totalCycles}  |  Intervalo ${step.stepNumber} de ${step.totalSteps}`;

    const nextStep = session.sequence.steps[index + 1];
    ui.nextEl.textContent = nextStep
      ? `Siguiente: ${nextStep.label} (${nextStep.durationSeconds} s)`
      : 'Último intervalo · ¡A por el final!';
    ui.pauseBtn.textContent = session.paused ? '▶ REANUDAR' : '⏸ PAUSAR';
  }

  function tick() {
    if (!session || session.paused) return;
    updateFrameDom();
    if (session && !session.paused) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function start(config) {
    stop();
    const sequence = buildTabataSequence(config);
    if (!sequence.steps.length) {
      throw new Error('Configura al menos un intervalo con duración mayor a 0 segundos.');
    }

    const settings = getSettings();
    voiceCoach.setEnabled(settings.voiceEnabled);
    voiceCoach.unlockVoice({ silentSpeech: true });
    rainAmbient.unlock();

    session = {
      sequence,
      paused: false,
      elapsedMs: 0,
      startedAt: Date.now(),
      lastStepIndex: -1,
      lastSecondCueKey: '',
      bgMuted: settings.backgroundSound === 'none'
    };

    buildPlayerDom(sequence, settings);
    panel.style.setProperty('--tb-phase-color', sequence.steps[0].color);
    panel.hidden = false;

    if (!session.bgMuted) {
      startBackgroundAudio(sequence.steps[0].type);
    }

    updateFrameDom();
    rafId = requestAnimationFrame(tick);
  }

  function togglePause() {
    if (!session) return;
    if (session.paused) {
      session.paused = false;
      session.startedAt = Date.now();
      voiceCoach.unlockVoice({ silentSpeech: true });
      const active = resolveActiveStep(getElapsedTotalMs());
      if (!session.bgMuted) startBackgroundAudio(active?.step?.type || 'work');
      updateFrameDom();
      rafId = requestAnimationFrame(tick);
    } else {
      session.elapsedMs = getElapsedTotalMs();
      session.paused = true;
      clearTripleBeeps();
      stopBackgroundAudio();
      voiceCoach.stop();
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      updateFrameDom();
    }
  }

  function stop({ keepFinishVoice = false } = {}) {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    clearTripleBeeps();
    stopBackgroundAudio();
    if (!keepFinishVoice) voiceCoach.stop();
    session = null;
    ui = null;
    panel.hidden = true;
    panel.replaceChildren();
  }

  function handleVisibilityChange() {
    if (document.hidden && session && !session.paused) {
      togglePause();
    }
  }

  document.addEventListener('visibilitychange', handleVisibilityChange);

  panel.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-tabata-player-action]')?.dataset.tabataPlayerAction;
    if (!action) return;
    runAction(() => {
      if (action === 'toggle-pause') togglePause();
      if (action === 'stop') {
        if (!session) return;
        const wasRunning = !session.paused;
        if (wasRunning) togglePause();
        confirmAction('¿Detener y salir del entrenamiento Tábata actual?', () => {
          finishWorkout({ completed: false });
        }, runAction);
      }
      if (action === 'toggle-voice') {
        const next = !getSettings().voiceEnabled;
        voiceCoach.setEnabled(next);
        if (!next) voiceCoach.stop();
        onUpdateSetting('voiceEnabled', next, { syncDb: true });
        if (ui?.voiceToggleBtn) {
          ui.voiceToggleBtn.textContent = next ? '🔊 Voz activa' : '🔇 Voz silenciada';
        }
      }
      if (action === 'toggle-bg-sound') {
        if (!session) return;
        const settings = getSettings();
        if (settings.backgroundSound === 'none') {
          onUpdateSetting('backgroundSound', 'metronome', { syncDb: true });
          session.bgMuted = false;
          if (!session.paused) startBackgroundAudio(resolveActiveStep(getElapsedTotalMs())?.step?.type || 'work');
          if (ui?.soundToggleBtn) ui.soundToggleBtn.textContent = '🎵 Silenciar fondo';
          return;
        }
        session.bgMuted = !session.bgMuted;
        if (session.bgMuted) {
          stopBackgroundAudio();
          if (ui?.soundToggleBtn) ui.soundToggleBtn.textContent = '🔇 Activar fondo';
        } else {
          if (!session.paused) startBackgroundAudio(resolveActiveStep(getElapsedTotalMs())?.step?.type || 'work');
          if (ui?.soundToggleBtn) ui.soundToggleBtn.textContent = '🎵 Silenciar fondo';
        }
      }
    });
  });

  panel.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.tabataPlayerVolume) return;
    runAction(() => {
      const nextVol = Math.min(1, Math.max(0, Number(target.value) / 100));
      rainAmbient.setVolume(nextVol);
      beatEngine.setVolume(nextVol);
      onUpdateSetting('backgroundVolume', nextVol, { syncDb: false });
    });
  });

  panel.addEventListener('change', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || !target.dataset.tabataPlayerVolume) return;
    runAction(() => {
      const nextVol = Math.min(1, Math.max(0, Number(target.value) / 100));
      onUpdateSetting('backgroundVolume', nextVol, { syncDb: true });
    });
  });

  return {
    start,
    stop,
    togglePause,
    isRunning: () => Boolean(session),
    testSound() {
      return voiceCoach.testSound();
    },
    destroy() {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stop();
      rainAmbient.destroy();
      beatEngine.destroy();
      voiceCoach.destroy();
      panel.remove();
    }
  };
}
