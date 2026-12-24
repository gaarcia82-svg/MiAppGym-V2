import { formatClock } from './BreathingData.js';
import { createAudioAmbientService } from '../../services/audioAmbientService.js';

export function createBreathingPlayer({ root, runAction, getSettings, onSessionCompleted }) {
  const ambient = createAudioAmbientService();
  const panel = document.createElement('section');
  panel.className = 'breath-player';
  panel.hidden = true;
  root.append(panel);

  let session = null;
  let rafId = null;
  let speaking = false;

  function stopSpeech() {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    speaking = false;
  }

  function speak(text) {
    const settings = getSettings();
    if (!settings.voiceGuidance || !window.speechSynthesis) return;
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.94;
    utterance.onend = () => { speaking = false; };
    speaking = true;
    window.speechSynthesis.speak(utterance);
  }

  function beep() {
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = 660;
      gain.gain.value = 0.0001;
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      gain.gain.exponentialRampToValueAtTime(0.06, context.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.18);
      oscillator.stop(context.currentTime + 0.2);
    } catch {
      // Silencio: fallback no crítico.
    }
  }

  function currentStep(elapsedSeconds) {
    if (!session || session.isApneaTest) return null;
    const cycle = session.phases.reduce((sum, phase) => sum + phase.seconds, 0);
    const position = elapsedSeconds % cycle;
    let offset = position;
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

  function getScale(phaseId, progress) {
    if (phaseId.includes('inhale')) return 1 + 0.6 * progress;
    if (phaseId.includes('holdIn') || phaseId.includes('hold') || phaseId.includes('switch') || phaseId.includes('prep')) return 1.6;
    if (phaseId.includes('exhale')) return 1.6 - 0.7 * progress;
    return 0.9;
  }

  function renderPlayer() {
    if (!session) return;
    const settings = getSettings();
    const elapsedSeconds = Math.max(0, Math.floor((Date.now() - session.startedAt + session.elapsedMs) / 1000));

    let totalSeconds = session.targetMode === 'minutes' ? session.targetValue * 60 : 0;
    let cycleText = '';
    let centerText = formatClock(elapsedSeconds);
    let phaseLabel = session.isApneaTest ? 'Contén la respiración' : 'Preparando...';
    let scale = 1;

    if (!session.isApneaTest) {
      const step = currentStep(elapsedSeconds);
      if (step) {
        const cycleDuration = session.phases.reduce((sum, phase) => sum + phase.seconds, 0);
        const cyclesDone = Math.floor(elapsedSeconds / cycleDuration);
        const totalCycles = session.targetMode === 'cycles' ? session.targetValue : Math.ceil(totalSeconds / cycleDuration);
        cycleText = `Ciclo ${Math.min(totalCycles || 1, cyclesDone + 1)} de ${totalCycles || '8'}`;
        centerText = String(step.remaining);
        phaseLabel = step.phase.label;
        scale = getScale(step.phase.id, step.progress);

        if (session.lastPhaseKey !== `${cyclesDone}-${step.index}`) {
          session.lastPhaseKey = `${cyclesDone}-${step.index}`;
          speak(step.phase.voice || step.phase.label);
          if (settings.vibration && navigator.vibrate) navigator.vibrate(45);
        }
        if (settings.voiceCountdown && step.remaining <= 3 && session.lastCountdown !== `${cyclesDone}-${step.index}-${step.remaining}`) {
          session.lastCountdown = `${cyclesDone}-${step.index}-${step.remaining}`;
          if (settings.voiceGuidance) speak(String(step.remaining));
          else beep();
        }

        if (session.targetMode === 'cycles' && cyclesDone >= session.targetValue) {
          finishSession();
          return;
        }
      }
    }

    if (session.targetMode === 'minutes' && totalSeconds > 0 && elapsedSeconds >= totalSeconds) {
      finishSession();
      return;
    }

    panel.innerHTML = `
      <header class="breath-player-head">
        <button type="button" class="btn-ghost-sm" data-player-action="close">? Volver</button>
        <strong ${settings.hideTotalTimer ? 'hidden' : ''}>${formatClock(elapsedSeconds)}</strong>
        <span>${cycleText}</span>
      </header>
      <div class="breath-orb-shell">
        <div class="breath-orb" style="--orb-scale:${scale}; --orb-soft:${session.softColor}; --orb-strong:${session.strongColor};">
          <div class="breath-ring ring-1"></div>
          <div class="breath-ring ring-2"></div>
          <div class="breath-core">${settings.hideCountdown && !session.isApneaTest ? '•' : centerText}</div>
        </div>
      </div>
      <p class="breath-phase">${phaseLabel}</p>
      <footer class="breath-player-controls">
        <button type="button" class="btn-outline-full" data-player-action="toggle-pause">${session.paused ? 'Reanudar' : 'Pausar'}</button>
        <button type="button" class="btn-primary-full" data-player-action="stop">Detener</button>
      </footer>
      <div class="breath-audio-controls">
        <label>??? Sonido ambiente
          <input type="range" min="0" max="100" value="${Math.round(settings.ambientVolume * 100)}" data-player-volume="ambient">
        </label>
        <label>??? Voz guiada
          <input type="checkbox" data-player-voice ${settings.voiceGuidance ? 'checked' : ''}>
        </label>
      </div>`;
  }

  function tick() {
    if (!session || session.paused) return;
    renderPlayer();
    rafId = requestAnimationFrame(tick);
  }

  function finishSession() {
    if (!session) return;
    const durationSeconds = Math.max(1, Math.floor((Date.now() - session.startedAt + session.elapsedMs) / 1000));
    const cyclesCompleted = session.isApneaTest
      ? 0
      : Math.max(0, Math.floor(durationSeconds / session.phases.reduce((sum, phase) => sum + phase.seconds, 0)));
    onSessionCompleted({
      id: `breath-${Date.now()}`,
      type: session.type,
      techniqueId: session.id,
      name: session.name,
      durationSeconds,
      cyclesCompleted,
      apneaSeconds: session.isApneaTest ? durationSeconds : 0,
      timestamp: Date.now()
    });
    stop();
  }

  async function start(config) {
    stop();
    const settings = getSettings();
    session = {
      ...config,
      paused: false,
      elapsedMs: 0,
      startedAt: Date.now(),
      lastPhaseKey: '',
      lastCountdown: ''
    };
    panel.hidden = false;
    if (settings.ambientPreset !== 'none' && (config.ambientEnabled ?? settings.ambientEnabledByDefault)) {
      await ambient.start({ preset: settings.ambientPreset, initialVolume: settings.ambientVolume });
    }
    if (!settings.instantStart && !session.isApneaTest) speak('Comienza');
    renderPlayer();
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    ambient.stop();
    stopSpeech();
    session = null;
    panel.hidden = true;
    panel.replaceChildren();
  }

  function togglePause() {
    if (!session) return;
    if (session.paused) {
      session.paused = false;
      session.startedAt = Date.now();
      ambient.resume();
      renderPlayer();
      rafId = requestAnimationFrame(tick);
    } else {
      session.paused = true;
      session.elapsedMs += Date.now() - session.startedAt;
      ambient.pause();
      stopSpeech();
      if (rafId) cancelAnimationFrame(rafId);
      renderPlayer();
    }
  }

  panel.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const action = event.target.closest('[data-player-action]')?.dataset.playerAction;
    if (!action) return;
    runAction(() => {
      if (action === 'toggle-pause') togglePause();
      if (action === 'stop' || action === 'close') stop();
    });
  });

  panel.addEventListener('input', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    runAction(() => {
      if (target.dataset.playerVolume === 'ambient') {
        const nextVolume = Number(target.value) / 100;
        ambient.setVolume(nextVolume);
      }
      if (target.matches('[data-player-voice]')) {
        getSettings().voiceGuidance = target.checked;
      }
    });
  });

  return {
    start,
    stop,
    isRunning() {
      return Boolean(session);
    },
    destroy() {
      stop();
      ambient.destroy();
      panel.remove();
    }
  };
}
